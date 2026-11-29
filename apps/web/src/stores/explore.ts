import { create } from "zustand";
import { persist } from "zustand/middleware";

interface ExplorePrefs {
  showTags: boolean;
  setShowTags: (showTags: boolean) => void;
}

export const useExplorePrefs = create<ExplorePrefs>()(
  persist(
    (set) => ({
      showTags: false,
      setShowTags: (showTags) => set({ showTags }),
    }),
    { name: "solvable:explore" },
  ),
);
