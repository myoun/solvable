import { afterEach, describe, expect, setSystemTime, test } from "bun:test";
import { Hono } from "hono";

import app, { type AppEnv } from "../app";
import { sessions } from "../db/schema";
import { useTestDb } from "../test/db";
import { requireUser } from "./middleware";
import { SESSION_TTL_MS } from "./sessions";

const ctx = useTestDb();
const OWNER = { username: "owner", password: "correct horse" };

afterEach(() => {
  setSystemTime();
});

const SAME_ORIGIN = "http://localhost";

function call(
  path: string,
  init: { method?: string; body?: unknown; cookie?: string; origin?: string } = {},
) {
  const method = init.method ?? "GET";
  const headers = new Headers();
  if (method !== "GET") headers.set("origin", init.origin ?? SAME_ORIGIN);
  if (init.body !== undefined) headers.set("content-type", "application/json");
  if (init.cookie) headers.set("cookie", init.cookie);
  return app.request(
    path,
    {
      method,
      headers,
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
    },
    { db: ctx.db },
  );
}

function sessionCookie(res: Response): string | undefined {
  return res.headers.getSetCookie().find((c) => c.startsWith("__Host-session="));
}

function cookieHeader(res: Response): string {
  const setCookie = sessionCookie(res);
  if (!setCookie) throw new Error("response did not set a session cookie");
  return setCookie.split(";")[0]!;
}

async function setUp() {
  const res = await call("/api/setup", { method: "POST", body: OWNER });
  expect(res.status).toBe(201);
  return cookieHeader(res);
}

describe("GET /api/session", () => {
  test("reports that setup is required before an owner exists", async () => {
    const res = await call("/api/session");

    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({ setupRequired: true });
  });

  test("reports no setup required once an owner exists", async () => {
    await setUp();

    const res = await call("/api/session");

    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({ setupRequired: false });
  });

  test("clears a cookie whose session no longer exists", async () => {
    const res = await call("/api/session", { cookie: "__Host-session=stale" });

    expect(res.status).toBe(401);
    expect(sessionCookie(res)).toContain("Max-Age=0");
  });

  test("re-issues the cookie only when the session is renewed", async () => {
    setSystemTime(new Date("2026-01-01T00:00:00Z"));
    const cookie = await setUp();

    const early = await call("/api/session", { cookie });
    expect(early.status).toBe(200);
    expect(sessionCookie(early)).toBeUndefined();

    setSystemTime(new Date(Date.now() + SESSION_TTL_MS / 2 + 1));
    const late = await call("/api/session", { cookie });
    expect(late.status).toBe(200);
    expect(sessionCookie(late)).toContain(
      `Expires=${new Date(Date.now() + SESSION_TTL_MS).toUTCString()}`,
    );
  });
});

describe("POST /api/setup", () => {
  test("creates the owner and signs them in with a hardened cookie", async () => {
    const res = await call("/api/setup", { method: "POST", body: OWNER });

    expect(res.status).toBe(201);
    expect(await res.json()).toMatchObject({ user: { username: "owner" } });
    const setCookie = sessionCookie(res)!;
    for (const attr of ["HttpOnly", "Secure", "SameSite=Lax", "Path=/"]) {
      expect(setCookie).toContain(attr);
    }

    const me = await call("/api/session", { cookie: cookieHeader(res) });
    expect(me.status).toBe(200);
    expect(await me.json()).toMatchObject({ user: { username: "owner" } });
  });

  test("refuses a second setup without signing anyone in", async () => {
    await setUp();

    const res = await call("/api/setup", {
      method: "POST",
      body: { username: "intruder", password: "long enough" },
    });

    expect(res.status).toBe(409);
    expect(await res.json()).toEqual({ error: "already_set_up" });
    expect(sessionCookie(res)).toBeUndefined();
  });

  test("lets exactly one of two concurrent setups win", async () => {
    const results = await Promise.all([
      call("/api/setup", { method: "POST", body: { username: "a", password: "password-a" } }),
      call("/api/setup", { method: "POST", body: { username: "b", password: "password-b" } }),
    ]);

    expect(results.map((r) => r.status).sort()).toEqual([201, 409]);
  });

  test("rejects a password shorter than 8 characters", async () => {
    const res = await call("/api/setup", { method: "POST", body: { username: "owner", password: "1234567" } });

    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "weak_password" });
    expect((await call("/api/session")).status).toBe(401);
  });

  test.each([
    {},
    { username: "owner" },
    { username: "", password: "long enough" },
    { username: 1, password: "long enough" },
    { username: "x".repeat(65), password: "long enough" },
    { username: "owner", password: "x".repeat(1025) },
  ])("rejects malformed credentials %p", async (body) => {
    const res = await call("/api/setup", { method: "POST", body });

    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "invalid_request" });
  });
});

describe("POST /api/session", () => {
  test("signs in with the owner's credentials", async () => {
    await setUp();

    const res = await call("/api/session", { method: "POST", body: OWNER });

    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ user: { username: "owner" } });
    expect((await call("/api/session", { cookie: cookieHeader(res) })).status).toBe(200);
  });

  test("gives the same answer for a wrong password and an unknown user", async () => {
    await setUp();

    const wrongPassword = await call("/api/session", {
      method: "POST",
      body: { username: "owner", password: "wrong password" },
    });
    const unknownUser = await call("/api/session", {
      method: "POST",
      body: { username: "nobody", password: OWNER.password },
    });

    for (const res of [wrongPassword, unknownUser]) {
      expect(res.status).toBe(401);
      expect(await res.json()).toEqual({ error: "invalid_credentials" });
      expect(sessionCookie(res)).toBeUndefined();
    }
  });
});

describe("DELETE /api/session", () => {
  test("ends the session and clears the cookie", async () => {
    const cookie = await setUp();

    const res = await call("/api/session", { method: "DELETE", cookie });

    expect(res.status).toBe(204);
    expect(sessionCookie(res)).toContain("Max-Age=0");
    expect((await call("/api/session", { cookie })).status).toBe(401);
    expect(await ctx.db.select().from(sessions)).toHaveLength(0);
  });

  test("succeeds without a session", async () => {
    expect((await call("/api/session", { method: "DELETE" })).status).toBe(204);
  });
});

describe("CSRF", () => {
  test("rejects a cross-origin form post", async () => {
    await setUp();

    const res = await app.request(
      "/api/session",
      {
        method: "POST",
        headers: {
          "content-type": "application/x-www-form-urlencoded",
          origin: "https://evil.example",
        },
        body: "username=owner&password=correct+horse",
      },
      { db: ctx.db },
    );

    expect(res.status).toBe(403);
    expect(sessionCookie(res)).toBeUndefined();
  });

  test("rejects a cross-origin logout, keeping the session", async () => {
    const cookie = await setUp();

    const res = await call("/api/session", { method: "DELETE", cookie, origin: "https://evil.example" });

    expect(res.status).toBe(403);
    expect((await call("/api/session", { cookie })).status).toBe(200);
  });
});

describe("requireUser", () => {
  const guarded = new Hono<AppEnv>()
    .use(requireUser)
    .get("/whoami", (c) => c.json(c.var.user));

  test("rejects a request without a session", async () => {
    const res = await guarded.request("/whoami", {}, { db: ctx.db });

    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({ error: "unauthorized" });
  });

  test("exposes the signed-in user to the handler", async () => {
    const cookie = await setUp();

    const res = await guarded.request("/whoami", { headers: { cookie } }, { db: ctx.db });

    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ username: "owner" });
  });
});
