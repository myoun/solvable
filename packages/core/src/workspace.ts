/** A test case the owner wrote; samples captured from the judge are kept apart. */
export interface WorkspaceTest {
  id: string;
  input: string;
  expected: string;
}

/** What the owner is writing for one problem. */
export interface WorkspaceDraft {
  code: string;
  memo: string;
  tests: WorkspaceTest[];
}

export interface WorkspaceSession extends WorkspaceDraft {
  problemId: number;
  version: number;
  updatedAt: string;
}

export const MAX_CODE_LENGTH = 256 * 1024;
export const MAX_MEMO_LENGTH = 256 * 1024;
export const MAX_TESTS = 50;
export const MAX_TEST_TEXT_LENGTH = 1024 * 1024;

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

function parseTest(v: unknown): WorkspaceTest | null {
  if (!isRecord(v)) return null;
  const { id, input, expected } = v;
  if (typeof id !== "string" || id.length === 0 || id.length > 64) return null;
  if (typeof input !== "string" || input.length > MAX_TEST_TEXT_LENGTH) return null;
  if (typeof expected !== "string" || expected.length > MAX_TEST_TEXT_LENGTH) return null;
  return { id, input, expected };
}

export function parseWorkspaceDraft(v: unknown): WorkspaceDraft | null {
  if (!isRecord(v)) return null;
  const { code, memo, tests } = v;
  if (typeof code !== "string" || code.length > MAX_CODE_LENGTH) return null;
  if (typeof memo !== "string" || memo.length > MAX_MEMO_LENGTH) return null;
  if (!Array.isArray(tests) || tests.length > MAX_TESTS) return null;
  const parsed = tests.map(parseTest);
  if (parsed.some((t) => t === null)) return null;
  if (new Set(parsed.map((t) => t!.id)).size !== parsed.length) return null;
  return { code, memo, tests: parsed as WorkspaceTest[] };
}
