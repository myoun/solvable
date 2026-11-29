import { describe, expect, test } from "bun:test";

import { pageItems } from "./pages";

describe("pageItems", () => {
  test.each([
    [1, 1, [1]],
    [1, 5, [1, 2, 3, 4, 5]],
    [1, 16, [1, 2, 3, "gap", 16]],
    [8, 16, [1, "gap", 6, 7, 8, 9, 10, "gap", 16]],
    [16, 16, [1, "gap", 14, 15, 16]],
    [4, 16, [1, 2, 3, 4, 5, 6, "gap", 16]],
  ] as const)("page %i of %i", (page, pages, expected) => {
    expect(pageItems(page, pages)).toEqual([...expected]);
  });
});
