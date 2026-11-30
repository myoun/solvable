import { createSolvedacClient } from "@solvable/solvedac";

import app, { type AppEnv } from "./app";
import { bookmarkletScript } from "./capture/bookmarklet";
import { openMigratedBunDb } from "./db/bun";
import { TtlCache } from "./explore/cache";
import { createTokenCipher } from "./solvedac/cipher";

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value)
    throw new Error(
      `Missing environment variable ${name}; copy .env.example in the repository root to .env`,
    );
  return value;
}

const env = {
  solvableSecret: requireEnv("SOLVABLE_SECRET"),
  solvedacClientId: requireEnv("SOLVEDAC_CLIENT_ID"),
  solvedacClientSecret: requireEnv("SOLVEDAC_CLIENT_SECRET"),
  solvedacRedirectUri: requireEnv("SOLVEDAC_REDIRECT_URI"),
};

const { db, close } = openMigratedBunDb(process.env.SOLVABLE_DB_PATH ?? "./data/solvable.db");

const bindings: AppEnv["Bindings"] = {
  db,
  cipher: await createTokenCipher(env.solvableSecret),
  solvedac: createSolvedacClient({
    clientId: env.solvedacClientId,
    clientSecret: env.solvedacClientSecret,
    // Verification runs point this at a relay; production leaves it unset.
    apiOrigin: process.env.SOLVEDAC_API_ORIGIN || undefined,
  }),
  solvedacRedirectUri: env.solvedacRedirectUri,
  cache: new TtlCache(),
  bookmarklet: await bookmarkletScript(),
};

const server = Bun.serve({
  port: Number(process.env.PORT ?? 3000),
  fetch: (req) => app.fetch(req, bindings),
});

async function shutdown() {
  await server.stop();
  close();
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
