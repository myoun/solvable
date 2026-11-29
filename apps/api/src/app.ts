import { Hono } from "hono";
import { sql } from "drizzle-orm";
import type { HealthStatus } from "@solvable/core";

import type { AppDB } from "./db/client";

export type AppEnv = {
  Bindings: {
    db: AppDB;
  };
};

const app = new Hono<AppEnv>().get("/api/health", async (c) => {
  await c.env.db.run(sql`select 1`);
  return c.json<HealthStatus>({
    status: "ok",
    service: "Solvable",
  });
});

export type AppType = typeof app;
export default app;
