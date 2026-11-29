import type { SuggestTopic, TagInfo } from "@solvable/core";

export type CompletionKind = "filter" | "tag" | "tier" | SuggestTopic;

export interface CompletionToken {
  kind: CompletionKind;
  value: string;
  /** Index in the query where the value starts (after the prefix such as `#`). */
  start: number;
  end: number;
}

export interface Completion {
  value: string;
  label: string;
  detail: string | null;
}

const PREFIXES: [string, CompletionKind][] = [
  ["source:", "source"],
  ["s@", "solved_by"],
  ["@", "solved_by"],
  ["#", "tag"],
  ["*", "tier"],
];

const TOKEN_BREAK = /[\s()|&]/;

/**
 * What the cursor is completing: a filter's value after its prefix (`#dp`), or, in a word
 * with no known prefix yet (including an empty one), the filter itself.
 */
export function tokenAt(query: string, cursor: number): CompletionToken | null {
  let start = cursor;
  while (start > 0 && !TOKEN_BREAK.test(query[start - 1]!)) start--;
  let end = cursor;
  while (end < query.length && !TOKEN_BREAK.test(query[end]!)) end++;

  const word = query.slice(start, end).replace(/^-/, "");
  const offset = start + (query[start] === "-" ? 1 : 0);
  for (const [prefix, kind] of PREFIXES) {
    if (!word.startsWith(prefix)) continue;
    const valueStart = offset + prefix.length;
    if (cursor < valueStart) return null;
    return { kind, value: query.slice(valueStart, end), start: valueStart, end };
  }
  return { kind: "filter", value: query.slice(offset, end), start: offset, end };
}

export function applyCompletion(
  query: string,
  token: CompletionToken,
  value: string,
): { query: string; cursor: number } {
  const before = query.slice(0, token.start) + value;
  const after = query.slice(token.end);
  if (token.kind === "filter") return { query: before + after, cursor: before.length };
  return {
    query: before + (after.startsWith(" ") ? "" : " ") + after,
    cursor: before.length + 1,
  };
}

const FILTERS: Completion[] = [
  { value: "#", label: "#", detail: "알고리즘 태그" },
  { value: "*", label: "*", detail: "난이도. *g5..g1, *g" },
  { value: "s#", label: "s#", detail: "푼 사람 수. s#1000.." },
  { value: "@", label: "@", detail: "푼 사용자. @$me는 나" },
  { value: "lang:", label: "lang:", detail: "언어. lang:ko" },
  { value: "source:", label: "source:", detail: "출처" },
];

export function completeFilter(value: string): Completion[] {
  const v = value.toLowerCase();
  return FILTERS.filter((f) => f.value.startsWith(v) && f.value !== v);
}

const TIER_FAMILIES = [
  ["b", "브론즈"],
  ["s", "실버"],
  ["g", "골드"],
  ["p", "플래티넘"],
  ["d", "다이아몬드"],
  ["r", "루비"],
] as const;

const TIER_COMPLETIONS: Completion[] = TIER_FAMILIES.flatMap(([code, name]) => [
  { value: code, label: code, detail: `${name} 전체` },
  ...[5, 4, 3, 2, 1].map((n) => ({
    value: `${code}${n}`,
    label: `${code}${n}`,
    detail: `${name} ${n}`,
  })),
]);

const MAX_COMPLETIONS = 8;

export function completeTier(value: string): Completion[] {
  const v = value.toLowerCase();
  const tail = v.includes("..") ? v.slice(v.lastIndexOf("..") + 2) : v;
  const head = v.slice(0, v.length - tail.length);
  return TIER_COMPLETIONS.filter((c) => c.value.startsWith(tail))
    .slice(0, MAX_COMPLETIONS)
    .map((c) => ({ ...c, value: head + c.value }));
}

export function completeTag(tags: readonly TagInfo[], value: string): Completion[] {
  const v = value.toLowerCase();
  if (!v) return [];
  const rank = (tag: TagInfo) => {
    if (tag.key.startsWith(v)) return 0;
    if (tag.aliases.some((a) => a.toLowerCase().startsWith(v))) return 1;
    if (tag.name.toLowerCase().includes(v)) return 2;
    return -1;
  };
  return tags
    .map((tag) => ({ tag, r: rank(tag) }))
    .filter(({ r }) => r >= 0)
    .sort((a, b) => a.r - b.r || a.tag.key.length - b.tag.key.length)
    .slice(0, MAX_COMPLETIONS)
    .map(({ tag }) => ({ value: tag.key, label: tag.key, detail: tag.name }));
}

const TIER_LETTERS = ["B", "S", "G", "P", "D", "R"] as const;

/** solved.ac level 1–30 as "B5"…"R1"; 0 is unrated. */
export function tierLabel(level: number): string {
  if (level < 1 || level > 30) return "?";
  const family = TIER_LETTERS[Math.floor((level - 1) / 5)]!;
  return `${family}${5 - ((level - 1) % 5)}`;
}
