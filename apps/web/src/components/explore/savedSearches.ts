import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { SavedSearch } from "@solvable/core";

import type { ProblemSearch } from "../../lib/explore";
import { changeSetting, settingQuery } from "../../lib/settings";

const KEY = "explore.savedSearches";

export const toProblemSearch = (s: SavedSearch): ProblemSearch => ({
  q: s.q,
  sort: s.sort,
  direction: s.direction,
  page: 1,
});

export const sameSearch = (s: SavedSearch, search: ProblemSearch) =>
  s.q === search.q && s.sort === search.sort && s.direction === search.direction;

export function useSavedSearches() {
  const queryClient = useQueryClient();
  const query = useQuery(settingQuery(KEY));
  const change = (fn: (list: SavedSearch[]) => SavedSearch[]) =>
    changeSetting(queryClient, KEY, (list) => fn(list ?? []));

  return {
    list: query.data?.value ?? [],
    save: (name: string, search: ProblemSearch) =>
      change((list) => [
        ...list,
        {
          id: crypto.randomUUID(),
          name,
          q: search.q,
          sort: search.sort,
          direction: search.direction,
        },
      ]),
    rename: (id: string, name: string) =>
      change((list) => list.map((s) => (s.id === id ? { ...s, name } : s))),
    remove: (id: string) => change((list) => list.filter((s) => s.id !== id)),
  };
}
