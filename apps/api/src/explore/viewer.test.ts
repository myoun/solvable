import { describe, expect, test } from "bun:test";

import { substituteViewer } from "./viewer";

describe("substituteViewer", () => {
  test.each([
    ["@$me", "@myoun"],
    ["@me", "@myoun"],
    ["-@$me", "-@myoun"],
    ["s@me t@$me", "s@myoun t@myoun"],
    ["solved_by:$me", "solved_by:myoun"],
    ["*g #dp -tried_by:me", "*g #dp -tried_by:myoun"],
    ["(@me | @friend) *g", "(@myoun | @friend) *g"],
  ])("%p becomes %p", (query, expected) => {
    expect(substituteViewer(query, "myoun").query).toBe(expected);
  });

  test.each(["@meow", "@someone", "#me", '"me"', "*g", "@$mean"])("%p is left alone", (query) => {
    expect(substituteViewer(query, "myoun").query).toBe(query);
  });

  test("maps offsets after a substitution back onto the typed query", () => {
    const { query, toOriginal } = substituteViewer("-@$me #nope", "myoun");
    const bad = query.indexOf("nope");

    expect(query).toBe("-@myoun #nope");
    expect([toOriginal(bad), toOriginal(bad + 4)]).toEqual([7, 11]);
    expect("-@$me #nope".slice(7, 11)).toBe("nope");
  });

  test("maps offsets inside a substituted handle to the original filter value", () => {
    const { toOriginal } = substituteViewer("@me #x", "myoun");

    expect([toOriginal(1), toOriginal(6)]).toEqual([1, 3]);
  });

  test("leaves offsets before any substitution unchanged", () => {
    const { toOriginal } = substituteViewer("#dp @me", "myoun");

    expect([toOriginal(0), toOriginal(3)]).toEqual([0, 3]);
  });
});
