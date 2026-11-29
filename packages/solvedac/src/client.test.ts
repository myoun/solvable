import { afterEach, describe, expect, setSystemTime, test } from "bun:test";

import {
  createSolvedacClient,
  SolvedacApiError,
  SolvedacOAuthError,
  SolvedacResponseError,
  type Fetch,
} from "./client";

const NOW = new Date("2026-01-01T00:00:00Z");
const DAY = 24 * 60 * 60 * 1000;

afterEach(() => {
  setSystemTime();
});

function fakeSolvedac(...responses: Response[]) {
  const requests: Request[] = [];
  const fetch: Fetch = async (request) => {
    requests.push(request);
    const res = responses.shift();
    if (!res) throw new Error(`unexpected request ${request.method} ${request.url}`);
    return res;
  };
  const client = createSolvedacClient({ clientId: "cid", clientSecret: "csecret", fetch });
  return { client, requests };
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

const TOKENS = {
  access_token: "at-1",
  token_type: "Bearer",
  expires_in: 3600,
  refresh_token: "rt-1",
  scope: "profile solves offline.access",
};

async function formOf(request: Request) {
  return Object.fromEntries(new URLSearchParams(await request.text()));
}

describe("authorizeUrl", () => {
  test("builds a PKCE authorization request", () => {
    const { client } = fakeSolvedac();

    const url = new URL(
      client.authorizeUrl({
        redirectUri: "http://localhost:5173/api/solvedac/callback",
        scopes: ["profile", "solves", "offline.access"],
        state: "st",
        codeChallenge: "ch",
      }),
    );

    expect(url.origin + url.pathname).toBe("https://solved.ac/oauth/authorize");
    expect(Object.fromEntries(url.searchParams)).toEqual({
      response_type: "code",
      client_id: "cid",
      redirect_uri: "http://localhost:5173/api/solvedac/callback",
      scope: "profile solves offline.access",
      state: "st",
      code_challenge: "ch",
      code_challenge_method: "S256",
    });
  });
});

describe("exchangeCode", () => {
  test("posts the code as the app and returns dated tokens", async () => {
    setSystemTime(NOW);
    const { client, requests } = fakeSolvedac(json(TOKENS));

    const tokens = await client.exchangeCode({
      code: "c",
      redirectUri: "http://r",
      codeVerifier: "v",
    });

    expect(tokens).toEqual({
      accessToken: "at-1",
      accessExpiresAt: new Date(NOW.getTime() + 3600_000),
      refreshToken: "rt-1",
      refreshExpiresAt: new Date(NOW.getTime() + 90 * DAY),
      scopes: ["profile", "solves", "offline.access"],
    });
    const [req] = requests;
    expect(req!.method).toBe("POST");
    expect(req!.url).toBe("https://solved.ac/api/v4/oauth/token");
    expect(req!.headers.get("x-client-id")).toBe("cid");
    expect(req!.headers.get("x-client-secret")).toBe("csecret");
    expect(await formOf(req!)).toEqual({
      grant_type: "authorization_code",
      code: "c",
      redirect_uri: "http://r",
      code_verifier: "v",
    });
  });

  test("surfaces the OAuth error code", async () => {
    const { client } = fakeSolvedac(json({ error: "invalid_grant" }, 400));

    const error = await client
      .exchangeCode({ code: "c", redirectUri: "http://r", codeVerifier: "v" })
      .catch((e: unknown) => e);

    expect(error).toBeInstanceOf(SolvedacOAuthError);
    expect(error).toMatchObject({ status: 400, code: "invalid_grant" });
  });

  test("rejects tokens without a refresh token", async () => {
    const { refresh_token: _, ...withoutRefresh } = TOKENS;
    const { client } = fakeSolvedac(json(withoutRefresh));

    await expect(
      client.exchangeCode({ code: "c", redirectUri: "http://r", codeVerifier: "v" }),
    ).rejects.toThrow("offline.access was not granted");
  });

  test.each([
    ["not an object", "nope"],
    ["missing access_token", { ...TOKENS, access_token: undefined }],
    ["non-Bearer token_type", { ...TOKENS, token_type: "mac" }],
    ["non-positive expires_in", { ...TOKENS, expires_in: 0 }],
    ["missing scope", { ...TOKENS, scope: undefined }],
  ])("rejects a token response with %s", async (_, body) => {
    const { client } = fakeSolvedac(json(body));

    await expect(
      client.exchangeCode({ code: "c", redirectUri: "http://r", codeVerifier: "v" }),
    ).rejects.toBeInstanceOf(SolvedacResponseError);
  });
});

describe("refresh", () => {
  test("posts the refresh token and returns the rotated pair", async () => {
    const { client, requests } = fakeSolvedac(
      json({ ...TOKENS, access_token: "at-2", refresh_token: "rt-2" }),
    );

    const tokens = await client.refresh("rt-1");

    expect(tokens).toMatchObject({ accessToken: "at-2", refreshToken: "rt-2" });
    expect(await formOf(requests[0]!)).toEqual({
      grant_type: "refresh_token",
      refresh_token: "rt-1",
    });
  });

  test("reports a spent refresh token as invalid_grant", async () => {
    const { client } = fakeSolvedac(json({ error: "invalid_grant" }, 400));

    await expect(client.refresh("rt-1")).rejects.toMatchObject({ code: "invalid_grant" });
  });
});

describe("revoke", () => {
  test("posts the token as the app", async () => {
    const { client, requests } = fakeSolvedac(json({}));

    await client.revoke("rt-1");

    expect(requests[0]!.url).toBe("https://solved.ac/api/v4/oauth/revoke");
    expect(requests[0]!.headers.get("x-client-secret")).toBe("csecret");
    expect(await formOf(requests[0]!)).toEqual({ token: "rt-1" });
  });

  test("fails on an unauthenticated app", async () => {
    const { client } = fakeSolvedac(json({ error: "invalid_client" }, 401));

    await expect(client.revoke("rt-1")).rejects.toMatchObject({
      status: 401,
      code: "invalid_client",
    });
  });
});

describe("me", () => {
  test("sends both app credentials and the user's bearer token", async () => {
    const { client, requests } = fakeSolvedac(json({ id: 42, handle: "owner" }));

    expect(await client.me("at-1")).toEqual({ id: 42, handle: "owner" });
    const [req] = requests;
    expect(req!.url).toBe("https://solved.ac/api/v4/me");
    expect(req!.headers.get("authorization")).toBe("Bearer at-1");
    expect(req!.headers.get("x-client-id")).toBe("cid");
  });

  test("surfaces the API error code", async () => {
    const { client } = fakeSolvedac(
      json({ error: { code: "USER_TOKEN_REQUIRED", message: "no user" } }, 401),
    );

    const error = await client.me("expired").catch((e: unknown) => e);

    expect(error).toBeInstanceOf(SolvedacApiError);
    expect(error).toMatchObject({ status: 401, code: "USER_TOKEN_REQUIRED" });
  });

  test("rejects a malformed user", async () => {
    const { client } = fakeSolvedac(json({ id: "42", handle: "owner" }));

    await expect(client.me("at-1")).rejects.toBeInstanceOf(SolvedacResponseError);
  });
});

describe("apiOrigin", () => {
  test("sends API calls to the given origin but keeps authorize on solved.ac", async () => {
    const requests: Request[] = [];
    const client = createSolvedacClient({
      clientId: "cid",
      clientSecret: "csecret",
      apiOrigin: "http://127.0.0.1:9999",
      fetch: async (r) => {
        requests.push(r);
        return json({ id: 1, handle: "h" });
      },
    });

    await client.me("at");

    expect(requests[0]!.url).toBe("http://127.0.0.1:9999/api/v4/me");
    expect(
      client.authorizeUrl({ redirectUri: "x", scopes: [], state: "s", codeChallenge: "c" }),
    ).toStartWith("https://solved.ac/oauth/authorize?");
  });
});
