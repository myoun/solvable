import { describe, expect, test } from "bun:test";
import type { ProblemCapture } from "@solvable/core";

import {
  BOOKMARKLET_SOURCE,
  CAPTURE_PAGE_SOURCE,
  bookmarkletHref,
  captureFromOrigin,
  captureReady,
  isCaptureReady,
} from "./handshake";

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

describe("ready message", () => {
  test("accepts only the tagged ready shape", () => {
    expect(isCaptureReady(captureReady)).toBe(true);
    expect(isCaptureReady({ source: CAPTURE_PAGE_SOURCE, type: "ready", extra: 1 })).toBe(true);
    expect(isCaptureReady(null)).toBe(false);
    expect(isCaptureReady({ source: "other", type: "ready" })).toBe(false);
    expect(isCaptureReady({ source: CAPTURE_PAGE_SOURCE, type: "capture" })).toBe(false);
    expect(isCaptureReady("ready")).toBe(false);
  });
});

describe("capture acceptance", () => {
  test("accepts a capture from each exact judge origin", () => {
    for (const origin of ["https://www.acmicpc.net", "https://acmicpc.net"])
      expect(captureFromOrigin(message(), origin)).toEqual(capture());
    const doj = capture({ sourceUrl: "https://doj.kr/ko/problems/532" });
    expect(captureFromOrigin(message(doj), "https://doj.kr")).toEqual(doj);
  });
  test("rejects a capture whose judge differs from the sender origin", () => {
    expect(captureFromOrigin(message(), "https://doj.kr")).toBeNull();
    const doj = capture({ sourceUrl: "https://doj.kr/ko/problems/532" });
    expect(captureFromOrigin(message(doj), "https://www.acmicpc.net")).toBeNull();
  });
  test("rejects origins that are not exactly a judge origin", () => {
    for (const origin of [
      "https://evil.example",
      "https://acmicpc.net.evil.example",
      "http://www.acmicpc.net",
      "https://www.acmicpc.net:443",
      "https://boj.kr",
      "",
    ])
      expect(captureFromOrigin(message(), origin)).toBeNull();
  });
  test("rejects malformed or untagged messages", () => {
    for (const data of [
      null,
      "capture",
      {},
      { source: "other", type: "capture", capture: capture() },
      { source: BOOKMARKLET_SOURCE, type: "ready", capture: capture() },
      { source: BOOKMARKLET_SOURCE, type: "capture" },
      message(capture({ sourceUrl: "https://example.com/problem/1000" })),
      message(capture({ sections: [] })),
      { ...message(), capture: { ...capture(), limits: { time: 2, memory: null } } },
    ])
      expect(captureFromOrigin(data, "https://www.acmicpc.net")).toBeNull();
  });
});

describe("bookmarklet href", () => {
  test("bakes the Solvable origin into a tiny script loader", () => {
    const href = bookmarkletHref("https://solvable.example");
    expect(href.startsWith("javascript:")).toBe(true);
    expect(href).toContain('"https://solvable.example/api/bookmarklet.js"');
    expect(href).toContain("document.createElement");
    expect(href.length).toBeLessThan(300);
  });
});
