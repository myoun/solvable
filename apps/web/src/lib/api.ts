import { hc } from "hono/client";
import type { AppType } from "@solvable/api";

export const api = hc<AppType>(window.location.origin);
