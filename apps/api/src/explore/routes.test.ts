import { describe, expect, test } from "bun:test";

import app, { type AppEnv } from "../app";
import { solvedacLinks } from "../db/schema";
import { linkWithCode } from "../solvedac/links";
import { useTestDb } from "../test/db";
import { fakeSolvedacServer, testBindings, TEST_REDIRECT_URI } from "../test/solvedac";

const ctx = useTestDb();

const problem = (overrides: Record<string, unknown> = {}) => ({
  id: 1,
  problemId: 1000,
  subId: "",
  judgeIds: [],
  level: 1,
  levelAverage: 1,
  levelStdev: 0,
  isStandard: true,
  votedUserCount: 10,
  effectiveVoteCount: 10,
  solvedUserCount: 300000,
  givesNoRating: false,
  noRatingReasons: [],
  noRatingWarnings: [],
  titles: [
    { language: "en", title: "A+B", isOriginal: false, latex: false, html: false },
    { language: "ko", title: "A+B 한국어", isOriginal: true, latex: false, html: false },
  ],
  userStatus: "solved",
  contests: [],
  tags: [
    { id: 1, key: "math", isMeta: false },
    { id: 2, key: "arbitrary_precision", isMeta: true },
  ],
  viewerFolders: [],
  ...overrides,
});

const searchPage = (overrides: Record<string, unknown> = {}) => ({
  problems: [problem()],
  total: 1,
  page: 1,
  pageSize: 50,
  diagnostics: [],
  ...overrides,
});

async function harness(overrides: Parameters<typeof fakeSolvedacServer>[0] = {}, link = true) {
  const server = fakeSolvedacServer({
    "GET /api/v4/problems": () => Response.json(searchPage()),
    "GET /api/v4/tags": () =>
      Response.json({
        tags: [
          {
            id: 1,
            key: "dp",
            isMeta: false,
            parents: [],
            names: { ko: "다이나믹 프로그래밍", en: "dynamic programming" },
            aliases: ["dynamic"],
            rated: true,
          },
          {
            id: 2,
            key: "obscure",
            isMeta: false,
            parents: [],
            names: { en: "obscure" },
            aliases: [],
            rated: true,
          },
        ],
      }),
    "GET /api/v4/search/suggest": () =>
      Response.json({ suggestions: [{ value: "dankook", detail: "단국대학교", tier: null }] }),
    ...overrides,
  });
  const env: AppEnv["Bindings"] = await testBindings(ctx.db, server.fetch);

  const call = (path: string, cookie?: string) =>
    app.request(path, { headers: cookie ? { cookie } : {} }, env);

  const setup = await app.request(
    "/api/setup",
    {
      method: "POST",
      headers: { origin: "http://localhost", "content-type": "application/json" },
      body: JSON.stringify({ password: "correct horse" }),
    },
    env,
  );
  const { user } = (await setup.json()) as { user: { id: string } };
  const session = setup.headers
    .getSetCookie()
    .find((c) => c.startsWith("__Host-session="))!
    .split(";")[0]!;

  if (link) {
    await linkWithCode(env, user.id, {
      code: "c",
      redirectUri: TEST_REDIRECT_URI,
      codeVerifier: "v",
    });
  }
  return { server, call, session };
}

