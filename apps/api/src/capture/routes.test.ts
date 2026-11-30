import { describe, expect, test } from "bun:test";
import { eq } from "drizzle-orm";
import type { CapturedStatement, ProblemCapture } from "@solvable/core";

import app from "../app";
import { createSession } from "../auth/sessions";
import { problemStatements, users } from "../db/schema";
import { issueToken, revokeConnection } from "../extension/connections";
import { insertUser, useTestDb } from "../test/db";
import { bookmarkletScript } from "./bookmarklet";

const ctx = useTestDb();
const SOURCE = "https://www.acmicpc.net/problem/1000";
const readPath = (sourceUrl = SOURCE) =>
  `/api/statements?sourceUrl=${encodeURIComponent(sourceUrl)}`;

function capture(patch: Partial<ProblemCapture> = {}): ProblemCapture {
  return {
    sourceUrl: SOURCE,
    title: "A+B",
    sections: [{ title: "문제", html: "<p>두 정수의 합을 구하세요.</p>" }],
    limits: { time: "2 초", memory: "128 MB" },
    samples: [{ input: " 1 2\r\n\n", output: "3\n", explanationHtml: null }],
    ...patch,
  };
}

function request({
  path = "/api/extension/captures",
  method = "POST",
  body,
  cookie,
  token,
}: {
  path?: string;
  method?: string;
  body?: unknown;
  cookie?: string;
  token?: string;
}) {
  const headers = new Headers({ origin: "http://localhost", "content-type": "application/json" });
  if (cookie) headers.set("cookie", cookie);
  if (token) headers.set("authorization", `Bearer ${token}`);
  return app.request(
    path,
    { method, headers, body: body === undefined ? undefined : JSON.stringify(body) },
    { db: ctx.db },
  );
}

async function owner() {
  const userId = await insertUser(ctx.db);
  const { token: session } = await createSession(ctx.db, userId);
  const issued = await issueToken(ctx.db, userId, "Chrome · Windows");
  return { userId, cookie: `__Host-session=${session}`, ...issued };
}

