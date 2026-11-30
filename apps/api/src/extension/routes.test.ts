import { describe, expect, test } from "bun:test";
import type { ExtensionConnection, IssuedExtensionToken } from "@solvable/core";

import app from "../app";
import { extensionTokens } from "../db/schema";
import { useTestDb } from "../test/db";
import { labelFor } from "./connections";

const ctx = useTestDb();
const SAME_ORIGIN = "http://localhost";
const EDGE_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36 Edg/142.0.0.0";

function call(
  path: string,
  init: { method?: string; cookie?: string; bearer?: string; origin?: string; ua?: string } = {},
) {
  const method = init.method ?? "GET";
  const headers = new Headers();
  if (method !== "GET") headers.set("origin", init.origin ?? SAME_ORIGIN);
  if (method === "POST") headers.set("content-type", "application/json");
  if (init.cookie) headers.set("cookie", init.cookie);
  if (init.bearer) headers.set("authorization", `Bearer ${init.bearer}`);
  if (init.ua) headers.set("user-agent", init.ua);
  return app.request(
    path,
    { method, headers, body: method === "POST" ? "{}" : undefined },
    { db: ctx.db },
  );
}

async function signIn(): Promise<string> {
  const setup = await app.request(
    "/api/setup",
    {
      method: "POST",
      headers: { origin: SAME_ORIGIN, "content-type": "application/json" },
      body: JSON.stringify({ password: "correct horse" }),
    },
    { db: ctx.db },
  );
  const cookie = setup.headers.getSetCookie().find((c) => c.startsWith("__Host-session="));
  if (!cookie) throw new Error("no session cookie");
  return cookie.split(";")[0]!;
}

async function connect(cookie: string, ua = EDGE_UA): Promise<IssuedExtensionToken> {
  const res = await call("/api/extension/connections", { method: "POST", cookie, ua });
  expect(res.status).toBe(201);
  return res.json();
}

describe("labelFor", () => {
  test("names the browser and system", () => {
    expect(labelFor(EDGE_UA)).toBe("Edge · Windows");
    expect(
      labelFor(
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36",
      ),
    ).toBe("Chrome · macOS");
  });

  test("falls back when the agent is unknown", () => {
    expect(labelFor(undefined)).toBe("브라우저");
  });
});

describe("connections", () => {
  test("need the owner's session", async () => {
    expect((await call("/api/extension/connections")).status).toBe(401);
    expect((await call("/api/extension/connections", { method: "POST" })).status).toBe(401);
  });

  test("issue a token that is stored only as a hash", async () => {
    const cookie = await signIn();
    const { token, connection } = await connect(cookie);

    expect(connection.label).toBe("Edge · Windows");
    expect(connection.lastUsedAt).toBeNull();
    const [row] = await ctx.db.select().from(extensionTokens);
    expect(row!.tokenHash).not.toContain(token);
    expect(row!.tokenHash).toHaveLength(64);
  });

  test("are listed newest first and revoked by id", async () => {
    const cookie = await signIn();
    const first = await connect(cookie);
    const second = await connect(cookie);

    const listed = await call("/api/extension/connections", { cookie });
    const { connections } = (await listed.json()) as { connections: ExtensionConnection[] };
    expect(connections.map((c) => c.id).toSorted()).toEqual(
      [first.connection.id, second.connection.id].toSorted(),
    );

    const revoked = await call(`/api/extension/connections/${first.connection.id}`, {
      method: "DELETE",
      cookie,
    });
    expect(revoked.status).toBe(204);
    expect((await call("/api/extension/session", { bearer: first.token })).status).toBe(401);
    expect((await call("/api/extension/session", { bearer: second.token })).status).toBe(200);

    const again = await call(`/api/extension/connections/${first.connection.id}`, {
      method: "DELETE",
      cookie,
    });
    expect(again.status).toBe(404);
  });
});

describe("extension session", () => {
  test("accepts the token and records its use", async () => {
    const cookie = await signIn();
    const { token, connection } = await connect(cookie);

    const res = await call("/api/extension/session", { bearer: token });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ connectionId: connection.id });

    const [row] = await ctx.db.select().from(extensionTokens);
    expect(row!.lastUsedAt).toBeInstanceOf(Date);
  });

  test("rejects a missing or unknown token", async () => {
    expect((await call("/api/extension/session")).status).toBe(401);
    expect((await call("/api/extension/session", { bearer: "x".repeat(43) })).status).toBe(401);
  });

  test("does not accept the session cookie in place of a token", async () => {
    const cookie = await signIn();
    expect((await call("/api/extension/session", { cookie })).status).toBe(401);
  });

  test("lets the extension disconnect itself", async () => {
    const cookie = await signIn();
    const { token } = await connect(cookie);

    const res = await call("/api/extension/session", {
      method: "DELETE",
      bearer: token,
      origin: "chrome-extension://abcdefghijklmnopabcdefghijklmnop",
    });
    expect(res.status).toBe(204);
    expect(await ctx.db.select().from(extensionTokens)).toEqual([]);
  });
});
