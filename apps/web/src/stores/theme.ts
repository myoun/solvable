import { create } from "zustand";
import { persist } from "zustand/middleware";

export type ThemePreference = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

export const THEME_STORAGE_KEY = "solvable:theme";

const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");

function resolveTheme(preference: ThemePreference): ResolvedTheme {
  if (preference === "system") return darkQuery.matches ? "dark" : "light";
  return preference;
}

function applyTheme(preference: ThemePreference) {
  document.documentElement.dataset.theme = resolveTheme(preference);
}

interface ThemeState {
  preference: ThemePreference;
  setPreference: (preference: ThemePreference) => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      preference: "system",
      setPreference: (preference) => {
        set({ preference });
        applyTheme(preference);
      },
    }),
    { name: THEME_STORAGE_KEY },
  ),
);

/** Applies the stored theme and follows OS changes while the preference is "system". */
export function initTheme() {
  applyTheme(useThemeStore.getState().preference);

  darkQuery.addEventListener("change", () => {
    const { preference } = useThemeStore.getState();
    if (preference === "system") applyTheme(preference);
  });
}
