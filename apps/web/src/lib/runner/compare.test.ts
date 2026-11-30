import { describe, expect, test } from "bun:test";

import { sameOutput } from "./compare";

describe("sameOutput", () => {
  test("ignores trailing spaces, trailing blank lines and CRLF", () => {
    expect(sameOutput("3  \n7\n\n\n", "3\n7")).toBe(true);
    expect(sameOutput("3\r\n7\r\n", "3\n7\n")).toBe(true);
  });

  test("keeps leading spaces, inner blank lines and content significant", () => {
    expect(sameOutput(" 3\n7", "3\n7")).toBe(false);
    expect(sameOutput("3\n\n7", "3\n7")).toBe(false);
    expect(sameOutput("3\n8", "3\n7")).toBe(false);
  });

  test("treats empty output as empty", () => {
    expect(sameOutput("", "\n")).toBe(true);
    expect(sameOutput("", "0")).toBe(false);
  });
});
