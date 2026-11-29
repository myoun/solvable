import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ExternalLink } from "lucide-react";
import type { ProblemDetail } from "@solvable/core";

import { problemQuery, SearchError, type SearchFailure } from "../../lib/explore";
import { useExplorePrefs } from "../../stores/explore";
import { Page } from "../layout/Page/Page";
import { StatusIcon, TagList, TierBadge } from "./ProblemMarks";
import { ReconnectButton } from "./ReconnectButton";
import styles from "./ProblemScreen.module.css";

const FAILURE: Record<SearchFailure, string> = {
  not_found: "solved.ac에 없는 문제입니다.",
  unlinked: "solved.ac 연결이 끊겼습니다.",
  too_long: "solved.ac에서 정보를 받지 못했습니다.",
  rate_limited: "solved.ac 요청 한도에 도달했습니다. 잠시 후 다시 여세요.",
  unavailable: "solved.ac에서 정보를 받지 못했습니다.",
};

function BackToExplore() {
  const lastSearch = useExplorePrefs((s) => s.lastSearch);
  return (
    <Link to="/explore" search={lastSearch ?? undefined}>
      탐색
    </Link>
  );
}

export function ProblemScreen({ problemId }: { problemId: number }) {
  const problem = useQuery(problemQuery(problemId));

  if (problem.isPending) {
    return (
      <Page title={String(problemId)} parent={<BackToExplore />}>
        <p className={styles.status}>불러오는 중…</p>
      </Page>
    );
  }
  if (problem.isError) {
    const reason = problem.error instanceof SearchError ? problem.error.reason : "unavailable";
    return (
      <Page title={String(problemId)} parent={<BackToExplore />}>
        <div role="alert" className={styles.failure}>
          {FAILURE[reason]}
          {reason === "unlinked" && <ReconnectButton />}
        </div>
      </Page>
    );
  }

  const p = problem.data;
  return (
    <Page title={`${p.problemId} ${p.title}`} parent={<BackToExplore />}>
      <div className={styles.body}>
        <header className={styles.heading}>
          <div className={styles.titleRow}>
            <TierBadge level={p.level} withName />
            <span className={styles.number}>{p.problemId}</span>
          </div>
          <h2 className={styles.title}>{p.title}</h2>
          {p.originalTitle && <p className={styles.originalTitle}>{p.originalTitle}</p>}
          {p.status && <StatusIcon status={p.status} withLabel />}
        </header>

        <div className={styles.actions}>
          {p.links.map((link) => (
            <a
              key={link.ojId}
              href={link.url}
              target="_blank"
              rel="noreferrer"
              className={styles.action}
            >
              {link.name}에서 열기
              <ExternalLink aria-hidden />
            </a>
          ))}
        </div>

        <dl className={styles.facts}>
          <Fact label="푼 사람">{p.solvedUserCount.toLocaleString()}명</Fact>
          <Fact label="기여자">{p.votedUserCount.toLocaleString()}명</Fact>
          <Fact label="분류">
            {[p.standard && "표준 문제", !p.rated && "레이팅 미반영"].filter(Boolean).join(" · ") ||
              "—"}
          </Fact>
          <Fact label="태그">
            <Tags problem={p} />
          </Fact>
          {p.contests.length > 0 && (
            <Fact label="출처">{p.contests.map((c) => c.name).join(", ")}</Fact>
          )}
        </dl>
      </div>
    </Page>
  );
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className={styles.fact}>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

function Tags({ problem }: { problem: ProblemDetail }) {
  const showTags = useExplorePrefs((s) => s.showTags);
  const setShowTags = useExplorePrefs((s) => s.setShowTags);
  if (problem.tags.length === 0) return <>—</>;
  if (showTags) return <TagList tags={problem.tags} />;
  return (
    <button type="button" className={styles.reveal} onClick={() => setShowTags(true)}>
      {problem.tags.length}개 보기
    </button>
  );
}
