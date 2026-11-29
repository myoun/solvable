import { eq, sql } from "drizzle-orm";
import type { SessionUser } from "@solvable/core";

import type { AppDB } from "../db/client";
import { users } from "../db/schema";
import { hashPassword, verifyPassword } from "./password";

let dummyHash: Promise<string> | undefined;

export async function hasOwner(db: AppDB): Promise<boolean> {
  const [row] = await db.select({ id: users.id }).from(users).limit(1);
  return row !== undefined;
}

export async function createOwner(
  db: AppDB,
  username: string,
  password: string,
): Promise<SessionUser | null> {
  if (await hasOwner(db)) return null;

  const id = crypto.randomUUID();
  const passwordHash = await hashPassword(password);
  const inserted = await db.all<{ id: string }>(sql`
    insert into users (id, username, password_hash)
    select ${id}, ${username}, ${passwordHash}
    where not exists (select 1 from users)
    returning id
  `);
  return inserted.length > 0 ? { id, username } : null;
}

export async function verifyCredentials(
  db: AppDB,
  username: string,
  password: string,
): Promise<SessionUser | null> {
  const [row] = await db
    .select({ id: users.id, username: users.username, passwordHash: users.passwordHash })
    .from(users)
    .where(eq(users.username, username));

  if (!row) {
    await verifyPassword(password, await (dummyHash ??= hashPassword("dummy-password")));
    return null;
  }
  if (!(await verifyPassword(password, row.passwordHash))) return null;
  return { id: row.id, username: row.username };
}
