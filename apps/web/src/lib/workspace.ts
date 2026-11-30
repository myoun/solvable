import { queryOptions } from "@tanstack/react-query";
import type { WorkspaceDraft, WorkspaceSession } from "@solvable/core";

import { api } from "./api";

export * from "./drafts";

export const sessionQuery = (problemId: number) =>
  queryOptions({
    queryKey: ["workspace", "session", problemId],
    staleTime: 0,
    refetchOnWindowFocus: false,
    queryFn: async (): Promise<WorkspaceSession | null> => {
      const res = await api.api.workspace.sessions[":problemId"].$get({
        param: { problemId: String(problemId) },
      });
      if (!res.ok) throw new Error(`Session request failed: ${res.status}`);
      return (await res.json()).session as WorkspaceSession | null;
    },
  });

export type SaveResult =
  { status: "saved"; version: number } | { status: "conflict"; current: WorkspaceSession | null };

export async function saveSession(
  problemId: number,
  draft: WorkspaceDraft,
  version: number | null,
): Promise<SaveResult> {
  const res = await fetch(`/api/workspace/sessions/${problemId}`, {
    method: "PUT",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ ...draft, version }),
  });
  if (res.status === 409) {
    const { current } = (await res.json()) as { current: WorkspaceSession | null };
    return { status: "conflict", current };
  }
  if (!res.ok) throw new Error(`Saving session failed: ${res.status}`);
  return { status: "saved", version: ((await res.json()) as { version: number }).version };
}
