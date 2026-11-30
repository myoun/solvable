import { Hono } from "hono";
import { csrf } from "hono/csrf";
import { sql } from "drizzle-orm";
import type { HealthStatus } from "@solvable/core";

import type { SolvedacClient } from "@solvable/solvedac";

import { authRoutes } from "./auth/routes";
import { captureRoutes } from "./capture/routes";
import type { AppDB } from "./db/client";
import type { TtlCache } from "./explore/cache";
import { exploreRoutes } from "./explore/routes";
import { extensionRoutes } from "./extension/routes";
import { settingsRoutes } from "./settings/routes";
import { workspaceRoutes } from "./workspace/routes";
import type { TokenCipher } from "./solvedac/cipher";
import { solvedacRoutes } from "./solvedac/routes";

export type AppEnv = {
  Bindings: {
    db: AppDB;
    cipher: TokenCipher;
    solvedac: SolvedacClient;
    solvedacRedirectUri: string;
    cache: TtlCache;
    bookmarklet: string;
  };
};

// Requests that carry an Authorization header are the extension's; a cross-site page cannot
// attach one without a CORS preflight, which this server never grants.
const sameOrigin = csrf();

const app = new Hono<AppEnv>()
  .use((c, next) => (c.req.header("authorization") ? next() : sameOrigin(c, next)))
  .get("/api/health", async (c) => {
    await c.env.db.run(sql`select 1`);
    return c.json<HealthStatus>({
      status: "ok",
      service: "Solvable",
    });
  })
  .route("/api", authRoutes)
  .route("/api", solvedacRoutes)
  .route("/api", exploreRoutes)
  .route("/api", settingsRoutes)
  .route("/api", extensionRoutes)
  .route("/api", captureRoutes)
  .route("/api", workspaceRoutes);

export type AppType = typeof app;
export default app;
