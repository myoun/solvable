import { useState } from "react";
import { Popover } from "@base-ui/react/popover";
import { Bookmark, BookmarkCheck } from "lucide-react";

import type { ProblemSearch } from "../../lib/explore";
import { Button } from "../ui/Button/Button";
import styles from "./SaveSearchButton.module.css";
import { sameSearch, useSavedSearches } from "./savedSearches";

export function SaveSearchButton({ search }: { search: ProblemSearch }) {
  const { list, save } = useSavedSearches();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [pending, setPending] = useState(false);
  const existing = list.find((s) => sameSearch(s, search));

  if (existing) {
    return (
      <span className={styles.saved} title={`저장됨: ${existing.name}`}>
        <BookmarkCheck aria-hidden />
        <span className={styles.savedName}>{existing.name}</span>
      </span>
    );
  }

  async function submit() {
    const trimmed = name.trim();
    if (!trimmed) return;
    setPending(true);
    try {
      await save(trimmed, search);
      setOpen(false);
    } finally {
      setPending(false);
    }
  }

  return (
    <Popover.Root
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) setName(search.q);
      }}
    >
      <Popover.Trigger className={styles.trigger}>
        <Bookmark aria-hidden />
        저장
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner sideOffset={6} align="end" className={styles.positioner}>
          <Popover.Popup className={styles.popup}>
            <form
              className={styles.form}
              onSubmit={(e) => {
                e.preventDefault();
                void submit();
              }}
            >
              <label className={styles.label}>
                이름
                <input
                  className={styles.input}
                  value={name}
                  maxLength={60}
                  autoFocus
                  onChange={(e) => setName(e.target.value)}
                />
              </label>
              <Button type="submit" variant="primary" disabled={pending || !name.trim()}>
                저장
              </Button>
            </form>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
