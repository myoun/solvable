import type { SuggestTopic, TagInfo } from "@solvable/core";

export type CompletionKind = "filter" | "tag" | "tier" | "lang" | SuggestTopic;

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
  /** Heading the completion is listed under, for filters. */
  group?: string;
}

// Longer prefixes first, so `s@` wins over `@`. Handle completion serves both solvers and
// triers, since it only suggests handles.
const PREFIXES: [string, CompletionKind][] = [
  ["solved_by:", "solved_by"],
  ["tried_by:", "solved_by"],
  ["source:", "source"],
  ["tier:", "tier"],
  ["tag:", "tag"],
  ["lang:", "lang"],
  ["s@", "solved_by"],
  ["t@", "solved_by"],
  ["@", "solved_by"],
  ["#", "tag"],
  ["*", "tier"],
  ["%", "lang"],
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

interface FilterSpec {
  value: string;
  detail: string;
  /** Long names that mean the same filter, matched while typing. */
  aliases?: string[];
}

// Every filter here was checked with solved.ac's analyzer; ones whose meaning could not be
// confirmed (w@) are left out.
const FILTER_GROUPS: [string, FilterSpec[]][] = [
  [
    "문제",
    [
      { value: "#", detail: "알고리즘 태그", aliases: ["tag:"] },
      { value: "*", detail: "난이도. *g5..g1, *g", aliases: ["tier:"] },
      { value: "id:", detail: "문제 번호. id:1000..2000" },
      { value: "source:", detail: "출처" },
      { value: "oj:", detail: "온라인 저지. oj:boj" },
      { value: "in:", detail: "채점 사이트" },
      { value: "from:", detail: "출처 또는 북마크 폴더" },
      { value: "%", detail: "문제 언어. %ko", aliases: ["lang:"] },
    ],
  ],
  [
    "사람",
    [
      { value: "@", detail: "푼 사용자. @me는 나", aliases: ["s@", "solved_by:"] },
      { value: "t@", detail: "시도한 사용자", aliases: ["tried_by:"] },
    ],
  ],
  [
    "수치",
    [
      { value: "s#", detail: "푼 사람 수. s#1000..", aliases: ["solved:"] },
      { value: "t#", detail: "평균 시도. t#..2.5", aliases: ["average_try:"] },
      { value: "v#", detail: "기여자 수. v#10..", aliases: ["c#", "voted:"] },
    ],
  ],
  [
    "속성",
    [
      { value: "rated:true ", detail: "레이팅에 반영되는 문제" },
      { value: "standard:true ", detail: "표준 문제" },
      { value: "sprout:true ", detail: "새싹 문제" },
      { value: "solvable:true ", detail: "제출할 수 있는 문제" },
      { value: "sub:true ", detail: "서브태스크가 있는 문제" },
      { value: "two:true ", detail: "투스텝 문제" },
      { value: "warning:true ", detail: "레이팅 경고가 있는 문제", aliases: ["w?"] },
    ],
  ],
];

const FILTERS: Completion[] = FILTER_GROUPS.flatMap(([group, specs]) =>
  specs.map((spec) => ({
    value: spec.value,
    label: spec.value.trim(),
    detail: spec.detail,
    group,
  })),
);
const ALIASES = new Map(
  FILTER_GROUPS.flatMap(([, specs]) => specs.map((spec) => [spec.value, spec.aliases ?? []])),
);

export function completeFilter(value: string): Completion[] {
  const v = value.toLowerCase();
  return FILTERS.filter((f) => {
    if (f.value === v || f.value.trim() === v) return false;
    return [f.value, ...(ALIASES.get(f.value) ?? [])].some((name) => name.startsWith(v));
  });
}

const LANGUAGES: Completion[] = [
  { value: "ko", label: "ko", detail: "한국어" },
  { value: "en", label: "en", detail: "영어" },
  { value: "ja", label: "ja", detail: "일본어" },
  { value: "pl", label: "pl", detail: "폴란드어" },
];

export function completeLang(value: string): Completion[] {
  const v = value.toLowerCase();
  return LANGUAGES.filter((l) => l.value.startsWith(v) && l.value !== v);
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

/** solved.ac level 1–30 as "골드 5"; 0 is unrated. */
export function tierName(level: number): string {
  if (level < 1 || level > 30) return "난이도 미정";
  const [, name] = TIER_FAMILIES[Math.floor((level - 1) / 5)]!;
  return `${name} ${5 - ((level - 1) % 5)}`;
}
