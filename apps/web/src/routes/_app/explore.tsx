import { createFileRoute } from "@tanstack/react-router";

import { ExploreScreen } from "../../components/explore/ExploreScreen";
import type { ProblemSearch } from "../../lib/explore";

const SORTS = ["id", "level", "solved", "average_try"] as const;

function parseSearch(raw: Record<string, unknown>): Partial<ProblemSearch> {
  if (typeof raw.q !== "string") return {};
  const sort = SORTS.find((s) => s === raw.sort) ?? "id";
  const direction = raw.direction === "desc" ? "desc" : "asc";
  const page = Number(raw.page);
  return { q: raw.q, sort, direction, page: Number.isSafeInteger(page) && page > 0 ? page : 1 };
}

export const Route = createFileRoute("/_app/explore")({
  validateSearch: parseSearch,
  component: function ExploreRoute() {
    const { q, sort, direction, page } = Route.useSearch();
    const search: ProblemSearch | null =
      q === undefined
        ? null
        : { q, sort: sort ?? "id", direction: direction ?? "asc", page: page ?? 1 };
    return <ExploreScreen search={search} />;
  },
});
