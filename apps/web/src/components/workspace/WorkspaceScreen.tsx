import { useEffect, useState, type ComponentType, type FunctionComponent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  DockviewReact,
  type DockviewApi,
  type DockviewReadyEvent,
  type IDockviewPanelProps,
} from "dockview-react";
import { X } from "lucide-react";
import "dockview-react/dist/styles/dockview.css";

import { problemQuery } from "../../lib/explore";
import { useRunner } from "../../lib/runner";
import { useSyncStatus, useWorkspace, type SyncStatus } from "../../stores/workspace";
import { Page } from "../layout/Page/Page";
import { ProblemStatement } from "../problem/ProblemStatement";
import { Button } from "../ui/Button/Button";
import { CodeEditor } from "./CodeEditor";
import { RunPanel } from "./RunPanel";
import { useRunOnce } from "./useRunOnce";
import { SessionSync } from "./SessionSync";
import { TestsPanel } from "./TestsPanel";
import { useProblem } from "./useProblem";
import styles from "./Workspace.module.css";

const LAYOUT_KEY = "solvable:workspace-layout";
const MOBILE = "(max-width: 767px)";

function ProblemPanel({ problemId }: { problemId: number }) {
  const { problem, statement } = useProblem(problemId);
  return (
    <div className={styles.statementPanel}>
      {problem.data && <ProblemStatement links={problem.data.links} state={statement} />}
    </div>
  );
}

function CodePanel({ problemId }: { problemId: number }) {
  const code = useWorkspace((s) => s.drafts[problemId]?.draft.code ?? "");
  const revision = useWorkspace((s) => s.revisions[problemId] ?? 0);
  const edit = useWorkspace((s) => s.edit);
  const run = useRunOnce(problemId);
  return (
    <CodeEditor
      key={`${problemId}:${revision}`}
      value={code}
      onChange={(next) => edit(problemId, { code: next })}
      onRun={run}
      label="코드"
    />
  );
}

function MemoPanel({ problemId }: { problemId: number }) {
  const memo = useWorkspace((s) => s.drafts[problemId]?.draft.memo ?? "");
  const edit = useWorkspace((s) => s.edit);
  return (
    <textarea
      className={styles.memo}
      aria-label="메모"
      value={memo}
      onChange={(e) => edit(problemId, { memo: e.target.value })}
    />
  );
}

type PanelBody = ComponentType<{ problemId: number }>;

const PANELS: { id: string; title: string; component: PanelBody }[] = [
  { id: "problem", title: "문제", component: ProblemPanel },
  { id: "code", title: "코드", component: CodePanel },
  { id: "tests", title: "테스트", component: TestsPanel },
  { id: "run", title: "실행", component: RunPanel },
  { id: "memo", title: "메모", component: MemoPanel },
];

/** Dock panels show whichever problem tab is active. */
function ActivePanel({ body: Body }: { body: PanelBody }) {
  const active = useWorkspace((s) => s.active);
  return active === null ? null : <Body problemId={active} />;
}

const components: Record<string, FunctionComponent<IDockviewPanelProps>> = Object.fromEntries(
  PANELS.map(({ id, component }) => [id, () => <ActivePanel body={component} />]),
);

function defaultLayout(api: DockviewApi) {
  api.addPanel({ id: "problem", component: "problem", title: "문제" });
  api.addPanel({
    id: "code",
    component: "code",
    title: "코드",
    position: { referencePanel: "problem", direction: "right" },
  });
  api.addPanel({
    id: "tests",
    component: "tests",
    title: "테스트",
    position: { referencePanel: "code", direction: "below" },
  });
  api.addPanel({
    id: "run",
    component: "run",
    title: "실행",
    position: { referencePanel: "tests", direction: "within" },
    inactive: true,
  });
  api.addPanel({
    id: "memo",
    component: "memo",
    title: "메모",
    position: { referencePanel: "problem", direction: "below" },
  });
}

function onReady({ api }: DockviewReadyEvent) {
  const saved = localStorage.getItem(LAYOUT_KEY);
  try {
    if (saved) api.fromJSON(JSON.parse(saved));
    else defaultLayout(api);
  } catch {
    api.clear();
    defaultLayout(api);
  }
  // A closed panel has no way back yet, so bring back any that are missing.
  for (const panel of PANELS) {
    if (api.getPanel(panel.id)) continue;
    // Panels added after a layout was saved join the tests group.
    const beside = api.getPanel("tests") ? "tests" : undefined;
    api.addPanel({
      id: panel.id,
      component: panel.id,
      title: panel.title,
      ...(beside && { position: { referencePanel: beside, direction: "within" as const } }),
      inactive: true,
    });
  }
  const save = () => localStorage.setItem(LAYOUT_KEY, JSON.stringify(api.toJSON()));
  save();
  api.onDidLayoutChange(save);
}

const theme = { name: "solvable", className: styles.dockTheme };

