import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { parseJudgeProblem, parseProblemCapture } from "@solvable/core";

import type { AppEnv } from "../app";
import { requireUser } from "../auth/middleware";
import { requireExtension } from "../extension/routes";
import { getStatement, saveStatement } from "./repository";
import { sanitizeCapture } from "./sanitize";

export const captureRoutes = new Hono<AppEnv>()
  .post(
    "/extension/captures",
    requireExtension,
    bodyLimit({ maxSize: 4 * 1024 * 1024 }),
    async (c) => {
      const body: unknown = await c.req.json().catch(() => null);
      const capture = parseProblemCapture(body);
      const source = capture ? parseJudgeProblem(capture.sourceUrl) : null;
      if (!capture || !source) return c.json({ error: "invalid_capture" as const }, 400);
      const cleaned = sanitizeCapture(capture);
      if (!cleaned.sections.some((section) => section.html.trim()))
        return c.json({ error: "empty_capture" as const }, 400);
      const statement = await saveStatement({
        db: c.env.db,
        userId: c.var.caller.userId,
        source,
        capture: cleaned,
      });
      return c.json({ statement }, 200);
    },
  )
  .get("/statements", requireUser, async (c) => {
    const source = parseJudgeProblem(c.req.query("sourceUrl") ?? "");
    if (!source) return c.json({ error: "invalid_source" as const }, 400);
    const statement = await getStatement({ db: c.env.db, userId: c.var.user.id, source });
    return c.json({ statement }, 200);
  });
