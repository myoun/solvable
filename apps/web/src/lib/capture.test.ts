import { describe, expect, test } from "bun:test";
import { BOOKMARKLET_SOURCE } from "@solvable/capture";
import type { CapturedStatement, ProblemCapture } from "@solvable/core";

import { acceptedCapture, solvedacProblemId } from "./capture";

function capture(patch: Partial<ProblemCapture> = {}): ProblemCapture {
  return {
    sourceUrl: "https://www.acmicpc.net/problem/1000",
    title: "합계 연습",
    sections: [{ title: "문제", html: "<p>두 정수의 합을 구하세요.</p>" }],
    limits: { time: "2 초", memory: "128 MB" },
    samples: [{ input: "1 2\n", output: "3\n", explanationHtml: null }],
    ...patch,
  };
}

const message = (body: ProblemCapture = capture()) => ({
  source: BOOKMARKLET_SOURCE,
  type: "capture",
  capture: body,
});

describe("acceptedCapture", () => {
  const opener = {};
  const event = { origin: "https://www.acmicpc.net", source: opener, data: message() };

  test("accepts the opener's capture from an exact judge origin", () => {
    expect(acceptedCapture(event, opener)).toEqual(capture());
  });
  test("rejects other windows, missing openers, and foreign origins", () => {
    expect(acceptedCapture({ ...event, source: {} }, opener)).toBeNull();
    expect(acceptedCapture(event, null)).toBeNull();
    expect(acceptedCapture(event, {})).toBeNull();
    expect(acceptedCapture({ ...event, origin: "https://evil.example" }, opener)).toBeNull();
    expect(acceptedCapture({ ...event, origin: "https://doj.kr" }, opener)).toBeNull();
  });
  test("rejects malformed captures", () => {
    expect(
      acceptedCapture({ ...event, data: message(capture({ sections: [] })) }, opener),
    ).toBeNull();
    expect(acceptedCapture({ ...event, data: null }, opener)).toBeNull();
  });
});

describe("solvedacProblemId", () => {
  const statement = (patch: Partial<CapturedStatement>): CapturedStatement => ({
    ...capture(),
    judge: "boj",
    problemKey: "1000",
    capturedAt: "2026-01-01T00:00:00.000Z",
    ...patch,
  });

  test("maps BOJ keys to the solved.ac problem id", () => {
    expect(solvedacProblemId(statement({}))).toBe(1000);
  });
  test("does not map DOJ or non-numeric keys", () => {
    expect(solvedacProblemId(statement({ judge: "doj", problemKey: "532" }))).toBeNull();
    expect(solvedacProblemId(statement({ problemKey: "slug" }))).toBeNull();
  });
});
