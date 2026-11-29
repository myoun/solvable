import { Link } from "@tanstack/react-router";

import styles from "./SavedSearchList.module.css";
import { toProblemSearch, useSavedSearches } from "./savedSearches";

export function SavedSearchList() {
  const { list } = useSavedSearches();
  if (list.length === 0) return null;

  return (
    <section aria-labelledby="saved-searches" className={styles.section}>
      <h2 id="saved-searches" className={styles.heading}>
        저장된 검색
      </h2>
      <ul className={styles.list}>
        {list.map((s) => (
          <li key={s.id}>
            <Link to="/explore" search={toProblemSearch(s)} className={styles.row}>
              <span className={styles.name}>{s.name}</span>
              <code className={styles.query}>{s.q || "전체 문제"}</code>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
