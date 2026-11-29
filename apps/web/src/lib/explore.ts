import { queryOptions } from "@tanstack/react-query";
import type {
  ProblemDetail,
  ProblemSearchPage,
  ProblemSort,
  SearchSuggestion,
  SortDirection,
  SuggestTopic,
  TagInfo,
} from "@solvable/core";

export interface ProblemSearch {
  q: string;
  sort: Exclude<ProblemSort, "random">;
  direction: SortDirection;
  page: number;
}

export type SearchFailure = "unlinked" | "too_long" | "not_found" | "rate_limited" | "unavailable";

export class SearchError extends Error {
  readonly reason: SearchFailure;

  constructor(reason: SearchFailure) {
    super(reason);
    this.reason = reason;
  }
}

async function getJson<T>(path: string, params: Record<string, string>): Promise<T> {
  const res = await fetch(`${path}?${new URLSearchParams(params)}`);
  if (res.ok) return res.json() as Promise<T>;
  const body = (await res.json().catch(() => ({}))) as { error?: string; status?: number };
  if (body.error === "solvedac_unlinked") throw new SearchError("unlinked");
  if (body.error === "query_too_long") throw new SearchError("too_long");
  if (body.error === "not_found") throw new SearchError("not_found");
  if (body.status === 429) throw new SearchError("rate_limited");
  throw new SearchError("unavailable");
}

export const problemSearchQuery = (search: ProblemSearch) =>
  queryOptions({
    queryKey: ["explore", "problems", search],
    staleTime: 60_000,
    retry: false,
    queryFn: () =>
      getJson<ProblemSearchPage>("/api/explore/problems", {
        q: search.q,
        sort: search.sort,
        direction: search.direction,
        page: String(search.page),
      }),
  });

export const problemQuery = (problemId: number) =>
  queryOptions({
    queryKey: ["problems", problemId],
    staleTime: 5 * 60_000,
    retry: false,
    queryFn: () => getJson<ProblemDetail>(`/api/problems/${problemId}`, {}),
  });

export const tagsQuery = queryOptions({
  queryKey: ["explore", "tags"],
  staleTime: Infinity,
  queryFn: async () => (await getJson<{ tags: TagInfo[] }>("/api/explore/tags", {})).tags,
});

export const suggestionsQuery = (topic: SuggestTopic, value: string) =>
  queryOptions({
    queryKey: ["explore", "suggest", topic, value],
    staleTime: 10 * 60_000,
    queryFn: async () =>
      (await getJson<{ suggestions: SearchSuggestion[] }>("/api/explore/suggest", { topic, value }))
        .suggestions,
  });

const DIAGNOSTIC_MESSAGES: Record<string, string> = {
  "unknown-filter": "없는 필터입니다",
  "unimplemented-filter": "아직 지원되지 않는 필터입니다",
  "empty-value": "값이 비어 있습니다",
  "invalid-value": "올바르지 않은 값입니다",
  "unknown-lang": "없는 언어 코드입니다",
  "invalid-boolean": "true 또는 false여야 합니다",
  "unclosed-quote": "따옴표가 닫히지 않았습니다",
  "unmatched-paren": "괄호의 짝이 맞지 않습니다",
  "dangling-operator": "뒤에 조건이 없어 무시됩니다",
  "ignored-input": "무시됩니다",
  "unknown-handle": "없는 사용자입니다",
  "unknown-tag": "없는 태그입니다",
  "me-without-viewer": "로그인 정보가 없어 무시됩니다",
};

export const diagnosticMessage = (code: string, fallback: string) =>
  DIAGNOSTIC_MESSAGES[code] ?? fallback;
