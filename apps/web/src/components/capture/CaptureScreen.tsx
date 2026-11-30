import { useCallback, useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { JUDGE_ORIGINS, captureReady } from "@solvable/capture";
import { parseJudgeProblem, type CapturedStatement, type ProblemCapture } from "@solvable/core";

import { api } from "../../lib/api";
import { acceptedCapture, solvedacProblemId } from "../../lib/capture";
import { statementQueryKey } from "../../lib/statements";
import { Button } from "../ui/Button/Button";
import buttonStyles from "../ui/Button/Button.module.css";
import styles from "../settings/Settings.module.css";

type State =
  | { kind: "waiting" }
  | { kind: "detached" }
  | { kind: "saving"; capture: ProblemCapture }
  | { kind: "saved"; statement: CapturedStatement }
  | { kind: "failed"; capture: ProblemCapture };

const judgeName = (sourceUrl: string) =>
  parseJudgeProblem(sourceUrl)?.judge === "doj" ? "DOJ" : "BOJ";

export function CaptureScreen() {
  const [state, setState] = useState<State>(() =>
    window.opener && !window.opener.closed ? { kind: "waiting" } : { kind: "detached" },
  );
  const queryClient = useQueryClient();

  const save = useCallback(
    async (capture: ProblemCapture) => {
      setState({ kind: "saving", capture });
      try {
        const res = await api.api.captures.$post({ json: capture });
        if (!res.ok) throw new Error(`Capture save failed: ${res.status}`);
        const { statement } = await res.json();
        const source = parseJudgeProblem(statement.sourceUrl);
        if (source) void queryClient.invalidateQueries({ queryKey: statementQueryKey(source) });
        setState({ kind: "saved", statement });
      } catch {
        setState({ kind: "failed", capture });
      }
    },
    [queryClient],
  );

  useEffect(() => {
    const opener: Window | null = window.opener;
    if (!opener || opener.closed) return;
    const onMessage = (event: MessageEvent) => {
      const capture = acceptedCapture(event, opener);
      if (capture) void save(capture);
    };
    window.addEventListener("message", onMessage);
    // The opener is one of the judge origins; only it receives the ready message.
    for (const origin of JUDGE_ORIGINS.keys()) opener.postMessage(captureReady, origin);
    return () => window.removeEventListener("message", onMessage);
  }, [save]);

  let label: string;
  let description: string;
  let control = null;
  if (state.kind === "waiting") {
    label = "캡처 대기 중";
    description = "문제 페이지에서 보낸 캡처를 기다리는 중입니다.";
  } else if (state.kind === "detached") {
    label = "캡처 없음";
    description = "문제 페이지에서 북마클릿을 다시 실행하세요.";
  } else if (state.kind === "saving") {
    label = state.capture.title;
    description = "저장하는 중";
  } else if (state.kind === "saved") {
    label = state.statement.title;
    description = `${judgeName(state.statement.sourceUrl)} · 저장됨`;
    const problemId = solvedacProblemId(state.statement);
    if (problemId !== null)
      control = (
        <Link
          to="/problems/$problemId"
          params={{ problemId }}
          className={buttonStyles.button}
          data-variant="secondary"
        >
          문제 페이지 열기
        </Link>
      );
  } else {
    label = state.capture.title;
    description = `${judgeName(state.capture.sourceUrl)} 캡처`;
    const capture = state.capture;
    control = (
      <Button variant="primary" onClick={() => void save(capture)}>
        다시 시도
      </Button>
    );
  }
  const failed = state.kind === "failed";

  return (
    <div className={styles.content}>
      <div className={styles.panel}>
        <div className={styles.row}>
          <div className={styles.rowText}>
            <span className={styles.label}>{label}</span>
            <span className={styles.description}>{description}</span>
            <span
              className={failed ? styles.error : styles.hint}
              role={failed ? "alert" : undefined}
            >
              {failed ? "저장하지 못했습니다. 다시 시도하세요." : ""}
            </span>
          </div>
          {control}
        </div>
      </div>
    </div>
  );
}
