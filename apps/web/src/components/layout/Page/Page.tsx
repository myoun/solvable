import type { ReactNode } from "react";

import { AccountMenu } from "../AccountMenu/AccountMenu";
import styles from "./Page.module.css";

export function Page({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <span className={styles.mobileMenu}>
          <AccountMenu compact />
        </span>
        <h1 className={styles.title}>{title}</h1>
      </header>
      {children}
    </div>
  );
}
