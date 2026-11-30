#!/usr/bin/env node
import { spawn, execFileSync } from "node:child_process";
import { existsSync, openSync } from "node:fs";
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { createServer } from "node:net";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import puppeteer from "puppeteer-core";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const RUNS = join(ROOT, ".verify/runs");
const EVIDENCE = join(ROOT, ".verify/evidence");
const IS_WINDOWS = process.platform === "win32";
const THEME_STORAGE_KEY = "solvable:theme";

const CHROME_CANDIDATES = [
  process.env.SOLVABLE_VERIFY_CHROME,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].filter(Boolean);

// Placeholders let the API start when the root .env lacks them. They cannot complete a
// real solved.ac link; features/solvedac-link.md says how that journey reports.
const ENV_PLACEHOLDERS = {
  SOLVABLE_SECRET: "verify-placeholder-secret-at-least-32-chars",
  SOLVEDAC_CLIENT_ID: "verify-placeholder-client",
  SOLVEDAC_CLIENT_SECRET: "verify-placeholder-secret",
};

const fail = (message) => {
  console.error(`error: ${message}`);
  process.exit(1);
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function freePort() {
  return new Promise((ok, no) => {
    const server = createServer().listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      server.close(() => ok(port));
    });
    server.on("error", no);
  });
}

async function readDotEnv() {
  const path = join(ROOT, ".env");
  if (!existsSync(path)) return {};
  const pairs = (await readFile(path, "utf8"))
    .split(/\r?\n/)
    .map((line) => line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/))
    .filter((m) => m && m[2] !== "")
    .map((m) => [m[1], m[2]]);
  return Object.fromEntries(pairs);
}

function startProcess(command, args, { cwd, env, log }) {
  const out = openSync(log, "a");
  const child = spawn(command, args, {
    cwd,
    env: { ...process.env, ...env },
    detached: true,
    windowsHide: true,
    stdio: ["ignore", out, out],
  });
  child.unref();
  return child.pid;
}

function killTree(pid) {
  try {
    if (IS_WINDOWS)
      execFileSync("taskkill", ["/PID", String(pid), "/T", "/F"], { stdio: "ignore" });
    else process.kill(-pid, "SIGTERM");
    return true;
  } catch {
    return false;
  }
}

