import { Menu } from "@base-ui/react/menu";
import { ArrowDown, ArrowUp, Check } from "lucide-react";
import type { SortDirection } from "@solvable/core";

import type { ProblemSearch } from "../../lib/explore";
import { useExplorePrefs } from "../../stores/explore";
import styles from "./DisplayMenu.module.css";

const SORTS: [ProblemSearch["sort"], string][] = [
  ["id", "ID"],
  ["level", "레벨"],
  ["solved", "푼 사람 수"],
  ["average_try", "평균 시도"],
  ["random", "무작위"],
];

const DIRECTIONS: [SortDirection, string][] = [
  ["asc", "오름차순"],
  ["desc", "내림차순"],
];

interface DisplayMenuProps {
  sort: ProblemSearch["sort"];
  direction: SortDirection;
  onSort: (sort: ProblemSearch["sort"], direction: SortDirection) => void;
}

/** Sort order and what each row shows, behind one button. */
export function DisplayMenu({ sort, direction, onSort }: DisplayMenuProps) {
  const showTags = useExplorePrefs((s) => s.showTags);
  const setShowTags = useExplorePrefs((s) => s.setShowTags);
  const sortLabel = SORTS.find(([value]) => value === sort)?.[1] ?? "ID";
  const Arrow = direction === "asc" ? ArrowUp : ArrowDown;

  return (
    <Menu.Root>
      <Menu.Trigger
        className={styles.trigger}
        aria-label={`정렬: ${sortLabel} ${direction === "asc" ? "오름차순" : "내림차순"}`}
      >
        정렬: {sortLabel}
        <Arrow aria-hidden />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner sideOffset={6} align="end" className={styles.positioner}>
          <Menu.Popup className={styles.popup}>
            <Menu.Group>
              <Menu.GroupLabel className={styles.groupLabel}>정렬</Menu.GroupLabel>
              <Menu.RadioGroup
                value={sort}
                onValueChange={(value) => onSort(value as ProblemSearch["sort"], direction)}
              >
                {SORTS.map(([value, label]) => (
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
            <Menu.RadioGroup
              value={direction}
              onValueChange={(value) => onSort(sort, value as SortDirection)}
            >
              {DIRECTIONS.map(([value, label]) => (
                <Menu.RadioItem key={value} value={value} className={styles.item} closeOnClick>
                  {label}
                  <Menu.RadioItemIndicator className={styles.indicator}>
                    <Check aria-hidden />
                  </Menu.RadioItemIndicator>
                </Menu.RadioItem>
              ))}
            </Menu.RadioGroup>
            <Menu.Separator className={styles.separator} />
            <Menu.CheckboxItem
              checked={showTags}
              onCheckedChange={setShowTags}
              className={styles.item}
            >
              모든 태그 표시
              <Menu.CheckboxItemIndicator className={styles.indicator}>
                <Check aria-hidden />
              </Menu.CheckboxItemIndicator>
            </Menu.CheckboxItem>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
