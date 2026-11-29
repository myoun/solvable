import { Hono } from "hono";
import { validator } from "hono/validator";

import type { AppEnv } from "../app";
import { authenticateRequest, endSession, startSession } from "./middleware";
import { createOwner, hasOwner, verifyCredentials } from "./owner";

const MAX_USERNAME_LENGTH = 64;
const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 1024;

interface Credentials {
  username: string;
  password: string;
}

function parseCredentials(value: unknown): Credentials | null {
  if (typeof value !== "object" || value === null) return null;
  const { username, password } = value as Record<string, unknown>;
  if (typeof username !== "string" || typeof password !== "string") return null;
  if (username.length === 0 || username.length > MAX_USERNAME_LENGTH) return null;
  if (password.length === 0 || password.length > MAX_PASSWORD_LENGTH) return null;
  return { username, password };
}

const credentials = validator("json", (value, c) => {
  return parseCredentials(value) ?? c.json({ error: "invalid_request" as const }, 400);
});

export const authRoutes = new Hono<AppEnv>()
  .get("/session", async (c) => {
    const session = await authenticateRequest(c);
    if (session) return c.json({ user: session.user }, 200);
    return c.json({ setupRequired: !(await hasOwner(c.env.db)) }, 401);
  })
  .post("/setup", credentials, async (c) => {
    const { username, password } = c.req.valid("json");
    if (password.length < MIN_PASSWORD_LENGTH) {
      return c.json({ error: "weak_password" as const }, 400);
    }

    const user = await createOwner(c.env.db, username, password);
    if (!user) return c.json({ error: "already_set_up" as const }, 409);

    await startSession(c, user.id);
    return c.json({ user }, 201);
  })
  .post("/session", credentials, async (c) => {
    const { username, password } = c.req.valid("json");
    const user = await verifyCredentials(c.env.db, username, password);
    if (!user) return c.json({ error: "invalid_credentials" as const }, 401);

    await startSession(c, user.id);
    return c.json({ user }, 200);
  })
  .delete("/session", async (c) => {
    await endSession(c);
    return c.body(null, 204);
  });