function isAlive(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

function listeningPids(port) {
  try {
    if (IS_WINDOWS) {
      return execFileSync("netstat", ["-ano"], { encoding: "utf8" })
        .split(/\r?\n/)
        .filter(
          (l) => /^\s*TCP\s/.test(l) && /LISTENING/.test(l) && new RegExp(`:${port}\\s`).test(l),
        )
        .map((l) => Number(l.trim().split(/\s+/).at(-1)));
    }
    return execFileSync("lsof", ["-t", `-iTCP:${port}`, "-sTCP:LISTEN"], { encoding: "utf8" })
      .split("\n")
      .filter(Boolean)
      .map(Number);
  } catch {
    return [];
  }
}

async function waitFor(check, { timeoutMs, what }) {
  const deadline = Date.now() + timeoutMs;
  let last;
  while (Date.now() < deadline) {
    try {
      if (await check()) return;
    } catch (e) {
      last = e;
    }
    await sleep(300);
  }
  throw new Error(`timed out waiting for ${what}${last ? ` (${last.message})` : ""}`);
}

async function loadState(id) {
  const path = join(RUNS, id, "state.json");
  if (!existsSync(path)) fail(`no run "${id}" (looked for ${path}); start one with launch`);
  return JSON.parse(await readFile(path, "utf8"));
}

async function launch({ id, values }) {
  const runDir = join(RUNS, id);
  if (existsSync(runDir)) fail(`run "${id}" already exists; cleanup first or pick another --id`);
  const evidenceDir = join(EVIDENCE, id);
  await mkdir(runDir, { recursive: true });
  await mkdir(evidenceDir, { recursive: true });

  const chrome = CHROME_CANDIDATES.find((p) => existsSync(p));
  if (!chrome) fail("no Chrome or Edge found; set SOLVABLE_VERIFY_CHROME");

  const [apiPort, webPort, cdpPort, relayPort] = [
    await freePort(),
    await freePort(),
    await freePort(),
    await freePort(),
  ];
  const dotEnv = await readDotEnv();
  const placeholders = Object.keys(ENV_PLACEHOLDERS).filter((k) => !dotEnv[k] && !process.env[k]);
  const webOrigin = `http://localhost:${webPort}`;

  const state = {
    id,
    createdAt: new Date().toISOString(),
    apiPort,
    webPort,
    cdpPort,
    webOrigin,
    dbPath: join(runDir, "solvable.db"),
    evidenceDir,
    envPlaceholders: placeholders,
    viewport: { width: 1280, height: 800 },
    pids: {},
  };

  state.relayPort = relayPort;
  state.pids.relay = startProcess(
    process.execPath,
    [
      join(ROOT, "tools/verify/relay.mjs"),
      String(relayPort),
      ...(values["fake-status"] ? ["https://solved.ac", "--fake-status"] : []),
    ],
    {
      cwd: runDir,
      env: {},
      log: join(runDir, "relay.log"),
    },
  );
  state.pids.api = startProcess("bun", ["--env-file=../../.env", "src/index.ts"], {
    cwd: join(ROOT, "apps/api"),
    env: {
      ...Object.fromEntries(placeholders.map((k) => [k, ENV_PLACEHOLDERS[k]])),
      PORT: String(apiPort),
      SOLVABLE_DB_PATH: state.dbPath,
      SOLVEDAC_REDIRECT_URI: `${webOrigin}/api/solvedac/callback`,
      SOLVEDAC_API_ORIGIN: `http://127.0.0.1:${relayPort}`,
    },
    log: join(runDir, "api.log"),
  });
  state.pids.web = startProcess(
    process.execPath,
    [
      join(ROOT, "apps/web/node_modules/vite/bin/vite.js"),
      "--port",
      String(webPort),
      "--strictPort",
    ],
    {
      cwd: join(ROOT, "apps/web"),
      env: {
        SOLVABLE_API_ORIGIN: `http://localhost:${apiPort}`,
        SOLVABLE_VITE_CACHE_DIR: join(runDir, "vite-cache"),
      },
      log: join(runDir, "web.log"),
    },
  );
  const extensionArgs = [];
  if (values.extension) {
    state.extensionDir = join(runDir, "extension");
    execFileSync("bun", ["build.ts", "--out", state.extensionDir], {
      cwd: join(ROOT, "apps/extension"),
      env: { ...process.env, SOLVABLE_EXTENSION_GRANT: webOrigin },
      stdio: "ignore",
    });
    extensionArgs.push("--enable-unsafe-extension-debugging");
  }
  state.pids.chrome = startProcess(
    chrome,
    [
      ...extensionArgs,
      "--headless=new",
      "--window-size=1280,800",
      `--remote-debugging-port=${cdpPort}`,
      `--user-data-dir=${join(runDir, "chrome-profile")}`,
      "--no-first-run",
      "--no-default-browser-check",
      // Recipes serve fixtures at public judge origins while Solvable runs on loopback;
      // production Solvable is public, so the local-network check does not apply there.
      "--disable-features=LocalNetworkAccessChecks,BlockInsecurePrivateNetworkRequests",
      "about:blank",
    ],
    { cwd: runDir, env: {}, log: join(runDir, "chrome.log") },
  );
  await writeFile(join(runDir, "state.json"), JSON.stringify(state, null, 2));

  try {
    await waitFor(async () => (await fetch(`http://localhost:${apiPort}/api/health`)).ok, {
      timeoutMs: 30_000,
      what: "API health",
    });
    await waitFor(
      async () => {
        const res = await fetch(`${webOrigin}/api/session`);
        return res.status === 401 && (await res.json()).setupRequired === true;
      },
      { timeoutMs: 30_000, what: "web proxy to an empty, migrated API" },
    );
    await waitFor(async () => (await fetch(`http://127.0.0.1:${cdpPort}/json/version`)).ok, {
      timeoutMs: 15_000,
      what: "Chrome DevTools endpoint",
    });
    if (state.extensionDir) {
      const browser = await puppeteer.connect({ browserURL: `http://127.0.0.1:${cdpPort}` });
      try {
        state.extensionId = await loadExtension(browser, state.extensionDir);
      } finally {
        await browser.disconnect();
      }
      await writeFile(join(runDir, "state.json"), JSON.stringify(state, null, 2));
    }
  } catch (e) {
    console.error(`launch failed: ${e.message}. Logs are in ${runDir}. Run cleanup --id ${id}.`);
    process.exit(1);
  }

  console.log(
    JSON.stringify({
      ready: true,
      id,
      webOrigin,
      evidenceDir,
      envPlaceholders: placeholders,
      ...(state.extensionId && { extensionId: state.extensionId }),
    }),
  );
}

async function doctor({ id }) {
  const state = await loadState(id);
  const checks = [];
  const check = (name, ok, detail) => checks.push({ name, ok, detail });

  for (const [name, pid] of Object.entries(state.pids))
    check(`${name} process ${pid} alive`, isAlive(pid));
  for (const [name, port] of [
    ["api", state.apiPort],
    ["web", state.webPort],
    ["chrome", state.cdpPort],
    ["relay", state.relayPort],
  ]) {
    const owners = listeningPids(port);
    const ours = name === "chrome" ? owners.length > 0 : owners.includes(state.pids[name]);
    check(
      `${name} port ${port} owned by this run`,
      ours,
      `listeners: ${owners.join(",") || "none"}`,
    );
  }
  try {
    const res = await fetch(`${state.webOrigin}/api/session`);
    check(
      "web proxies /api to this run's API",
      res.status === 200 || res.status === 401,
      `status ${res.status}`,
    );
  } catch (e) {
    check("web proxies /api to this run's API", false, e.message);
  }
  check("database file exists", existsSync(state.dbPath), state.dbPath);
  check(
    "solved.ac credentials are real",
    state.envPlaceholders.length === 0,
    state.envPlaceholders.length
      ? `placeholders: ${state.envPlaceholders.join(", ")}`
      : "from .env",
  );

  for (const c of checks)
    console.log(`${c.ok ? "ok  " : "FAIL"} ${c.name}${c.detail ? ` (${c.detail})` : ""}`);
  const blocking = checks.filter((c) => !c.ok && !c.name.startsWith("solved.ac"));
  process.exit(blocking.length ? 1 : 0);
}

// Resizes the real window rather than emulating a viewport: emulation ends when this
// process disconnects, so the next command would see the page snap back to the default
// size (and, below 768px, the mobile layout), which blurs whatever had focus.
async function sizeWindow(page, { width, height }) {
  const [w, h] = await page.evaluate(() => [innerWidth, innerHeight]);
  if (w === width && h === height) return;
  const session = await page.createCDPSession();
  try {
    const { windowId } = await session.send("Browser.getWindowForTarget");
    await session.send("Browser.setWindowBounds", { windowId, bounds: { width, height } });
    const [iw, ih] = await page.evaluate(() => [innerWidth, innerHeight]);
    await session.send("Browser.setWindowBounds", {
      windowId,
      bounds: { width: width + (width - iw), height: height + (height - ih) },
    });
  } finally {
    await session.detach();
  }
  // Windows cannot shrink below about 500px; emulate narrower phones, accepting that the
  // emulation (and focus) resets between commands at those widths.
  const [fw, fh] = await page.evaluate(() => [innerWidth, innerHeight]);
  if (fw !== width || fh !== height) await page.setViewport({ width, height });
}

async function loadExtension(browser, path) {
  const session = await browser.target().createCDPSession();
  let id;
  try {
    ({ id } = await session.send("Extensions.loadUnpacked", { path }));
  } finally {
    await session.detach();
  }
  const page = await browser.newPage();
  try {
    await page.goto(popupUrl(id));
    const actual = await page.evaluate(() => ({
      id: chrome.runtime.id,
      manifest: chrome.runtime.getManifest(),
    }));
    const expected = JSON.parse(await readFile(join(path, "manifest.json"), "utf8"));
    if (
      actual.id !== id ||
      actual.manifest.name !== expected.name ||
      actual.manifest.background?.service_worker !== expected.background.service_worker ||
      actual.manifest.action?.default_popup !== expected.action.default_popup
    ) {
      throw new Error("loaded extension does not match Solvable's manifest");
    }
    return id;
  } finally {
    await page.close();
  }
}

const popupUrl = (id) => `chrome-extension://${id}/popup.html`;

async function withPage(state, fn, target = "app") {
  const browser = await puppeteer.connect({
    browserURL: `http://127.0.0.1:${state.cdpPort}`,
    defaultViewport: null,
  });
  try {
    const pages = await browser.pages();
    let page;
    if (target === "popup") {
      if (!state.extensionDir) fail("this run has no extension; launch with --extension");
      const url = popupUrl(state.extensionId);
      page = pages.find((p) => p.url().startsWith(url));
      if (!page) {
        // A tab stands in for the toolbar popup, which headless Chrome cannot open.
        page = await browser.newPage();
        await page.goto(url, { waitUntil: "networkidle0" });
      }
      await page.bringToFront();
      await page.setViewport({ width: 320, height: 400 });
      return await fn(page);
    }
    page =
      pages.find((p) => p.url().startsWith(state.webOrigin)) ??
      pages.find((p) => !p.url().startsWith("chrome-extension://")) ??
      (await browser.newPage());
    await page.bringToFront();
    await sizeWindow(page, state.viewport);
    return await fn(page);
  } finally {
    await browser.disconnect();
  }
}

const roleSelector = (role, name) => `::-p-aria([name="${name}"][role="${role}"])`;

async function controlByLabel(page, label) {
  const handle = await page.evaluateHandle((text) => {
    const match = [...document.querySelectorAll("label")].find(
      (l) => l.textContent.trim() === text,
    );
    return match?.control ?? null;
  }, label);
  const element = handle.asElement();
  if (!element) fail(`no control labelled "${label}"`);
  return element;
}

const BROWSER_ACTIONS = {
  async goto(page, state, [path = ""], opts) {
    if (/^[A-Za-z]:[\\/]/.test(path)) {
      fail(
        `"${path}" looks like a shell-converted path; pass app paths without a leading slash (e.g. "setup")`,
      );
    }
    if (opts.width || opts.height) {
      state.viewport = {
        width: Number(opts.width ?? state.viewport.width),
        height: Number(opts.height ?? state.viewport.height),
      };
      await writeFile(join(RUNS, state.id, "state.json"), JSON.stringify(state, null, 2));
      await sizeWindow(page, state.viewport);
    }
    await page.goto(new URL(path.replace(/^\/+/, ""), `${state.webOrigin}/`).href, {
      waitUntil: "networkidle0",
    });
    return { url: page.url() };
  },
  async fill(page, _state, _args, { label, role, name, value = "" }) {
    const control = label
      ? await controlByLabel(page, label)
      : await page.locator(roleSelector(role, name)).setTimeout(5_000).waitHandle();

    await control.focus();
    await page.keyboard.down("Control");
    await page.keyboard.press("KeyA");
    await page.keyboard.up("Control");
    await page.keyboard.press("Backspace");
    if (value) await page.keyboard.type(value);
    return { label, length: value.length };
  },
  async click(page, _state, _args, { role, name }) {
    await page.locator(roleSelector(role, name)).setTimeout(5_000).click();
    await sleep(150);
    return { clicked: `${role} "${name}"`, url: page.url() };
  },
  async select(page, _state, _args, { label, value }) {
    const control = await controlByLabel(page, label);
    const picked = await control.select(value);
    await sleep(150);
    return { label, selected: picked, url: page.url() };
  },
  async hover(page, _state, _args, { role, name }) {
    await page.locator(roleSelector(role, name)).setTimeout(5_000).hover();
    return { hovered: `${role} "${name}"` };
  },
  async press(page, _state, [key]) {
    await page.keyboard.press(key);
    await sleep(150);
    return { pressed: key, url: page.url() };
  },
  async "expect-text"(page, _state, [text], { timeout = "5000" }) {
    await page.waitForFunction(
      (t) => document.body.innerText.includes(t),
      { timeout: Number(timeout) },
      text,
    );
    return { found: text, url: page.url() };
  },
  async "expect-url"(page, _state, [prefix], { timeout = "10000" }) {
    const deadline = Date.now() + Number(timeout);
    while (!page.url().startsWith(prefix)) {
      if (Date.now() > deadline)
        throw new Error(`url is ${page.url()}, expected it to start with ${prefix}`);
      await sleep(100);
    }
    const url = new URL(page.url());
    return { url: url.origin + url.pathname, query: Object.fromEntries(url.searchParams) };
  },
  async rect(page, _state, _args, { role, name, label }) {
    const element = label
      ? await controlByLabel(page, label)
      : await page.locator(roleSelector(role, name)).setTimeout(5_000).waitHandle();
    const r = await element.evaluate((el) => {
      const b = el.getBoundingClientRect();
      return { top: b.top, left: b.left, width: b.width, height: b.height };
    });
    return r;
  },
  async theme(page, _state, [preference]) {
    await page.evaluate(
      (key, p) =>
        localStorage.setItem(key, JSON.stringify({ state: { preference: p }, version: 0 })),
      THEME_STORAGE_KEY,
      preference,
    );
    await page.reload({ waitUntil: "networkidle0" });
    return { theme: await page.evaluate(() => document.documentElement.dataset.theme) };
  },
  async "clear-cookies"(page) {
    const session = await page.createCDPSession();
    await session.send("Network.clearBrowserCookies");
    await session.detach();
    return { cookies: "cleared" };
  },
  async screenshot(page, state, [name]) {
    const path = join(state.evidenceDir, `${name}.png`);
    await page.screenshot({ path });
    return { path };
  },
  async "extension-state"(page, state) {
    if (!state.extensionDir) fail("this run has no extension; launch with --extension");
    const stored = await page.evaluate(() =>
      typeof chrome !== "undefined" && chrome.storage ? chrome.storage.local.get(null) : null,
    );
    if (!stored) fail("run extension-state with --target popup");
    const { token, ...rest } = stored;
    return { ...rest, hasToken: typeof token === "string", tokenLength: token?.length ?? 0 };
  },
  async aria(page, state, [name]) {
    const path = join(state.evidenceDir, `${name}.aria.json`);
    await writeFile(path, JSON.stringify(await page.accessibility.snapshot(), null, 2));
    return { path };
  },
};

async function browserCommand({ id, positionals, values }) {
  const [action, ...args] = positionals;
  const run = BROWSER_ACTIONS[action];
  if (!run)
    fail(`unknown browser action "${action}"; one of ${Object.keys(BROWSER_ACTIONS).join(", ")}`);
  const state = await loadState(id);
  try {
    console.log(
      JSON.stringify(
        await withPage(state, (page) => run(page, state, args, values), values.target ?? "app"),
      ),
    );
  } catch (e) {
    fail(`browser ${action}: ${e.message.split("\n")[0]}`);
  }
}

async function db({ id, positionals: [sql] }) {
  if (!sql || !/^\s*(select|pragma)\b/i.test(sql)) fail("db takes one read-only SELECT or PRAGMA");
  const state = await loadState(id);
  const { DatabaseSync } = await import("node:sqlite");
  const conn = new DatabaseSync(state.dbPath, { readOnly: true });
  try {
    console.log(JSON.stringify(conn.prepare(sql).all()));
  } finally {
    conn.close();
  }
}

// Mirrors apps/api/src/solvedac/cipher.ts so the API can decrypt fixture tokens. If that
// format changes, fixture-backed runs fail at decryption, which points here.
async function sealToken(secret, plaintext, context) {
  const utf8 = new TextEncoder();
  const material = await crypto.subtle.importKey("raw", utf8.encode(secret), "HKDF", false, [
    "deriveKey",
  ]);
  const key = await crypto.subtle.deriveKey(
    {
      name: "HKDF",
      hash: "SHA-256",
      salt: new Uint8Array(),
      info: utf8.encode("solvable/token-cipher/v1"),
    },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt"],
  );
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const sealed = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv, additionalData: utf8.encode(context) },
    key,
    utf8.encode(plaintext),
  );
  const b64 = (bytes) => Buffer.from(bytes).toString("base64url");
  return ["v1", b64(iv), b64(new Uint8Array(sealed))].join(".");
}

