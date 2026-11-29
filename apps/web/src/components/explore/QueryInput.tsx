import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";

import { suggestionsQuery, tagsQuery } from "../../lib/explore";
import {
  applyCompletion,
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
  if (token.kind === "tag") return completeTag(tags.data ?? [], token.value);
  if (token.kind === "tier") return completeTier(token.value);
  if (!remoteKey || remoteKey !== `${token.kind}\n${token.value}`) return [];
  return (suggestions.data ?? [])
    .slice(0, 8)
    .map((s) => ({ value: s.value, label: s.value, detail: s.detail }));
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
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (open) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const step = e.key === "ArrowDown" ? 1 : -1;
        setActive((activeIndex + step + completions.length) % completions.length);
        return;
      }
      const completion = completions[activeIndex]!;
      const alreadyTyped = completion.value === token?.value;
      if (e.key === "Tab" || (e.key === "Enter" && !alreadyTyped)) {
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
          track(e.target);
        }}
        onSelect={(e) => track(e.currentTarget)}
        onBlur={() => setDismissed(true)}
        onFocus={() => setDismissed(false)}
        onKeyDown={onKeyDown}
      />
      <ul id={listId} role="listbox" aria-label="자동 완성" className={styles.list} hidden={!open}>
        {open &&
          completions.map((c, i) => (
            <li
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
            </li>
          ))}
      </ul>
    </div>
  );
}
