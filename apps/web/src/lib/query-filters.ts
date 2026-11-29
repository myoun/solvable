// The filter bar reads and writes a few top-level terms of the query, leaving everything
// else (groups, quotes, other filters) exactly as typed. The query stays the source of truth.

export const TIER_CODES = ["b", "s", "g", "p", "d", "r"].flatMap((f) =>
  [5, 4, 3, 2, 1].map((n) => `${f}${n}`),
);

export interface TierRange {
  from: string;
  to: string;
}

export type Flag = "unsolved" | "solvable" | "rated";

export interface QueryFilters {
  tier: TierRange | null;
  unsolved: boolean;
  solvable: boolean;
  rated: boolean;
}

const TIER_TERM = /^(?:\*|tier:)([a-z]\d?)(?:\.\.([a-z]\d?))?$/i;
const FLAG_TERM: Record<Flag, RegExp> = {
  unsolved: /^-(?:s@|@|solved_by:)\$?me$/i,
  solvable: /^solvable:true$/i,
  rated: /^rated:true$/i,
};
const FLAG_WRITE: Record<Flag, string> = {
  unsolved: "-@me",
  solvable: "solvable:true",
  rated: "rated:true",
};

/** Splits a query into top-level terms; parenthesised groups and quoted text stay whole. */
export function topLevelTerms(query: string): string[] {
  const terms: string[] = [];
  let current = "";
  let depth = 0;
  let quoted = false;
  for (const ch of query) {
    if (ch === '"') quoted = !quoted;
    else if (!quoted && ch === "(") depth++;
    else if (!quoted && ch === ")") depth = Math.max(0, depth - 1);
    if (!quoted && depth === 0 && /\s/.test(ch)) {
      if (current) terms.push(current);
      current = "";
    } else current += ch;
  }
  if (current) terms.push(current);
  return terms;
}

/** Expands `g` to the whole family and orders the ends, so `*g` reads as g5..g1. */
function tierRange(fromCode: string, toCode: string | undefined): TierRange | null {
  const low = (code: string) => (/\d$/.test(code) ? code : `${code}5`);
  const high = (code: string) => (/\d$/.test(code) ? code : `${code}1`);
  const from = low(fromCode.toLowerCase());
  const to = high((toCode ?? fromCode).toLowerCase());
  if (!TIER_CODES.includes(from) || !TIER_CODES.includes(to)) return null;
  return TIER_CODES.indexOf(from) <= TIER_CODES.indexOf(to) ? { from, to } : { from: to, to: from };
}

export function readFilters(query: string): QueryFilters {
  const terms = topLevelTerms(query);
  let tier: TierRange | null = null;
  for (const term of terms) {
    const m = term.match(TIER_TERM);
    if (m) tier ??= tierRange(m[1]!, m[2]);
  }
  const has = (flag: Flag) => terms.some((t) => FLAG_TERM[flag].test(t));
  return { tier, unsolved: has("unsolved"), solvable: has("solvable"), rated: has("rated") };
}

function replaceTerms(query: string, matches: (term: string) => boolean, next: string | null) {
  const kept = topLevelTerms(query).filter((t) => !matches(t));
  return [...kept, ...(next ? [next] : [])].join(" ");
}

export function withTier(query: string, range: TierRange | null): string {
  return replaceTerms(query, (t) => TIER_TERM.test(t), range && tierTerm(range));
}

/** `*g` for a whole family, `*s3` for one level, `*g5..p1` otherwise. */
function tierTerm({ from, to }: TierRange): string {
  if (from === to) return `*${from}`;
  if (from[0] === to[0] && from.endsWith("5") && to.endsWith("1")) return `*${from[0]}`;
  return `*${from}..${to}`;
}

export function withFlag(query: string, flag: Flag, on: boolean): string {
  return replaceTerms(query, (t) => FLAG_TERM[flag].test(t), on ? FLAG_WRITE[flag] : null);
}
