import type { WorkspaceDraft, WorkspaceSession } from "@solvable/core";

export const EMPTY_DRAFT: WorkspaceDraft = { code: "", memo: "", tests: [] };

/** This device's copy of a session: what was typed, and the server version it builds on. */
export interface LocalDraft {
  draft: WorkspaceDraft;
  /** Server version this draft was loaded from or last saved as; null before the first save. */
  baseVersion: number | null;
  /** Edits not yet saved to the server. */
  dirty: boolean;
}

export type Reconciled =
  /** Use this copy; save it if it is dirty. */
  | { kind: "use"; local: LocalDraft }
  /** This device edited an older version than the server now holds. */
  | { kind: "conflict"; local: LocalDraft; server: WorkspaceSession };

/** Decides what to show when the server's copy arrives next to this device's copy. */
export function reconcile(
  local: LocalDraft | undefined,
  server: WorkspaceSession | null,
): Reconciled {
  const fromServer: LocalDraft = server
    ? {
        draft: { code: server.code, memo: server.memo, tests: server.tests },
        baseVersion: server.version,
        dirty: false,
      }
    : { draft: EMPTY_DRAFT, baseVersion: null, dirty: false };
  if (!local || !local.dirty) return { kind: "use", local: fromServer };
  if (local.baseVersion === (server?.version ?? null)) return { kind: "use", local };
  if (server && sameDraft(local.draft, fromServer.draft)) return { kind: "use", local: fromServer };
  if (!server) return { kind: "use", local: { ...local, baseVersion: null } };
  return { kind: "conflict", local, server };
}

export function sameDraft(a: WorkspaceDraft, b: WorkspaceDraft): boolean {
  return (
    a.code === b.code && a.memo === b.memo && JSON.stringify(a.tests) === JSON.stringify(b.tests)
  );
}
