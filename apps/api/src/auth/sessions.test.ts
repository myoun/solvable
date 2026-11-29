import { afterEach, beforeEach, describe, expect, setSystemTime, test } from "bun:test";
import { eq } from "drizzle-orm";

import { sessions, users } from "../db/schema";
import { insertUser, useTestDb } from "../test/db";
import { createSession, deleteSession, SESSION_TTL_MS, validateAndRenewSession } from "./sessions";
import { hashSessionToken } from "./token";

const ctx = useTestDb();
const START = new Date("2026-01-01T00:00:00Z");
const DAY = 24 * 60 * 60 * 1000;

let userId: string;

beforeEach(async () => {
  setSystemTime(START);
  userId = await insertUser(ctx.db, "owner");
});

afterEach(() => {
  setSystemTime();
});

const advance = (ms: number) => setSystemTime(new Date(START.getTime() + ms));

describe("createSession", () => {
  test("issues a token that expires one TTL from now", async () => {
    const { token, expiresAt } = await createSession(ctx.db, userId);

    expect(token).toMatch(/^[\w-]{43}$/);
    expect(expiresAt).toEqual(new Date(START.getTime() + SESSION_TTL_MS));
  });

  test("removes the user's expired sessions, keeping live ones and other users'", async () => {
    const otherId = await insertUser(ctx.db, "other");
    const expired = await createSession(ctx.db, userId);
    const otherExpired = await createSession(ctx.db, otherId);
    advance(SESSION_TTL_MS / 2);
    const live = await createSession(ctx.db, userId);
    advance(SESSION_TTL_MS);

    const fresh = await createSession(ctx.db, userId);

    const hashes = (await ctx.db.select({ tokenHash: sessions.tokenHash }).from(sessions)).map(
      (r) => r.tokenHash,
    );
    expect(hashes.sort()).toEqual(
      (await Promise.all([live, fresh, otherExpired].map((s) => hashSessionToken(s.token)))).sort(),
    );
    expect(hashes).not.toContain(await hashSessionToken(expired.token));
  });

  test("stores only the token hash", async () => {
    const { token } = await createSession(ctx.db, userId);

    const rows = await ctx.db.select({ tokenHash: sessions.tokenHash }).from(sessions);
    expect(rows).toEqual([{ tokenHash: await hashSessionToken(token) }]);
  });
});

describe("validateAndRenewSession", () => {
  test("returns the session's user", async () => {
    const { token, expiresAt } = await createSession(ctx.db, userId);

    expect(await validateAndRenewSession(ctx.db, token)).toEqual({
      user: { id: userId, username: "owner" },
      expiresAt,
      renewed: false,
    });
  });

  test("returns null for an unknown token", async () => {
    await createSession(ctx.db, userId);

    expect(await validateAndRenewSession(ctx.db, "not-a-real-token")).toBeNull();
  });

  test("does not renew while at least half the TTL remains", async () => {
    const { token, expiresAt } = await createSession(ctx.db, userId);
    advance(SESSION_TTL_MS / 2);

    expect(await validateAndRenewSession(ctx.db, token)).toMatchObject({ expiresAt, renewed: false });
  });

  test("renews to a full TTL once less than half remains, and persists it", async () => {
    const { token } = await createSession(ctx.db, userId);
    advance(SESSION_TTL_MS / 2 + 1);
    const renewedTo = new Date(Date.now() + SESSION_TTL_MS);

    expect(await validateAndRenewSession(ctx.db, token)).toMatchObject({ expiresAt: renewedTo, renewed: true });
    expect(await validateAndRenewSession(ctx.db, token)).toMatchObject({ expiresAt: renewedTo, renewed: false });
  });

  test("keeps an active session alive past the original expiry", async () => {
    const { token } = await createSession(ctx.db, userId);

    for (let day = 20; day <= 100; day += 20) {
      advance(day * DAY);
      expect(await validateAndRenewSession(ctx.db, token)).not.toBeNull();
    }
  });

  test("rejects and deletes a session at its expiry", async () => {
    const { token } = await createSession(ctx.db, userId);
    advance(SESSION_TTL_MS);

    expect(await validateAndRenewSession(ctx.db, token)).toBeNull();
    expect(await ctx.db.select().from(sessions)).toHaveLength(0);
  });

  test("returns null once the user is deleted", async () => {
    const { token } = await createSession(ctx.db, userId);
    await ctx.db.delete(users).where(eq(users.id, userId));

    expect(await validateAndRenewSession(ctx.db, token)).toBeNull();
  });
});

describe("deleteSession", () => {
  test("invalidates only the given session", async () => {
    const first = await createSession(ctx.db, userId);
    const second = await createSession(ctx.db, userId);

    await deleteSession(ctx.db, first.token);

    expect(await validateAndRenewSession(ctx.db, first.token)).toBeNull();
    expect(await validateAndRenewSession(ctx.db, second.token)).not.toBeNull();
  });

  test("is a no-op for an unknown token", async () => {
    const { token } = await createSession(ctx.db, userId);

    await deleteSession(ctx.db, "not-a-real-token");

    expect(await validateAndRenewSession(ctx.db, token)).not.toBeNull();
  });
});
