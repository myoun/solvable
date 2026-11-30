import { and, eq } from "drizzle-orm";
import type { CapturedStatement, JudgeProblem, ProblemCapture } from "@solvable/core";

import type { AppDB } from "../db/client";
import { problemStatements } from "../db/schema";

type Row = typeof problemStatements.$inferSelect;

function toStatement(row: Row): CapturedStatement {
  return {
    ...row.content,
    judge: row.judge,
    problemKey: row.problemKey,
    capturedAt: row.capturedAt.toISOString(),
  };
}

export async function saveStatement({
  db,
  userId,
  source,
  capture,
}: {
  db: AppDB;
  userId: string;
  source: JudgeProblem;
  capture: ProblemCapture;
}): Promise<CapturedStatement> {
  const capturedAt = new Date();
  const [row] = await db
    .insert(problemStatements)
    .values({
      userId,
      judge: source.judge,
      problemKey: source.problemKey,
      content: capture,
      capturedAt,
    })
    .onConflictDoUpdate({
      target: [problemStatements.userId, problemStatements.judge, problemStatements.problemKey],
      set: { content: capture, capturedAt },
    })
    .returning();
  return toStatement(row!);
}

export async function getStatement({
  db,
  userId,
  source,
}: {
  db: AppDB;
  userId: string;
  source: JudgeProblem;
}): Promise<CapturedStatement | null> {
  const [row] = await db
    .select()
    .from(problemStatements)
    .where(
      and(
        eq(problemStatements.userId, userId),
        eq(problemStatements.judge, source.judge),
        eq(problemStatements.problemKey, source.problemKey),
      ),
    );
  return row ? toStatement(row) : null;
}
