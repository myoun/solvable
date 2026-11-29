import { Hono } from "hono";

const app = new Hono()
  .get("/api/health", (c) => {
    return c.json({
      status: "ok",
      service: "Solvable",
    });
  });

export type AppType = typeof app;
export default app;