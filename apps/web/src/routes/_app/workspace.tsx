import { createFileRoute } from "@tanstack/react-router";

import { WorkspaceScreen } from "../../components/workspace/WorkspaceScreen";

function parseSearch(raw: Record<string, unknown>): { problem?: number } {
  const problem = Number(raw.problem);
  return Number.isSafeInteger(problem) && problem > 0 ? { problem } : {};
}

export const Route = createFileRoute("/_app/workspace")({
  validateSearch: parseSearch,
  component: function WorkspaceRoute() {
    const { problem } = Route.useSearch();
    return <WorkspaceScreen requested={problem} />;
  },
});
