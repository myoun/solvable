import { describe, expect, test } from "bun:test";

import { parseTimeLimit } from "./limits";

describe("parseTimeLimit", () => {
  test.each([
    ["2 초", 2000],
    ["0.5 초", 500],
    ["1.5초 (추가 시간 없음)", 1500],
    ["1000 ms", 1000],
    ["3 seconds", 3000],
    ["2s", 2000],
  ])("reads %p", (text, ms) => {
    expect(parseTimeLimit(text)).toBe(ms);
  });

  test("gives up on text without a limit", () => {
    expect(parseTimeLimit(null)).toBeNull();
    expect(parseTimeLimit("")).toBeNull();
    expect(parseTimeLimit("제한 없음")).toBeNull();
  });
});