describe("captured statements", () => {
  test("upload needs an extension token and read needs the owner's session", async () => {
    const auth = await owner();
    expect((await request({ body: capture() })).status).toBe(401);
    expect((await request({ body: capture(), cookie: auth.cookie })).status).toBe(401);
    expect((await request({ body: capture(), token: "x".repeat(43) })).status).toBe(401);
    expect((await request({ path: readPath(), method: "GET" })).status).toBe(401);
    expect((await request({ path: readPath(), method: "GET", token: auth.token })).status).toBe(
      401,
    );
    expect(await ctx.db.select().from(problemStatements)).toEqual([]);
  });

  test("stores and reads a snapshot without a solved.ac connection", async () => {
    const auth = await owner();
    const before = Date.now();
    const response = await request({ body: capture(), token: auth.token });
    expect(response.status).toBe(200);
    const { statement }: { statement: CapturedStatement } = await response.json();
    expect(statement).toMatchObject({
      ...capture(),
      judge: "boj",
      problemKey: "1000",
    });
    expect(Date.parse(statement.capturedAt)).toBeGreaterThanOrEqual(before);
    expect(Date.parse(statement.capturedAt)).toBeLessThanOrEqual(Date.now());
    const read = await request({ path: readPath(), method: "GET", cookie: auth.cookie });
    expect(read.status).toBe(200);
    expect(await read.json()).toEqual({ statement });
  });

  test("normalizes equivalent source URLs and updates one snapshot", async () => {
    const auth = await owner();
    await request({ body: capture(), token: auth.token });
    const next = capture({
      sourceUrl: "https://acmicpc.net/problem/1000/?lang=ko",
      title: "갱신한 제목",
    });
    const response = await request({ body: next, token: auth.token });
    expect(response.status).toBe(200);
    const read = await request({
      path: readPath("https://acmicpc.net/problem/1000"),
      method: "GET",
      cookie: auth.cookie,
    });
    expect(await read.json()).toMatchObject({
      statement: { title: "갱신한 제목", sourceUrl: SOURCE },
    });
    expect(await ctx.db.select().from(problemStatements)).toHaveLength(1);
  });

  test("keeps judge identities separate and accepts DOJ language aliases", async () => {
    const auth = await owner();
    await request({ body: capture(), token: auth.token });
    const doj = capture({ sourceUrl: "https://doj.kr/en/problems/1000", title: "DOJ 문제" });
    expect((await request({ body: doj, token: auth.token })).status).toBe(200);
    const read = await request({
      path: readPath("https://doj.kr/problems/1000"),
      method: "GET",
      cookie: auth.cookie,
    });
    expect(await read.json()).toMatchObject({
      statement: {
        judge: "doj",
        problemKey: "1000",
        title: "DOJ 문제",
        sourceUrl: "https://doj.kr/ko/problems/1000",
      },
    });
    expect(await ctx.db.select().from(problemStatements)).toHaveLength(2);
  });

  test("keeps snapshots private to their owner", async () => {
    const first = await owner();
    const second = await owner();
    await request({ body: capture(), token: first.token });
    const read = await request({ path: readPath(), method: "GET", cookie: second.cookie });
    expect(await read.json()).toEqual({ statement: null });
    await request({ body: capture({ title: "다른 소유자" }), token: second.token });
    const original = await request({ path: readPath(), method: "GET", cookie: first.cookie });
    expect(await original.json()).toMatchObject({ statement: { title: "A+B" } });
    expect(await ctx.db.select().from(problemStatements)).toHaveLength(2);
  });

  test("revoked tokens cannot replace an existing snapshot", async () => {
    const auth = await owner();
    await request({ body: capture(), token: auth.token });
    await revokeConnection(ctx.db, auth.userId, auth.connection.id);
    const denied = await request({ body: capture({ title: "바뀌면 안 됨" }), token: auth.token });
    expect(denied.status).toBe(401);
    const read = await request({ path: readPath(), method: "GET", cookie: auth.cookie });
    expect(await read.json()).toMatchObject({ statement: { title: "A+B" } });
  });

  test("removes snapshots when the owner is deleted", async () => {
    const auth = await owner();
    await request({ body: capture(), token: auth.token });
    await ctx.db.delete(users).where(eq(users.id, auth.userId));
    expect(await ctx.db.select().from(problemStatements)).toEqual([]);
  });

  test.each([
    null,
    {},
    capture({ sourceUrl: "https://example.com/problem/1000" }),
    capture({ sourceUrl: "http://www.acmicpc.net/problem/1000" }),
    capture({ title: " " }),
    capture({ sections: [] }),
    { ...capture(), sections: [{ title: "문제", html: null }] },
    { ...capture(), limits: { time: 2, memory: null } },
    { ...capture(), samples: [{ input: 1, output: "3", explanationHtml: null }] },
    capture({ sections: [{ title: "문제", html: "<script>alert(1)</script>" }] }),
  ])("rejects malformed or empty captures %#", async (body) => {
    const auth = await owner();
    expect((await request({ body, token: auth.token })).status).toBe(400);
    expect(await ctx.db.select().from(problemStatements)).toEqual([]);
  });

  test("rejects malformed JSON", async () => {
    const auth = await owner();
    const response = await app.request(
      "/api/extension/captures",
      {
        method: "POST",
        headers: { authorization: `Bearer ${auth.token}`, "content-type": "application/json" },
        body: "{",
      },
      { db: ctx.db },
    );
    expect(response.status).toBe(400);
  });

  test("rejects oversized upload bodies", async () => {
    const auth = await owner();
    const response = await request({
      token: auth.token,
      body: capture({ sections: [{ title: "문제", html: "x".repeat(4 * 1024 * 1024) }] }),
    });
    expect(response.status).toBe(413);
    expect(await ctx.db.select().from(problemStatements)).toEqual([]);
  });

  test("returns null for an unseen source and rejects invalid read URLs", async () => {
    const auth = await owner();
    const read = await request({ path: readPath(), method: "GET", cookie: auth.cookie });
    expect(await read.json()).toEqual({ statement: null });
    const invalid = await request({
      path: readPath("https://example.com/1000"),
      method: "GET",
      cookie: auth.cookie,
    });
    expect(invalid.status).toBe(400);
  });

  test("sanitizes HTML while preserving prose, relative images, TeX, tables, and exact sample bytes", async () => {
    const auth = await owner();
    const payload = capture({
      sections: [
        {
          title: "문제",
          html: '<p style="color:red" onclick="alert(1)">$A+B$ <strong>합</strong></p><script>alert(1)</script><iframe src="https://evil.example">hidden frame</iframe><svg onload="alert(1)"><text>bad</text></svg><form><input autofocus></form><a href="/help" onclick="alert(1)">도움말</a><img src="/images/sample.png" alt="도식" onerror="alert(1)" srcset="https://evil.example/x"><table><tbody><tr><td colspan="2">표</td></tr></tbody></table>',
        },
      ],
      samples: [
        {
          input: "  <script>\r\n\n",
          output: " 3\n\n",
          explanationHtml: '<p>예제 <em>설명</em><img src="javascript:alert(1)"></p>',
        },
      ],
    });
    const response = await request({ body: payload, token: auth.token });
    expect(response.status).toBe(200);
    const { statement }: { statement: CapturedStatement } = await response.json();
    const html = statement.sections[0]!.html;
    expect(html).toContain("<p>$A+B$ <strong>합</strong></p>");
    expect(html).toContain('href="https://www.acmicpc.net/help"');
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noreferrer noopener"');
    expect(html).toContain('src="https://www.acmicpc.net/images/sample.png"');
    expect(html).toContain('alt="도식"');
    expect(html).toContain('<td colspan="2">표</td>');
    expect(html).not.toMatch(/script|iframe|svg|form|style=|on\w+=|srcset/);
    expect(statement.samples).toEqual([
      { input: "  <script>\r\n\n", output: " 3\n\n", explanationHtml: "<p>예제 <em>설명</em></p>" },
    ]);
    const read = await request({ path: readPath(), method: "GET", cookie: auth.cookie });
    expect(await read.json()).toEqual({ statement });
  });

  test.each([
    "javascript:alert(1)",
    "java&#x73;cript:alert(1)",
    "data:text/html,attack",
    "vbscript:alert(1)",
    "file:///secret",
  ])("strips active or local URLs %s", async (url) => {
    const auth = await owner();
    const response = await request({
      token: auth.token,
      body: capture({
        sections: [
          { title: "문제", html: `<p>본문</p><a href="${url}">링크</a><img src="${url}">` },
        ],
      }),
    });
    const { statement }: { statement: CapturedStatement } = await response.json();
    expect(statement.sections[0]!.html).toBe(
      '<p>본문</p><a target="_blank" rel="noreferrer noopener">링크</a>',
    );
  });
});

