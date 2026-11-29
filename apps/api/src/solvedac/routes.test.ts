import { describe, expect, test } from "bun:test";
import { codeChallengeFor } from "@solvable/solvedac";

import app, { type AppEnv } from "../app";
import { solvedacLinks } from "../db/schema";
import { useTestDb } from "../test/db";
import { fakeSolvedacServer, TEST_REDIRECT_URI, testBindings } from "../test/solvedac";

const ctx = useTestDb();

async function harness(overrides?: Parameters<typeof fakeSolvedacServer>[0]) {
  const server = fakeSolvedacServer(overrides);
  const env: AppEnv["Bindings"] = await testBindings(ctx.db, server.fetch);

  const call = (
    path: string,
    init: { method?: string; body?: unknown; cookies?: string[] } = {},
  ) => {
    const method = init.method ?? "GET";
    const headers = new Headers();
    if (method !== "GET") headers.set("origin", "http://localhost");
    if (init.body !== undefined) headers.set("content-type", "application/json");
    if (init.cookies?.length) headers.set("cookie", init.cookies.join("; "));
    return app.request(
      path,
      { method, headers, body: init.body === undefined ? undefined : JSON.stringify(init.body) },
      env,
    );
  };

  const setup = await call("/api/setup", { method: "POST", body: { password: "correct horse" } });
  const session = cookieFrom(setup, "__Host-session")!;

  return { server, call, session };
}

function setCookieFor(res: Response, name: string): string | undefined {
  return res.headers.getSetCookie().find((c) => c.startsWith(`${name}=`));
}

function cookieFrom(res: Response, name: string): string | undefined {
  return setCookieFor(res, name)?.split(";")[0];
}

async function startAuthorize(h: Awaited<ReturnType<typeof harness>>) {
  const res = await h.call("/api/solvedac/authorize", { cookies: [h.session] });
  const url = new URL(res.headers.get("location")!);
  return { res, url, oauthCookie: cookieFrom(res, "__Host-solvedac-oauth")! };
}

describe("GET /api/solvedac/authorize", () => {
  test("redirects to solved.ac with PKCE and every scope", async () => {
    const h = await harness();

    const { res, url } = await startAuthorize(h);

    expect(res.status).toBe(302);
    expect(url.origin + url.pathname).toBe("https://solved.ac/oauth/authorize");
    expect(url.searchParams.get("redirect_uri")).toBe(TEST_REDIRECT_URI);
    expect(url.searchParams.get("scope")).toBe(
      "profile solves bookmarks bookmarks.write offline.access",
    );
    expect(url.searchParams.get("code_challenge_method")).toBe("S256");
  });

  test("keeps state and verifier in a short-lived hardened cookie", async () => {
    const h = await harness();

    const { res, url } = await startAuthorize(h);

    const setCookie = setCookieFor(res, "__Host-solvedac-oauth")!;
    for (const attr of ["HttpOnly", "Secure", "SameSite=Lax", "Path=/", "Max-Age=600"]) {
      expect(setCookie).toContain(attr);
    }
    const [state, verifier] = setCookie.split(";")[0]!.split("=")[1]!.split(".");
    expect(state).toBe(url.searchParams.get("state")!);
    expect(url.searchParams.get("code_challenge")).toBe(await codeChallengeFor(verifier!));
  });

  test("sends a signed-out visitor back without starting a flow", async () => {
    const h = await harness();

    const res = await h.call("/api/solvedac/authorize");

    expect(res.headers.get("location")).toBe("/onboarding?solvedac=signed_out");
    expect(setCookieFor(res, "__Host-solvedac-oauth")).toBeUndefined();
  });
});

