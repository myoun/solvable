import { describe, expect, test } from "bun:test";

import {
  applyCompletion,
  completeFilter,
  completeLang,
  completeTag,
  completeTier,
  tierLabel,
  tierName,
  tokenAt,
} from "./query-syntax";

const at = (withCursor: string) => {
  const cursor = withCursor.indexOf("^");
  return tokenAt(withCursor.replace("^", ""), cursor);
};

describe("tokenAt", () => {
  test.each([
    ["#d^", { kind: "tag", value: "d", start: 1, end: 2 }],
    ["*g5..^", { kind: "tier", value: "g5..", start: 1, end: 5 }],
    ["@my^", { kind: "solved_by", value: "my", start: 1, end: 3 }],
    ["-s@my^", { kind: "solved_by", value: "my", start: 3, end: 5 }],
    ["source:dan^", { kind: "source", value: "dan", start: 7, end: 10 }],
    ["*g #d^p", { kind: "tag", value: "dp", start: 4, end: 6 }],
    ["(#dp | #gr^)", { kind: "tag", value: "gr", start: 8, end: 10 }],
    ["-#ma^th", { kind: "tag", value: "math", start: 2, end: 6 }],
    ["#^", { kind: "tag", value: "", start: 1, end: 1 }],
  ] as const)("%p completes %o", (query, token) => {
    expect(at(query)).toEqual(token);
  });

  test.each([
    ["^", { kind: "filter", value: "", start: 0, end: 0 }],
    ["#dp ^", { kind: "filter", value: "", start: 4, end: 4 }],
    ["*g -s^", { kind: "filter", value: "s", start: 4, end: 5 }],
    ["oj:b^", { kind: "filter", value: "oj:b", start: 0, end: 4 }],
  ] as const)("%p completes a filter: %o", (query, token) => {
    expect(at(query)).toEqual(token);
  });

  test("a cursor before a prefix completes nothing", () => {
    expect(at("^#dp")).toBeNull();
  });
});

describe("applyCompletion", () => {
  test("replaces the value under the cursor and moves past it", () => {
    const query = "*g #d s#100..";
    const token = tokenAt(query, 5)!;

    expect(applyCompletion(query, token, "dp")).toEqual({ query: "*g #dp s#100..", cursor: 7 });
  });

  test("inserts a filter prefix without a space, so its value completes next", () => {
    const token = tokenAt("*g -s", 5)!;

    expect(applyCompletion("*g -s", token, "s#")).toEqual({ query: "*g -s#", cursor: 6 });
  });

  test("adds a trailing space at the end of the query", () => {
    const token = tokenAt("#gre", 4)!;

    expect(applyCompletion("#gre", token, "greedy")).toEqual({ query: "#greedy ", cursor: 8 });
  });
});

describe("completeFilter", () => {
  test("lists every filter, grouped, in an empty word", () => {
    const all = completeFilter("");

    expect(all.map((c) => c.label)).toEqual([
      "#",
      "*",
      "id:",
      "source:",
      "oj:",
      "in:",
      "from:",
      "%",
      "@",
      "t@",
      "s#",
      "t#",
      "v#",
      "rated:true",
      "standard:true",
      "sprout:true",
      "solvable:true",
      "sub:true",
      "two:true",
      "warning:true",
    ]);
    expect([...new Set(all.map((c) => c.group))]).toEqual(["문제", "사람", "수치", "속성"]);
  });

  test("narrows by what was typed, including long filter names", () => {
    expect(completeFilter("s").map((c) => c.label)).toEqual([
      "source:",
      "@",
      "s#",
      "standard:true",
      "sprout:true",
      "solvable:true",
      "sub:true",
    ]);
    expect(completeFilter("ti").map((c) => c.label)).toEqual(["*"]);
    expect(completeFilter("lang").map((c) => c.label)).toEqual(["%"]);
    expect(completeFilter("c#").map((c) => c.label)).toEqual(["v#"]);
    expect(completeFilter("w?").map((c) => c.label)).toEqual(["warning:true"]);
  });

  test("drops a filter once it is fully typed", () => {
    expect(completeFilter("oj:")).toEqual([]);
    expect(completeFilter("rated:true")).toEqual([]);
    expect(completeFilter("dp")).toEqual([]);
  });

  test("inserts an attribute filter with its value and a space", () => {
    const rated = completeFilter("ra")[0]!;
    const token = tokenAt("*g ra", 5)!;

    expect(applyCompletion("*g ra", token, rated.value)).toEqual({
      query: "*g rated:true ",
      cursor: 14,
    });
  });
});

describe("completeLang", () => {
  test("offers language codes", () => {
    expect(completeLang("").map((c) => c.value)).toEqual(["ko", "en", "ja", "pl"]);
    expect(tokenAt("%k", 2)).toEqual({ kind: "lang", value: "k", start: 1, end: 2 });
    expect(tokenAt("lang:e", 6)).toEqual({ kind: "lang", value: "e", start: 5, end: 6 });
  });
});

describe("completeTier", () => {
  test("lists a family and its levels", () => {
    expect(completeTier("g").map((c) => c.value)).toEqual(["g", "g5", "g4", "g3", "g2", "g1"]);
  });

  test("completes the upper bound of a range", () => {
    expect(completeTier("g5..p").map((c) => c.value)).toEqual([
      "g5..p",
      "g5..p5",
      "g5..p4",
      "g5..p3",
      "g5..p2",
      "g5..p1",
    ]);
  });
});

describe("completeTag", () => {
  const tags = [
    { key: "dp", name: "다이나믹 프로그래밍", aliases: ["dynamic"] },
    { key: "dp_tree", name: "트리에서의 다이나믹 프로그래밍", aliases: [] },
    { key: "dijkstra", name: "데이크스트라", aliases: [] },
    { key: "greedy", name: "그리디 알고리즘", aliases: [] },
  ];

  test("ranks key prefixes first, shorter keys first", () => {
    expect(completeTag(tags, "d").map((c) => c.value)).toEqual(["dp", "dp_tree", "dijkstra"]);
  });

  test("matches aliases and Korean names", () => {
    expect(completeTag(tags, "dyn").map((c) => c.value)).toEqual(["dp"]);
    expect(completeTag(tags, "그리디").map((c) => c.value)).toEqual(["greedy"]);
  });

  test("suggests nothing for an empty value", () => {
    expect(completeTag(tags, "")).toEqual([]);
  });
});

describe("tierLabel", () => {
  test.each([
    [1, "B5"],
    [5, "B1"],
    [6, "S5"],
    [15, "G1"],
    [30, "R1"],
    [0, "?"],
  ])("level %i is %s", (level, label) => {
    expect(tierLabel(level)).toBe(label);
  });
});

describe("tierName", () => {
  test.each([
    [1, "브론즈 5"],
    [15, "골드 1"],
    [30, "루비 1"],
    [0, "난이도 미정"],
  ])("level %i is %s", (level, name) => {
    expect(tierName(level)).toBe(name);
  });
});
