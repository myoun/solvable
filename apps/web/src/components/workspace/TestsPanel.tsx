import { Play, Plus, X } from "lucide-react";
import type { WorkspaceTest } from "@solvable/core";

import { useRunner, type TestResult, type Verdict } from "../../lib/runner";
import { EMPTY_DRAFT } from "../../lib/drafts";
import { useWorkspace } from "../../stores/workspace";
import { Button } from "../ui/Button/Button";
import { useProblem } from "./useProblem";
import styles from "./Workspace.module.css";

const VERDICT: Record<Verdict, string> = {
  accepted: "맞음",
  wrong: "틀림",
  error: "런타임 에러",
  timeout: "시간 초과",
  unavailable: "실행 불가",
};

function RunnerStatus() {
  const state = useRunner((s) => s.runner);
  if (state.kind === "loading") {
    return <span className={styles.runnerStatus}>Python 불러오는 중…</span>;
  }
  if (state.kind === "failed") {
    return <span className={styles.runnerError}>Python을 불러오지 못했습니다.</span>;
  }
  return null;
}

function Result({ result }: { result: TestResult | undefined }) {
  if (!result) return null;
  return (
    <span className={styles.verdict} data-verdict={result.verdict}>
      {VERDICT[result.verdict]}
      {result.verdict !== "unavailable" && ` · ${Math.round(result.timeMs)}ms`}
    </span>
  );
}

function Output({ result }: { result: TestResult | undefined }) {
  if (!result || result.verdict === "accepted" || !(result.stdout || result.stderr)) return null;
  return (
    <div className={styles.output}>
      {result.stdout && (
        <>
          <span>출력</span>
          <pre>{result.stdout}</pre>
        </>
      )}
      {result.stderr && (
        <>
          <span>오류</span>
          <pre className={styles.stderr}>{result.stderr}</pre>
        </>
      )}
    </div>
  );
}

export function TestsPanel({ problemId }: { problemId: number }) {
  const { samples, timeLimitMs } = useProblem(problemId);
  const draft = useWorkspace((s) => s.drafts[problemId]?.draft ?? EMPTY_DRAFT);
  const edit = useWorkspace((s) => s.edit);
  const running = useRunner((s) => s.running);
  const results = useRunner((s) => s.results[problemId]) ?? {};
  const runAll = useRunner((s) => s.runAll);

  const setTests = (tests: WorkspaceTest[]) => edit(problemId, { tests });
  const all = [...samples, ...draft.tests];

  return (
    <div className={styles.tests}>
      <div className={styles.testsBar}>
        <Button
          variant="primary"
          disabled={running !== null || all.length === 0}
          onClick={() => void runAll(problemId, draft.code, all, timeLimitMs)}
        >
          <Play aria-hidden />
          {running === problemId ? "실행 중" : "모두 실행"}
        </Button>
        <span className={styles.limit}>시간 제한 {timeLimitMs / 1000}초</span>
        <RunnerStatus />
      </div>
      <ol className={styles.cases}>
        {samples.map((test, index) => (
          <li key={test.id} className={styles.case}>
            <div className={styles.caseHead}>
              <span className={styles.caseName}>예제 {index + 1}</span>
              <Result result={results[test.id]} />
            </div>
            <div className={styles.io}>
              <div className={styles.ioField}>
                <span>입력</span>
                <pre className={styles.sample}>{test.input}</pre>
              </div>
              <div className={styles.ioField}>
                <span>출력</span>
                <pre className={styles.sample}>{test.expected}</pre>
              </div>
            </div>
            <Output result={results[test.id]} />
          </li>
        ))}
        {draft.tests.map((test, index) => (
          <li key={test.id} className={styles.case}>
            <div className={styles.caseHead}>
              <span className={styles.caseName}>테스트 {index + 1}</span>
              <Result result={results[test.id]} />
              <button
                type="button"
                className={styles.iconButton}
                aria-label={`테스트 ${index + 1} 삭제`}
                onClick={() => setTests(draft.tests.filter((t) => t.id !== test.id))}
              >
                <X aria-hidden />
              </button>
            </div>
            <div className={styles.io}>
              <label className={styles.ioField}>
                <span>입력</span>
                <textarea
                  value={test.input}
                  spellCheck={false}
                  onChange={(e) =>
                    setTests(
                      draft.tests.map((t) =>
                        t.id === test.id ? { ...t, input: e.target.value } : t,
                      ),
                    )
                  }
                />
              </label>
              <label className={styles.ioField}>
                <span>기대 출력</span>
                <textarea
                  value={test.expected}
                  spellCheck={false}
                  onChange={(e) =>
                    setTests(
                      draft.tests.map((t) =>
                        t.id === test.id ? { ...t, expected: e.target.value } : t,
                      ),
                    )
                  }
                />
              </label>
            </div>
            <Output result={results[test.id]} />
          </li>
        ))}
      </ol>
      <Button
        variant="ghost"
        className={styles.addCase}
        onClick={() =>
          setTests([...draft.tests, { id: crypto.randomUUID(), input: "", expected: "" }])
        }
      >
        <Plus aria-hidden />
        테스트 추가
      </Button>
    </div>
  );
}
