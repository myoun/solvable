import app from "./app";
import { openMigratedBunDb } from "./db/bun";

const { db, close } = openMigratedBunDb(process.env.SOLVABLE_DB_PATH ?? "./data/solvable.db");

const server = Bun.serve({
  port: Number(process.env.PORT ?? 3000),
  fetch: (req) => app.fetch(req, { db }),
});

async function shutdown() {
  await server.stop();
  close();
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
