import { sql } from "drizzle-orm";
import { integer, primaryKey, sqliteTable, text } from "drizzle-orm/sqlite-core";
import type { Judge, ProblemCapture } from "@solvable/core";

const timestamp = (name: string) =>
  integer(name, { mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch('subsec') * 1000)`);

export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at"),
  updatedAt: timestamp("updated_at"),
});

export const sessions = sqliteTable("sessions", {
  tokenHash: text("token_hash").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expiresAt: integer("expires_at", { mode: "timestamp_ms" }).notNull(),
  createdAt: timestamp("created_at"),
});

export const userSettings = sqliteTable(
  "user_settings",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    key: text("key").notNull(),
    value: text("value", { mode: "json" }).$type<unknown>().notNull(),
    version: integer("version").notNull().default(1),
    updatedAt: timestamp("updated_at"),
  },
  (t) => [primaryKey({ columns: [t.userId, t.key] })],
);

export const solvedacLinks = sqliteTable("solvedac_links", {
  userId: text("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  solvedacId: integer("solvedac_id").notNull(),
  handle: text("handle").notNull(),
  scope: text("scope").notNull(),
  accessToken: text("access_token").notNull(),
  accessExpiresAt: integer("access_expires_at", { mode: "timestamp_ms" }).notNull(),
  refreshToken: text("refresh_token").notNull(),
  refreshExpiresAt: integer("refresh_expires_at", { mode: "timestamp_ms" }).notNull(),
  refreshLockUntil: integer("refresh_lock_until", { mode: "timestamp_ms" }),
  createdAt: timestamp("created_at"),
  updatedAt: timestamp("updated_at"),
});

export const extensionTokens = sqliteTable("extension_tokens", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  tokenHash: text("token_hash").notNull().unique(),
  label: text("label").notNull(),
  createdAt: timestamp("created_at"),
  lastUsedAt: integer("last_used_at", { mode: "timestamp_ms" }),
});

export const problemStatements = sqliteTable(
  "problem_statements",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    judge: text("judge").$type<Judge>().notNull(),
    problemKey: text("problem_key").notNull(),
    content: text("content", { mode: "json" }).$type<ProblemCapture>().notNull(),
    capturedAt: timestamp("captured_at"),
  },
  (t) => [primaryKey({ columns: [t.userId, t.judge, t.problemKey] })],
);

export const workspaceSessions = sqliteTable(
  "workspace_sessions",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    problemId: integer("problem_id").notNull(),
    code: text("code").notNull(),
    memo: text("memo").notNull(),
    tests: text("tests", { mode: "json" }).$type<unknown>().notNull(),
    version: integer("version").notNull().default(1),
    updatedAt: timestamp("updated_at"),
  },
  (t) => [primaryKey({ columns: [t.userId, t.problemId] })],
);
