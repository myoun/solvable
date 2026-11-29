import { useId, useState } from "react";
import { Popover } from "@base-ui/react/popover";
import { ChevronDown } from "lucide-react";

import {
  readFilters,
  TIER_CODES,
  withFlag,
  withTier,
  type Flag,
  type TierRange,
} from "../../lib/query-filters";
import { tierName } from "../../lib/query-syntax";
import styles from "./FilterBar.module.css";

const FLAGS: [Flag, string][] = [
  ["unsolved", "안 푼 문제"],
  ["solvable", "채점 가능"],
  ["rated", "레이팅 반영"],
];

const levelOf = (code: string) => TIER_CODES.indexOf(code) + 1;

function rangeLabel(range: TierRange | null): string {
  if (!range) return "난이도";
  if (range.from[0] === range.to[0] && range.from.endsWith("5") && range.to.endsWith("1")) {
    return tierName(levelOf(range.from)).split(" ")[0]!;
  }
  const from = tierName(levelOf(range.from));
  const to = tierName(levelOf(range.to));
  return from === to ? from : `${from} – ${to}`;
}

/** Edits the query through controls; the query stays the single source of the filters. */
export function FilterBar({
  query,
  onChange,
}: {
  query: string;
  onChange: (query: string) => void;
}) {
  const filters = readFilters(query);

  return (
    <div className={styles.bar} role="group" aria-label="필터">
      <TierFilter range={filters.tier} onChange={(range) => onChange(withTier(query, range))} />
      {FLAGS.map(([flag, label]) => (
        <button
          key={flag}
          type="button"
          className={styles.chip}
          aria-pressed={filters[flag]}
          onClick={() => onChange(withFlag(query, flag, !filters[flag]))}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

const ALL: TierRange = { from: TIER_CODES[0]!, to: TIER_CODES.at(-1)! };

const normalize = (r: TierRange): TierRange | null => {
  const ordered = levelOf(r.from) <= levelOf(r.to) ? r : { from: r.to, to: r.from };
  return ordered.from === ALL.from && ordered.to === ALL.to ? null : ordered;
};

const sameRange = (a: TierRange | null, b: TierRange | null) =>
  a === b || (a !== null && b !== null && a.from === b.from && a.to === b.to);

/** Picks a range in a draft and searches once, when the popover closes. */
function TierFilter({
  range,
  onChange,
}: {
  range: TierRange | null;
  onChange: (range: TierRange | null) => void;
}) {
  const id = useId();
  const [draft, setDraft] = useState<TierRange>(range ?? ALL);

  return (
    <Popover.Root
      onOpenChange={(open) => {
        if (open) {
          setDraft(range ?? ALL);
          return;
        }
        const next = normalize(draft);
        if (!sameRange(next, range)) onChange(next);
      }}
    >
      <Popover.Trigger className={styles.chip} aria-pressed={range !== null}>
        {rangeLabel(range)}
        <ChevronDown aria-hidden />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner sideOffset={6} align="start" className={styles.positioner}>
          <Popover.Popup className={styles.popup}>
            <div className={styles.field}>
              <label htmlFor={`${id}-from`}>최소</label>
              <TierSelect
                id={`${id}-from`}
                value={draft.from}
                onChange={(code) => setDraft({ ...draft, from: code })}
              />
            </div>
            <div className={styles.field}>
              <label htmlFor={`${id}-to`}>최대</label>
              <TierSelect
                id={`${id}-to`}
                value={draft.to}
                onChange={(code) => setDraft({ ...draft, to: code })}
              />
            </div>
            {!sameRange(normalize(draft), null) && (
              <button type="button" className={styles.clear} onClick={() => setDraft(ALL)}>
                전체 난이도
              </button>
            )}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}

function TierSelect({
  id,
  value,
  onChange,
}: {
  id: string;
  value: string;
  onChange: (code: string) => void;
}) {
  return (
    <select
      id={id}
      className={styles.select}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      {TIER_CODES.map((code) => (
        <option key={code} value={code}>
          {tierName(levelOf(code))}
        </option>
      ))}
    </select>
  );
}
