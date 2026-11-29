import createClient from "openapi-fetch";

import type { paths } from "./schema.gen";

export const SOLVEDAC_ORIGIN = "https://solved.ac";
const AUTHORIZE_URL = `${SOLVEDAC_ORIGIN}/oauth/authorize`;
const REFRESH_TOKEN_TTL_MS = 90 * 24 * 60 * 60 * 1000;

export type Fetch = (request: Request) => Promise<Response>;

export interface SolvedacConfig {
  /** Where API calls go; defaults to solved.ac. The authorize page always stays on solved.ac. */
  apiOrigin?: string;
  clientId: string;
  clientSecret: string;
  fetch?: Fetch;
}

export interface TokenSet {
  accessToken: string;
  accessExpiresAt: Date;
  refreshToken: string;
  refreshExpiresAt: Date;
  scopes: string[];
}

export interface SolvedacUser {
  id: number;
  handle: string;
}

export class SolvedacOAuthError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string) {
    super(`solved.ac OAuth error ${status}: ${code}`);
    this.name = "SolvedacOAuthError";
    this.status = status;
    this.code = code;
  }
}

export class SolvedacApiError extends Error {
  readonly status: number;
  readonly code: string | undefined;

  constructor(status: number, code: string | undefined) {
    super(`solved.ac API error ${status}${code ? `: ${code}` : ""}`);
    this.name = "SolvedacApiError";
    this.status = status;
    this.code = code;
  }
}

export class SolvedacResponseError extends Error {
  constructor(message: string) {
    super(`Unexpected solved.ac response: ${message}`);
    this.name = "SolvedacResponseError";
  }
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;

function parseTokenSet(json: unknown, receivedAt: number): TokenSet {
  if (!isRecord(json)) throw new SolvedacResponseError("token response is not an object");
  const { access_token, token_type, expires_in, refresh_token, scope } = json;
  if (typeof access_token !== "string" || access_token.length === 0) {
    throw new SolvedacResponseError("token response has no access_token");
  }
  if (token_type !== "Bearer")
    throw new SolvedacResponseError(`token_type is ${String(token_type)}`);
  if (typeof expires_in !== "number" || !(expires_in > 0)) {
    throw new SolvedacResponseError("token response has no positive expires_in");
  }
  if (typeof scope !== "string") throw new SolvedacResponseError("token response has no scope");
  if (typeof refresh_token !== "string" || refresh_token.length === 0) {
    throw new SolvedacResponseError(
      "token response has no refresh_token; offline.access was not granted",
    );
  }
  return {
    accessToken: access_token,
    accessExpiresAt: new Date(receivedAt + expires_in * 1000),
    refreshToken: refresh_token,
    refreshExpiresAt: new Date(receivedAt + REFRESH_TOKEN_TTL_MS),
    scopes: scope.split(" ").filter(Boolean),
  };
}

function oauthErrorCode(json: unknown): string {
  return isRecord(json) && typeof json.error === "string" ? json.error : "unknown_error";
}

function apiErrorCode(json: unknown): string | undefined {
  return isRecord(json) && isRecord(json.error) && typeof json.error.code === "string"
    ? json.error.code
    : undefined;
}

export function createSolvedacClient(config: SolvedacConfig) {
  const apiOrigin = config.apiOrigin ?? SOLVEDAC_ORIGIN;
  const fetchImpl: Fetch = config.fetch ?? ((request) => fetch(request));
  const appHeaders = { "x-client-id": config.clientId, "x-client-secret": config.clientSecret };
  const api = createClient<paths>({
    baseUrl: apiOrigin,
    fetch: fetchImpl,
    headers: appHeaders,
  });

  async function postForm(
    url: string,
    form: Record<string, string>,
  ): Promise<{ res: Response; json: unknown }> {
    const res = await fetchImpl(
      new Request(url, {
        method: "POST",
        headers: { ...appHeaders, "content-type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(form),
      }),
    );
    const json: unknown = await res.json().catch(() => null);
    if (!res.ok) throw new SolvedacOAuthError(res.status, oauthErrorCode(json));
    return { res, json };
  }

  async function requestTokens(form: Record<string, string>): Promise<TokenSet> {
    const { json } = await postForm(`${apiOrigin}/api/v4/oauth/token`, form);
    return parseTokenSet(json, Date.now());
  }

  return {
    api,

    authorizeUrl(params: {
      redirectUri: string;
      scopes: readonly string[];
      state: string;
      codeChallenge: string;
    }): string {
      const url = new URL(AUTHORIZE_URL);
      url.search = new URLSearchParams({
        response_type: "code",
        client_id: config.clientId,
        redirect_uri: params.redirectUri,
        scope: params.scopes.join(" "),
        state: params.state,
        code_challenge: params.codeChallenge,
        code_challenge_method: "S256",
      }).toString();
      return url.toString();
    },

    exchangeCode(params: {
      code: string;
      redirectUri: string;
      codeVerifier: string;
    }): Promise<TokenSet> {
      return requestTokens({
        grant_type: "authorization_code",
        code: params.code,
        redirect_uri: params.redirectUri,
        code_verifier: params.codeVerifier,
      });
    },

    refresh(refreshToken: string): Promise<TokenSet> {
      return requestTokens({ grant_type: "refresh_token", refresh_token: refreshToken });
    },

    async revoke(token: string): Promise<void> {
      await postForm(`${apiOrigin}/api/v4/oauth/revoke`, { token });
    },

    async me(accessToken: string): Promise<SolvedacUser> {
      const { data, error, response } = await api.GET("/api/v4/me", {
        headers: { authorization: `Bearer ${accessToken}` },
      });
      if (!response.ok) throw new SolvedacApiError(response.status, apiErrorCode(error));
      if (!isRecord(data) || typeof data.id !== "number" || typeof data.handle !== "string") {
        throw new SolvedacResponseError("/me did not return { id, handle }");
      }
      return { id: data.id, handle: data.handle };
    },
  };
}

export type SolvedacClient = ReturnType<typeof createSolvedacClient>;