// Real solved.ac consent cannot happen in a verification run (unregistered redirect URI,
// Cloudflare challenge), so this writes the one row the entry guard reads. Its tokens decrypt
// but solved.ac rejects them: user-token calls fail like a revoked grant would.
async function fixture({ id, positionals: [name], values }) {
  if (name !== "solvedac-link") fail('fixture takes "solvedac-link" [--revoked]');
  // The relay drops "fixture-" tokens so solved.ac answers with public data; a revoked
  // fixture keeps its token, which solved.ac rejects like a grant the owner withdrew.
  const tokenPrefix = values.revoked ? "revoked" : "fixture";
  const state = await loadState(id);
  const { DatabaseSync } = await import("node:sqlite");
  const conn = new DatabaseSync(state.dbPath);
  try {
    const owner = conn.prepare("select id from users limit 1").get();
    if (!owner) fail("no owner yet; complete password setup through the screen first");
    const later = (ms) => Date.now() + ms;
    const secret = state.envPlaceholders.includes("SOLVABLE_SECRET")
      ? ENV_PLACEHOLDERS.SOLVABLE_SECRET
      : (process.env.SOLVABLE_SECRET ?? (await readDotEnv()).SOLVABLE_SECRET);
    const access = await sealToken(secret, `${tokenPrefix}-access`, `${owner.id}:access`);
    const refresh = await sealToken(secret, `${tokenPrefix}-refresh`, `${owner.id}:refresh`);
    conn
      .prepare(
        `insert or replace into solvedac_links
         (user_id, solvedac_id, handle, scope, access_token, access_expires_at, refresh_token, refresh_expires_at)
         values (?, 1, 'verify-fixture', 'profile solves bookmarks bookmarks.write offline.access',
                 ?, ?, ?, ?)`,
      )
      .run(owner.id, access, later(3_600_000), refresh, later(90 * 86_400_000));
    console.log(JSON.stringify({ fixture: name, handle: "verify-fixture" }));
  } finally {
    conn.close();
  }
}

