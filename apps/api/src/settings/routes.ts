import { Hono } from "hono";
import { isSettingKey, SETTINGS } from "@solvable/core";

import type { AppEnv } from "../app";
import { requireUser } from "../auth/middleware";
import { createSetting, getSetting, updateSetting } from "./repository";

export const settingsRoutes = new Hono<AppEnv>()
  .use("/settings/*", requireUser)
  .get("/settings/:key", async (c) => {
    const key = c.req.param("key");
    if (!isSettingKey(key)) return c.json({ error: "unknown_setting" as const }, 404);
    return c.json({ setting: await getSetting(c.env.db, c.var.user.id, key) }, 200);
  })
  .put("/settings/:key", async (c) => {
    const key = c.req.param("key");
    if (!isSettingKey(key)) return c.json({ error: "unknown_setting" as const }, 404);

    const body: unknown = await c.req.json().catch(() => null);
    const { value, version } =
      typeof body === "object" && body !== null ? (body as Record<string, unknown>) : {};
    const parsed = SETTINGS[key](value);
    const versionOk =
      version === null ||
      (typeof version === "number" && Number.isSafeInteger(version) && version >= 1);
    if (parsed === null || !versionOk) return c.json({ error: "invalid_request" as const }, 400);

    const result =
      version === null
        ? await createSetting(c.env.db, c.var.user.id, key, parsed)
        : await updateSetting(c.env.db, c.var.user.id, key, parsed, version as number);
    if (result.status === "saved") return c.json({ version: result.version }, 200);
    return c.json({ error: "conflict" as const, current: result.current }, 409);
  });
