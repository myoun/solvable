#!/usr/bin/env node
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import puppeteer from "puppeteer-core";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const { values } = parseArgs({ options: { id: { type: "string", default: "bookmarklet-proof" } } });
const id = values.id;
const evidence = join(root, ".verify/evidence", id);
const trace = [];
const fixtureImageUrl = "https://www.acmicpc.net/images/capture-example.png";
const fixtureImage = Buffer.from(
  "R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7",
  "base64",
);
await mkdir(evidence, { recursive: true });
function cli(...args) {
  const output = execFileSync(
    process.execPath,
    [join(root, "tools/verify/cli.mjs"), ...args, "--id", id],
    { cwd: root, encoding: "utf8" },
  ).trim();
  trace.push({ command: args, output });
  console.log(output);
  return args[0] === "doctor" ? output : output ? JSON.parse(output) : null;
}
const ui = (...args) => cli("browser", ...args);

/** Serves an authored fixture at a real judge origin; every other request goes to the network. */
async function judgePage(browser, url, fixtureName) {
  const page = await browser.newPage();
  const judgeRequests = [];
  const fixture = await readFile(
    join(root, `packages/capture/test/fixtures/${fixtureName}.html`),
    "utf8",
  );
  await page.setRequestInterception(true);
  page.on("request", (request) => {
    const target = new URL(request.url());
    if (target.origin === new URL(url).origin) judgeRequests.push(request.url());
    if (request.url() === url)
      void request
        .respond({ status: 200, contentType: "text/html; charset=utf-8", body: fixture })
        .catch(() => undefined);
    else if (request.url() === fixtureImageUrl)
      void request
        .respond({ status: 200, contentType: "image/gif", body: fixtureImage })
        .catch(() => undefined);
    else void request.continue().catch(() => undefined);
  });
  await page.goto(url, { waitUntil: "networkidle0" });
  return { page, judgeRequests };
}

/** Taps the bookmark the way a user does: a real click on a javascript: link. */
async function tapBookmark(page, href) {
  await page.bringToFront();
  await page.evaluate((value) => {
    document.getElementById("__bookmark")?.remove();
    const anchor = document.createElement("a");
    anchor.id = "__bookmark";
    anchor.href = value;
    anchor.textContent = "Solvable 캡처";
    document.body.appendChild(anchor);
  }, href);
  await page.click("#__bookmark");
}

