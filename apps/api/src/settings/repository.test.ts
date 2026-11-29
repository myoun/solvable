import { beforeEach, describe, expect, test } from "bun:test";

import { insertUser, useTestDb } from "../test/db";
import { createSetting, getSetting, getSettings, updateSetting } from "./repository";

const ctx = useTestDb();
let userId: string;

beforeEach(async () => {
  userId = await insertUser(ctx.db);
});

async function seedSetting(key: string, value: unknown, version = 1) {
  await createSetting(ctx.db, userId, key, value);
  for (let v = 1; v < version; v++) await updateSetting(ctx.db, userId, key, value, v);
}

describe("createSetting", () => {
  test("creates a missing key at version 1", async () => {
    const result = await createSetting(ctx.db, userId, "theme", "dark");

    expect(result).toEqual({ status: "saved", version: 1 });
    expect(await getSetting(ctx.db, userId, "theme")).toEqual({ value: "dark", version: 1 });
  });

  test("conflicts when the key already exists, keeping the stored value", async () => {
    await seedSetting("theme", "dark");

    const result = await createSetting(ctx.db, userId, "theme", "light");

    expect(result).toEqual({ status: "conflict", current: { value: "dark", version: 1 } });
    expect(await getSetting(ctx.db, userId, "theme")).toEqual({ value: "dark", version: 1 });
  });
});

describe("updateSetting", () => {
  test("updates when the version matches and increments it", async () => {
    await seedSetting("theme", "dark");

    const result = await updateSetting(ctx.db, userId, "theme", "light", 1);

    expect(result).toEqual({ status: "saved", version: 2 });
    expect(await getSetting(ctx.db, userId, "theme")).toEqual({ value: "light", version: 2 });
  });

  test("accepts consecutive updates, each against the previous version", async () => {
    await seedSetting("editor.tabSize", 4);

    expect(await updateSetting(ctx.db, userId, "editor.tabSize", 2, 1)).toEqual({ status: "saved", version: 2 });
    expect(await updateSetting(ctx.db, userId, "editor.tabSize", 8, 2)).toEqual({ status: "saved", version: 3 });
  });

  test("conflicts on a stale version, keeping the stored value", async () => {
    await seedSetting("theme", "dark", 3);

    const result = await updateSetting(ctx.db, userId, "theme", "light", 2);

    expect(result).toEqual({ status: "conflict", current: { value: "dark", version: 3 } });
  });

  test("conflicts on a version ahead of the stored one", async () => {
    await seedSetting("theme", "dark", 2);

    const result = await updateSetting(ctx.db, userId, "theme", "light", 3);

    expect(result).toEqual({ status: "conflict", current: { value: "dark", version: 2 } });
  });

  test("conflicts when the key has no row instead of creating it", async () => {
    const result = await updateSetting(ctx.db, userId, "theme", "dark", 1);

    expect(result).toEqual({ status: "conflict", current: null });
    expect(await getSetting(ctx.db, userId, "theme")).toBeNull();
  });

  test("the second of two writers holding the same version conflicts", async () => {
    await seedSetting("theme", "dark");

    const first = await updateSetting(ctx.db, userId, "theme", "light", 1);
    const second = await updateSetting(ctx.db, userId, "theme", "solarized", 1);

    expect(first).toEqual({ status: "saved", version: 2 });
    expect(second).toEqual({ status: "conflict", current: { value: "light", version: 2 } });
  });

  test.each([0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY])(
    "rejects expectedVersion %p without writing",
    async (version) => {
      await seedSetting("theme", "dark");

      await expect(updateSetting(ctx.db, userId, "theme", "light", version)).rejects.toThrow(RangeError);
      expect(await getSetting(ctx.db, userId, "theme")).toEqual({ value: "dark", version: 1 });
    },
  );
});

describe("isolation", () => {
  test("a save on one key leaves other keys untouched", async () => {
    await seedSetting("theme", "dark");
    await seedSetting("editor.tabSize", 4);

    await updateSetting(ctx.db, userId, "editor.tabSize", 2, 1);

    expect(await getSetting(ctx.db, userId, "theme")).toEqual({ value: "dark", version: 1 });
  });

  test("versions are tracked per user for the same key", async () => {
    const otherId = await insertUser(ctx.db, "other");
    await seedSetting("theme", "dark", 3);

    const result = await createSetting(ctx.db, otherId, "theme", "light");

    expect(result).toEqual({ status: "saved", version: 1 });
    expect(await getSetting(ctx.db, userId, "theme")).toEqual({ value: "dark", version: 3 });
  });
});

describe("getSettings", () => {
  test("returns every key of the user with its version", async () => {
    await seedSetting("theme", "dark");
    await seedSetting("editor.tabSize", 4, 2);

    const settings = await getSettings(ctx.db, userId);

    expect(Object.fromEntries(settings)).toEqual({
      theme: { value: "dark", version: 1 },
      "editor.tabSize": { value: 4, version: 2 },
    });
  });

  test("returns an empty map for a user with no settings", async () => {
    expect((await getSettings(ctx.db, userId)).size).toBe(0);
  });
});
