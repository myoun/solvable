import { and, eq, sql } from "drizzle-orm";

import type { AppDB } from "../db/client";
import { userSettings } from "../db/schema";

export interface StoredSetting {
  value: unknown;
  version: number;
}

export type SaveSettingResult =
  | { status: "saved"; version: number }
  | { status: "conflict"; current: StoredSetting | null };

export async function getSetting(
  db: AppDB,
  userId: string,
  key: string,
): Promise<StoredSetting | null> {
  const [row] = await db
    .select({ value: userSettings.value, version: userSettings.version })
    .from(userSettings)
    .where(and(eq(userSettings.userId, userId), eq(userSettings.key, key)));
  return row ?? null;
}

export async function getSettings(db: AppDB, userId: string): Promise<Map<string, StoredSetting>> {
  const rows = await db
    .select({ key: userSettings.key, value: userSettings.value, version: userSettings.version })
    .from(userSettings)
    .where(eq(userSettings.userId, userId));
  return new Map(rows.map(({ key, ...setting }) => [key, setting]));
}

export async function createSetting(
  db: AppDB,
  userId: string,
  key: string,
  value: unknown,
): Promise<SaveSettingResult> {
  const [saved] = await db
    .insert(userSettings)
    .values({ userId, key, value })
    .onConflictDoNothing()
    .returning({ version: userSettings.version });

  if (saved) return { status: "saved", version: saved.version };
  return { status: "conflict", current: await getSetting(db, userId, key) };
}

export async function updateSetting(
  db: AppDB,
  userId: string,
  key: string,
  value: unknown,
  expectedVersion: number,
): Promise<SaveSettingResult> {
  if (!Number.isSafeInteger(expectedVersion) || expectedVersion < 1) {
    throw new RangeError(`expectedVersion must be a positive integer, got ${expectedVersion}`);
  }

  const [saved] = await db
    .update(userSettings)
    .set({ value, version: sql`${userSettings.version} + 1`, updatedAt: new Date() })
    .where(
      and(
        eq(userSettings.userId, userId),
        eq(userSettings.key, key),
        eq(userSettings.version, expectedVersion),
      ),
    )
    .returning({ version: userSettings.version });

  if (saved) return { status: "saved", version: saved.version };
  return { status: "conflict", current: await getSetting(db, userId, key) };
}
