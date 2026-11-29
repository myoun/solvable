import { Hono } from "hono";
import { validator } from "hono/validator";

import type { AppEnv } from "../app";
import { authenticateRequest, endSession, startSession } from "./middleware";
import { createOwner, hasOwner, verifyCredentials } from "./owner";

const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 1024;

function parsePassword(value: unknown): { password: string } | null {
  if (typeof value !== "object" || value === null) return null;
  const { password } = value as Record<string, unknown>;
  if (typeof password !== "string") return null;
  if (password.length === 0 || password.length > MAX_PASSWORD_LENGTH) return null;
  return { password };
}

const passwordBody = validator("json", (value, c) => {
  return parsePassword(value) ?? c.json({ error: "invalid_request" as const }, 400);
});

export const authRoutes = new Hono<AppEnv>()
  .get("/session", async (c) => {
    const session = await authenticateRequest(c);
    if (session) return c.json({ user: session.user }, 200);
    return c.json({ setupRequired: !(await hasOwner(c.env.db)) }, 401);
  })
  .post("/setup", passwordBody, async (c) => {
    const { password } = c.req.valid("json");
    if (password.length < MIN_PASSWORD_LENGTH) {
      return c.json({ error: "weak_password" as const }, 400);
    }

    const user = await createOwner(c.env.db, password);
    if (!user) return c.json({ error: "already_set_up" as const }, 409);

    await startSession(c, user.id);
    return c.json({ user }, 201);
  })
  .post("/session", passwordBody, async (c) => {
    const { password } = c.req.valid("json");
    const user = await verifyCredentials(c.env.db, password);
    if (!user) return c.json({ error: "invalid_credentials" as const }, 401);

    await startSession(c, user.id);
    return c.json({ user }, 200);
  })
  .delete("/session", async (c) => {
    await endSession(c);
    return c.body(null, 204);
  });
