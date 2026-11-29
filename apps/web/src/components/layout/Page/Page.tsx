import type { ReactNode } from "react";

import { AccountMenu } from "../AccountMenu/AccountMenu";
import styles from "./Page.module.css";

interface PageProps {
  title: string;
  /** Rendered before the title as the way back up, e.g. a link to the parent page. */
  parent?: ReactNode;
  /** Controls at the right end of the title bar. */
  actions?: ReactNode;
  children?: ReactNode;
}

export function Page({ title, parent, actions, children }: PageProps) {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <span className={styles.mobileMenu}>
          <AccountMenu compact />
        </span>
        {parent && (
          <>
            <span className={styles.parent}>{parent}</span>
            <span className={styles.separator} aria-hidden>
              /
            </span>
          </>
        )}
        <h1 className={styles.title}>{title}</h1>
        {actions && <div className={styles.actions}>{actions}</div>}
      </header>
      {children}
    </div>
  );
}
