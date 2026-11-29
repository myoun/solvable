import { create } from "zustand";
import { persist } from "zustand/middleware";

import type { ProblemSearch } from "../lib/explore";

interface ExplorePrefs {
  showTags: boolean;
  setShowTags: (showTags: boolean) => void;
  /** The last search run, reopened when explore is chosen from the navigation. */
  lastSearch: ProblemSearch | null;
  setLastSearch: (search: ProblemSearch) => void;
}

export const useExplorePrefs = create<ExplorePrefs>()(
  persist(
    (set) => ({
      showTags: false,
      setShowTags: (showTags) => set({ showTags }),
      lastSearch: null,
      setLastSearch: (lastSearch) => set({ lastSearch }),
    }),
    { name: "solvable:explore" },
  ),
);
