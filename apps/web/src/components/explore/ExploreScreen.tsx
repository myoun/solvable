import { useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowDown, ArrowUp } from "lucide-react";
import type { SearchDiagnostic } from "@solvable/core";

import {
  diagnosticMessage,
  problemSearchQuery,
  SearchError,
  type SearchFailure,
  type ProblemSearch,
} from "../../lib/explore";
import { useExplorePrefs } from "../../stores/explore";
import { Page } from "../layout/Page/Page";
import { ReconnectButton } from "../problem/ReconnectButton";
import styles from "./ExploreScreen.module.css";
import { FilterBar } from "./FilterBar";
import { QueryInput } from "./QueryInput";
import { Pager, ResultList } from "./ResultList";
import { SaveSearchButton } from "./SaveSearchButton";
import { SavedSearchList } from "./SavedSearchList";

const SORTS: [ProblemSearch["sort"], string][] = [
  ["id", "번호"],
  ["level", "난이도"],
  ["solved", "푼 사람"],
  ["average_try", "평균 시도"],
];

const FAILURE_MESSAGE: Record<SearchFailure, string> = {
  unlinked: "solved.ac 연결이 끊겼습니다.",
  too_long: "solved.ac는 앱 검색을 100자, 조건 8개까지 받습니다.",
  not_found: "solved.ac에서 결과를 받지 못했습니다.",
  rate_limited: "solved.ac 요청 한도에 도달했습니다. 잠시 후 다시 검색하세요.",
  unavailable: "solved.ac에서 결과를 받지 못했습니다.",
};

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
        {search && <SaveSearchButton search={search} />}
      </div>
      <div className={styles.controls}>
        <FilterBar query={base.q} onChange={(q) => go({ ...base, q, page: 1 })} />
        <div className={styles.sortGroup}>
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
      </div>
      {search ? (
        <Results search={search} onPage={(page) => go({ ...search, page })} />
      ) : (
        <SavedSearchList />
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
  const result = useQuery(problemSearchQuery(search));

  if (result.isPending) return <p className={styles.status}>검색 중…</p>;
  if (result.isError) {
    const reason = result.error instanceof SearchError ? result.error.reason : "unavailable";
    return (
      <div role="alert" className={styles.failure}>
        {FAILURE_MESSAGE[reason]}
        {reason === "unlinked" && <ReconnectButton />}
      </div>
    );
  }

  const { problems, total, page, pageSize, diagnostics } = result.data;

  return (
    <>
      <Diagnostics query={search.q} diagnostics={diagnostics} />
      <p className={styles.count}>{total.toLocaleString()}문제</p>
      {problems.length > 0 && <ResultList problems={problems} />}
      <Pager page={page} pages={Math.ceil(total / pageSize)} onPage={onPage} />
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