describe("GET /api/solvedac/callback", () => {
  test("links the account with the verifier from the authorize step", async () => {
    const h = await harness();
    const { url, oauthCookie } = await startAuthorize(h);

    const res = await h.call(
      `/api/solvedac/callback?code=the-code&state=${url.searchParams.get("state")}`,
      { cookies: [h.session, oauthCookie] },
    );

    expect(res.headers.get("location")).toBe("/onboarding?solvedac=linked");
    expect(setCookieFor(res, "__Host-solvedac-oauth")).toContain("Max-Age=0");

    const [tokenRequest] = h.server.requestsTo("POST", "/api/v4/oauth/token");
    const form = new URLSearchParams(await tokenRequest!.text());
    expect(form.get("code")).toBe("the-code");
    expect(form.get("redirect_uri")).toBe(TEST_REDIRECT_URI);
    expect(await codeChallengeFor(form.get("code_verifier")!)).toBe(
      url.searchParams.get("code_challenge")!,
    );

    const status = await h.call("/api/solvedac", { cookies: [h.session] });
    expect(await status.json()).toEqual({
      link: {
        solvedacId: 42,
        handle: "owner",
        scopes: ["profile", "solves", "bookmarks", "bookmarks.write", "offline.access"],
      },
    });
  });

  test("rejects a state that does not match the cookie, without calling solved.ac", async () => {
    const h = await harness();
    const { oauthCookie } = await startAuthorize(h);

    const res = await h.call("/api/solvedac/callback?code=c&state=forged", {
      cookies: [h.session, oauthCookie],
    });

    expect(res.headers.get("location")).toBe("/onboarding?solvedac=invalid_state");
    expect(h.server.requests).toHaveLength(0);
  });

  test("rejects a callback with no authorize cookie", async () => {
    const h = await harness();
    const { url } = await startAuthorize(h);

    const res = await h.call(
      `/api/solvedac/callback?code=c&state=${url.searchParams.get("state")}`,
      { cookies: [h.session] },
    );

    expect(res.headers.get("location")).toBe("/onboarding?solvedac=invalid_state");
    expect(h.server.requests).toHaveLength(0);
  });

  test("reports a denied consent", async () => {
    const h = await harness();
    const { url, oauthCookie } = await startAuthorize(h);

    const res = await h.call(
      `/api/solvedac/callback?error=access_denied&state=${url.searchParams.get("state")}`,
      { cookies: [h.session, oauthCookie] },
    );

    expect(res.headers.get("location")).toBe("/onboarding?solvedac=denied");
  });

  test.each([
    [
      "a rejected code",
      {
        "POST /api/v4/oauth/token": () =>
          Response.json({ error: "invalid_grant" }, { status: 400 }),
      },
    ],
    [
      "a token response without offline.access",
      {
        "POST /api/v4/oauth/token": () =>
          Response.json({
            access_token: "a",
            token_type: "Bearer",
            expires_in: 3600,
            scope: "profile",
          }),
      },
    ],
    [
      "a failing /me",
      {
        "GET /api/v4/me": () =>
          Response.json({ error: { code: "INTERNAL", message: "x" } }, { status: 500 }),
      },
    ],
  ])("reports %s as failed and stores nothing", async (_, overrides) => {
    const h = await harness(overrides);
    const { url, oauthCookie } = await startAuthorize(h);

    const res = await h.call(
      `/api/solvedac/callback?code=c&state=${url.searchParams.get("state")}`,
      { cookies: [h.session, oauthCookie] },
    );

    expect(res.headers.get("location")).toBe("/onboarding?solvedac=failed");
    expect(await ctx.db.select().from(solvedacLinks)).toHaveLength(0);
  });

  test("sends a signed-out visitor back and still clears the authorize cookie", async () => {
    const h = await harness();
    const { url, oauthCookie } = await startAuthorize(h);

    const res = await h.call(
      `/api/solvedac/callback?code=c&state=${url.searchParams.get("state")}`,
      { cookies: [oauthCookie] },
    );

    expect(res.headers.get("location")).toBe("/onboarding?solvedac=signed_out");
    expect(setCookieFor(res, "__Host-solvedac-oauth")).toContain("Max-Age=0");
    expect(h.server.requests).toHaveLength(0);
  });
});

describe("GET /api/solvedac", () => {
  test("is null before linking", async () => {
    const h = await harness();

    const res = await h.call("/api/solvedac", { cookies: [h.session] });

    expect(await res.json()).toEqual({ link: null });
  });

  test("requires a session", async () => {
    const h = await harness();

    expect((await h.call("/api/solvedac")).status).toBe(401);
  });
});

describe("DELETE /api/solvedac", () => {
  test("revokes the grant and forgets the link", async () => {
    const h = await harness();
    const { url, oauthCookie } = await startAuthorize(h);
    await h.call(`/api/solvedac/callback?code=c&state=${url.searchParams.get("state")}`, {
      cookies: [h.session, oauthCookie],
    });

    const res = await h.call("/api/solvedac", { method: "DELETE", cookies: [h.session] });

    expect(await res.json()).toEqual({ revoked: true });
    const [revoke] = h.server.requestsTo("POST", "/api/v4/oauth/revoke");
    expect(new URLSearchParams(await revoke!.text()).get("token")).toBe("rt-1");
    expect(await ctx.db.select().from(solvedacLinks)).toHaveLength(0);
  });
});
