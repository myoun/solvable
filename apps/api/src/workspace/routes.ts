import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { parseWorkspaceDraft } from "@solvable/core";

import type { AppEnv } from "../app";
import { requireUser } from "../auth/middleware";
import { getSession, saveSession } from "./repository";

const MAX_BODY_BYTES = 8 * 1024 * 1024;

function problemIdOf(raw: string): number | null {
  const id = Number(raw);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

export const workspaceRoutes = new Hono<AppEnv>()
  .use("/workspace/*", requireUser)
  .get("/workspace/sessions/:problemId", async (c) => {
    const problemId = problemIdOf(c.req.param("problemId"));
    if (problemId === null) return c.json({ error: "invalid_problem" as const }, 400);
    return c.json({ session: await getSession(c.env.db, c.var.user.id, problemId) }, 200);
  })
  .put("/workspace/sessions/:problemId", bodyLimit({ maxSize: MAX_BODY_BYTES }), async (c) => {
    const problemId = problemIdOf(c.req.param("problemId"));
    if (problemId === null) return c.json({ error: "invalid_problem" as const }, 400);

    const body: unknown = await c.req.json().catch(() => null);
    const { version, ...rest } =
      typeof body === "object" && body !== null ? (body as Record<string, unknown>) : {};
    const draft = parseWorkspaceDraft(rest);
    const versionOk =
      version === null ||
      (typeof version === "number" && Number.isSafeInteger(version) && version >= 1);
    if (!draft || !versionOk) return c.json({ error: "invalid_request" as const }, 400);

    const result = await saveSession(
      c.env.db,
      c.var.user.id,
      problemId,
      draft,
      version as number | null,
    );
    if (result.status === "saved") {
      const { version: saved, updatedAt } = result.session;
      return c.json({ version: saved, updatedAt }, 200);
    }
    return c.json({ error: "conflict" as const, current: result.current }, 409);
  });
