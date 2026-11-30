import { captureFromOrigin } from "@solvable/capture";
import type { CapturedStatement, ProblemCapture } from "@solvable/core";

/** Accepts a capture only from the window that opened this page, on an exact judge origin. */
export function acceptedCapture(
  event: { origin: string; source: unknown; data: unknown },
  opener: unknown,
): ProblemCapture | null {
  return opener != null && event.source === opener
    ? captureFromOrigin(event.data, event.origin)
    : null;
}

/** BOJ problem keys are solved.ac problem ids; DOJ has no solved.ac mapping. */
export function solvedacProblemId(statement: CapturedStatement): number | null {
  if (statement.judge !== "boj" || !/^[1-9]\d*$/.test(statement.problemKey)) return null;
  const id = Number(statement.problemKey);
  return Number.isSafeInteger(id) ? id : null;
}
