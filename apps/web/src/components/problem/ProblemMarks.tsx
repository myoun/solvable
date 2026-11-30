import { useQuery } from "@tanstack/react-query";
import { Check, Minus, X } from "lucide-react";
import type { ProblemStatus } from "@solvable/core";

import { tagsQuery } from "../../lib/explore";
import { tierLabel, tierName } from "../../lib/query-syntax";
import { statusLabel } from "../../lib/status";
import styles from "./ProblemMarks.module.css";

const STATUS_ICON: Record<NonNullable<ProblemStatus>, typeof Check> = {
  solved: Check,
  partial: Minus,
  tried: X,
};

export function StatusIcon({
  status,
  withLabel = false,
}: {
  status: ProblemStatus;
  withLabel?: boolean;
}) {
  const mark = status ? { icon: STATUS_ICON[status], label: statusLabel(status)! } : null;
  return (
    <span className={styles.status} data-status={status ?? "none"}>
      {mark && (
        <mark.icon aria-label={withLabel ? undefined : mark.label} aria-hidden={withLabel} />
      )}
      {mark && withLabel && mark.label}
    </span>
  );
}

export function TierBadge({
  level,
  withName = false,
  boxed = false,
}: {
  level: number;
  withName?: boolean;
  boxed?: boolean;
}) {
  const label = tierLabel(level);
  return (
    <span
      className={boxed ? `${styles.tier} ${styles.boxed}` : styles.tier}
      data-family={label[0]}
      title={tierName(level)}
    >
      {withName ? tierName(level) : label}
    </span>
  );
}

export function TagList({ tags }: { tags: string[] }) {
  const catalog = useQuery(tagsQuery);
  const names = new Map(catalog.data?.map((t) => [t.key, t.name]));
  if (tags.length === 0) return null;
  return (
    <span className={styles.tags}>
      {tags.map((key) => (
        <span key={key} className={styles.tag}>
          {names.get(key) ?? key}
        </span>
      ))}
    </span>
  );
}
