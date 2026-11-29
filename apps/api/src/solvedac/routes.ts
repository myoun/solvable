import { Hono, type Context } from "hono";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import type { SolvedacLinkResult } from "@solvable/core";
import {
  createPkce,
  createState,
  SolvedacApiError,
  SolvedacOAuthError,
  SolvedacResponseError,
} from "@solvable/solvedac";

import type { AppEnv } from "../app";
import { authenticateRequest, requireUser } from "../auth/middleware";
import { getLinkStatus, linkWithCode, unlink } from "./links";

export const SOLVEDAC_SCOPES = [
  "profile",
  "solves",
  "bookmarks",
  "bookmarks.write",
  "offline.access",
] as const;

const OAUTH_COOKIE = "solvedac-oauth";
const OAUTH_COOKIE_PREFIX = "host";
const OAUTH_COOKIE_MAX_AGE_S = 600;

const finish = (c: Context<AppEnv>, result: SolvedacLinkResult) =>
  c.redirect(`/onboarding?solvedac=${result}`, 302);

function clearOAuthCookie(c: Context<AppEnv>) {
  deleteCookie(c, OAUTH_COOKIE, { prefix: OAUTH_COOKIE_PREFIX, path: "/", secure: true });
}

export const solvedacRoutes = new Hono<AppEnv>()
  .get("/solvedac/authorize", async (c) => {
    if (!(await authenticateRequest(c))) return finish(c, "signed_out");

    const state = createState();
    const { verifier, challenge } = await createPkce();
    setCookie(c, OAUTH_COOKIE, `${state}.${verifier}`, {
      prefix: OAUTH_COOKIE_PREFIX,
      path: "/",
      secure: true,
      httpOnly: true,
      sameSite: "Lax",
      maxAge: OAUTH_COOKIE_MAX_AGE_S,
    });

    return c.redirect(
      c.env.solvedac.authorizeUrl({
        redirectUri: c.env.solvedacRedirectUri,
        scopes: SOLVEDAC_SCOPES,
        state,
        codeChallenge: challenge,
      }),
      302,
    );
  })
  .get("/solvedac/callback", async (c) => {
    const pending = getCookie(c, OAUTH_COOKIE, OAUTH_COOKIE_PREFIX);
    clearOAuthCookie(c);

    const session = await authenticateRequest(c);
    if (!session) return finish(c, "signed_out");

    const [expectedState, codeVerifier] = pending?.split(".") ?? [];
    const { state, code, error } = c.req.query();
    if (!expectedState || !codeVerifier || state !== expectedState) {
      return finish(c, "invalid_state");
    }
    if (error === "access_denied") return finish(c, "denied");
    if (error || !code) return finish(c, "failed");

    try {
      await linkWithCode(c.env, session.user.id, {
        code,
        redirectUri: c.env.solvedacRedirectUri,
        codeVerifier,
      });
    } catch (e) {
      if (
        e instanceof SolvedacOAuthError ||
        e instanceof SolvedacApiError ||
        e instanceof SolvedacResponseError
      ) {
        return finish(c, "failed");
      }
      throw e;
    }
    return finish(c, "linked");
  })
  .get("/solvedac", requireUser, async (c) => {
    return c.json({ link: await getLinkStatus(c.env.db, c.var.user.id) }, 200);
  })
  .delete("/solvedac", requireUser, async (c) => {
    return c.json(await unlink(c.env, c.var.user.id), 200);
  });