async function cleanup({ id }) {
  const state = await loadState(id);
  const runDir = join(RUNS, id);
  const killed = Object.fromEntries(
    Object.entries(state.pids).map(([n, pid]) => [n, killTree(pid)]),
  );
  await sleep(500);
  for (const log of ["api.log", "web.log", "chrome.log", "relay.log"]) {
    const from = join(runDir, log);
    if (existsSync(from)) await cp(from, join(state.evidenceDir, log));
  }
  await rm(runDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
  const freed = [state.apiPort, state.webPort, state.cdpPort, state.relayPort].every(
    (p) => listeningPids(p).length === 0,
  );
  console.log(
    JSON.stringify({
      id,
      killed,
      portsFreed: freed,
      runDirRemoved: !existsSync(runDir),
      evidenceDir: state.evidenceDir,
    }),
  );
  if (!freed || existsSync(runDir)) process.exit(1);
}

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: {
    id: { type: "string", default: "default" },
    label: { type: "string" },
    value: { type: "string" },
    role: { type: "string" },
    name: { type: "string" },
    width: { type: "string" },
    height: { type: "string" },
    timeout: { type: "string" },
    revoked: { type: "boolean" },
    extension: { type: "boolean" },
    "fake-status": { type: "boolean" },
    target: { type: "string" },
  },
});

const [command, ...rest] = positionals;
const commands = { launch, doctor, browser: browserCommand, db, fixture, cleanup };
if (!commands[command]) {
  fail(
    `usage: cli.mjs <launch|doctor|browser|db|fixture|cleanup> [--id <run>] ...; see .claude/skills/verify-solvable/SKILL.md`,
  );
}
await commands[command]({ id: values.id, positionals: rest, values });
