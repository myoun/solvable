import { Monitor, Moon, Sun } from "lucide-react";

import { Button } from "../../ui/Button/Button";
import { useThemeStore, type ThemePreference } from "../../../stores/theme";

const NEXT: Record<ThemePreference, ThemePreference> = {
  system: "light",
  light: "dark",
  dark: "system",
};

const LABEL: Record<ThemePreference, string> = {
  system: "시스템 테마",
  light: "라이트 테마",
  dark: "다크 테마",
};

const ICON = { system: Monitor, light: Sun, dark: Moon } as const;

export function ThemeToggle() {
  const preference = useThemeStore((s) => s.preference);
  const setPreference = useThemeStore((s) => s.setPreference);
  const Icon = ICON[preference];

  return (
    <Button
      variant="ghost"
      aria-label={`${LABEL[preference]} (클릭하여 변경)`}
      title={LABEL[preference]}
      onClick={() => setPreference(NEXT[preference])}
    >
      <Icon />
    </Button>
  );
}
