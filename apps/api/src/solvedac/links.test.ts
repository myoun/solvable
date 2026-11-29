import { afterEach, beforeEach, describe, expect, setSystemTime, test } from "bun:test";
import { eq } from "drizzle-orm";
import { SolvedacOAuthError, type TokenSet } from "@solvable/solvedac";

import { solvedacLinks, users } from "../db/schema";
import { insertUser, useTestDb } from "../test/db";
import { createTokenCipher, type TokenCipher } from "./cipher";
import { getAccessToken, getLinkStatus, linkWithCode, unlink, type LinkDeps } from "./links";

const ctx = useTestDb();
const NOW = new Date("2026-01-01T00:00:00Z");
const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const GRANT = { code: "c", redirectUri: "http://r", codeVerifier: "v" };

let cipher: TokenCipher;
let userId: string;

beforeEach(async () => {
  setSystemTime(NOW);
  cipher ??= await createTokenCipher("test-secret-that-is-at-least-32-chars");
  userId = await insertUser(ctx.db);
});

afterEach(() => {
  setSystemTime();
});

function tokens(n: number): TokenSet {
  return {
    accessToken: `at-${n}`,
    accessExpiresAt: new Date(Date.now() + HOUR),
    refreshToken: `rt-${n}`,
    refreshExpiresAt: new Date(Date.now() + 90 * DAY),
    scopes: ["profile", "solves", "offline.access"],
  };
}

function fakeSolvedac(overrides: Partial<LinkDeps["solvedac"]> = {}) {
  const calls = { refresh: [] as string[], revoke: [] as string[] };
  let issued = 1;
  const solvedac: LinkDeps["solvedac"] = {
    exchangeCode: async () => tokens(1),
    me: async () => ({ id: 42, handle: "owner" }),
    refresh: async (refreshToken) => {
      calls.refresh.push(refreshToken);
      return tokens(++issued);
    },
    revoke: async (token) => {
      calls.revoke.push(token);
    },
    ...overrides,
  };
  return { deps: { db: ctx.db, cipher, solvedac }, calls };
}

const advance = (ms: number) => setSystemTime(new Date(NOW.getTime() + ms));
const rows = () => ctx.db.select().from(solvedacLinks);

describe("linkWithCode", () => {
  test("stores the account and encrypted tokens", async () => {
    const { deps } = fakeSolvedac();

    const status = await linkWithCode(deps, userId, GRANT);

    expect(status).toEqual({
      solvedacId: 42,
      handle: "owner",
      scopes: ["profile", "solves", "offline.access"],
    });
    const [row] = await rows();
    expect(row).toMatchObject({ userId, solvedacId: 42, handle: "owner" });
    expect(row!.accessToken).not.toContain("at-1");
    expect(row!.refreshToken).not.toContain("rt-1");
    expect(await cipher.decrypt(row!.refreshToken, `${userId}:refresh`)).toBe("rt-1");
  });

  test("replaces an existing link on relink", async () => {
    await linkWithCode(fakeSolvedac().deps, userId, GRANT);
    const { deps } = fakeSolvedac({
      exchangeCode: async () => tokens(7),
      me: async () => ({ id: 43, handle: "renamed" }),
    });

    await linkWithCode(deps, userId, GRANT);

    expect(await rows()).toHaveLength(1);
    expect(await getLinkStatus(ctx.db, userId)).toMatchObject({
      solvedacId: 43,
      handle: "renamed",
    });
    expect(await getAccessToken(deps, userId)).toBe("at-7");
  });

  test("stores nothing when the code exchange fails", async () => {
    const { deps } = fakeSolvedac({
      exchangeCode: async () => {
        throw new SolvedacOAuthError(400, "invalid_grant");
      },
    });

    await expect(linkWithCode(deps, userId, GRANT)).rejects.toThrow(SolvedacOAuthError);
    expect(await rows()).toHaveLength(0);
  });
});

describe("getLinkStatus", () => {
  test("is null before linking", async () => {
    expect(await getLinkStatus(ctx.db, userId)).toBeNull();
  });
});

