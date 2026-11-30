import { PanelRight } from "lucide-react";
import type { ProblemLink } from "@solvable/core";

import type { ProblemStatementState } from "../../lib/statements";
import { Button } from "../ui/Button/Button";
import styles from "./ProblemScreen.module.css";
import { SavedStatement } from "./SavedStatement";

/** Opens a judge's page in a window on the right half of the screen, beside Solvable. */
function openBeside(link: ProblemLink) {
  const width = Math.round(window.screen.availWidth / 2);
  const features = `popup,width=${width},height=${window.screen.availHeight},left=${width},top=0`;
  window.open(link.url, `solvable-${link.ojId}`, features);
}

export function ProblemStatement({
  links,
  state,
}: {
  links: ProblemLink[];
  state: ProblemStatementState;
}) {
  if (state.kind === "saved") return <SavedStatement statement={state.statement} />;
  if (state.kind === "pending") {
    return (
      <p className={styles.statementStatus} role="status">
        본문 불러오는 중…
      </p>
    );
  }
  if (state.kind === "error") {
    return (
      <section className={styles.statementLinked} aria-label="문제 본문">
        <div className={styles.statementError} role="alert">
          <span>본문을 불러오지 못했습니다.</span>
          <Button onClick={state.retry}>다시 시도</Button>
        </div>
      </section>
    );
  }

  const primary = links[0];
  if (!primary) return null;
  return (
    <section className={styles.statementLinked} aria-label="문제 본문">
      <p>본문은 {primary.name}에서 볼 수 있습니다.</p>
      <button type="button" className={styles.openBeside} onClick={() => openBeside(primary)}>
        <PanelRight aria-hidden />옆 창에서 본문 열기
      </button>
    </section>
  );
}
