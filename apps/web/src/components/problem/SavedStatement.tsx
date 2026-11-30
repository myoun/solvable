import { useEffect, useRef, useState } from "react";
import { Check, Copy, ExternalLink } from "lucide-react";
import renderMathInElement from "katex/contrib/auto-render";
import type { CapturedStatement } from "@solvable/core";
import "katex/dist/katex.min.css";

import { Button } from "../ui/Button/Button";
import styles from "./ProblemScreen.module.css";

function StatementHtml({ html }: { html: string }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = root.current;
    if (!element) return;
    element.innerHTML = html;
    renderMathInElement(element, {
      trust: false,
      throwOnError: false,
      maxExpand: 1000,
      delimiters: [
        { left: "$$", right: "$$", display: true },
        { left: "\\[", right: "\\]", display: true },
        { left: "\\(", right: "\\)", display: false },
        { left: "$", right: "$", display: false },
      ],
    });
  }, [html]);
  return <div ref={root} className={styles.prose} />;
}

function SampleText({ label, value }: { label: string; value: string }) {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  const reset = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(reset.current), []);

  async function copy() {
    clearTimeout(reset.current);
    try {
      await navigator.clipboard.writeText(value);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
    reset.current = setTimeout(() => setCopyState("idle"), 2000);
  }

  const feedback =
    copyState === "copied" ? "복사됨" : copyState === "failed" ? "복사하지 못했습니다" : "복사";
  return (
    <div className={styles.sampleText}>
      <div className={styles.sampleBar}>
        <h4>{label}</h4>
        <Button
          variant="ghost"
          className={styles.copy}
          aria-label={`${label} ${feedback}`}
          title={feedback}
          onClick={() => void copy()}
        >
          {copyState === "copied" ? <Check aria-hidden /> : <Copy aria-hidden />}
        </Button>
        <span className={styles.copyFeedback} role="status">
          {copyState === "idle" ? "" : `${label} ${feedback}`}
        </span>
      </div>
      <pre aria-label={label}>{value}</pre>
    </div>
  );
}

export function SavedStatement({ statement }: { statement: CapturedStatement }) {
  const sourceName = statement.judge === "boj" ? "BOJ" : "DOJ";
  return (
    <section className={styles.statement} aria-label="문제 본문">
      <div className={styles.statementBar}>
        <span>{sourceName}</span>
        <a href={statement.sourceUrl} target="_blank" rel="noreferrer">
          원문 열기
          <ExternalLink aria-hidden />
        </a>
      </div>
      <div className={styles.statementBody}>
        {statement.sections.map((section, index) => (
          <section key={index} className={styles.statementSection}>
            <h3>{section.title}</h3>
            <StatementHtml html={section.html} />
          </section>
        ))}
        {statement.samples.map((sample, index) => (
          <section key={index} className={styles.statementSection} aria-label={`예제 ${index + 1}`}>
            <div className={styles.sampleGrid}>
              <SampleText label={`예제 입력 ${index + 1}`} value={sample.input} />
              <SampleText label={`예제 출력 ${index + 1}`} value={sample.output} />
            </div>
            {sample.explanationHtml && <StatementHtml html={sample.explanationHtml} />}
          </section>
        ))}
      </div>
    </section>
  );
}
