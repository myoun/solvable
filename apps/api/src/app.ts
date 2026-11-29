import { Hono } from "hono";
import type { HealthStatus } from "@solvable/core";

const app = new Hono().get("/api/health", (c) => {
  return c.json<HealthStatus>({
    status: "ok",
    service: "Solvable",
  });
});

export type AppType = typeof app;
export default app;
