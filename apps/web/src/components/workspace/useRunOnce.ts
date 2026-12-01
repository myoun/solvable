import { useRunner } from "../../lib/runner";
import { useWorkspace } from "../../stores/workspace";
import { useProblem } from "./useProblem";

/** Runs the code once on the given problem's typed input. */
export function useRunOnce(problemId: number) {
  const { timeLimitMs } = useProblem(problemId);
  const runOnce = useRunner((s) => s.runOnce);
  return () => {
    const { drafts, stdin } = useWorkspace.getState();
    void runOnce(
      problemId,
      drafts[problemId]?.draft.code ?? "",
      stdin[problemId] ?? "",
      timeLimitMs,
    );
  };
}
