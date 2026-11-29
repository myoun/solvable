import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { Database } from "bun:sqlite";
import { drizzle } from "drizzle-orm/bun-sqlite";
import { migrate } from "drizzle-orm/bun-sqlite/migrator";

import type { AppDB } from "./client";
import * as schema from "./schema";

const MIGRATIONS_DIR = join(import.meta.dir, "../../drizzle");

export interface BunDbHandle {
  db: AppDB;
  close: () => void;
}

export function openMigratedBunDb(path: string): BunDbHandle {
  if (path !== ":memory:") mkdirSync(dirname(path), { recursive: true });

  const sqlite = new Database(path, { create: true });
  try {
    sqlite.run("PRAGMA journal_mode = WAL;");
    sqlite.run("PRAGMA foreign_keys = ON;");
    sqlite.run("PRAGMA busy_timeout = 5000;");

    const db = drizzle(sqlite, { schema });
    migrate(db, { migrationsFolder: MIGRATIONS_DIR });
    return { db, close: () => sqlite.close() };
  } catch (error) {
    sqlite.close();
    throw error;
  }
}
