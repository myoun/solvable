import { and, desc, eq } from "drizzle-orm";
import type { ExtensionConnection, IssuedExtensionToken } from "@solvable/core";

import { generateSessionToken, hashSessionToken } from "../auth/token";
import type { AppDB } from "../db/client";
import { extensionTokens } from "../db/schema";

/** Writing last use on every request would turn each capture into two writes; a minute is precise enough. */
const TOUCH_EVERY_MS = 60_000;

type Row = typeof extensionTokens.$inferSelect;

function toConnection(row: Row): ExtensionConnection {
  return {
    id: row.id,
    label: row.label,
    createdAt: row.createdAt.toISOString(),
    lastUsedAt: row.lastUsedAt?.toISOString() ?? null,
  };
}

const BROWSERS: [RegExp, string][] = [
  [/\bEdg\//, "Edge"],
  [/\bWhale\//, "Whale"],
  [/\bOPR\//, "Opera"],
  [/\bVivaldi\//, "Vivaldi"],
  [/\bChrome\//, "Chrome"],
];

const SYSTEMS: [RegExp, string][] = [
  [/\bAndroid\b/, "Android"],
  [/\bCrOS\b/, "ChromeOS"],
  [/\bWindows\b/, "Windows"],
  [/\bMac OS X\b/, "macOS"],
  [/\bLinux\b/, "Linux"],
];

/** Names a browser from its User-Agent so the owner can tell connections apart. */
export function labelFor(userAgent: string | undefined): string {
  const ua = userAgent ?? "";
  const browser = BROWSERS.find(([re]) => re.test(ua))?.[1] ?? "브라우저";
  const system = SYSTEMS.find(([re]) => re.test(ua))?.[1];
  return system ? `${browser} · ${system}` : browser;
}

export async function listConnections(db: AppDB, userId: string): Promise<ExtensionConnection[]> {
  const rows = await db
    .select()
    .from(extensionTokens)
    .where(eq(extensionTokens.userId, userId))
    .orderBy(desc(extensionTokens.createdAt));
  return rows.map(toConnection);
}

export async function issueToken(
  db: AppDB,
  userId: string,
  label: string,
): Promise<IssuedExtensionToken> {
  const token = generateSessionToken();
  const [row] = await db
    .insert(extensionTokens)
    .values({ id: crypto.randomUUID(), userId, tokenHash: await hashSessionToken(token), label })
    .returning();
  return { connection: toConnection(row!), token };
}

/** Returns whether a connection of this owner was removed. */
export async function revokeConnection(db: AppDB, userId: string, id: string): Promise<boolean> {
  const removed = await db
    .delete(extensionTokens)
    .where(and(eq(extensionTokens.id, id), eq(extensionTokens.userId, userId)))
    .returning({ id: extensionTokens.id });
  return removed.length > 0;
}

export interface ExtensionCaller {
  userId: string;
  connectionId: string;
}

export async function authenticateToken(db: AppDB, token: string): Promise<ExtensionCaller | null> {
  const [row] = await db
    .select()
    .from(extensionTokens)
    .where(eq(extensionTokens.tokenHash, await hashSessionToken(token)));
  if (!row) return null;

  const now = Date.now();
  if (!row.lastUsedAt || now - row.lastUsedAt.getTime() >= TOUCH_EVERY_MS) {
    await db
      .update(extensionTokens)
      .set({ lastUsedAt: new Date(now) })
      .where(eq(extensionTokens.id, row.id));
  }
  return { userId: row.userId, connectionId: row.id };
}
