import { describe, expect, test } from "bun:test";
import { eq } from "drizzle-orm";

import { insertUser, useTestDb } from "../test/db";
import type { AppDB } from "./client";
import { isForeignKeyViolation, isUniqueViolation } from "./errors";
import { sessions, solvedacLinks, userSettings, users } from "./schema";

const ctx = useTestDb();

const tomorrow = () => new Date(Date.now() + 86_400_000);

describe("migrations", () => {
  test("fill timestamp defaults with the current time", async () => {
    await insertUser(ctx.db);

    const [user] = await ctx.db.select().from(users);

    expect(user?.createdAt).toBeInstanceOf(Date);
    expect(Math.abs(user!.createdAt.getTime() - Date.now())).toBeLessThan(5_000);
  });
});

describe("user_settings", () => {
  test("reject a duplicate (user, key) pair", async () => {
    const userId = await insertUser(ctx.db);
    await ctx.db.insert(userSettings).values({ userId, key: "theme", value: "dark" });

    const error = await ctx.db
      .insert(userSettings)
      .values({ userId, key: "theme", value: "light" })
      .catch((e: unknown) => e);

    expect(isUniqueViolation(error)).toBe(true);
  });

  test("allow the same key for different users", async () => {
    const a = await insertUser(ctx.db);
    const b = await insertUser(ctx.db);

    await ctx.db.insert(userSettings).values([
      { userId: a, key: "theme", value: "dark" },
      { userId: b, key: "theme", value: "light" },
    ]);

    expect(await ctx.db.select().from(userSettings)).toHaveLength(2);
  });
});

describe("foreign keys", () => {
  test("reject a session for a missing user", async () => {
    const error = await ctx.db
      .insert(sessions)
      .values({ tokenHash: "s", userId: "missing", expiresAt: tomorrow() })
      .catch((e: unknown) => e);

    expect(isForeignKeyViolation(error)).toBe(true);
  });

  test("reject a setting for a missing user", async () => {
    const error = await ctx.db
      .insert(userSettings)
      .values({ userId: "missing", key: "theme", value: "dark" })
      .catch((e: unknown) => e);

    expect(isForeignKeyViolation(error)).toBe(true);
  });

  test("deleting a user removes only that user's sessions", async () => {
    const target = await insertUser(ctx.db);
    const other = await insertUser(ctx.db);
    await ctx.db.insert(sessions).values([
      { tokenHash: "s-target", userId: target, expiresAt: tomorrow() },
      { tokenHash: "s-other", userId: other, expiresAt: tomorrow() },
    ]);

    await ctx.db.delete(users).where(eq(users.id, target));

    const left = await ctx.db.select({ tokenHash: sessions.tokenHash }).from(sessions);
    expect(left).toEqual([{ tokenHash: "s-other" }]);
  });

  test("deleting a user removes only that user's settings", async () => {
    const target = await insertUser(ctx.db);
    const other = await insertUser(ctx.db);
    await ctx.db.insert(userSettings).values([
      { userId: target, key: "theme", value: "dark" },
      { userId: other, key: "theme", value: "light" },
    ]);

    await ctx.db.delete(users).where(eq(users.id, target));

    const left = await ctx.db.select({ userId: userSettings.userId }).from(userSettings);
    expect(left).toEqual([{ userId: other }]);
  });

  test("deleting the owner removes their solved.ac link", async () => {
    const owner = await insertUser(ctx.db);
    await ctx.db.insert(solvedacLinks).values({
      userId: owner,
      solvedacId: 1,
      handle: "h",
      scope: "profile",
      accessToken: "a",
      accessExpiresAt: tomorrow(),
      refreshToken: "r",
      refreshExpiresAt: tomorrow(),
    });

    await ctx.db.delete(users).where(eq(users.id, owner));

    expect(await ctx.db.select().from(solvedacLinks)).toHaveLength(0);
  });

  test("reject a second solved.ac link for the same user", async () => {
    const owner = await insertUser(ctx.db);
    const link = {
      userId: owner,
      solvedacId: 1,
      handle: "h",
      scope: "profile",
      accessToken: "a",
      accessExpiresAt: tomorrow(),
      refreshToken: "r",
      refreshExpiresAt: tomorrow(),
    };
    await ctx.db.insert(solvedacLinks).values(link);

    const error = await ctx.db
      .insert(solvedacLinks)
      .values({ ...link, solvedacId: 2 })
      .catch((e: unknown) => e);

    expect(isUniqueViolation(error)).toBe(true);
  });
});

describe("AppDB", () => {
  test("does not expose transaction()", () => {
    const transactionIsHidden: "transaction" extends keyof AppDB ? false : true = true;

    expect(transactionIsHidden).toBe(true);
  });
});

describe("error classification", () => {
  const wrappedLikeDrizzle = (d1Message: string) =>
    new Error("Failed query: insert into ...", { cause: new Error(d1Message) });

  test("recognizes a D1 unique violation", () => {
    const error = wrappedLikeDrizzle(
      "D1_ERROR: UNIQUE constraint failed: user_settings.user_id, user_settings.key: SQLITE_CONSTRAINT (extended: SQLITE_CONSTRAINT_UNIQUE)",
    );

    expect(isUniqueViolation(error)).toBe(true);
    expect(isForeignKeyViolation(error)).toBe(false);
  });

  test("recognizes a D1 foreign key violation", () => {
    const error = wrappedLikeDrizzle(
      "D1_ERROR: FOREIGN KEY constraint failed: SQLITE_CONSTRAINT (extended: SQLITE_CONSTRAINT_FOREIGNKEY)",
    );

    expect(isForeignKeyViolation(error)).toBe(true);
    expect(isUniqueViolation(error)).toBe(false);
  });

  test("does not mistake unrelated errors for constraint violations", () => {
    const error = new Error("something else", { cause: new Error("still nothing") });

    expect(isUniqueViolation(error)).toBe(false);
    expect(isForeignKeyViolation(error)).toBe(false);
    expect(isUniqueViolation("UNIQUE constraint failed")).toBe(false);
  });
});
