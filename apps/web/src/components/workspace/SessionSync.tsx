import { useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";

import { reconcile, saveSession, sessionQuery } from "../../lib/workspace";
import { useSyncStatus, useWorkspace } from "../../stores/workspace";

const SAVE_DELAY_MS = 800;
const RETRY_DELAY_MS = 5000;

/**
 * Keeps one problem's draft and the server in step: loads the server copy, decides
 * against this device's copy, and saves edits shortly after typing stops. Renders nothing.
 */
export function SessionSync({ problemId }: { problemId: number }) {
  const session = useQuery(sessionQuery(problemId));
  const local = useWorkspace((s) => s.drafts[problemId]);
  const setStatus = useSyncStatus((s) => s.set);
  const status = useSyncStatus((s) => s.status[problemId]);
  const loaded = useRef(false);
  const saving = useRef(false);

  // The server copy arrived: decide which copy to show.
  useEffect(() => {
    if (!session.isSuccess || loaded.current) return;
    loaded.current = true;
    const result = reconcile(useWorkspace.getState().drafts[problemId], session.data);
    if (result.local !== useWorkspace.getState().drafts[problemId]) {
      useWorkspace.getState().replaceDraft(problemId, result.local);
    }
    setStatus(
      problemId,
      result.kind === "conflict"
        ? { kind: "conflict", server: result.server }
        : { kind: result.local.dirty ? "unsaved" : "saved" },
    );
  }, [session.isSuccess, session.data, problemId, setStatus]);

  useEffect(() => {
    if (session.isError) setStatus(problemId, { kind: "offline" });
  }, [session.isError, problemId, setStatus]);

  // Save dirty edits once typing pauses; retry later when the server is unreachable.
  useEffect(() => {
    if (!loaded.current || !local?.dirty || status?.kind === "conflict") return;
    if (status?.kind !== "offline") setStatus(problemId, { kind: "unsaved" });
    const timer = setTimeout(
      async () => {
        if (saving.current) return;
        saving.current = true;
        const snapshot = local.draft;
        setStatus(problemId, { kind: "saving" });
        try {
          const result = await saveSession(problemId, snapshot, local.baseVersion);
          if (result.status === "saved") {
            useWorkspace.getState().markSaved(problemId, result.version, snapshot);
            const still = useWorkspace.getState().drafts[problemId];
            setStatus(problemId, { kind: still?.dirty ? "unsaved" : "saved" });
          } else if (result.current) {
            setStatus(problemId, { kind: "conflict", server: result.current });
          } else {
            // The server lost the session; create it again from this copy.
            useWorkspace.getState().replaceDraft(problemId, { ...local, baseVersion: null });
          }
        } catch {
          setStatus(problemId, { kind: "offline" });
        } finally {
          saving.current = false;
        }
      },
      status?.kind === "offline" ? RETRY_DELAY_MS : SAVE_DELAY_MS,
    );
    return () => clearTimeout(timer);
  }, [local, status?.kind, problemId, setStatus]);

  return null;
}
