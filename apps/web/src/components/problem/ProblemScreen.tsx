import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, ExternalLink, PanelRight } from "lucide-react";
import type {
  CapturedStatement,
  ProblemDetail,
  ProblemLink,
  ProblemSearchPage,
} from "@solvable/core";

import {
  problemQuery,
  problemSearchQuery,
  SearchError,
  type SearchFailure,
} from "../../lib/explore";
import { tierName } from "../../lib/query-syntax";
import { useProblemStatement, type ProblemStatementState } from "../../lib/statements";
import { useExplorePrefs } from "../../stores/explore";
import { Page } from "../layout/Page/Page";
import { StatusIcon, TagList, TierBadge } from "./ProblemMarks";
import styles from "./ProblemScreen.module.css";
import { ReconnectButton } from "./ReconnectButton";
import { SavedStatement } from "./SavedStatement";
import { Button } from "../ui/Button/Button";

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

/** Previous and next problem within the last search's cached page; never fetches. */
function Neighbours({ problemId }: { problemId: number }) {
  const lastSearch = useExplorePrefs((s) => s.lastSearch);
  const queryClient = useQueryClient();
  const page = lastSearch
    ? queryClient.getQueryData<ProblemSearchPage>(problemSearchQuery(lastSearch).queryKey)
    : undefined;
  const ids = page?.problems.map((p) => p.problemId) ?? [];
  const at = ids.indexOf(problemId);
  if (at < 0) return null;

  const step = (id: number | undefined, label: string, icon: ReactNode) =>
    id === undefined ? (
      <span className={styles.stepDisabled} aria-hidden>
        {icon}
      </span>
    ) : (
      <Link
        to="/problems/$problemId"
        params={{ problemId: id }}
        className={styles.step}
        aria-label={label}
        title={label}
      >
        {icon}
      </Link>
    );

  return (
    <>
      <span className={styles.position}>
        {at + 1} / {ids.length}
      </span>
      {step(ids[at - 1], "이전 문제", <ChevronLeft aria-hidden />)}
      {step(ids[at + 1], "다음 문제", <ChevronRight aria-hidden />)}
    </>
  );
}

export function ProblemScreen({ problemId }: { problemId: number }) {
  const problem = useQuery(problemQuery(problemId));
  const actions = <Neighbours problemId={problemId} />;

  if (problem.isPending) {
    return (
      <Page title={String(problemId)} parent={<BackToExplore />} actions={actions}>
        <p className={styles.status}>불러오는 중…</p>
      </Page>
    );
  }
  if (problem.isError) {
    const reason = problem.error instanceof SearchError ? problem.error.reason : "unavailable";
    return (
      <Page title={String(problemId)} parent={<BackToExplore />} actions={actions}>
        <div role="alert" className={styles.failure}>
          {FAILURE[reason]}
          {reason === "unlinked" && <ReconnectButton />}
        </div>
      </Page>
    );
  }

  const p = problem.data;
  return (
    <Page title={`${p.problemId} ${p.title}`} parent={<BackToExplore />} actions={actions}>
      <ProblemContent problem={p} />
    </Page>
  );
}

function ProblemContent({ problem: p }: { problem: ProblemDetail }) {
  const statement = useProblemStatement(p.links);
  return (
    <div className={styles.layout}>
      <header className={styles.heading}>
        <h2 className={styles.title}>{p.title}</h2>
        {p.originalTitle && <p className={styles.originalTitle}>{p.originalTitle}</p>}
      </header>
      <Properties problem={p} statement={statement.kind === "saved" ? statement.statement : null} />
      <Statement links={p.links} state={statement} />
    </div>
  );
}

function Properties({
  problem: p,
  statement,
}: {
  problem: ProblemDetail;
  statement: CapturedStatement | null;
}) {
  const kinds = [p.standard && "표준 문제", !p.rated && "레이팅 미반영"].filter(Boolean);
  return (
    <dl className={styles.properties} aria-label="문제 정보">
      {statement?.limits.time && <Property label="시간 제한">{statement.limits.time}</Property>}
      {statement?.limits.memory && (
        <Property label="메모리 제한">{statement.limits.memory}</Property>
      )}
      <Property label="난이도">
        <span className={styles.tier}>
          <TierBadge level={p.level} boxed />
          {tierName(p.level)}
        </span>
      </Property>
      {p.status && (
        <Property label="상태">
          <StatusIcon status={p.status} withLabel />
        </Property>
      )}
      <Property label="푼 사람">{p.solvedUserCount.toLocaleString()}명</Property>
      <Property label="난이도 기여">{p.votedUserCount.toLocaleString()}명</Property>
      {p.tags.length > 0 && (
        <Property label="태그">
          <Tags tags={p.tags} />
        </Property>
      )}
      {p.contests.length > 0 && (
        <Property label="출처">{p.contests.map((c) => c.name).join(", ")}</Property>
      )}
      {kinds.length > 0 && <Property label="분류">{kinds.join(" · ")}</Property>}
      <Property label="저지">
        <span className={styles.links}>
          {p.links.map((link) => (
            <a key={link.ojId} href={link.url} target="_blank" rel="noreferrer">
              {link.name}
              <ExternalLink aria-hidden />
            </a>
          ))}
        </span>
      </Property>
    </dl>
  );
}

function Property({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className={styles.property}>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

function Tags({ tags }: { tags: string[] }) {
  const showTags = useExplorePrefs((s) => s.showTags);
  const setShowTags = useExplorePrefs((s) => s.setShowTags);
  if (showTags) return <TagList tags={tags} />;
  return (
    <button type="button" className={styles.reveal} onClick={() => setShowTags(true)}>
      {tags.length}개 보기
    </button>
  );
}

/** Opens a judge's page in a window on the right half of the screen, beside Solvable. */
function openBeside(link: ProblemLink) {
  const width = Math.round(window.screen.availWidth / 2);
  const features = `popup,width=${width},height=${window.screen.availHeight},left=${width},top=0`;
  window.open(link.url, `solvable-${link.ojId}`, features);
}

function Statement({ links, state }: { links: ProblemLink[]; state: ProblemStatementState }) {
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
