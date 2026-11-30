import { useEffect, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";

import { helloExtension } from "../../../lib/extension";
import { useExplorePrefs } from "../../../stores/explore";
import { AccountMenu } from "../AccountMenu/AccountMenu";
import { NAV_ITEMS } from "../nav";
import { SavedSearchNav } from "../SavedSearchNav/SavedSearchNav";
import styles from "./AppShell.module.css";

export function AppShell({ children }: { children: ReactNode }) {
  const lastSearch = useExplorePrefs((s) => s.lastSearch);
  // A pairing the extension asked for before sign-in finishes once the owner is in.
  useEffect(helloExtension, []);
  const searchFor = (to: string) => (to === "/explore" && lastSearch ? lastSearch : undefined);

  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        <AccountMenu />
        <nav aria-label="주 메뉴">
          <ul className={styles.navList}>
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <li key={to}>
                <Link
                  to={to}
                  search={searchFor(to)}
                  activeOptions={{ includeSearch: false }}
                  className={styles.navItem}
                >
                  <Icon aria-hidden />
                  {label}
                </Link>
                {to === "/explore" && <SavedSearchNav />}
              </li>
            ))}
          </ul>
        </nav>
      </aside>
      <main className={styles.main}>{children}</main>
      <nav aria-label="주 메뉴" className={styles.tabBar}>
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            search={searchFor(to)}
            activeOptions={{ includeSearch: false }}
            className={styles.tab}
          >
            <Icon aria-hidden />
            {label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
