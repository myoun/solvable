import type { ProblemStatus } from "@solvable/core";

const STATUS_LABEL: Record<NonNullable<ProblemStatus>, string> = {
  solved: "해결",
  partial: "부분 정답",
  tried: "틀림",
};

export const statusLabel = (status: ProblemStatus): string | null =>
  status ? STATUS_LABEL[status] : null;
