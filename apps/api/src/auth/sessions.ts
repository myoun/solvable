import { and, eq, lte } from "drizzle-orm";
import type { SessionUser } from "@solvable/core";

import type { AppDB } from "../db/client";
import { sessions, users } from "../db/schema";
import { generateSessionToken, hashSessionToken } from "./token";

export const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const RENEW_BELOW_MS = SESSION_TTL_MS / 2;

export interface IssuedSession {
  token: string;
  expiresAt: Date;
}

export interface ValidSession {
  user: SessionUser;
  expiresAt: Date;
  renewed: boolean;
}

const expiryFromNow = () => new Date(Date.now() + SESSION_TTL_MS);

export async function createSession(db: AppDB, userId: string): Promise<IssuedSession> {
  const token = generateSessionToken();
  const expiresAt = expiryFromNow();
  await db
    .delete(sessions)
    .where(and(eq(sessions.userId, userId), lte(sessions.expiresAt, new Date())));
  await db.insert(sessions).values({ tokenHash: await hashSessionToken(token), userId, expiresAt });
  return { token, expiresAt };
}

export async function validateAndRenewSession(db: AppDB, token: string): Promise<ValidSession | null> {
  const tokenHash = await hashSessionToken(token);
  const [row] = await db
    .select({ id: users.id, username: users.username, expiresAt: sessions.expiresAt })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(eq(sessions.tokenHash, tokenHash));
  if (!row) return null;

  const { expiresAt, ...user } = row;
  const remaining = expiresAt.getTime() - Date.now();

  if (remaining <= 0) {
    await db.delete(sessions).where(eq(sessions.tokenHash, tokenHash));
    return null;
  }
  if (remaining >= RENEW_BELOW_MS) return { user, expiresAt, renewed: false };

  const renewedAt = expiryFromNow();
  await db.update(sessions).set({ expiresAt: renewedAt }).where(eq(sessions.tokenHash, tokenHash));
  return { user, expiresAt: renewedAt, renewed: true };
}

export async function deleteSession(db: AppDB, token: string): Promise<void> {
  await db.delete(sessions).where(eq(sessions.tokenHash, await hashSessionToken(token)));
}
