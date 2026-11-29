import { Hono } from "hono";
import {
  PROBLEM_SORTS,
  SUGGEST_TOPICS,
  type ProblemDetail,
  type ProblemSearchPage,
  type ProblemSort,
  type ProblemSummary,
  type SearchSuggestion,
  type SuggestTopic,
  type TagInfo,
} from "@solvable/core";
import type { SolvedacPaths } from "@solvable/solvedac";

import type { AppEnv } from "../app";
import { requireUser } from "../auth/middleware";
import { forgetLink, getAccessToken, getLinkStatus } from "../solvedac/links";
import { substituteViewer } from "./viewer";

type SolvedacJson<P extends keyof SolvedacPaths> = SolvedacPaths[P] extends {
  get: { responses: { 200: { content: { "application/json": infer T } } } };
}
  ? T
  : never;

type SolvedacProblem = SolvedacJson<"/api/v4/problems">["problems"][number];
type SolvedacProblemDetail = SolvedacJson<"/api/v4/problems/{problemId}">;

const SEARCH_TTL_MS = 60_000;
const PROBLEM_TTL_MS = 5 * 60_000;
const SUGGEST_TTL_MS = 10 * 60_000;
const TAGS_TTL_MS = 24 * 60 * 60_000;
const MAX_QUERY_LENGTH = 1000;
const MAX_SUGGEST_LENGTH = 100;

class SolvedacTokenRejected extends Error {}

class SolvedacQueryTooLong extends Error {}

class ProblemNotFound extends Error {}

class SolvedacUnavailable extends Error {
  readonly status: number;

  constructor(status: number) {
    super(`solved.ac answered ${status}`);
    this.status = status;
  }
}

function titleOf(problem: Pick<SolvedacProblem, "titles" | "problemId">): string {
  const ko = problem.titles.find((t) => t.language === "ko");
  const original = problem.titles.find((t) => t.isOriginal);
  return (ko ?? original ?? problem.titles[0])?.title ?? `#${problem.problemId}`;
}

export function toProblemSummary(problem: SolvedacProblem): ProblemSummary {
  return {
    problemId: problem.problemId,
    title: titleOf(problem),
    level: problem.level,
    solvedUserCount: problem.solvedUserCount,
    tags: problem.tags.filter((t) => !t.isMeta).map((t) => t.key),
    status: problem.userStatus,
    source: problem.contests[0]?.name ?? null,
  };
}

export function toProblemDetail(problem: SolvedacProblemDetail): ProblemDetail {
  const title = titleOf(problem);
  const original = problem.titles.find((t) => t.isOriginal)?.title ?? null;
  return {
    problemId: problem.problemId,
    title,
    originalTitle: original && original !== title ? original : null,
    level: problem.level,
    solvedUserCount: problem.solvedUserCount,
    votedUserCount: problem.votedUserCount,
    tags: problem.tags.filter((t) => !t.isMeta).map((t) => t.key),
    status: problem.userStatus,
    rated: !problem.givesNoRating,
    standard: problem.isStandard,
    links: problem.ojLinks.map(({ ojId, ojName, url }) => ({ ojId, name: ojName, url })),
    contests: problem.contests.map(({ id, name }) => ({ id, name })),
  };
}

const errorCode = (error: unknown) =>
  typeof error === "object" && error !== null && "error" in error
    ? (error as { error?: { code?: unknown } }).error?.code
    : undefined;

const oneOf = <T extends string>(options: readonly T[], value: string | undefined) =>
  options.find((o) => o === value);

