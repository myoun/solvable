import { describe, expect, test } from "bun:test";
import type { WorkspaceSession } from "@solvable/core";

import { EMPTY_DRAFT, reconcile, type LocalDraft } from "./drafts";

const server = (version: number, code: string): WorkspaceSession => ({
  problemId: 1000,
  code,
  memo: "",
  tests: [],
  version,
  updatedAt: "2026-12-01T00:00:00.000Z",
});
const local = (baseVersion: number | null, code: string, dirty: boolean): LocalDraft => ({
  draft: { code, memo: "", tests: [] },
  baseVersion,
  dirty,
});

describe("reconcile", () => {
  test("takes the server copy when nothing is pending here", () => {
    expect(reconcile(undefined, server(3, "s"))).toEqual({
      kind: "use",
      local: local(3, "s", false),
    });
    expect(reconcile(local(1, "old", false), server(3, "s"))).toEqual({
      kind: "use",
      local: local(3, "s", false),
    });
    expect(reconcile(undefined, null)).toEqual({
      kind: "use",
      local: { draft: EMPTY_DRAFT, baseVersion: null, dirty: false },
    });
  });

  test("keeps unsaved edits made on the version the server still holds", () => {
    const mine = local(3, "mine", true);
    expect(reconcile(mine, server(3, "s"))).toEqual({ kind: "use", local: mine });
    const first = local(null, "first", true);
    expect(reconcile(first, null)).toEqual({ kind: "use", local: first });
  });

  test("reports a conflict when another device saved over the base", () => {
    const mine = local(3, "mine", true);
    expect(reconcile(mine, server(4, "theirs"))).toEqual({
      kind: "conflict",
      local: mine,
      server: server(4, "theirs"),
    });
  });

  test("needs no choice when both copies already match", () => {
    expect(reconcile(local(3, "same", true), server(4, "same"))).toEqual({
      kind: "use",
      local: local(4, "same", false),
    });
  });

  test("re-creates a session the server no longer has", () => {
    expect(reconcile(local(2, "mine", true), null)).toEqual({
      kind: "use",
      local: local(null, "mine", true),
    });
  });
});
