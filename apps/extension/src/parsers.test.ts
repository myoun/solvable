import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { parseHTML } from "linkedom";
import { captureDocument } from "./parsers";

function fixture(name: string): Document {
  return parseHTML(readFileSync(new URL(`../test/fixtures/${name}.html`, import.meta.url), "utf8"))
    .document;
}

describe("BOJ capture", () => {
  test("reads sections, limits and exact sample whitespace", () => {
    const result = captureDocument(fixture("boj"), "https://www.acmicpc.net/problem/1000");
    expect(result?.title).toBe("합계 연습");
    expect(result?.limits).toEqual({ time: "2 초", memory: "128 MB" });
    expect(result?.sections.map((s) => s.title)).toEqual(["문제", "입력", "출력"]);
    expect(result?.samples).toEqual([
      { input: "1 2\n  3 4\n", output: "3\n7\n", explanationHtml: null },
    ]);
  });
  test("rejects an incomplete sample and a missing statement", () => {
    const doc = fixture("boj");
    doc.getElementById("sample-output-1")?.remove();
    expect(captureDocument(doc, "https://www.acmicpc.net/problem/1000")).toBeNull();
    doc.getElementById("problem_description")?.remove();
    expect(captureDocument(doc, "https://www.acmicpc.net/problem/1000")).toBeNull();
  });
});

describe("DOJ capture", () => {
  test("normalizes numeric and slug pages to native numeric identity", () => {
    const doc = fixture("doj");
    const capture = captureDocument(doc, "https://doj.kr/ko/problems/capture-practice");
    expect(capture?.sourceUrl).toBe("https://doj.kr/ko/problems/532");
    expect(capture?.sections[0]?.html).toContain("$x^2$");
    expect(capture?.sections[0]?.html).not.toContain("rendered x");
    expect(capture?.sections.at(-1)?.html).toContain("<table>");
    expect(capture?.limits).toEqual({ time: "1000 ms", memory: "512 MB" });
    expect(capture?.samples).toEqual([
      { input: " 4\n", output: "16\n", explanationHtml: "<p>4의 제곱은 16입니다.</p>" },
    ]);
    expect(captureDocument(doc, "https://doj.kr/en/problems/532")).toEqual(capture);
  });
  test("rejects stale SPA content and incomplete server rendering", () => {
    const doc = fixture("doj");
    expect(captureDocument(doc, "https://doj.kr/ko/problems/533")).toBeNull();
    expect(captureDocument(doc, "https://doj.kr/ko/problems/other-slug")).toBeNull();
    doc.querySelector(".problem-article")?.appendChild(doc.createElement("template"));
    expect(captureDocument(doc, "https://doj.kr/ko/problems/532")).toBeNull();
  });
  test("ignores unsupported hosts and non-problem pages", () => {
    expect(captureDocument(fixture("doj"), "https://evil.example/ko/problems/532")).toBeNull();
    expect(captureDocument(fixture("doj"), "https://doj.kr/ko/login")).toBeNull();
  });
});
