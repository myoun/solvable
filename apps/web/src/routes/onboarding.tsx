import { createFileRoute } from "@tanstack/react-router";
import type { SolvedacLinkResult } from "@solvable/core";

import { OnboardingScreen } from "../components/entry/OnboardingScreen";
import { parseLinkResult } from "../lib/entry";

export const Route = createFileRoute("/onboarding")({
  validateSearch: (search: Record<string, unknown>): { solvedac?: SolvedacLinkResult } => {
    const solvedac = parseLinkResult(search.solvedac);
    return solvedac ? { solvedac } : {};
  },
  component: function OnboardingRoute() {
    return <OnboardingScreen result={Route.useSearch().solvedac} />;
  },
});
