import { describe, expect, test } from "bun:test";
import type { WorkspaceSession } from "@solvable/core";

import app, { type AppEnv } from "../app";
import { useTestDb } from "../test/db";
import { fakeSolvedacServer, testBindings } from "../test/solvedac";

const ctx = useTestDb();
const PATH = "/api/workspace/sessions/1000";

const draft = (code = "print(1)") => ({
  code,
  memo: "메모",
  tests: [{ id: "t1", input: "1 2\n", expected: "3\n" }],
});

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
  return {
    get: (path = PATH) => send(path, { cookie }),
    put: (body: unknown, path = PATH) => send(path, { method: "PUT", body, cookie }),
    anonymous: send,
  };
}

describe("workspace sessions", () => {
  test("need the owner's session", async () => {
    const h = await harness();
    expect((await h.anonymous(PATH)).status).toBe(401);
    expect(
      (await h.anonymous(PATH, { method: "PUT", body: { ...draft(), version: null } })).status,
    ).toBe(401);
  });

  test("start empty, are created with version null, then read back", async () => {
    const h = await harness();
    expect(await (await h.get()).json()).toEqual({ session: null });

    const created = await h.put({ ...draft(), version: null });
    expect(created.status).toBe(200);
    expect((await created.json()).version).toBe(1);

    const { session } = (await (await h.get()).json()) as { session: WorkspaceSession };
    expect(session).toMatchObject({ problemId: 1000, ...draft(), version: 1 });
  });

  test("save over the version the client saw and refuse a stale one", async () => {
    const h = await harness();
    await h.put({ ...draft("a"), version: null });

    const saved = await h.put({ ...draft("b"), version: 1 });
    expect((await saved.json()).version).toBe(2);

    const stale = await h.put({ ...draft("c"), version: 1 });
    expect(stale.status).toBe(409);
    const { current } = (await stale.json()) as { current: WorkspaceSession };
    expect(current).toMatchObject({ code: "b", version: 2 });

    const twice = await h.put({ ...draft("d"), version: null });
    expect(twice.status).toBe(409);
  });

  test("keep each problem apart", async () => {
    const h = await harness();
    await h.put({ ...draft("a"), version: null });
    expect(await (await h.get("/api/workspace/sessions/1001")).json()).toEqual({ session: null });
  });

  test.each([
    ["a missing version", { ...draft() }],
    ["a bad version", { ...draft(), version: 0 }],
    ["a missing field", { code: "x", tests: [], version: null }],
    [
      "duplicate test ids",
      {
        ...draft(),
        tests: [
          { id: "a", input: "", expected: "" },
          { id: "a", input: "", expected: "" },
        ],
        version: null,
      },
    ],
    ["code that is too long", { ...draft("x".repeat(256 * 1024 + 1)), version: null }],
  ])("reject %s", async (_, body) => {
    const h = await harness();
    expect((await h.put(body)).status).toBe(400);
  });

  test("reject a problem id that is not a positive integer", async () => {
    const h = await harness();
    expect((await h.get("/api/workspace/sessions/abc")).status).toBe(400);
    expect((await h.put({ ...draft(), version: null }, "/api/workspace/sessions/0")).status).toBe(
      400,
    );
  });
});
