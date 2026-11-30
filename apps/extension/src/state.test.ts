import { describe, expect, test } from "bun:test";

import { toOrigin } from "./state";

describe("toOrigin", () => {
  test.each([
    { input: "https://solvable.example", expected: "https://solvable.example" },
    { input: "http://localhost:5173", expected: "http://localhost:5173" },
    {
      input: "https://Solvable.Example:443/settings?browser=chrome#extension",
      expected: "https://solvable.example",
    },
    {
      input: "http://localhost:5173/settings?browser=edge#extension",
      expected: "http://localhost:5173",
    },
  ])("uses the origin of $input", ({ input, expected }) => {
    expect(toOrigin(input)).toBe(expected);
  });

  test.each([
    { input: "solvable.example", expected: "https://solvable.example" },
    { input: "localhost:8443/settings", expected: "https://localhost:8443" },
  ])("defaults to HTTPS for $input", ({ input, expected }) => {
    expect(toOrigin(input)).toBe(expected);
  });

  test.each([
    "",
    "not a valid address",
    "https://",
    "ftp://solvable.example",
    "chrome://extensions",
  ])("rejects %j", (input) => {
    expect(toOrigin(input)).toBeNull();
  });
});
