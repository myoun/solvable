import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Menu } from "@base-ui/react/menu";
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import type { SavedSearch } from "@solvable/core";

import { toProblemSearch, useSavedSearches } from "../../explore/savedSearches";
import styles from "./SavedSearchNav.module.css";

export function SavedSearchNav() {
  const { list, rename, remove } = useSavedSearches();
  const [editing, setEditing] = useState<string | null>(null);

  if (list.length === 0) return null;
  return (
    <ul className={styles.list} aria-label="저장된 검색">
      {list.map((s) => (
        <li key={s.id} className={styles.item}>
          {editing === s.id ? (
            <RenameInput
              search={s}
              onDone={async (name) => {
                setEditing(null);
                if (name && name !== s.name) await rename(s.id, name);
              }}
            />
          ) : (
            <>
              <Link
                to="/explore"
                search={toProblemSearch(s)}
                className={styles.link}
                activeOptions={{ includeSearch: true }}
                title={s.q || "전체 문제"}
              >
                {s.name}
              </Link>
              <Menu.Root>
                <Menu.Trigger className={styles.more} aria-label={`${s.name} 메뉴`}>
                  <MoreHorizontal aria-hidden />
                </Menu.Trigger>
                <Menu.Portal>
                  <Menu.Positioner sideOffset={4} align="start" className={styles.positioner}>
                    <Menu.Popup className={styles.popup} finalFocus={false}>
                      <Menu.Item className={styles.menuItem} onClick={() => setEditing(s.id)}>
                        <Pencil aria-hidden />
                        이름 바꾸기
                      </Menu.Item>
                      <Menu.Item
                        className={styles.menuItem}
                        data-danger
                        onClick={() => void remove(s.id)}
                      >
                        <Trash2 aria-hidden />
                        삭제
                      </Menu.Item>
                    </Menu.Popup>
                  </Menu.Positioner>
                </Menu.Portal>
              </Menu.Root>
            </>
          )}
        </li>
      ))}
    </ul>
  );
}

function RenameInput({
  search,
  onDone,
}: {
  search: SavedSearch;
  onDone: (name: string | null) => void;
}) {
  const [name, setName] = useState(search.name);
  const ref = useRef<HTMLInputElement>(null);
  const focused = useRef(false);

  // The menu that opened this returns focus to its trigger as it closes; take focus after
  // that, and ignore blurs until this input has actually been focused.
  useEffect(() => {
    const timer = setTimeout(() => ref.current?.select(), 0);
    return () => clearTimeout(timer);
  }, []);

  return (
    <input
      ref={ref}
      className={styles.rename}
      aria-label={`${search.name} 이름`}
      value={name}
      maxLength={60}
      onFocus={() => (focused.current = true)}
      onChange={(e) => setName(e.target.value)}
      onBlur={() => focused.current && onDone(name.trim() || null)}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.currentTarget.blur();
        if (e.key === "Escape") onDone(null);
      }}
    />
  );
}
