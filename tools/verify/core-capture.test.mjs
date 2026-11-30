import assert from "node:assert/strict";
import { test } from "node:test";

import { parseJudgeProblem, parseProblemCapture } from "../../packages/core/src/capture.ts";

const capture = {
  sourceUrl: "https://acmicpc.net/problem/1000?lang=ko",
  title: "A+B",
  sections: [{ title: "문제", html: "<p>Add two integers.</p>" }],
  limits: { time: "2 초", memory: "128 MB" },
  samples: [{ input: " 1 2\n\n", output: "3\n", explanationHtml: null }],
};

test("judge identity keeps BOJ and DOJ problem keys distinct and normalizes locale", () => {
  assert.deepEqual(parseJudgeProblem("https://acmicpc.net/problem/1000/?lang=ko#sample"), {
    judge: "boj",
    problemKey: "1000",
    sourceUrl: "https://www.acmicpc.net/problem/1000",
  });
  assert.deepEqual(parseJudgeProblem("https://doj.kr/en/problems/1000?lang=ko"), {
    judge: "doj",
    problemKey: "1000",
    sourceUrl: "https://doj.kr/ko/problems/1000",
  });
  assert.equal(parseJudgeProblem("https://doj.kr/problems/lemongame").problemKey, "lemongame");
  assert.deepEqual(parseJudgeProblem("https://doj.kr/zh-CN/problems/532"), {
    judge: "doj",
    problemKey: "532",
    sourceUrl: "https://doj.kr/ko/problems/532",
  });
});

test("judge identity rejects unrelated pages, credential URLs, and untrusted origins", () => {
  for (const url of [
    "https://acmicpc.net.evil.test/problem/1000",
    "https://doj.kr.evil.test/ko/problems/1",
    "https://doj.kr/ko/problems",
    "https://www.acmicpc.net/problem/0",
    "https://www.acmicpc.net/login",
    "https://www.acmicpc.net:444/problem/1000",
    "https://user:secret@doj.kr/problems/1",
    "http://www.acmicpc.net/problem/1000",
    "javascript:alert(1)",
    "not a URL",
  ])
    assert.equal(parseJudgeProblem(url), null, url);
});

test("capture parsing preserves exact sample bytes and canonicalizes only the source", () => {
  const parsed = parseProblemCapture(capture);
  assert.ok(parsed);
  assert.equal(parsed.sourceUrl, "https://www.acmicpc.net/problem/1000");
  assert.deepEqual(parsed.samples, capture.samples);
  assert.deepEqual(parsed.sections, capture.sections);
  assert.deepEqual(parsed.limits, capture.limits);
});

test("capture parsing rejects incomplete or incorrectly typed external data", () => {
  for (const input of [
    null,
    [],
    {},
    { ...capture, title: " " },
    { ...capture, sourceUrl: "https://example.com/problems/1" },
    { ...capture, sections: [] },
    { ...capture, sections: [{ title: "문제", html: null }] },
    { ...capture, limits: {} },
    { ...capture, limits: { time: 2000, memory: null } },
    { ...capture, samples: [{ input: "a", output: 3, explanationHtml: null }] },
    { ...capture, samples: [{ input: "a", output: "b" }] },
  ])
    assert.equal(parseProblemCapture(input), null);
});
