import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";

import { AccountMenu } from "../AccountMenu/AccountMenu";
import { NAV_ITEMS } from "../nav";
import styles from "./AppShell.module.css";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        <AccountMenu />
        <nav aria-label="주 메뉴">
          <ul className={styles.navList}>
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <li key={to}>
                <Link to={to} className={styles.navItem}>
                  <Icon aria-hidden />
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
      <main className={styles.main}>{children}</main>
      <nav aria-label="주 메뉴" className={styles.tabBar}>
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <Link key={to} to={to} className={styles.tab}>
            <Icon aria-hidden />
            {label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
