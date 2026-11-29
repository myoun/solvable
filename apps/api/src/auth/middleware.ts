import type { Context } from "hono";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import { createMiddleware } from "hono/factory";
import type { SessionUser } from "@solvable/core";

import type { AppEnv } from "../app";
import { createSession, deleteSession, validateAndRenewSession, type ValidSession } from "./sessions";

const COOKIE_NAME = "session";
const COOKIE_PREFIX = "host";

function setSessionCookie<E extends AppEnv>(c: Context<E>, token: string, expiresAt: Date) {
  setCookie(c, COOKIE_NAME, token, {
    prefix: COOKIE_PREFIX,
    path: "/",
    secure: true,
    httpOnly: true,
    sameSite: "Lax",
    expires: expiresAt,
  });
}

export async function startSession(c: Context<AppEnv>, userId: string): Promise<void> {
  const { token, expiresAt } = await createSession(c.env.db, userId);
  setSessionCookie(c, token, expiresAt);
}

export async function endSession(c: Context<AppEnv>): Promise<void> {
  const token = getCookie(c, COOKIE_NAME, COOKIE_PREFIX);
  if (token) await deleteSession(c.env.db, token);
  deleteCookie(c, COOKIE_NAME, { prefix: COOKIE_PREFIX, path: "/", secure: true });
}

export async function authenticateRequest<E extends AppEnv>(c: Context<E>): Promise<ValidSession | null> {
  const token = getCookie(c, COOKIE_NAME, COOKIE_PREFIX);
  if (!token) return null;

  const session = await validateAndRenewSession(c.env.db, token);
  if (!session) {
    deleteCookie(c, COOKIE_NAME, { prefix: COOKIE_PREFIX, path: "/", secure: true });
    return null;
  }
  if (session.renewed) setSessionCookie(c, token, session.expiresAt);
  return session;
}

export const requireUser = createMiddleware<AppEnv & { Variables: { user: SessionUser } }>(
  async (c, next) => {
    const session = await authenticateRequest(c);
    if (!session) return c.json({ error: "unauthorized" as const }, 401);
    c.set("user", session.user);
    await next();
  },
);
