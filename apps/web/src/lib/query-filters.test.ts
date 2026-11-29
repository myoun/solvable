import { describe, expect, test } from "bun:test";

import { readFilters, topLevelTerms, withFlag, withTier } from "./query-filters";

describe("topLevelTerms", () => {
  test("keeps groups and quoted text whole", () => {
    expect(topLevelTerms('*g (#dp | #greedy)  "최소 스패닝" -@me')).toEqual([
      "*g",
      "(#dp | #greedy)",
      '"최소 스패닝"',
      "-@me",
    ]);
  });
});

describe("readFilters", () => {
  test.each([
    ["*g5..g1", { from: "g5", to: "g1" }],
    ["*g", { from: "g5", to: "g1" }],
    ["*s3", { from: "s3", to: "s3" }],
    ["tier:b..s", { from: "b5", to: "s1" }],
    ["*p1..g5", { from: "g5", to: "p1" }],
    ["#dp", null],
    ["(*g)", null],
    ["*x9", null],
  ])("tier of %p is %o", (query, tier) => {
    expect(readFilters(query).tier).toEqual(tier);
  });

  test("reads flags only at the top level and only in their exact form", () => {
    expect(readFilters("-@me solvable:true rated:true")).toEqual({
      tier: null,
      unsolved: true,
      solvable: true,
      rated: true,
    });
    expect(readFilters("-@$me").unsolved).toBe(true);
    expect(readFilters("-s@me").unsolved).toBe(true);
    expect(readFilters("@me").unsolved).toBe(false);
    expect(readFilters("(-@me | #dp)").unsolved).toBe(false);
    expect(readFilters("-solvable:true").solvable).toBe(false);
  });
});

describe("withTier", () => {
  test("replaces every top-level tier term and keeps the rest as typed", () => {
    expect(withTier("*b #dp *s1 (*g | *p)", { from: "g5", to: "g1" })).toBe("#dp (*g | *p) *g");
  });

  test("writes a single level without a range and removes the term for null", () => {
    expect(withTier("#dp", { from: "s3", to: "s3" })).toBe("#dp *s3");
    expect(withTier("*g #dp", null)).toBe("#dp");
    expect(withTier("", { from: "g5", to: "p1" })).toBe("*g5..p1");
  });
});

describe("withFlag", () => {
  test("adds and removes a flag without touching other terms", () => {
    expect(withFlag("*g #dp", "unsolved", true)).toBe("*g #dp -@me");
    expect(withFlag("*g -@$me #dp", "unsolved", false)).toBe("*g #dp");
    expect(withFlag("", "solvable", true)).toBe("solvable:true");
  });

  test("does not duplicate a flag already present", () => {
    expect(withFlag("rated:true *g", "rated", true)).toBe("*g rated:true");
  });
});
