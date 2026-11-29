import { sql } from "drizzle-orm";
import type { SessionUser } from "@solvable/core";

import type { AppDB } from "../db/client";
import { users } from "../db/schema";
import { hashPassword, verifyPassword } from "./password";

export async function hasOwner(db: AppDB): Promise<boolean> {
  const [row] = await db.select({ id: users.id }).from(users).limit(1);
  return row !== undefined;
}

export async function createOwner(db: AppDB, password: string): Promise<SessionUser | null> {
  if (await hasOwner(db)) return null;

  const id = crypto.randomUUID();
  const passwordHash = await hashPassword(password);
  const inserted = await db.all<{ id: string }>(sql`
    insert into users (id, password_hash)
    select ${id}, ${passwordHash}
    where not exists (select 1 from users)
    returning id
  `);
  return inserted.length > 0 ? { id } : null;
}

export async function verifyCredentials(db: AppDB, password: string): Promise<SessionUser | null> {
  const [owner] = await db
    .select({ id: users.id, passwordHash: users.passwordHash })
    .from(users)
    .limit(1);
  if (!owner || !(await verifyPassword(password, owner.passwordHash))) return null;
  return { id: owner.id };
}
