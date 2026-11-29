import { afterEach, beforeEach } from "bun:test";

import type { AppDB } from "../db/client";
import { openMigratedBunDb, type BunDbHandle } from "../db/bun";
import { users } from "../db/schema";

export function useTestDb(): { readonly db: AppDB } {
  let handle: BunDbHandle | undefined;

  beforeEach(() => {
    handle = openMigratedBunDb(":memory:");
  });
  afterEach(() => {
    handle?.close();
    handle = undefined;
  });

  return {
    get db() {
      if (!handle) throw new Error("useTestDb: db is only available inside a test");
      return handle.db;
    },
  };
}

export async function insertUser(db: AppDB, username = "owner"): Promise<string> {
  const id = crypto.randomUUID();
  await db.insert(users).values({ id, username, passwordHash: "hash" });
  return id;
}