describe("GET /api/explore/problems", () => {
  test("searches as the owner and returns compact problems", async () => {
    const h = await harness();

    const res = await h.call(
      "/api/explore/problems?q=%23dp&sort=level&direction=desc&page=2",
      h.session,
    );

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      problems: [
        {
          problemId: 1000,
          title: "A+B 한국어",
          level: 1,
          solvedUserCount: 300000,
          tags: ["math"],
          status: "solved",
          source: null,
        },
      ],
      total: 1,
      page: 1,
      pageSize: 50,
      diagnostics: [],
    });
    const [req] = h.server.requestsTo("GET", "/api/v4/problems");
    const url = new URL(req!.url);
    expect(Object.fromEntries(url.searchParams)).toEqual({
      q: "#dp",
      sort: "level",
      direction: "desc",
      page: "2",
    });
    expect(req!.headers.get("authorization")).toBe("Bearer at-1");
  });

  test("falls back to the original title, then any title", async () => {
    const h = await harness({
      "GET /api/v4/problems": () =>
        Response.json(
          searchPage({
            problems: [
              problem({
                titles: [
                  {
                    language: "en",
                    title: "Translated",
                    isOriginal: false,
                    latex: false,
                    html: false,
                  },
                  { language: "ja", title: "原題", isOriginal: true, latex: false, html: false },
                ],
              }),
            ],
          }),
        ),
    });

    const body = (await (await h.call("/api/explore/problems", h.session)).json()) as {
      problems: { title: string }[];
    };

    expect(body.problems[0]!.title).toBe("原題");
  });

  test("passes solved.ac diagnostics through", async () => {
    const diagnostic = {
      start: 0,
      end: 1,
      severity: "error",
      code: "unknown-filter",
      messageKey: "k",
      message: 'There is no "o" filter.',
      data: { topic: "o" },
    };
    const h = await harness({
      "GET /api/v4/problems": () =>
        Response.json(searchPage({ problems: [], total: 0, diagnostics: [diagnostic] })),
    });

    const body = (await (await h.call("/api/explore/problems?q=o%3Aboj", h.session)).json()) as {
      diagnostics: unknown[];
    };

    expect(body.diagnostics).toEqual([
      {
        start: 0,
        end: 1,
        severity: "error",
        code: "unknown-filter",
        message: 'There is no "o" filter.',
      },
    ]);
  });

  test("serves a repeated search from cache", async () => {
    const h = await harness();

    await h.call("/api/explore/problems?q=%23dp", h.session);
    await h.call("/api/explore/problems?q=%23dp", h.session);
    await h.call("/api/explore/problems?q=%23dp&page=2", h.session);

    expect(h.server.requestsTo("GET", "/api/v4/problems")).toHaveLength(2);
  });

  test("does not cache a failed search", async () => {
    let calls = 0;
    const h = await harness({
      "GET /api/v4/problems": () =>
        ++calls === 1
          ? Response.json(
              { error: { code: "RATE_LIMITED", message: "slow down" } },
              { status: 429 },
            )
          : Response.json(searchPage()),
    });

    const first = await h.call("/api/explore/problems", h.session);
    const second = await h.call("/api/explore/problems", h.session);

    expect(first.status).toBe(502);
    expect(await first.json()).toEqual({ error: "solvedac_unavailable", status: 429 });
    expect(second.status).toBe(200);
  });

  test.each(["page=0", "page=1.5", "page=x", `q=${"x".repeat(1001)}`])(
    "rejects %s without calling solved.ac",
    async (query) => {
      const h = await harness();

      const res = await h.call(`/api/explore/problems?${query}`, h.session);

      expect(res.status).toBe(400);
      expect(h.server.requestsTo("GET", "/api/v4/problems")).toHaveLength(0);
    },
  );

  test("ignores an unknown sort and direction", async () => {
    const h = await harness();

    await h.call("/api/explore/problems?sort=bogus&direction=sideways", h.session);

    const url = new URL(h.server.requestsTo("GET", "/api/v4/problems")[0]!.url);
    expect(url.searchParams.get("sort")).toBe("id");
    expect(url.searchParams.get("direction")).toBe("asc");
  });

  test("sends the owner's handle for me and $me, and maps diagnostics back", async () => {
    const h = await harness({
      "GET /api/v4/problems": (req) => {
        const q = new URL(req.url).searchParams.get("q")!;
        const at = q.indexOf("nope");
        return Response.json(
          searchPage({
            diagnostics: [
              {
                start: at,
                end: at + 4,
                severity: "warning",
                code: "unknown-tag",
                messageKey: "k",
                message: "no tag",
              },
            ],
          }),
        );
      },
    });

    const res = await h.call(
      `/api/explore/problems?q=${encodeURIComponent("-@$me t@me #nope")}`,
      h.session,
    );

    const sent = new URL(h.server.requestsTo("GET", "/api/v4/problems")[0]!.url);
    expect(sent.searchParams.get("q")).toBe("-@owner t@owner #nope");
    const { diagnostics } = (await res.json()) as { diagnostics: { start: number; end: number }[] };
    expect("-@$me t@me #nope".slice(diagnostics[0]!.start, diagnostics[0]!.end)).toBe("nope");
  });

  test("explains solved.ac's query length limit", async () => {
    const h = await harness({
      "GET /api/v4/problems": () =>
        Response.json(
          { error: { code: "SIGN_IN_REQUIRED", message: "too long", details: { limit: "terms" } } },
          { status: 401 },
        ),
    });

    const res = await h.call("/api/explore/problems", h.session);

    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "query_too_long" });
    expect(await ctx.db.select().from(solvedacLinks)).toHaveLength(1);
  });

  test("forgets the link when solved.ac rejects the owner's token", async () => {
    const h = await harness({
      "GET /api/v4/problems": () =>
        Response.json({ error: { code: "INVALID_TOKEN", message: "revoked" } }, { status: 401 }),
    });

    const res = await h.call("/api/explore/problems", h.session);

    expect(res.status).toBe(409);
    expect(await res.json()).toEqual({ error: "solvedac_unlinked" });
    expect(await ctx.db.select().from(solvedacLinks)).toHaveLength(0);
  });

  test("keeps the link when solved.ac rejects the app itself", async () => {
    const h = await harness({
      "GET /api/v4/problems": () =>
        Response.json(
          { error: { code: "INVALID_CLIENT", message: "Unknown or disabled API client." } },
          { status: 401 },
        ),
    });

    const res = await h.call("/api/explore/problems", h.session);

    expect(res.status).toBe(502);
    expect(await ctx.db.select().from(solvedacLinks)).toHaveLength(1);
  });

  test("answers 409 when solved.ac is not linked", async () => {
    const h = await harness({}, false);

    const res = await h.call("/api/explore/problems", h.session);

    expect(res.status).toBe(409);
    expect(await res.json()).toEqual({ error: "solvedac_unlinked" });
    expect(await ctx.db.select().from(solvedacLinks)).toHaveLength(0);
  });

  test("requires a session", async () => {
    const h = await harness();

    expect((await h.call("/api/explore/problems")).status).toBe(401);
  });
});

