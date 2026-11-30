#!/usr/bin/env node
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import puppeteer from "puppeteer-core";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const { values } = parseArgs({ options: { id: { type: "string", default: "capture-proof" } } });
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
    {
      cwd: root,
      encoding: "utf8",
    },
  ).trim();
  trace.push({ command: args, output });
  console.log(output);
  return args[0] === "doctor" ? output : output ? JSON.parse(output) : null;
}
const ui = (...args) => cli("browser", ...args);
const popupUi = (...args) => ui(...args, "--target", "popup");
const metadata = (problemId, judge, key) => ({
  problemId,
  title: `${judge.toUpperCase()} 수집 검증`,
  originalTitle: null,
  level: 1,
  solvedUserCount: 1,
  votedUserCount: 1,
  tags: [],
  status: null,
  rated: true,
  standard: true,
  contests: [],
  links: [
    {
      ojId: judge,
      name: judge.toUpperCase(),
      url:
        judge === "boj"
          ? `https://www.acmicpc.net/problem/${key}`
          : `https://doj.kr/ko/problems/${key}`,
    },
  ],
});
let browser;
let launched = false;
try {
  const ready = cli("launch", "--extension");
  launched = true;
  cli("doctor");
  ui("goto", "setup");
  ui("fill", "--label", "비밀번호", "--value", "correct horse");
  ui("fill", "--label", "비밀번호 확인", "--value", "correct horse");
  ui("click", "--role", "button", "--name", "다음");
  ui("expect-text", "solved.ac 연결");
  cli("fixture", "solvedac-link");
  ui("goto", "settings");
  popupUi("fill", "--label", "Solvable 주소", "--value", ready.webOrigin);
  popupUi("click", "--role", "button", "--name", "연결");
  popupUi("expect-text", "연결됨");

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
  const details = new Map([
    [`${ready.webOrigin}/api/problems/1000`, metadata(1000, "boj", "1000")],
    [`${ready.webOrigin}/api/problems/900001`, metadata(900001, "doj", "532")],
  ]);
  await app.setRequestInterception(true);
  app.on("request", (request) => {
    const requestUrl = new URL(request.url());
    const detail = details.get(`${requestUrl.origin}${requestUrl.pathname}`);
    const action =
      request.url() === fixtureImageUrl
        ? request.respond({ status: 200, contentType: "image/gif", body: fixtureImage })
        : detail
          ? request.respond({
              status: 200,
              contentType: "application/json",
              body: JSON.stringify(detail),
            })
          : request.continue();
    void action.catch(() => undefined);
  });
  const cases = [
    {
      judge: "boj",
      key: "1000",
      pageId: 1000,
      url: "https://www.acmicpc.net/problem/1000",
      text: "확장 수집 검증용 합계 문제입니다.",
      input: "1 2\n  3 4\n",
      output: "3\n7\n",
    },
    {
      judge: "doj",
      key: "532",
      pageId: 900001,
      url: "https://doj.kr/ko/problems/capture-practice",
      text: "DOJ 확장 수집 검증용 본문입니다.",
      input: " 4\n",
      output: "16\n",
    },
  ];
  for (const item of cases) {
    await app.bringToFront();
    await app.goto(`${ready.webOrigin}/problems/${item.pageId}`, { waitUntil: "networkidle0" });
    await app.waitForFunction(() => document.body.innerText.includes("옆 창에서 본문 열기"));
    const instance = await app.evaluate(
      () => (globalThis.__captureViewInstance = crypto.randomUUID()),
    );
    const judge = await browser.newPage();
    const fixture = (
      await readFile(join(root, `packages/capture/test/fixtures/${item.judge}.html`), "utf8")
    ).replace(
      "</div></section>",
      '<a href="javascript:window.__captureXss=1">unsafe</a><script>window.__captureXss=1</script></div></section>',
    );
    await judge.setRequestInterception(true);
    judge.on("request", (request) => {
      void request
        .respond(
          request.url() === fixtureImageUrl
            ? { status: 200, contentType: "image/gif", body: fixtureImage }
            : {
                status: 200,
                contentType: "text/html; charset=utf-8",
                body: request.isNavigationRequest() ? fixture : "",
              },
        )
        .catch(() => undefined);
    });
    await judge.goto(item.url, { waitUntil: "networkidle0" });
    await app.waitForFunction(
      (text) => document.body.innerText.includes(text),
      { timeout: 15000, polling: 100 },
      item.text,
    );
    assert.equal(
      await app.evaluate(() => globalThis.__captureViewInstance),
      instance,
      "capture must update without a page reload",
    );
    assert.equal(await app.evaluate(() => globalThis.__captureXss), undefined);
    const samples = await app.$$eval('section[aria-label="문제 본문"] pre', (nodes) =>
      nodes.map((node) => node.textContent),
    );
    assert.ok(samples.includes(item.input), "sample input whitespace must survive");
    assert.ok(samples.includes(item.output), "sample output whitespace must survive");
    await app.bringToFront();
    const copy = await app
      .locator('::-p-aria([name="예제 입력 1 복사"][role="button"])')
      .waitHandle();
    const beforeCopy = await copy.boundingBox();
    await copy.click();
    await app.waitForSelector('button[aria-label="예제 입력 1 복사됨"]', { timeout: 5000 });
    const clipboard = await app.evaluate(() => navigator.clipboard.readText());
    assert.equal(clipboard.replace(/\r\n/g, "\n"), item.input);
    assert.deepEqual(
      await copy.boundingBox(),
      beforeCopy,
      "copy feedback must not move the button",
    );
    assert.ok(await app.$('section[aria-label="문제 본문"] .katex'), "TeX must render");
    if (item.judge === "boj") {
      await app.waitForFunction(
        (url) =>
          [...document.querySelectorAll('section[aria-label="문제 본문"] img')].some(
            (image) => image.src === url && image.complete && image.naturalWidth > 0,
          ),
        { polling: 100, timeout: 5000 },
        fixtureImageUrl,
      );
    }
    const rows = cli(
      "db",
      `select judge, problem_key, content from problem_statements where judge='${item.judge}'`,
    );
    assert.equal(rows.length, 1);
    assert.equal(rows[0].problem_key, item.key);
    const stored = JSON.parse(rows[0].content);
    assert.equal(stored.samples[0].input, item.input);
    assert.equal(stored.samples[0].output, item.output);
    assert.ok(!stored.sections.some((section) => /<script|javascript:/i.test(section.html)));
    if (item.judge === "boj") {
      await judge.evaluate(() => {
        const changed = document.createElement("p");
        changed.textContent = "BOJ 변경 본문 검증";
        document.getElementById("problem_description").append(changed);
      });
      await app.waitForFunction(() => document.body.innerText.includes("BOJ 변경 본문 검증"), {
        timeout: 15000,
        polling: 100,
      });
      assert.equal(await app.evaluate(() => globalThis.__captureViewInstance), instance);
      assert.equal(
        cli("db", "select count(*) as count from problem_statements where judge='boj'")[0].count,
        1,
      );
    }
    await app.bringToFront();
    await app.screenshot({ path: join(evidence, `${item.judge}-live.png`) });
    await judge.close();
    await app.reload({ waitUntil: "networkidle0" });
    await app.waitForFunction((text) => document.body.innerText.includes(text), {}, item.text);
    trace.push({
      result: "PASS",
      judge: item.judge,
      proof: "native/slug identity, live update, sanitized HTML, samples, math, saved reload",
    });
  }

  const workerTarget = await browser.waitForTarget(
    (target) =>
      target.type() === "service_worker" &&
      target.url().startsWith(`chrome-extension://${state.extensionId}/`),
  );
  const worker = await workerTarget.worker();
  await worker.evaluate(() => {
    globalThis.__captureOriginalFetch = globalThis.fetch;
    globalThis.fetch = (input, options) =>
      String(input).endsWith("/api/extension/captures")
        ? Promise.resolve(new Response("temporary outage", { status: 503 }))
        : globalThis.__captureOriginalFetch(input, options);
  });
  const pendingPage = await browser.newPage();
  const pendingFixture = (
    await readFile(join(root, "packages/capture/test/fixtures/doj.html"), "utf8")
  ).replace("DOJ 확장 수집 검증용 본문입니다.", "오프라인 수집 보존 검증");
  await pendingPage.setRequestInterception(true);
  pendingPage.on("request", (request) => {
    void request
      .respond({ status: 200, contentType: "text/html; charset=utf-8", body: pendingFixture })
      .catch(() => undefined);
  });
  await pendingPage.goto("https://doj.kr/ko/problems/532", { waitUntil: "networkidle0" });
  const popup = (await browser.pages()).find((page) =>
    page.url().startsWith(`chrome-extension://${state.extensionId}/popup.html`),
  );
  await popup.waitForFunction(
    async () =>
      Object.keys(await chrome.storage.local.get(null)).some((key) =>
        key.startsWith("pendingCapture:"),
      ),
    { polling: 100, timeout: 10000 },
  );
  await pendingPage.close();
  await worker.evaluate(() => {
    globalThis.fetch = globalThis.__captureOriginalFetch;
    delete globalThis.__captureOriginalFetch;
  });
  await popup.evaluate(() => chrome.runtime.sendMessage({ type: "status" }));
  await app.waitForFunction(() => document.body.innerText.includes("오프라인 수집 보존 검증"), {
    polling: 100,
    timeout: 10000,
  });
  assert.equal(
    await popup.evaluate(
      async () =>
        Object.keys(await chrome.storage.local.get(null)).filter((key) =>
          key.startsWith("pendingCapture:"),
        ).length,
    ),
    0,
  );
  trace.push({
    result: "PASS",
    proof: "503 queues snapshot, survives closing judge tab, retries after recovery",
  });

  await app.setViewport({ width: 375, height: 720 });
  await app.evaluate(() => {
    localStorage.setItem(
      "solvable:theme",
      JSON.stringify({ state: { preference: "dark" }, version: 0 }),
    );
  });
  await app.reload({ waitUntil: "networkidle0" });
  await app.waitForFunction(() => document.body.innerText.includes("오프라인 수집 보존 검증"));
  assert.equal(await app.evaluate(() => document.documentElement.dataset.theme), "dark");
  const mobile = await app.evaluate(() => ({
    viewport: innerWidth,
    document: document.documentElement.scrollWidth,
  }));
  assert.equal(mobile.document, mobile.viewport, "mobile document must not overflow");
  await app.screenshot({ path: join(evidence, "doj-mobile-dark.png") });
  trace.push({ result: "PASS", proof: "375px dark layout", ...mobile });
  console.log("PASS: real extension → upload API → SQLite → live problem page, BOJ and DOJ");
} catch (error) {
  trace.push({ result: "FAIL", error: String(error) });
  if (browser) {
    const pages = await browser.pages();
    for (const page of pages) {
      trace.push({
        url: page.url(),
        visible: await page.evaluate(() => document.visibilityState),
        text: await page.evaluate(() => document.body.innerText.slice(0, 1200)),
      });
    }
    cli(
      "db",
      "select judge, problem_key, content like '%BOJ 변경%' as changed from problem_statements",
    );
    popupUi("extension-state");
  }
  throw error;
} finally {
  await browser?.disconnect();
  await writeFile(join(evidence, "capture-flow.json"), JSON.stringify(trace, null, 2));
  if (launched) cli("cleanup");
}
