#!/usr/bin/env node
// Verification-only relay between a run's API and solved.ac. It forwards every request
// unchanged except for fixture tokens (`Bearer fixture-…`), which it drops so solved.ac
// answers as to the app alone. That lets a run show real public data (search, problem
// details, tags) without a real user grant. Any other token passes through untouched.
import { createServer } from "node:http";

const port = Number(process.argv[2]);
const upstream = process.argv[3] ?? "https://solved.ac";
if (!Number.isInteger(port) || port <= 0) {
  console.error("usage: relay.mjs <port> [upstream]");
  process.exit(2);
}

const HOP_BY_HOP = new Set(["host", "connection", "content-length", "accept-encoding"]);

createServer(async (req, res) => {
  const headers = new Headers();
  for (const [name, value] of Object.entries(req.headers)) {
    if (value === undefined || HOP_BY_HOP.has(name)) continue;
    if (name === "authorization" && /^Bearer fixture-/.test(String(value))) continue;
    headers.set(name, Array.isArray(value) ? value.join(", ") : value);
  }
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  try {
    const answer = await fetch(new URL(req.url, upstream), {
      method: req.method,
      headers,
      body: chunks.length ? Buffer.concat(chunks) : undefined,
    });
    const body = Buffer.from(await answer.arrayBuffer());
    const out = {};
    answer.headers.forEach((value, name) => {
      if (!["content-encoding", "content-length", "transfer-encoding"].includes(name))
        out[name] = value;
    });
    res.writeHead(answer.status, out).end(body);
    console.log(`${req.method} ${req.url} -> ${answer.status}`);
  } catch (e) {
    res
      .writeHead(502, { "content-type": "application/json" })
      .end(JSON.stringify({ error: { code: "RELAY_FAILED", message: String(e) } }));
    console.log(`${req.method} ${req.url} -> relay error ${e}`);
  }
}).listen(port, "127.0.0.1", () => console.log(`relay listening on ${port} -> ${upstream}`));
