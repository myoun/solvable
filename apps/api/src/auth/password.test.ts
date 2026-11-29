import { describe, expect, test } from "bun:test";

import { hashPassword, verifyPassword } from "./password";

describe("hashPassword", () => {
  test("encodes algorithm, iterations, salt, and hash", async () => {
    const stored = await hashPassword("correct horse");

    expect(stored).toMatch(/^pbkdf2-sha256\$100000\$[\w-]{22}\$[\w-]{43}$/);
  });

  test("salts each hash so equal passwords differ", async () => {
    expect(await hashPassword("same")).not.toBe(await hashPassword("same"));
  });
});

describe("verifyPassword", () => {
  test("accepts the password that produced the hash", async () => {
    const stored = await hashPassword("correct horse");

    expect(await verifyPassword("correct horse", stored)).toBe(true);
  });

  test("rejects a different password", async () => {
    const stored = await hashPassword("correct horse");

    expect(await verifyPassword("correct horsf", stored)).toBe(false);
    expect(await verifyPassword("", stored)).toBe(false);
  });

  test("handles non-ASCII passwords", async () => {
    const stored = await hashPassword("비밀번호🔑");

    expect(await verifyPassword("비밀번호🔑", stored)).toBe(true);
    expect(await verifyPassword("비밀번호", stored)).toBe(false);
  });

  test("honors the iteration count stored in the hash", async () => {
    const stored = await hashPassword("pw");
    const [, , salt, hash] = stored.split("$");
    const tampered = `pbkdf2-sha256$99999$${salt}$${hash}`;

    expect(await verifyPassword("pw", tampered)).toBe(false);
  });

  test.each([
    "",
    "plaintext",
    "argon2id$1$c2FsdA$aGFzaA",
    "pbkdf2-sha256$0$c2FsdA$aGFzaA",
    "pbkdf2-sha256$abc$c2FsdA$aGFzaA",
    "pbkdf2-sha256$100000$$aGFzaA",
    "pbkdf2-sha256$100000$c2FsdA$aGFzaA$extra",
  ])("throws on malformed stored hash %p", async (stored) => {
    await expect(verifyPassword("pw", stored)).rejects.toThrow("Unrecognized password hash format");
  });
});
