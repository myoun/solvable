import type { BaseSQLiteDatabase } from "drizzle-orm/sqlite-core";

import type * as schema from "./schema";

export type AppDB = Omit<
  BaseSQLiteDatabase<"sync" | "async", unknown, typeof schema>,
  "transaction"
>;
