import { createSolvedacClient, type Fetch } from "@solvable/solvedac";

import type { AppEnv } from "../app";
import type { AppDB } from "../db/client";
import { TtlCache } from "../explore/cache";
import { createTokenCipher } from "../solvedac/cipher";

export const TEST_REDIRECT_URI = "http://localhost/api/solvedac/callback";

type Handler = (request: Request) => Response | Promise<Response>;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

export function fakeSolvedacServer(overrides: Record<string, Handler> = {}) {
  const requests: Request[] = [];
  const handlers: Record<string, Handler> = {
    "POST /api/v4/oauth/token": () =>
      json({
        access_token: "at-1",
        token_type: "Bearer",
        expires_in: 3600,
        refresh_token: "rt-1",
        scope: "profile solves bookmarks bookmarks.write offline.access",
      }),
    "GET /api/v4/me": () => json({ id: 42, handle: "owner" }),
    "POST /api/v4/oauth/revoke": () => json({}),
    ...overrides,
  };

  const fetch: Fetch = async (request) => {
    requests.push(request.clone());
    const { pathname } = new URL(request.url);
    const handler = handlers[`${request.method} ${pathname}`];
    if (!handler) throw new Error(`fake solved.ac has no route for ${request.method} ${pathname}`);
    return handler(request);
  };

  const requestsTo = (method: string, pathname: string) =>
    requests.filter((r) => r.method === method && new URL(r.url).pathname === pathname);

  return { fetch, requests, requestsTo };
}

export async function testBindings(db: AppDB, fetch: Fetch): Promise<AppEnv["Bindings"]> {
  return {
    db,
    cipher: await createTokenCipher("test-secret-that-is-at-least-32-chars"),
    solvedac: createSolvedacClient({ clientId: "cid", clientSecret: "csecret", fetch }),
    solvedacRedirectUri: TEST_REDIRECT_URI,
    cache: new TtlCache(),
    bookmarklet: "",
  };
}
