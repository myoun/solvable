import { useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Popover } from "@base-ui/react/popover";
import { ArrowDown, ArrowUp, Check, CircleHelp, Minus, X } from "lucide-react";
import type { ProblemStatus, ProblemSummary, SearchDiagnostic } from "@solvable/core";

import {
  diagnosticMessage,
  problemSearchQuery,
  SearchError,
  tagsQuery,
  type ProblemSearch,
} from "../../lib/explore";
import { solvedacLinkQuery } from "../../lib/session";
import { tierLabel } from "../../lib/query-syntax";
import { useExplorePrefs } from "../../stores/explore";
import { Page } from "../layout/Page/Page";
import { Button } from "../ui/Button/Button";
import styles from "./ExploreScreen.module.css";
import { QueryInput } from "./QueryInput";
import { SyntaxGuide } from "./SyntaxGuide";

const SORTS: [ProblemSearch["sort"], string][] = [
  ["id", "번호"],
  ["level", "난이도"],
  ["solved", "푼 사람"],
  ["average_try", "평균 시도"],
];

const FAILURE_MESSAGE = {
  unlinked: "solved.ac 연결이 끊겼습니다.",
  rate_limited: "solved.ac 요청 한도에 도달했습니다. 잠시 후 다시 검색하세요.",
  unavailable: "solved.ac에서 결과를 받지 못했습니다.",
} as const;

export function ExploreScreen({ search }: { search: ProblemSearch | null }) {
  const navigate = useNavigate();
  const go = (next: ProblemSearch) => navigate({ to: "/explore", search: next });
  const base: ProblemSearch = search ?? { q: "", sort: "id", direction: "asc", page: 1 };

  return (
    <Page title="탐색">
      <div className={styles.toolbar}>
        <QueryInput
          key={base.q}
          initialQuery={base.q}
          onSubmit={(q) => go({ ...base, q, page: 1 })}
        />
        <Popover.Root>
          <Popover.Trigger className={styles.iconButton} aria-label="검색 문법">
            <CircleHelp aria-hidden />
          </Popover.Trigger>
          <Popover.Portal>
            <Popover.Positioner sideOffset={6} align="end" className={styles.positioner}>
              <Popover.Popup className={styles.popup}>
                <Popover.Title className={styles.popupTitle}>검색 문법</Popover.Title>
                <SyntaxGuide />
              </Popover.Popup>
            </Popover.Positioner>
          </Popover.Portal>
        </Popover.Root>
      </div>
      <div className={styles.controls}>
        <label className={styles.sort}>
          정렬
          <select
            value={base.sort}
            onChange={(e) =>
              search && go({ ...search, sort: e.target.value as ProblemSearch["sort"], page: 1 })
            }
            disabled={!search}
          >
            {SORTS.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className={styles.iconButton}
          aria-label={base.direction === "asc" ? "오름차순" : "내림차순"}
          disabled={!search}
          onClick={() =>
            search &&
            go({ ...search, direction: search.direction === "asc" ? "desc" : "asc", page: 1 })
          }
        >
          {base.direction === "asc" ? <ArrowUp aria-hidden /> : <ArrowDown aria-hidden />}
        </button>
        <TagToggle />
      </div>
      {search ? (
        <Results search={search} onPage={(page) => go({ ...search, page })} />
      ) : (
        <div className={styles.empty}>
          <SyntaxGuide />
        </div>
      )}
    </Page>
  );
}

function TagToggle() {
  const showTags = useExplorePrefs((s) => s.showTags);
  const setShowTags = useExplorePrefs((s) => s.setShowTags);
  return (
    <label className={styles.toggle}>
      <input type="checkbox" checked={showTags} onChange={(e) => setShowTags(e.target.checked)} />
      태그 보기
    </label>
  );
}

function Results({ search, onPage }: { search: ProblemSearch; onPage: (page: number) => void }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const result = useQuery(problemSearchQuery(search));

  if (result.isPending) return <p className={styles.status}>검색 중…</p>;
  if (result.isError) {
    const reason = result.error instanceof SearchError ? result.error.reason : "unavailable";
    return (
      <div role="alert" className={styles.failure}>
        {FAILURE_MESSAGE[reason]}
        {reason === "unlinked" && (
          <Button
            variant="secondary"
            onClick={async () => {
              queryClient.setQueryData(solvedacLinkQuery.queryKey, null);
              await navigate({ to: "/onboarding" });
            }}
          >
            다시 연결
          </Button>
        )}
      </div>
    );
  }

  const { problems, total, page, pageSize, diagnostics } = result.data;
  const first = (page - 1) * pageSize + 1;
  const last = first + problems.length - 1;

  return (
    <>
      <Diagnostics query={search.q} diagnostics={diagnostics} />
      {problems.length === 0 ? (
        <p className={styles.status}>결과 없음</p>
      ) : (
        <ol className={styles.list}>
          {problems.map((p) => (
            <ProblemRow key={p.problemId} problem={p} />
          ))}
        </ol>
      )}
      {total > 0 && (
        <nav aria-label="페이지" className={styles.pager}>
          <span className={styles.range}>
            {first.toLocaleString()}–{last.toLocaleString()} / {total.toLocaleString()}
          </span>
          <Button disabled={page <= 1} onClick={() => onPage(page - 1)}>
            이전
          </Button>
          <Button disabled={last >= total} onClick={() => onPage(page + 1)}>
            다음
          </Button>
        </nav>
      )}
    </>
  );
}

function Diagnostics({ query, diagnostics }: { query: string; diagnostics: SearchDiagnostic[] }) {
  if (diagnostics.length === 0) return null;
  return (
    <ul className={styles.diagnostics}>
      {diagnostics.map((d) => (
        <li key={`${d.start}-${d.code}`} data-severity={d.severity}>
          <code>{query.slice(d.start, d.end) || " "}</code> {diagnosticMessage(d.code, d.message)}
        </li>
      ))}
    </ul>
  );
}

const STATUS: Record<NonNullable<ProblemStatus>, { label: string; icon: typeof Check }> = {
  solved: { label: "해결", icon: Check },
  partial: { label: "부분 해결", icon: Minus },
  tried: { label: "시도", icon: X },
};

function ProblemRow({ problem }: { problem: ProblemSummary }) {
  const showTags = useExplorePrefs((s) => s.showTags);
  const tags = useQuery({ ...tagsQuery, enabled: showTags });
  const names = new Map(tags.data?.map((t) => [t.key, t.name]));
  const status = problem.status ? STATUS[problem.status] : null;

  return (
    <li className={styles.row}>
      <span className={styles.statusIcon} data-status={problem.status ?? "none"}>
        {status && <status.icon aria-label={status.label} />}
      </span>
      <span className={styles.tier} data-family={tierLabel(problem.level)[0]}>
        {tierLabel(problem.level)}
      </span>
      <span className={styles.id}>{problem.problemId}</span>
      <span className={styles.title}>
        {problem.title}
        {showTags && problem.tags.length > 0 && (
          <span className={styles.tags}>
            {problem.tags.map((key) => (
              <span key={key} className={styles.tag}>
                {names.get(key) ?? key}
              </span>
            ))}
          </span>
        )}
      </span>
      <span className={styles.solved}>{problem.solvedUserCount.toLocaleString()}명</span>
    </li>
  );
}
