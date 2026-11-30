import { Hono } from "hono";
import { createMiddleware } from "hono/factory";

import type { AppEnv } from "../app";
import { requireUser } from "../auth/middleware";
import {
  authenticateToken,
  issueToken,
  labelFor,
  listConnections,
  revokeConnection,
  type ExtensionCaller,
} from "./connections";

const BEARER = /^Bearer ([A-Za-z0-9_-]{16,128})$/;

/** For calls from the extension itself, which hold a token instead of the session cookie. */
export const requireExtension = createMiddleware<
  AppEnv & { Variables: { caller: ExtensionCaller } }
>(async (c, next) => {
  const token = BEARER.exec(c.req.header("authorization") ?? "")?.[1];
  const caller = token ? await authenticateToken(c.env.db, token) : null;
  if (!caller) return c.json({ error: "unauthorized" as const }, 401);
  c.set("caller", caller);
  await next();
});

export const extensionRoutes = new Hono<AppEnv>()
  // Managed from Solvable's own pages.
  .get("/extension/connections", requireUser, async (c) => {
    return c.json({ connections: await listConnections(c.env.db, c.var.user.id) }, 200);
  })
  .post("/extension/connections", requireUser, async (c) => {
    const issued = await issueToken(c.env.db, c.var.user.id, labelFor(c.req.header("user-agent")));
    return c.json(issued, 201);
  })
  .delete("/extension/connections/:id", requireUser, async (c) => {
    const removed = await revokeConnection(c.env.db, c.var.user.id, c.req.param("id"));
    if (!removed) return c.json({ error: "not_found" as const }, 404);
    return c.body(null, 204);
  })
  // Called by the extension.
  .get("/extension/session", requireExtension, async (c) => {
    return c.json({ connectionId: c.var.caller.connectionId }, 200);
  })
  .delete("/extension/session", requireExtension, async (c) => {
    const { userId, connectionId } = c.var.caller;
    await revokeConnection(c.env.db, userId, connectionId);
    return c.body(null, 204);
  });
