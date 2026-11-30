import { Menu } from "@base-ui/react/menu";
import { useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Check, ChevronDown, LogOut, Settings } from "lucide-react";

import { api } from "../../../lib/api";
import { useThemeStore, type ThemePreference } from "../../../stores/theme";
import styles from "./AccountMenu.module.css";

const THEMES: [ThemePreference, string][] = [
  ["system", "시스템"],
  ["light", "라이트"],
  ["dark", "다크"],
];

export function AccountMenu({ compact = false }: { compact?: boolean }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const preference = useThemeStore((s) => s.preference);
  const setPreference = useThemeStore((s) => s.setPreference);

  async function logout() {
    await api.api.session.$delete();
    queryClient.removeQueries();
    await navigate({ to: "/login" });
  }

  return (
    <Menu.Root>
      <Menu.Trigger
        className={compact ? styles.compactTrigger : styles.trigger}
        aria-label={compact ? "Solvable 메뉴" : undefined}
      >
        <span className={styles.mark} aria-hidden>
          S
        </span>
        {!compact && (
          <>
            <span className={styles.name}>Solvable</span>
            <ChevronDown aria-hidden className={styles.chevron} />
          </>
        )}
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner sideOffset={4} align="start" className={styles.positioner}>
          <Menu.Popup className={styles.popup}>
            <Menu.Group>
              <Menu.GroupLabel className={styles.groupLabel}>테마</Menu.GroupLabel>
              <Menu.RadioGroup
                value={preference}
                onValueChange={(value) => setPreference(value as ThemePreference)}
              >
                {THEMES.map(([value, label]) => (
                  <Menu.RadioItem key={value} value={value} className={styles.item} closeOnClick>
                    {label}
                    <Menu.RadioItemIndicator className={styles.indicator}>
                      <Check aria-hidden />
                    </Menu.RadioItemIndicator>
                  </Menu.RadioItem>
                ))}
              </Menu.RadioGroup>
            </Menu.Group>
            <Menu.Separator className={styles.separator} />
            <Menu.Item className={styles.item} onClick={() => navigate({ to: "/settings" })}>
              <Settings aria-hidden />
              설정
            </Menu.Item>
            <Menu.Separator className={styles.separator} />
            <Menu.Item className={styles.item} onClick={logout}>
              <LogOut aria-hidden />
              로그아웃
            </Menu.Item>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