function useIsMobile() {
  const [mobile, setMobile] = useState(() => window.matchMedia(MOBILE).matches);
  useEffect(() => {
    const query = window.matchMedia(MOBILE);
    const update = () => setMobile(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return mobile;
}

/** Phones get one panel at a time behind tabs instead of a dock layout. */
function MobilePanels({ problemId }: { problemId: number }) {
  const [active, setActive] = useState("code");
  const Body = PANELS.find((p) => p.id === active)!.component;
  return (
    <div className={styles.mobile}>
      <div role="tablist" aria-label="패널" className={styles.mobileTabs}>
        {PANELS.map((p) => (
          <button
            key={p.id}
            type="button"
            role="tab"
            aria-selected={p.id === active}
            className={styles.mobileTab}
            onClick={() => setActive(p.id)}
          >
            {p.title}
          </button>
        ))}
      </div>
      <div role="tabpanel" className={styles.mobilePanel}>
        <Body problemId={problemId} />
      </div>
    </div>
  );
}

function ProblemTab({ problemId }: { problemId: number }) {
  const navigate = useNavigate();
  const problem = useQuery(problemQuery(problemId));
  const active = useWorkspace((s) => s.active === problemId);
  const dirty = useWorkspace((s) => s.drafts[problemId]?.dirty ?? false);
  const closeProblem = useWorkspace((s) => s.closeProblem);
  const label = problem.data ? `${problemId} ${problem.data.title}` : String(problemId);

  return (
    <div className={styles.problemTab} data-active={active || undefined}>
      <Link
        to="/workspace"
        search={{ problem: problemId }}
        className={styles.problemTabLink}
        aria-current={active ? "page" : undefined}
        title={label}
      >
        <span className={styles.problemTabLabel}>{label}</span>
        {dirty && <span className={styles.dirtyDot} role="img" aria-label="저장 안 됨" />}
      </Link>
      <button
        type="button"
        className={styles.problemTabClose}
        aria-label={`${problemId} 닫기`}
        onClick={() => {
          closeProblem(problemId);
          const next = useWorkspace.getState().active;
          void navigate({ to: "/workspace", search: next === null ? {} : { problem: next } });
        }}
      >
        <X aria-hidden />
      </button>
    </div>
  );
}

const STATUS_TEXT: Record<Exclude<SyncStatus["kind"], "conflict">, string> = {
  loading: "불러오는 중",
  saved: "저장됨",
  unsaved: "저장 대기",
  saving: "저장 중",
  offline: "오프라인 · 이 기기에 보관 중",
};

function SaveStatus({ problemId }: { problemId: number }) {
  const status = useSyncStatus((s) => s.status[problemId]);
  if (!status || status.kind === "conflict") return null;
  return (
    <span className={styles.saveStatus} data-kind={status.kind} role="status">
      {STATUS_TEXT[status.kind]}
    </span>
  );
}

function ConflictBar({ problemId }: { problemId: number }) {
  const status = useSyncStatus((s) => s.status[problemId]);
  const local = useWorkspace((s) => s.drafts[problemId]);
  if (status?.kind !== "conflict" || !local) return null;
  const { server } = status;

  return (
    <div className={styles.conflict} role="alert">
      <span>다른 기기에서 저장한 내용과 이 기기의 내용이 다릅니다.</span>
      <Button
        variant="secondary"
        onClick={() => {
          useWorkspace.getState().replaceDraft(problemId, {
            draft: { code: server.code, memo: server.memo, tests: server.tests },
            baseVersion: server.version,
            dirty: false,
          });
          useSyncStatus.getState().set(problemId, { kind: "saved" });
        }}
      >
        저장된 내용 불러오기
      </Button>
      <Button
        variant="primary"
        onClick={() => {
          useWorkspace.getState().replaceDraft(problemId, {
            ...local,
            baseVersion: server.version,
            dirty: true,
          });
          useSyncStatus.getState().set(problemId, { kind: "unsaved" });
        }}
      >
        이 기기 내용으로 덮어쓰기
      </Button>
    </div>
  );
}

export function WorkspaceScreen({ requested }: { requested?: number }) {
  const mobile = useIsMobile();
  const open = useWorkspace((s) => s.open);
  const active = useWorkspace((s) => s.active);
  const openProblem = useWorkspace((s) => s.openProblem);
  const warmUp = useRunner((s) => s.warmUp);
  const navigate = useNavigate();

  // The URL names the problem to show. Reacting to the URL alone matters: closing a tab
  // changes the active problem before the URL follows, and must not reopen it.
  useEffect(() => {
    if (requested !== undefined) openProblem(requested);
  }, [requested, openProblem]);

  // Without a problem in the URL, show the tab that was open last.
  useEffect(() => {
    if (requested === undefined && active !== null) {
      void navigate({ to: "/workspace", search: { problem: active }, replace: true });
    }
  }, [requested, active, navigate]);

  // Python takes a second or two to load; start it once a problem is open.
  useEffect(() => {
    if (active !== null) warmUp();
  }, [active, warmUp]);

  return (
    <Page
      title="작업 공간"
      actions={active !== null ? <SaveStatus problemId={active} /> : undefined}
    >
      {open.map((id) => (
        <SessionSync key={id} problemId={id} />
      ))}
      {active === null ? (
        <div className={styles.empty}>
          <p>열린 문제가 없습니다.</p>
          <Link to="/explore">탐색에서 문제 열기</Link>
        </div>
      ) : (
        <div className={styles.workspace}>
          <nav aria-label="열린 문제" className={styles.problemTabs}>
            {open.map((id) => (
              <ProblemTab key={id} problemId={id} />
            ))}
          </nav>
          <ConflictBar problemId={active} />
          {mobile ? (
            <MobilePanels problemId={active} />
          ) : (
            <div className={styles.dock}>
              <DockviewReact components={components} onReady={onReady} theme={theme} />
            </div>
          )}
        </div>
      )}
    </Page>
  );
}
