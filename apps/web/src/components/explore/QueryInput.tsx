import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";

import { suggestionsQuery, tagsQuery } from "../../lib/explore";
import {
  applyCompletion,
  completeFilter,
  completeLang,
  completeTag,
  completeTier,
  tokenAt,
  type Completion,
  type CompletionToken,
} from "../../lib/query-syntax";
import styles from "./QueryInput.module.css";

const SUGGEST_DELAY_MS = 250;

function useDebounced<T>(value: T, ms: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), ms);
    return () => clearTimeout(timer);
  }, [value, ms]);
  return debounced;
}

function useCompletions(token: CompletionToken | null): Completion[] {
  const tags = useQuery({ ...tagsQuery, enabled: token?.kind === "tag" });
  const remote = token && (token.kind === "source" || token.kind === "solved_by") ? token : null;
  const remoteKey = useDebounced(
    remote ? `${remote.kind}\n${remote.value}` : null,
    SUGGEST_DELAY_MS,
  );
  const [topic, value] = (remoteKey ?? "").split("\n") as ["source" | "solved_by", string];
  const suggestions = useQuery({
    ...suggestionsQuery(topic, value ?? ""),
    enabled: remoteKey !== null && (value?.length ?? 0) > 0,
  });

  if (!token) return [];
  if (token.kind === "filter") return completeFilter(token.value);
  if (token.kind === "tag") return completeTag(tags.data ?? [], token.value);
  if (token.kind === "tier") return completeTier(token.value);
  if (token.kind === "lang") return completeLang(token.value);
  if (!remoteKey || remoteKey !== `${token.kind}\n${token.value}`) return [];
  return (suggestions.data ?? [])
    .slice(0, 8)
    .map((s) => ({ value: s.value, label: s.value, detail: s.detail }));
}

function groupsOf(completions: Completion[]) {
  const groups: {
    group: string | undefined;
    items: { completion: Completion; index: number }[];
  }[] = [];
  completions.forEach((completion, index) => {
    const last = groups.at(-1);
    if (last && last.group === completion.group) last.items.push({ completion, index });
    else groups.push({ group: completion.group, items: [{ completion, index }] });
  });
  return groups;
}

interface QueryInputProps {
  initialQuery: string;
  onSubmit: (query: string) => void;
}

export function QueryInput({ initialQuery, onSubmit }: QueryInputProps) {
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState(initialQuery);
  const [cursor, setCursor] = useState<number | null>(null);
  const [active, setActive] = useState(0);
  const [navigated, setNavigated] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const pendingCursor = useRef<number | null>(null);

  useEffect(() => {
    if (pendingCursor.current === null || !inputRef.current) return;
    inputRef.current.setSelectionRange(pendingCursor.current, pendingCursor.current);
    pendingCursor.current = null;
  });

  const token = useMemo(() => (cursor === null ? null : tokenAt(query, cursor)), [query, cursor]);
  const completions = useCompletions(token);
  const open = !dismissed && completions.length > 0;
  const activeIndex = Math.min(active, completions.length - 1);
  const showingFilters = token?.kind === "filter";

  useEffect(() => {
    if (open)
      document.getElementById(`${listId}-${activeIndex}`)?.scrollIntoView({ block: "nearest" });
  }, [open, activeIndex, listId]);

  function track(input: HTMLInputElement) {
    setCursor(input.selectionStart === input.selectionEnd ? input.selectionStart : null);
  }

  function accept(completion: Completion) {
    if (!token) return;
    const next = applyCompletion(query, token, completion.value);
    setQuery(next.query);
    setCursor(next.cursor);
    pendingCursor.current = next.cursor;
    setActive(0);
    setNavigated(false);
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (open) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const step = e.key === "ArrowDown" ? 1 : -1;
        setActive((activeIndex + step + completions.length) % completions.length);
        setNavigated(true);
        return;
      }
      const completion = completions[activeIndex]!;
      // Enter searches unless it clearly means the highlighted completion: a filter only once
      // the owner moved to it, and a value only when it differs from what is already typed.
      const enterAccepts = showingFilters ? navigated : completion.value !== token?.value;
      if (e.key === "Tab" || (e.key === "Enter" && enterAccepts)) {
        e.preventDefault();
        accept(completion);
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        setDismissed(true);
        return;
      }
    }
    if (e.key === "Enter") {
      e.preventDefault();
      setDismissed(true);
      onSubmit(query.trim());
    }
  }

  return (
    <div className={styles.root}>
      <Search aria-hidden className={styles.icon} />
      <input
        ref={inputRef}
        className={styles.input}
        type="text"
        role="combobox"
        aria-label="검색어"
        aria-autocomplete="list"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open ? `${listId}-${activeIndex}` : undefined}
        autoComplete="off"
        spellCheck={false}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setDismissed(false);
          setActive(0);
          setNavigated(false);
          track(e.target);
        }}
        onSelect={(e) => track(e.currentTarget)}
        onBlur={() => setDismissed(true)}
        onFocus={() => setDismissed(false)}
        onKeyDown={onKeyDown}
      />
      <div className={styles.dropdown} hidden={!open}>
        <div
          id={listId}
          role="listbox"
          aria-label={showingFilters ? "필터" : "자동 완성"}
          className={styles.list}
          data-filters={showingFilters || undefined}
        >
          {open &&
            groupsOf(completions).map(({ group, items }) => {
              const options = items.map(({ completion: c, index: i }) => (
                <div
                  key={c.value}
                  id={`${listId}-${i}`}
                  role="option"
                  aria-selected={i === activeIndex}
                  className={styles.option}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    accept(c);
                  }}
                  onMouseEnter={() => setActive(i)}
                >
                  <span className={styles.value}>{c.label}</span>
                  {c.detail && <span className={styles.detail}>{c.detail}</span>}
                </div>
              ));
              if (!group) return options;
              const headingId = `${listId}-group-${group}`;
              return (
                <div key={group} role="group" aria-labelledby={headingId}>
                  <div id={headingId} role="presentation" className={styles.groupLabel}>
                    {group}
                  </div>
                  {options}
                </div>
              );
            })}
        </div>
        {showingFilters && (
          <p className={styles.operators}>
            <span>공백 그리고</span>
            <span>
              <code>|</code> 또는
            </span>
            <span>
              <code>-</code> 제외
            </span>
            <span>
              <code>( )</code> 묶기
            </span>
            <span>
              <code>"…"</code> 제목
            </span>
          </p>
        )}
      </div>
    </div>
  );
}
