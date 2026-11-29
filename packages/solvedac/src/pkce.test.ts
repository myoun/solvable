import { describe, expect, test } from "bun:test";

import { codeChallengeFor, createPkce, createState } from "./pkce";

describe("codeChallengeFor", () => {
  test("matches the RFC 7636 appendix B example", async () => {
    expect(await codeChallengeFor("dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk")).toBe(
      "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM",
    );
  });
});

describe("createPkce", () => {
  test("returns a 43-character verifier and its S256 challenge", async () => {
    const { verifier, challenge } = await createPkce();

    expect(verifier).toMatch(/^[\w-]{43}$/);
    expect(challenge).toBe(await codeChallengeFor(verifier));
  });
});

describe("createState", () => {
  test("is random and URL-safe", () => {
    const states = new Set(Array.from({ length: 100 }, createState));

    expect(states.size).toBe(100);
    for (const state of states) expect(state).toMatch(/^[\w-]{22}$/);
  });
});