export const exploreRoutes = new Hono<AppEnv>()
  .use("/explore/*", requireUser)
  .get("/explore/problems", async (c) => {
    const { q = "", sort: rawSort, direction: rawDirection, page: rawPage } = c.req.query();
    const sort: ProblemSort = oneOf(PROBLEM_SORTS, rawSort) ?? "id";
    const direction = oneOf(["asc", "desc"] as const, rawDirection) ?? "asc";
    const page = Number(rawPage ?? 1);
    if (q.length > MAX_QUERY_LENGTH || !Number.isSafeInteger(page) || page < 1) {
      return c.json({ error: "invalid_request" as const }, 400);
    }

    const token = await getAccessToken(c.env, c.var.user.id);
    const link = token ? await getLinkStatus(c.env.db, c.var.user.id) : null;
    if (!token || !link) return c.json({ error: "solvedac_unlinked" as const }, 409);
    const viewer = substituteViewer(q, link.handle);

    const key = `problems:${c.var.user.id}:${sort}:${direction}:${page}:${q}`;
    try {
      const result = await c.env.cache.get(key, SEARCH_TTL_MS, async () => {
        const { data, error, response } = await c.env.solvedac.api.GET("/api/v4/problems", {
          params: { query: { q: viewer.query, sort, direction, page } },
          headers: { authorization: `Bearer ${token}` },
        });
        if (errorCode(error) === "INVALID_TOKEN") throw new SolvedacTokenRejected();
        if (errorCode(error) === "SIGN_IN_REQUIRED") throw new SolvedacQueryTooLong();
        if (!data) throw new SolvedacUnavailable(response.status);
        return {
          problems: data.problems.map(toProblemSummary),
          total: data.total,
          page: data.page,
          pageSize: data.pageSize,
          diagnostics: (data.diagnostics ?? []).map(({ start, end, severity, code, message }) => ({
            start: viewer.toOriginal(start),
            end: viewer.toOriginal(end),
            severity,
            code,
            message,
          })),
        } satisfies ProblemSearchPage;
      });
      return c.json(result, 200);
    } catch (e) {
      if (e instanceof SolvedacQueryTooLong) {
        return c.json({ error: "query_too_long" as const }, 400);
      }
      if (e instanceof SolvedacTokenRejected) {
        await forgetLink(c.env.db, c.var.user.id);
        return c.json({ error: "solvedac_unlinked" as const }, 409);
      }
      if (e instanceof SolvedacUnavailable) {
        return c.json({ error: "solvedac_unavailable" as const, status: e.status }, 502);
      }
      throw e;
    }
  })
  .get("/problems/:id", requireUser, async (c) => {
    const problemId = Number(c.req.param("id"));
    if (!Number.isSafeInteger(problemId) || problemId < 1) {
      return c.json({ error: "invalid_request" as const }, 400);
    }

    const token = await getAccessToken(c.env, c.var.user.id);
    if (!token) return c.json({ error: "solvedac_unlinked" as const }, 409);

    try {
      const problem = await c.env.cache.get(
        `problem:${c.var.user.id}:${problemId}`,
        PROBLEM_TTL_MS,
        async () => {
          const { data, error, response } = await c.env.solvedac.api.GET(
            "/api/v4/problems/{problemId}",
            {
              params: { path: { problemId } },
              headers: { authorization: `Bearer ${token}` },
            },
          );
          if (errorCode(error) === "INVALID_TOKEN") throw new SolvedacTokenRejected();
          if (response.status === 404) throw new ProblemNotFound();
          if (!data) throw new SolvedacUnavailable(response.status);
          return toProblemDetail(data);
        },
      );
      return c.json(problem, 200);
    } catch (e) {
      if (e instanceof ProblemNotFound) return c.json({ error: "not_found" as const }, 404);
      if (e instanceof SolvedacTokenRejected) {
        await forgetLink(c.env.db, c.var.user.id);
        return c.json({ error: "solvedac_unlinked" as const }, 409);
      }
      if (e instanceof SolvedacUnavailable) {
        return c.json({ error: "solvedac_unavailable" as const, status: e.status }, 502);
      }
      throw e;
    }
  })
  .get("/explore/tags", async (c) => {
    try {
      const tags = await c.env.cache.get("tags", TAGS_TTL_MS, async () => {
        const { data, response } = await c.env.solvedac.api.GET("/api/v4/tags");
        if (!data) throw new SolvedacUnavailable(response.status);
        return data.tags.map((t): TagInfo => ({
          key: t.key,
          name: t.names.ko ?? t.names.en ?? t.key,
          aliases: t.aliases,
        }));
      });
      return c.json({ tags }, 200);
    } catch (e) {
      if (e instanceof SolvedacUnavailable) {
        return c.json({ error: "solvedac_unavailable" as const, status: e.status }, 502);
      }
      throw e;
    }
  })
  .get("/explore/suggest", async (c) => {
    const { topic: rawTopic, value = "" } = c.req.query();
    const topic: SuggestTopic | undefined = oneOf(SUGGEST_TOPICS, rawTopic);
    if (!topic || value.length > MAX_SUGGEST_LENGTH) {
      return c.json({ error: "invalid_request" as const }, 400);
    }

    try {
      const suggestions = await c.env.cache.get(
        `suggest:${topic}:${value}`,
        SUGGEST_TTL_MS,
        async () => {
          const { data, response } = await c.env.solvedac.api.GET("/api/v4/search/suggest", {
            params: { query: { topic, value } },
          });
          if (!data) throw new SolvedacUnavailable(response.status);
          return data.suggestions.map(({ value, detail }): SearchSuggestion => ({ value, detail }));
        },
      );
      return c.json({ suggestions }, 200);
    } catch (e) {
      if (e instanceof SolvedacUnavailable) {
        return c.json({ error: "solvedac_unavailable" as const, status: e.status }, 502);
      }
      throw e;
    }
  });
