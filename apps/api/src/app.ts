import { Hono } from "hono";
import { csrf } from "hono/csrf";
import { sql } from "drizzle-orm";
import type { HealthStatus } from "@solvable/core";

import { authRoutes } from "./auth/routes";
import type { AppDB } from "./db/client";

export type AppEnv = {
  Bindings: {
    db: AppDB;
  };
};

const app = new Hono<AppEnv>()
  .use(csrf())
  .get("/api/health", async (c) => {
    await c.env.db.run(sql`select 1`);
    return c.json<HealthStatus>({
      status: "ok",
      service: "Solvable",
    });
  })
  .route("/api", authRoutes);

export type AppType = typeof app;
export default app;
