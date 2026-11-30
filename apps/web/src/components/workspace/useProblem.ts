import { useQuery } from "@tanstack/react-query";

import { problemQuery } from "../../lib/explore";
import { parseTimeLimit } from "../../lib/runner/limits";
import { TIME_LIMIT_MS } from "../../lib/runner";
import { useProblemStatement } from "../../lib/statements";

export interface SampleTest {
  id: string;
  input: string;
  expected: string;
}

/** The active problem's details, captured statement, samples and time limit. */
export function useProblem(problemId: number) {
  const problem = useQuery(problemQuery(problemId));
  const statement = useProblemStatement(problem.data?.links ?? []);
  const saved = statement.kind === "saved" ? statement.statement : null;
  const samples: SampleTest[] =
    saved?.samples.map((s, i) => ({ id: `sample-${i + 1}`, input: s.input, expected: s.output })) ??
    [];
  return {
    problem,
    statement,
    samples,
    timeLimitMs: parseTimeLimit(saved?.limits.time) ?? TIME_LIMIT_MS,
  };
}
