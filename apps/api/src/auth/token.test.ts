import { describe, expect, test } from "bun:test";

import { generateSessionToken, hashSessionToken } from "./token";

describe("generateSessionToken", () => {
  test("produces 32 random bytes as unpadded base64url", () => {
    const token = generateSessionToken();

    expect(token).toMatch(/^[\w-]{43}$/);
    expect(Uint8Array.fromBase64(token, { alphabet: "base64url" })).toHaveLength(32);
  });

  test("does not repeat", () => {
    const tokens = new Set(Array.from({ length: 1000 }, generateSessionToken));

    expect(tokens.size).toBe(1000);
  });
});

describe("hashSessionToken", () => {
  test("is the SHA-256 hex digest of the token", async () => {
    expect(await hashSessionToken("abc")).toBe(
      "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
    );
  });

  test("is deterministic and never echoes the token", async () => {
    const token = generateSessionToken();
    const hash = await hashSessionToken(token);

    expect(await hashSessionToken(token)).toBe(hash);
    expect(hash).not.toContain(token);
  });
});
