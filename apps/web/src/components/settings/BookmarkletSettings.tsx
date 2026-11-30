import { useEffect, useRef, useState } from "react";
import { bookmarkletHref } from "@solvable/capture";

import { Button } from "../ui/Button/Button";
import buttonStyles from "../ui/Button/Button.module.css";
import styles from "./Settings.module.css";

const STEPS: { label: string; description: string }[] = [
  {
    label: "Android Chrome",
    description: "문제 페이지에서 주소창에 북마크 이름(Solvable 캡처)을 입력해 실행하세요.",
  },
  {
    label: "iOS Safari",
    description: "아무 페이지나 북마크로 저장한 뒤, 북마크의 주소를 복사한 주소로 바꾸세요.",
  },
  {
    label: "데스크톱",
    description: "링크를 북마크바로 드래그하세요.",
  },
];

export function BookmarkletSettings() {
  const href = bookmarkletHref(window.location.origin);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  const reset = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(reset.current), []);

  // React refuses javascript: hrefs; the drag target needs one, set directly.
  const dragRef = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    dragRef.current?.setAttribute("href", href);
  }, [href]);

  async function copy() {
    clearTimeout(reset.current);
    try {
      await navigator.clipboard.writeText(href);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
    reset.current = setTimeout(() => setCopyState("idle"), 2000);
  }

  return (
    <section aria-labelledby="bookmarklet-settings" className={styles.section}>
      <h2 id="bookmarklet-settings" className={styles.heading}>
        북마클릿
      </h2>
      <div className={styles.panel}>
        <div className={styles.row}>
          <div className={styles.rowText}>
            <span className={styles.label}>북마클릿 주소</span>
            <span className={styles.description}>북마크의 주소로 저장하세요.</span>
            <span
              className={copyState === "failed" ? styles.error : styles.hint}
              role={copyState === "failed" ? "alert" : "status"}
            >
              {copyState === "copied"
                ? "복사됨"
                : copyState === "failed"
                  ? "복사하지 못했습니다."
                  : ""}
            </span>
          </div>
          <a
            ref={dragRef}
            className={buttonStyles.button}
            data-variant="secondary"
            draggable
            onClick={(event) => event.preventDefault()}
            aria-label="Solvable 캡처 링크, 북마크바로 드래그"
          >
            Solvable 캡처
          </a>
          <Button variant="primary" onClick={() => void copy()}>
            복사
          </Button>
        </div>
      </div>
      <h3 className={styles.subheading}>실행 방법</h3>
      <ul className={styles.panel}>
        {STEPS.map((step) => (
          <li key={step.label} className={styles.row}>
            <div className={styles.rowText}>
              <span className={styles.label}>{step.label}</span>
              <span className={styles.description}>{step.description}</span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