describe("getAccessToken", () => {
  test("is null when not linked", async () => {
    expect(await getAccessToken(fakeSolvedac().deps, userId)).toBeNull();
  });

  test("returns the stored token while it is fresh, without refreshing", async () => {
    const { deps, calls } = fakeSolvedac();
    await linkWithCode(deps, userId, GRANT);
    advance(HOUR - 61_000);

    expect(await getAccessToken(deps, userId)).toBe("at-1");
    expect(calls.refresh).toEqual([]);
  });

  test("refreshes within a minute of expiry and stores the rotated pair", async () => {
    const { deps, calls } = fakeSolvedac();
    await linkWithCode(deps, userId, GRANT);
    advance(HOUR - 59_000);

    expect(await getAccessToken(deps, userId)).toBe("at-2");
    expect(calls.refresh).toEqual(["rt-1"]);

    expect(await getAccessToken(deps, userId)).toBe("at-2");
    const [row] = await rows();
    expect(await cipher.decrypt(row!.refreshToken, `${userId}:refresh`)).toBe("rt-2");
    expect(row!.refreshLockUntil).toBeNull();
  });

  test("spends the refresh token once when two requests need a refresh", async () => {
    let release!: () => void;
    const gate = new Promise<void>((resolve) => (release = resolve));
    const { deps, calls } = fakeSolvedac();
    const slowRefresh = deps.solvedac.refresh;
    deps.solvedac.refresh = async (token) => {
      await gate;
      return slowRefresh(token);
    };
    await linkWithCode(deps, userId, GRANT);
    advance(2 * HOUR);

    const first = getAccessToken(deps, userId);
    const second = getAccessToken(deps, userId);
    await Bun.sleep(50);
    release();

    expect(await Promise.all([first, second])).toEqual(["at-2", "at-2"]);
    expect(calls.refresh).toEqual(["rt-1"]);
  });

  test("takes over a lock left behind by a crashed refresh", async () => {
    const { deps, calls } = fakeSolvedac();
    await linkWithCode(deps, userId, GRANT);
    advance(2 * HOUR);
    await ctx.db
      .update(solvedacLinks)
      .set({ refreshLockUntil: new Date(Date.now() - 1) })
      .where(eq(solvedacLinks.userId, userId));

    expect(await getAccessToken(deps, userId)).toBe("at-2");
    expect(calls.refresh).toEqual(["rt-1"]);
  });

  test("deletes the link when solved.ac rejects the refresh token", async () => {
    const { deps } = fakeSolvedac({
      refresh: async () => {
        throw new SolvedacOAuthError(400, "invalid_grant");
      },
    });
    await linkWithCode(deps, userId, GRANT);
    advance(2 * HOUR);

    expect(await getAccessToken(deps, userId)).toBeNull();
    expect(await rows()).toHaveLength(0);
  });

  test("deletes the link once the refresh token has expired, without calling solved.ac", async () => {
    const { deps, calls } = fakeSolvedac();
    await linkWithCode(deps, userId, GRANT);
    advance(90 * DAY);

    expect(await getAccessToken(deps, userId)).toBeNull();
    expect(calls.refresh).toEqual([]);
    expect(await rows()).toHaveLength(0);
  });

  test("keeps the link and releases the lock on a transient failure", async () => {
    const { deps } = fakeSolvedac({
      refresh: async () => {
        throw new SolvedacOAuthError(503, "temporarily_unavailable");
      },
    });
    await linkWithCode(deps, userId, GRANT);
    advance(2 * HOUR);

    await expect(getAccessToken(deps, userId)).rejects.toThrow(SolvedacOAuthError);
    const [row] = await rows();
    expect(row).toBeDefined();
    expect(row!.refreshLockUntil).toBeNull();
  });
});

describe("unlink", () => {
  test("revokes the grant and deletes the link", async () => {
    const { deps, calls } = fakeSolvedac();
    await linkWithCode(deps, userId, GRANT);

    expect(await unlink(deps, userId)).toEqual({ revoked: true });
    expect(calls.revoke).toEqual(["rt-1"]);
    expect(await rows()).toHaveLength(0);
  });

  test("still deletes local data when solved.ac cannot be reached", async () => {
    const { deps } = fakeSolvedac({
      revoke: async () => {
        throw new TypeError("fetch failed");
      },
    });
    await linkWithCode(deps, userId, GRANT);

    expect(await unlink(deps, userId)).toEqual({ revoked: false });
    expect(await rows()).toHaveLength(0);
  });

  test("is a no-op when not linked", async () => {
    const { deps, calls } = fakeSolvedac();

    expect(await unlink(deps, userId)).toEqual({ revoked: true });
    expect(calls.revoke).toEqual([]);
  });

  test("is implied by deleting the owner", async () => {
    await linkWithCode(fakeSolvedac().deps, userId, GRANT);

    await ctx.db.delete(users).where(eq(users.id, userId));

    expect(await rows()).toHaveLength(0);
  });
});