let browser;
let launched = false;
try {
  const ready = cli("launch");
  launched = true;
  cli("doctor");
  ui("goto", "setup");
  ui("fill", "--label", "비밀번호", "--value", "correct horse");
  ui("fill", "--label", "비밀번호 확인", "--value", "correct horse");
  ui("click", "--role", "button", "--name", "다음");
  ui("expect-text", "solved.ac 연결");
  cli("fixture", "solvedac-link");
  ui("goto", "settings");
  ui("expect-text", "북마클릿 주소");
  ui("expect-text", "Android Chrome");
  ui("expect-text", "iOS Safari");

  const state = JSON.parse(await readFile(join(root, ".verify/runs", id, "state.json"), "utf8"));
  browser = await puppeteer.connect({
    browserURL: `http://127.0.0.1:${state.cdpPort}`,
    defaultViewport: null,
  });
  await browser
    .defaultBrowserContext()
    .overridePermissions(ready.webOrigin, [
      "clipboard-read",
      "clipboard-write",
      "clipboard-sanitized-write",
    ]);
  const app = (await browser.pages()).find((page) => page.url().startsWith(ready.webOrigin));
  await app.bringToFront();
  const copy = await app.locator('::-p-aria(복사[role="button"])').waitHandle();
  const beforeCopy = await copy.boundingBox();
  await app.screenshot({ path: join(evidence, "settings-bookmarklet.png") });
  await copy.click();
  await app.waitForFunction(() => document.body.innerText.includes("복사됨"));
  assert.deepEqual(await copy.boundingBox(), beforeCopy, "copy feedback must not move the button");
  const href = await app.evaluate(() => navigator.clipboard.readText());
  assert.ok(href.startsWith("javascript:"), "the bookmark is a javascript: loader");
  assert.ok(href.includes(`${ready.webOrigin}/api/bookmarklet.js`), "the origin is baked in");
  const dragHref = await app.$eval(
    'a[aria-label="Solvable 캡처 링크, 북마크바로 드래그"]',
    (node) => node.getAttribute("href"),
  );
  assert.equal(dragHref, href, "the draggable link carries the same bookmark");
  trace.push({ result: "PASS", proof: "settings copy, stable button, draggable link" });

  // BOJ: tap, handshake, save, problem link.
  const boj = await judgePage(browser, "https://www.acmicpc.net/problem/1000", "boj");
  const captureTarget = await Promise.all([
    browser.waitForTarget((target) => target.url() === `${ready.webOrigin}/capture`, {
      timeout: 15000,
    }),
    tapBookmark(boj.page, href),
  ]).then(([target]) => target);
  const capture = await captureTarget.page();
  await capture.waitForFunction(() => document.body.innerText.includes("저장됨"), {
    timeout: 15000,
    polling: 100,
  });
  await capture.waitForFunction(() => document.body.innerText.includes("합계 연습"));
  assert.ok(
    await capture.$('a[href="/problems/1000"]'),
    "BOJ capture links to the solved.ac problem page",
  );
  await capture.screenshot({ path: join(evidence, "capture-boj.png") });
  assert.deepEqual(cli("db", "select judge, problem_key from problem_statements"), [
    { judge: "boj", problem_key: "1000" },
  ]);
  assert.deepEqual(
    boj.judgeRequests.filter((url) => url !== fixtureImageUrl && !url.endsWith("/favicon.ico")),
    ["https://www.acmicpc.net/problem/1000"],
    "the bookmarklet must not fetch judge pages",
  );
  trace.push({
    result: "PASS",
    proof: "BOJ handshake, session save, problem link, no judge fetch",
  });

  // Running twice reuses the runner and the named window; still one row.
  const targetsBefore = (await browser.targets()).length;
  await tapBookmark(boj.page, href);
  await capture.waitForFunction(() => document.body.innerText.includes("저장됨"), {
    timeout: 15000,
    polling: 100,
  });
  assert.equal((await browser.targets()).length, targetsBefore, "no second capture window");
  assert.equal(
    cli("db", "select count(*) as count from problem_statements")[0].count,
    1,
    "repeat runs upsert one snapshot",
  );
  await boj.page.bringToFront();
  await boj.page.waitForFunction(
    () => document.querySelectorAll('script[src*="bookmarklet"]').length === 0,
    { timeout: 5000, polling: 100 },
  );
  trace.push({ result: "PASS", proof: "repeat run: one window, one row, no stacked scripts" });

  // DOJ: saved state without a problem link.
  const doj = await judgePage(browser, "https://doj.kr/ko/problems/capture-practice", "doj");
  const dojTarget = await Promise.all([
    browser.waitForTarget(
      (target) => target.url() === `${ready.webOrigin}/capture` && target !== captureTarget,
      { timeout: 15000 },
    ),
    tapBookmark(doj.page, href),
  ]).then(([target]) => target);
  const dojCapture = await dojTarget.page();
  await dojCapture.waitForFunction(() => document.body.innerText.includes("DOJ · 저장됨"), {
    timeout: 15000,
    polling: 100,
  });
  assert.equal(await dojCapture.$('a[href^="/problems/"]'), null, "DOJ has no solved.ac link");
  await dojCapture.screenshot({ path: join(evidence, "capture-doj.png") });
  assert.equal(
    cli("db", "select count(*) as count from problem_statements where judge='doj'")[0].count,
    1,
  );
  trace.push({ result: "PASS", proof: "DOJ slug capture saved without a problem link" });

  // Unsupported page: a toast, no window.
  const other = await judgePage(browser, "https://www.acmicpc.net/", "boj");
  const targetsHere = (await browser.targets()).length;
  await tapBookmark(other.page, href);
  await other.page.waitForFunction(
    () =>
      document.querySelector("[data-solvable-toast]")?.textContent ===
      "캡처할 수 있는 문제 페이지가 아닙니다.",
    { timeout: 5000, polling: 100 },
  );
  assert.equal((await browser.targets()).length, targetsHere, "no window on unsupported pages");
  trace.push({ result: "PASS", proof: "unsupported page guard" });

  // Signed out: login returns the capture window to /capture and finishes the save.
  ui("clear-cookies");
  await tapBookmark(boj.page, href);
  await capture.bringToFront();
  await capture.waitForSelector('input[autocomplete="current-password"]', { timeout: 15000 });
  assert.ok(capture.url().includes("/login?next="), "the guard keeps the capture return path");
  await capture.type('input[autocomplete="current-password"]', "correct horse");
  await capture.locator('::-p-aria(로그인[role="button"])').click();
  await capture.waitForFunction(() => document.body.innerText.includes("저장됨"), {
    timeout: 15000,
    polling: 100,
  });
  assert.ok(capture.url().endsWith("/capture"), "login lands back on the capture page");
  await capture.screenshot({ path: join(evidence, "login-return.png") });
  trace.push({ result: "PASS", proof: "signed-out capture finishes after login" });

  // Direct visit without an opener says what to do.
  await app.bringToFront();
  await app.goto(`${ready.webOrigin}/capture`, { waitUntil: "networkidle0" });
  await app.waitForFunction(() => document.body.innerText.includes("캡처 없음"));
  trace.push({ result: "PASS", proof: "detached /capture state" });

  // Mobile dark layout.
  await app.setViewport({ width: 375, height: 720 });
  await app.evaluate(() => {
    localStorage.setItem(
      "solvable:theme",
      JSON.stringify({ state: { preference: "dark" }, version: 0 }),
    );
  });
  await app.goto(`${ready.webOrigin}/settings`, { waitUntil: "networkidle0" });
  await app.waitForFunction(() => document.body.innerText.includes("북마클릿 주소"));
  assert.equal(await app.evaluate(() => document.documentElement.dataset.theme), "dark");
  const mobile = await app.evaluate(() => ({
    viewport: innerWidth,
    document: document.documentElement.scrollWidth,
  }));
  assert.equal(mobile.document, mobile.viewport, "mobile document must not overflow");
  await app.screenshot({ path: join(evidence, "settings-mobile-dark.png") });
  trace.push({ result: "PASS", proof: "375px dark settings layout", ...mobile });

  console.log("PASS: bookmarklet → handshake → session save → result, BOJ and DOJ");
} catch (error) {
  trace.push({ result: "FAIL", error: String(error) });
  if (browser)
    for (const page of await browser.pages())
      trace.push({
        url: page.url(),
        text: await page.evaluate(() => document.body.innerText.slice(0, 1200)).catch(() => ""),
      });
  throw error;
} finally {
  await browser?.disconnect();
  await writeFile(join(evidence, "bookmarklet-flow.json"), JSON.stringify(trace, null, 2));
  if (launched) cli("cleanup");
}