describe("GET /api/explore/tags", () => {
  test("returns tags with a Korean name, falling back to English", async () => {
    const h = await harness();

    const res = await h.call("/api/explore/tags", h.session);

    expect(await res.json()).toEqual({
      tags: [
        { key: "dp", name: "다이나믹 프로그래밍", aliases: ["dynamic"] },
        { key: "obscure", name: "obscure", aliases: [] },
      ],
    });
  });

  test("fetches the tag list once", async () => {
    const h = await harness();

    await h.call("/api/explore/tags", h.session);
    await h.call("/api/explore/tags", h.session);

    expect(h.server.requestsTo("GET", "/api/v4/tags")).toHaveLength(1);
  });
});

describe("GET /api/explore/suggest", () => {
  test("proxies source suggestions", async () => {
    const h = await harness();

    const res = await h.call("/api/explore/suggest?topic=source&value=d", h.session);

    expect(await res.json()).toEqual({ suggestions: [{ value: "dankook", detail: "단국대학교" }] });
    const url = new URL(h.server.requestsTo("GET", "/api/v4/search/suggest")[0]!.url);
    expect(Object.fromEntries(url.searchParams)).toEqual({ topic: "source", value: "d" });
  });

  test("caches suggestions per topic and value", async () => {
    const h = await harness();

    await h.call("/api/explore/suggest?topic=source&value=d", h.session);
    await h.call("/api/explore/suggest?topic=source&value=d", h.session);
    await h.call("/api/explore/suggest?topic=solved_by&value=d", h.session);

    expect(h.server.requestsTo("GET", "/api/v4/search/suggest")).toHaveLength(2);
  });

  test("rejects topics solved.ac does not suggest for", async () => {
    const h = await harness();

    const res = await h.call("/api/explore/suggest?topic=tag&value=d", h.session);

    expect(res.status).toBe(400);
    expect(h.server.requests).toHaveLength(2);
  });
});

