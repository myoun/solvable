import { Play } from "lucide-react";

import { useRunner, type ConsoleResult } from "../../lib/runner";
import { useWorkspace } from "../../stores/workspace";
import { Button } from "../ui/Button/Button";
import { useRunOnce } from "./useRunOnce";
import styles from "./Workspace.module.css";

const SHORTCUT = /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘Enter" : "Ctrl+Enter";

function Outcome({ result }: { result: ConsoleResult }) {
  if (result.status === "unavailable") {
    return <p className={styles.runError}>Python을 불러오지 못했습니다.</p>;
  }
  const time = `${Math.round(result.timeMs)}ms`;
  if (result.status === "timeout") {
    return (
      <p className={styles.runMeta} data-status="timeout">
        시간 초과 · {time}
      </p>
    );
  }
  return (
    <>
      <p className={styles.runMeta} data-status={result.status}>
        {result.status === "ok" ? "종료" : "런타임 에러"} · {time}
      </p>
      {result.stdout && <pre className={styles.runOutput}>{result.stdout}</pre>}
      {result.stderr && (
        <pre className={`${styles.runOutput} ${styles.stderr}`}>{result.stderr}</pre>
      )}
      {!result.stdout && !result.stderr && <p className={styles.runMeta}>출력 없음</p>}
    </>
  );
}

export function RunPanel({ problemId }: { problemId: number }) {
  const stdin = useWorkspace((s) => s.stdin[problemId] ?? "");
  const setStdin = useWorkspace((s) => s.setStdin);
  const running = useRunner((s) => s.running);
  const result = useRunner((s) => s.consoles[problemId]);
  const run = useRunOnce(problemId);

  return (
    <div className={styles.run}>
      <div className={styles.testsBar}>
        <Button variant="primary" disabled={running !== null} onClick={run}>
          <Play aria-hidden />
          {running === problemId ? "실행 중" : "실행"}
        </Button>
        <span className={styles.shortcut}>{SHORTCUT}</span>
      </div>
      <label className={styles.ioField}>
        <span>입력</span>
        <textarea
          className={styles.stdin}
          value={stdin}
          spellCheck={false}
          onChange={(e) => setStdin(problemId, e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
              e.preventDefault();
              run();
            }
          }}
        />
      </label>
      <section aria-label="실행 결과" className={styles.runResult}>
        {result && <Outcome result={result} />}
      </section>
    </div>
  );
}
