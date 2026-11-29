import { describe, expect, test } from "bun:test";

import { createTokenCipher } from "./cipher";

const SECRET = "test-secret-that-is-at-least-32-chars";

describe("createTokenCipher", () => {
  test("rejects a secret shorter than 32 characters", async () => {
    await expect(createTokenCipher("x".repeat(31))).rejects.toThrow("at least 32 characters");
  });
});

describe("encrypt / decrypt", () => {
  test("round-trips a token", async () => {
    const cipher = await createTokenCipher(SECRET);

    const sealed = await cipher.encrypt("access-token-value", "u1:access");

    expect(await cipher.decrypt(sealed, "u1:access")).toBe("access-token-value");
  });

  test("never stores the plaintext and differs on every call", async () => {
    const cipher = await createTokenCipher(SECRET);

    const a = await cipher.encrypt("access-token-value", "u1:access");
    const b = await cipher.encrypt("access-token-value", "u1:access");

    expect(a).toMatch(/^v1\.[\w-]{16}\.[\w-]+$/);
    expect(a).not.toContain("access-token-value");
    expect(a).not.toBe(b);
  });

  test("refuses a ciphertext moved to another context", async () => {
    const cipher = await createTokenCipher(SECRET);
    const sealed = await cipher.encrypt("refresh-token-value", "u1:refresh");

    await expect(cipher.decrypt(sealed, "u1:access")).rejects.toThrow();
  });

  test("refuses a ciphertext sealed under another secret", async () => {
    const sealed = await (await createTokenCipher(SECRET)).encrypt("t", "ctx");
    const other = await createTokenCipher(`${SECRET}-rotated`);

    await expect(other.decrypt(sealed, "ctx")).rejects.toThrow();
  });

  test("refuses a tampered ciphertext", async () => {
    const cipher = await createTokenCipher(SECRET);
    const sealed = await cipher.encrypt("token", "ctx");
    const last = sealed.at(-1) === "A" ? "B" : "A";

    await expect(cipher.decrypt(sealed.slice(0, -1) + last, "ctx")).rejects.toThrow();
  });

  test.each(["", "token", "v2.aaaa.bbbb", "v1..bbbb", "v1.aaaa.bbbb.cccc"])(
    "rejects malformed sealed value %p",
    async (sealed) => {
      const cipher = await createTokenCipher(SECRET);

      await expect(cipher.decrypt(sealed, "ctx")).rejects.toThrow(
        "Unrecognized sealed token format",
      );
    },
  );
});
