import { queryOptions, useQueries } from "@tanstack/react-query";
import {
  parseJudgeProblem,
  type CapturedStatement,
  type JudgeProblem,
  type ProblemLink,
} from "@solvable/core";

import { api } from "./api";

export const statementQueryKey = (source: JudgeProblem) =>
  ["statements", source.judge, source.problemKey] as const;

export const statementQuery = (source: JudgeProblem) =>
  queryOptions({
    queryKey: statementQueryKey(source),
    staleTime: 0,
    retry: false,
    refetchOnWindowFocus: true,
    queryFn: async (): Promise<CapturedStatement | null> => {
      const res = await api.api.statements.$get({ query: { sourceUrl: source.sourceUrl } });
      if (!res.ok) throw new Error(`Statement request failed: ${res.status}`);
      return (await res.json()).statement;
    },
  });

export type ProblemStatementState =
  | { kind: "pending" }
  | { kind: "error"; retry: () => void }
  | { kind: "empty" }
  | { kind: "saved"; statement: CapturedStatement };

export function useProblemStatement(links: ProblemLink[]): ProblemStatementState {
  const sources = new Map<string, JudgeProblem>();
  for (const link of links) {
    const source = parseJudgeProblem(link.url);
    if (source) sources.set(source.sourceUrl, source);
  }
  const queries = useQueries({ queries: [...sources.values()].map(statementQuery) });
  const statement = queries.find((query) => query.data)?.data;
  if (statement) return { kind: "saved", statement };
  if (queries.some((query) => query.isPending)) return { kind: "pending" };
  if (queries.some((query) => query.isError)) {
    return { kind: "error", retry: () => queries.forEach((query) => void query.refetch()) };
  }
  return { kind: "empty" };
}
