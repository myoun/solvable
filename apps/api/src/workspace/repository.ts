import { and, eq, sql } from "drizzle-orm";
import type { WorkspaceDraft, WorkspaceSession, WorkspaceTest } from "@solvable/core";

import type { AppDB } from "../db/client";
import { workspaceSessions } from "../db/schema";

type Row = typeof workspaceSessions.$inferSelect;

const toSession = (row: Row): WorkspaceSession => ({
  problemId: row.problemId,
  code: row.code,
  memo: row.memo,
  tests: row.tests as WorkspaceTest[],
  version: row.version,
  updatedAt: row.updatedAt.toISOString(),
});

export type SaveSessionResult =
  | { status: "saved"; session: WorkspaceSession }
  | { status: "conflict"; current: WorkspaceSession | null };

export async function getSession(
  db: AppDB,
  userId: string,
  problemId: number,
): Promise<WorkspaceSession | null> {
  const [row] = await db
    .select()
    .from(workspaceSessions)
    .where(and(eq(workspaceSessions.userId, userId), eq(workspaceSessions.problemId, problemId)));
  return row ? toSession(row) : null;
}

/**
 * Saves a draft over the version the client last saw: `null` creates the session,
 * a number must match the stored version. Otherwise another device saved first and
 * the caller gets the stored session back to resolve against.
 */
export async function saveSession(
  db: AppDB,
  userId: string,
  problemId: number,
  draft: WorkspaceDraft,
  expectedVersion: number | null,
): Promise<SaveSessionResult> {
  const [row] =
    expectedVersion === null
      ? await db
          .insert(workspaceSessions)
          .values({ userId, problemId, ...draft })
          .onConflictDoNothing()
          .returning()
      : await db
          .update(workspaceSessions)
          .set({ ...draft, version: sql`${workspaceSessions.version} + 1`, updatedAt: new Date() })
          .where(
            and(
              eq(workspaceSessions.userId, userId),
              eq(workspaceSessions.problemId, problemId),
              eq(workspaceSessions.version, expectedVersion),
            ),
          )
          .returning();

  if (row) return { status: "saved", session: toSession(row) };
  return { status: "conflict", current: await getSession(db, userId, problemId) };
}