const detail = (overrides: Record<string, unknown> = {}) => ({
  ...problem(),
  ojLinks: [
    {
      ojId: "boj",
      ojName: "백준",
      nativeProblemId: "1000",
      url: "https://www.acmicpc.net/problem/1000",
      logoUrl: null,
      logoDarkUrl: null,
    },
  ],
  contests: [{ id: 7, displayId: "7", name: "Sample Cup", abbreviation: null }],
  mergedFrom: [],
  credits: [],
  ...overrides,
});

describe("GET /api/problems/:id", () => {
  test("returns the problem with status, links, and contests", async () => {
    const h = await harness({ "GET /api/v4/problems/1000": () => Response.json(detail()) });

    const res = await h.call("/api/problems/1000", h.session);

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      problemId: 1000,
      title: "A+B 한국어",
      originalTitle: null,
      level: 1,
      solvedUserCount: 300000,
      votedUserCount: 10,
      tags: ["math"],
      status: "solved",
      rated: true,
      standard: true,
      links: [{ ojId: "boj", name: "백준", url: "https://www.acmicpc.net/problem/1000" }],
      contests: [{ id: 7, name: "Sample Cup" }],
    });
    const [req] = h.server.requestsTo("GET", "/api/v4/problems/1000");
    expect(req!.headers.get("authorization")).toBe("Bearer at-1");
  });

  test("keeps the original title when the Korean one differs", async () => {
    const h = await harness({
      "GET /api/v4/problems/1000": () =>
        Response.json(
          detail({
            titles: [
              { language: "ko", title: "번역 제목", isOriginal: false, latex: false, html: false },
              { language: "en", title: "Original", isOriginal: true, latex: false, html: false },
            ],
          }),
        ),
    });

    const body = (await (await h.call("/api/problems/1000", h.session)).json()) as {
      title: string;
      originalTitle: string | null;
    };

    expect(body).toMatchObject({ title: "번역 제목", originalTitle: "Original" });
  });

  test("answers 404 for a problem solved.ac does not know", async () => {
    const h = await harness({
      "GET /api/v4/problems/99999999": () =>
        Response.json({ error: { code: "NOT_FOUND", message: "no" } }, { status: 404 }),
    });

    const res = await h.call("/api/problems/99999999", h.session);

    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: "not_found" });
  });

  test.each(["0", "-1", "1.5", "abc"])("rejects id %p without calling solved.ac", async (id) => {
    const h = await harness();

    expect((await h.call(`/api/problems/${id}`, h.session)).status).toBe(400);
    expect(h.server.requests.filter((r) => r.url.includes("/problems/"))).toHaveLength(0);
  });

  test("serves a repeated lookup from cache", async () => {
    const h = await harness({ "GET /api/v4/problems/1000": () => Response.json(detail()) });

    await h.call("/api/problems/1000", h.session);
    await h.call("/api/problems/1000", h.session);

    expect(h.server.requestsTo("GET", "/api/v4/problems/1000")).toHaveLength(1);
  });

  test("forgets the link when solved.ac rejects the token", async () => {
    const h = await harness({
      "GET /api/v4/problems/1000": () =>
        Response.json({ error: { code: "INVALID_TOKEN", message: "revoked" } }, { status: 401 }),
    });

    expect((await h.call("/api/problems/1000", h.session)).status).toBe(409);
    expect(await ctx.db.select().from(solvedacLinks)).toHaveLength(0);
  });

  test("requires a session", async () => {
    const h = await harness();

    expect((await h.call("/api/problems/1000")).status).toBe(401);
  });
});
