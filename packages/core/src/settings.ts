import type { ProblemSort, SortDirection } from "./explore";

const SAVABLE_SORTS = ["id", "level", "solved", "average_try"] as const satisfies ProblemSort[];

export interface SavedSearch {
  id: string;
  name: string;
  q: string;
  sort: (typeof SAVABLE_SORTS)[number];
  direction: SortDirection;
}

export const MAX_SAVED_SEARCHES = 50;
const MAX_NAME_LENGTH = 60;
const MAX_QUERY_LENGTH = 1000;

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;

function parseSavedSearch(v: unknown): SavedSearch | null {
  if (!isRecord(v)) return null;
  const { id, name, q, sort, direction } = v;
  if (typeof id !== "string" || id.length === 0 || id.length > 64) return null;
  if (typeof name !== "string" || name.trim().length === 0 || name.length > MAX_NAME_LENGTH) {
    return null;
  }
  if (typeof q !== "string" || q.length > MAX_QUERY_LENGTH) return null;
  const knownSort = SAVABLE_SORTS.find((s) => s === sort);
  if (!knownSort) return null;
  if (direction !== "asc" && direction !== "desc") return null;
  return { id, name: name.trim(), q, sort: knownSort, direction };
}

/** Each setting key the server accepts, with the parser its value must pass. */
export const SETTINGS = {
  "explore.savedSearches": (value: unknown): SavedSearch[] | null => {
    if (!Array.isArray(value) || value.length > MAX_SAVED_SEARCHES) return null;
    const parsed = value.map(parseSavedSearch);
    if (parsed.some((s) => s === null)) return null;
    const ids = new Set(parsed.map((s) => s!.id));
    return ids.size === parsed.length ? (parsed as SavedSearch[]) : null;
  },
} as const;

export type SettingKey = keyof typeof SETTINGS;
export type SettingValue<K extends SettingKey> = NonNullable<ReturnType<(typeof SETTINGS)[K]>>;

export const isSettingKey = (key: string): key is SettingKey => Object.hasOwn(SETTINGS, key);

export interface VersionedSetting<T> {
  value: T;
  version: number;
}