describe("session captures", () => {
  const path = "/api/captures";

  test("saves with the owner's session cookie and reads back", async () => {
    const auth = await owner();
    const response = await request({ path, body: capture(), cookie: auth.cookie });
    expect(response.status).toBe(200);
    const { statement }: { statement: CapturedStatement } = await response.json();
    expect(statement).toMatchObject({ ...capture(), judge: "boj", problemKey: "1000" });
    const read = await request({ path: readPath(), method: "GET", cookie: auth.cookie });
    expect(await read.json()).toEqual({ statement });
  });

  test("shares the extension route's upsert and sanitization", async () => {
    const auth = await owner();
    await request({ body: capture(), token: auth.token });
    const response = await request({
      path,
      body: capture({
        title: "북마클릿 갱신",
        sections: [
          { title: "문제", html: '<p onclick="alert(1)">본문</p><script>alert(1)</script>' },
        ],
      }),
      cookie: auth.cookie,
    });
    expect(response.status).toBe(200);
    const { statement }: { statement: CapturedStatement } = await response.json();
    expect(statement.title).toBe("북마클릿 갱신");
    expect(statement.sections[0]!.html).toBe("<p>본문</p>");
    expect(await ctx.db.select().from(problemStatements)).toHaveLength(1);
  });

  test("rejects missing auth and extension-only auth", async () => {
    const auth = await owner();
    expect((await request({ path, body: capture() })).status).toBe(401);
    expect((await request({ path, body: capture(), token: auth.token })).status).toBe(401);
    expect(await ctx.db.select().from(problemStatements)).toEqual([]);
  });

  test("rejects a cross-site simple request even with the owner's cookie", async () => {
    const auth = await owner();
    const response = await app.request(
      path,
      {
        method: "POST",
        headers: {
          origin: "https://www.acmicpc.net",
          "content-type": "text/plain",
          cookie: auth.cookie,
        },
        body: JSON.stringify(capture()),
      },
      { db: ctx.db },
    );
    expect(response.status).toBe(403);
    expect(await ctx.db.select().from(problemStatements)).toEqual([]);
  });

  test.each([
    null,
    {},
    capture({ sourceUrl: "https://example.com/problem/1000" }),
    capture({ title: " " }),
    capture({ sections: [] }),
    capture({ sections: [{ title: "문제", html: "<script>alert(1)</script>" }] }),
    { ...capture(), samples: [{ input: 1, output: "3", explanationHtml: null }] },
  ])("rejects malformed or empty captures %#", async (body) => {
    const auth = await owner();
    expect((await request({ path, body, cookie: auth.cookie })).status).toBe(400);
    expect(await ctx.db.select().from(problemStatements)).toEqual([]);
  });

  test("rejects oversized upload bodies", async () => {
    const auth = await owner();
    const response = await request({
      path,
      cookie: auth.cookie,
      body: capture({ sections: [{ title: "문제", html: "x".repeat(4 * 1024 * 1024) }] }),
    });
    expect(response.status).toBe(413);
    expect(await ctx.db.select().from(problemStatements)).toEqual([]);
  });
});

describe("bookmarklet script", () => {
  test("serves the bundled bookmarklet without auth", async () => {
    const response = await app.request(
      "/api/bookmarklet.js",
      {},
      { db: ctx.db, bookmarklet: await bookmarkletScript() },
    );
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("text/javascript; charset=utf-8");
    const script = await response.text();
    expect(script).toContain("solvable-bookmarklet");
    expect(script).toContain("/capture");
    expect(script).toContain("problem_description");
  });
});
