import { describe, expect, test } from "bun:test";

import app, { type AppEnv } from "../app";
import { useTestDb } from "../test/db";
import { fakeSolvedacServer, testBindings } from "../test/solvedac";

const ctx = useTestDb();
const KEY = "/api/settings/explore.savedSearches";

const search = (id: string, name = id) => ({ id, name, q: "#dp", sort: "level", direction: "asc" });

async function harness() {
  const env: AppEnv["Bindings"] = await testBindings(ctx.db, fakeSolvedacServer().fetch);
  const send = (path: string, init: { method?: string; body?: unknown; cookie?: string } = {}) => {
    const method = init.method ?? "GET";
    const headers: Record<string, string> = {};
    if (method !== "GET") headers.origin = "http://localhost";
    if (init.body !== undefined) headers["content-type"] = "application/json";
    if (init.cookie) headers.cookie = init.cookie;
    return app.request(
      path,
      { method, headers, body: init.body === undefined ? undefined : JSON.stringify(init.body) },
      env,
    );
  };
  const setup = await send("/api/setup", { method: "POST", body: { password: "correct horse" } });
  const cookie = setup.headers
    .getSetCookie()
    .find((c) => c.startsWith("__Host-session="))!
    .split(";")[0]!;
  const put = (body: unknown, path = KEY) => send(path, { method: "PUT", body, cookie });
  const get = (path = KEY) => send(path, { cookie });
  return { send, put, get, cookie };
}

describe("settings routes", () => {
  test("a missing setting reads as null", async () => {
    const h = await harness();

    expect(await (await h.get()).json()).toEqual({ setting: null });
  });

  test("creates with version null, then updates against the stored version", async () => {
    const h = await harness();

    const created = await h.put({ value: [search("a")], version: null });
    expect(created.status).toBe(200);
    expect(await created.json()).toEqual({ version: 1 });

    const updated = await h.put({ value: [search("a"), search("b")], version: 1 });
    expect(await updated.json()).toEqual({ version: 2 });

    expect(await (await h.get()).json()).toEqual({
      setting: { value: [search("a"), search("b")], version: 2 },
    });
  });

  test("answers a stale write with 409 and the current value", async () => {
    const h = await harness();
    await h.put({ value: [search("a")], version: null });
    await h.put({ value: [search("b")], version: 1 });

    const stale = await h.put({ value: [search("c")], version: 1 });

    expect(stale.status).toBe(409);
    expect(await stale.json()).toEqual({
      error: "conflict",
      current: { value: [search("b")], version: 2 },
    });
  });

  test("answers a second create with 409", async () => {
    const h = await harness();
    await h.put({ value: [], version: null });

    expect((await h.put({ value: [search("a")], version: null })).status).toBe(409);
  });

  test("trims names on the way in", async () => {
    const h = await harness();
    await h.put({ value: [search("a", "  골드 DP  ")], version: null });

    const { setting } = (await (await h.get()).json()) as {
      setting: { value: { name: string }[] };
    };

    expect(setting.value[0]!.name).toBe("골드 DP");
  });

  test.each([
    ["not an array", { a: 1 }],
    ["a blank name", [search("a", "   ")]],
    ["an unknown sort", [{ ...search("a"), sort: "shuffle" }]],
    ["an unknown direction", [{ ...search("a"), direction: "up" }]],
    ["duplicate ids", [search("a"), search("a")]],
    ["too many entries", Array.from({ length: 51 }, (_, i) => search(String(i)))],
  ])("rejects %s", async (_, value) => {
    const h = await harness();

    const res = await h.put({ value, version: null });

    expect(res.status).toBe(400);
    expect(await (await h.get()).json()).toEqual({ setting: null });
  });

  test.each([0, 1.5, "1", undefined])("rejects version %p", async (version) => {
    const h = await harness();

    expect((await h.put({ value: [], version })).status).toBe(400);
  });

  test("refuses keys outside the registry", async () => {
    const h = await harness();

    expect((await h.get("/api/settings/anything")).status).toBe(404);
    expect((await h.put({ value: 1, version: null }, "/api/settings/anything")).status).toBe(404);
  });

  test("requires a session", async () => {
    const h = await harness();

    expect((await h.send(KEY)).status).toBe(401);
  });
});
