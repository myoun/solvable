import { and, eq, isNull, lte, or } from "drizzle-orm";
import type { SolvedacLinkStatus } from "@solvable/core";
import { SolvedacOAuthError, type SolvedacClient, type TokenSet } from "@solvable/solvedac";

import type { AppDB } from "../db/client";
import { solvedacLinks } from "../db/schema";
import type { TokenCipher } from "./cipher";

const ACCESS_SKEW_MS = 60_000;
const REFRESH_LOCK_MS = 30_000;
const LOCK_POLL_MS = 200;
const MAX_LOCK_POLLS = REFRESH_LOCK_MS / LOCK_POLL_MS;

export interface LinkDeps {
  db: AppDB;
  cipher: TokenCipher;
  solvedac: Pick<SolvedacClient, "exchangeCode" | "me" | "refresh" | "revoke">;
}

const accessContext = (userId: string) => `${userId}:access`;
const refreshContext = (userId: string) => `${userId}:refresh`;
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function sealTokens({ cipher }: LinkDeps, userId: string, tokens: TokenSet) {
  return {
    scope: tokens.scopes.join(" "),
    accessToken: await cipher.encrypt(tokens.accessToken, accessContext(userId)),
    accessExpiresAt: tokens.accessExpiresAt,
    refreshToken: await cipher.encrypt(tokens.refreshToken, refreshContext(userId)),
    refreshExpiresAt: tokens.refreshExpiresAt,
    refreshLockUntil: null,
    updatedAt: new Date(),
  };
}

export async function linkWithCode(
  deps: LinkDeps,
  userId: string,
  grant: { code: string; redirectUri: string; codeVerifier: string },
): Promise<SolvedacLinkStatus> {
  const tokens = await deps.solvedac.exchangeCode(grant);
  const { id: solvedacId, handle } = await deps.solvedac.me(tokens.accessToken);
  const sealed = await sealTokens(deps, userId, tokens);

  await deps.db
    .insert(solvedacLinks)
    .values({ userId, solvedacId, handle, ...sealed })
    .onConflictDoUpdate({ target: solvedacLinks.userId, set: { solvedacId, handle, ...sealed } });

  return { solvedacId, handle, scopes: tokens.scopes };
}

export async function getLinkStatus(db: AppDB, userId: string): Promise<SolvedacLinkStatus | null> {
  const [row] = await db
    .select({
      solvedacId: solvedacLinks.solvedacId,
      handle: solvedacLinks.handle,
      scope: solvedacLinks.scope,
    })
    .from(solvedacLinks)
    .where(eq(solvedacLinks.userId, userId));
  if (!row) return null;
  return { solvedacId: row.solvedacId, handle: row.handle, scopes: row.scope.split(" ") };
}

export async function getAccessToken(deps: LinkDeps, userId: string): Promise<string | null> {
  const { db, cipher } = deps;

  for (let poll = 0; poll <= MAX_LOCK_POLLS; poll++) {
    const [row] = await db.select().from(solvedacLinks).where(eq(solvedacLinks.userId, userId));
    if (!row) return null;

    const now = Date.now();
    if (row.accessExpiresAt.getTime() - now > ACCESS_SKEW_MS) {
      return cipher.decrypt(row.accessToken, accessContext(userId));
    }

    const sameRow = and(
      eq(solvedacLinks.userId, userId),
      eq(solvedacLinks.accessToken, row.accessToken),
    );

    if (row.refreshExpiresAt.getTime() <= now) {
      await db.delete(solvedacLinks).where(sameRow);
      return null;
    }

    const [locked] = await db
      .update(solvedacLinks)
      .set({ refreshLockUntil: new Date(now + REFRESH_LOCK_MS) })
      .where(
        and(
          sameRow,
          or(
            isNull(solvedacLinks.refreshLockUntil),
            lte(solvedacLinks.refreshLockUntil, new Date(now)),
          ),
        ),
      )
      .returning({ userId: solvedacLinks.userId });

    if (!locked) {
      await sleep(LOCK_POLL_MS);
      continue;
    }

    let tokens: TokenSet;
    try {
      tokens = await deps.solvedac.refresh(
        await cipher.decrypt(row.refreshToken, refreshContext(userId)),
      );
    } catch (error) {
      if (error instanceof SolvedacOAuthError && error.code === "invalid_grant") {
        await db.delete(solvedacLinks).where(sameRow);
        return null;
      }
      await db.update(solvedacLinks).set({ refreshLockUntil: null }).where(sameRow);
      throw error;
    }

    await db
      .update(solvedacLinks)
      .set(await sealTokens(deps, userId, tokens))
      .where(sameRow);
    return tokens.accessToken;
  }

  throw new Error("Timed out waiting for another solved.ac token refresh");
}

/** For a grant solved.ac already ended (the owner disconnected the app there): nothing to revoke. */
export async function forgetLink(db: AppDB, userId: string): Promise<void> {
  await db.delete(solvedacLinks).where(eq(solvedacLinks.userId, userId));
}

export async function unlink(deps: LinkDeps, userId: string): Promise<{ revoked: boolean }> {
  const { db, cipher } = deps;
  const [row] = await db
    .select({ refreshToken: solvedacLinks.refreshToken })
    .from(solvedacLinks)
    .where(eq(solvedacLinks.userId, userId));
  if (!row) return { revoked: true };

  let revoked = true;
  try {
    await deps.solvedac.revoke(await cipher.decrypt(row.refreshToken, refreshContext(userId)));
  } catch {
    revoked = false;
  }
  await db.delete(solvedacLinks).where(eq(solvedacLinks.userId, userId));
  return { revoked };
}
