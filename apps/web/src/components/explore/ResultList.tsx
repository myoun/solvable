import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, Tag } from "lucide-react";
import type { ProblemSummary } from "@solvable/core";

import { pageItems } from "../../lib/pages";
import { tierName } from "../../lib/query-syntax";
import { useExplorePrefs } from "../../stores/explore";
import { statusLabel } from "../../lib/status";
import { TagList, TierBadge } from "../problem/ProblemMarks";
import styles from "./ResultList.module.css";

const compact = new Intl.NumberFormat("ko-KR", { notation: "compact", maximumFractionDigits: 1 });

export function ResultList({ problems }: { problems: ProblemSummary[] }) {
  return (
    <ol className={styles.list}>
      {problems.map((p) => (
        <ProblemRow key={p.problemId} problem={p} />
      ))}
    </ol>
  );
}

function ProblemRow({ problem }: { problem: ProblemSummary }) {
  const showAllTags = useExplorePrefs((s) => s.showTags);
  const [revealed, setRevealed] = useState(false);
  const tagsVisible = showAllTags || revealed;
  const status = statusLabel(problem.status);

  return (
    <li className={styles.row} data-status={problem.status ?? undefined}>
      <TierBadge level={problem.level} boxed />
      <div className={styles.main}>
        <Link
          to="/problems/$problemId"
          params={{ problemId: problem.problemId }}
          className={styles.title}
          title={status ?? undefined}
        >
          {problem.title}
          {status && <span className={styles.visuallyHidden}>, {status}</span>}
        </Link>
        <p className={styles.meta}>
          <span className={styles.number}>{problem.problemId}</span>
          <span>{tierName(problem.level)}</span>
          <span>{compact.format(problem.solvedUserCount)}명 해결</span>
        </p>
        {problem.source && <p className={styles.source}>{problem.source}</p>}
        {tagsVisible && problem.tags.length > 0 && (
          <div className={styles.tags}>
            <TagList tags={problem.tags} />
          </div>
        )}
      </div>
      <div className={styles.aside}>
        {!showAllTags && problem.tags.length > 0 && (
          <button
            type="button"
            className={styles.tagButton}
            aria-pressed={revealed}
            aria-label={revealed ? "태그 숨기기" : "태그 보기"}
            title={revealed ? "태그 숨기기" : "태그 보기"}
            onClick={() => setRevealed((r) => !r)}
          >
            <Tag aria-hidden />
          </button>
        )}
      </div>
    </li>
  );
}

export function Pager({
  page,
  pages,
  onPage,
}: {
  page: number;
  pages: number;
  onPage: (page: number) => void;
}) {
  if (pages <= 1) return null;
  return (
    <nav aria-label="페이지" className={styles.pager}>
      <button
        type="button"
        className={styles.pageButton}
        aria-label="이전 페이지"
        disabled={page <= 1}
        onClick={() => onPage(page - 1)}
      >
        <ChevronLeft aria-hidden />
      </button>
      {pageItems(page, pages).map((item, i) =>
        item === "gap" ? (
          <span key={`gap-${i}`} className={styles.gap} aria-hidden>
            …
          </span>
        ) : (
          <button
            key={item}
            type="button"
            className={styles.pageButton}
            aria-current={item === page ? "page" : undefined}
            onClick={() => onPage(item)}
          >
            {item}
          </button>
        ),
      )}
      <button
        type="button"
        className={styles.pageButton}
        aria-label="다음 페이지"
        disabled={page >= pages}
        onClick={() => onPage(page + 1)}
      >
        <ChevronRight aria-hidden />
      </button>
    </nav>
  );
}
