import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { WorkspaceDraft, WorkspaceSession } from "@solvable/core";

import { EMPTY_DRAFT, type LocalDraft } from "../lib/drafts";

interface WorkspaceStore {
  /** Problems open as tabs, in tab order. */
  open: number[];
  active: number | null;
  /** This device's copy of each open problem, kept so offline edits survive a reload. */
  drafts: Record<number, LocalDraft>;
  /**
   * Bumped whenever a draft is replaced from outside the editor (server copy loaded,
   * conflict resolved), so editors that own their text remount with the new one.
   */
  revisions: Record<number, number>;
  /** Input typed for single runs; kept on this device only. */
  stdin: Record<number, string>;
  setStdin: (problemId: number, stdin: string) => void;
  openProblem: (problemId: number) => void;
  closeProblem: (problemId: number) => void;
  replaceDraft: (problemId: number, local: LocalDraft) => void;
  edit: (problemId: number, patch: Partial<WorkspaceDraft>) => void;
  markSaved: (problemId: number, version: number, saved: WorkspaceDraft) => void;
}

export const useWorkspace = create<WorkspaceStore>()(
  persist(
    (set) => ({
      open: [],
      active: null,
      drafts: {},
      revisions: {},
      stdin: {},
      setStdin: (problemId, stdin) => set((s) => ({ stdin: { ...s.stdin, [problemId]: stdin } })),
      openProblem: (problemId) =>
        set((s) => ({
          open: s.open.includes(problemId) ? s.open : [...s.open, problemId],
          active: problemId,
        })),
      closeProblem: (problemId) =>
        set((s) => {
          const at = s.open.indexOf(problemId);
          const open = s.open.filter((id) => id !== problemId);
          const active =
            s.active === problemId ? (open[Math.min(at, open.length - 1)] ?? null) : s.active;
          // Keep an unsaved draft so closing a tab never drops edits.
          const drafts = { ...s.drafts };
          if (!drafts[problemId]?.dirty) delete drafts[problemId];
          return { open, active, drafts };
        }),
      replaceDraft: (problemId, local) =>
        set((s) => ({
          drafts: { ...s.drafts, [problemId]: local },
          revisions: { ...s.revisions, [problemId]: (s.revisions[problemId] ?? 0) + 1 },
        })),
      edit: (problemId, patch) =>
        set((s) => {
          const current = s.drafts[problemId] ?? {
            draft: EMPTY_DRAFT,
            baseVersion: null,
            dirty: false,
          };
          return {
            drafts: {
              ...s.drafts,
              [problemId]: { ...current, draft: { ...current.draft, ...patch }, dirty: true },
            },
          };
        }),
      markSaved: (problemId, version, saved) =>
        set((s) => {
          const current = s.drafts[problemId];
          if (!current) return {};
          // Edits typed while the save was in flight stay dirty and save next.
          const unchanged = JSON.stringify(current.draft) === JSON.stringify(saved);
          return {
            drafts: {
              ...s.drafts,
              [problemId]: { ...current, baseVersion: version, dirty: !unchanged },
            },
          };
        }),
    }),
    {
      name: "solvable:workspace",
      partialize: ({ open, active, drafts, stdin }) => ({ open, active, drafts, stdin }),
    },
  ),
);

export type SyncStatus =
  | { kind: "loading" }
  | { kind: "saved" }
  | { kind: "unsaved" }
  | { kind: "saving" }
  | { kind: "offline" }
  | { kind: "conflict"; server: WorkspaceSession };

/** How each open problem's copy stands against the server; not persisted. */
export const useSyncStatus = create<{
  status: Record<number, SyncStatus>;
  set: (problemId: number, status: SyncStatus) => void;
}>()((set) => ({
  status: {},
  set: (problemId, status) => set((s) => ({ status: { ...s.status, [problemId]: status } })),
}));
