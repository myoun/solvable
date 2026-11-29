import { createRootRouteWithContext, Outlet, redirect } from "@tanstack/react-router";
import type { QueryClient } from "@tanstack/react-query";

import { AppShell } from "../components/layout/AppShell/AppShell";
import { NotFoundPage } from "../components/layout/NotFound";
import { redirectFor, stageOf } from "../lib/entry";
import { sessionQuery, solvedacLinkQuery } from "../lib/session";

interface RouterContext {
  queryClient: QueryClient;
}

export const Route = createRootRouteWithContext<RouterContext>()({
  beforeLoad: async ({ context: { queryClient }, location }) => {
    const session = await queryClient.query(sessionQuery);
    const link =
      session.status === "authenticated" ? await queryClient.query(solvedacLinkQuery) : null;

    const target = redirectFor(stageOf(session, link), location.pathname);
    if (target) throw redirect({ href: target, replace: true });
  },
  component: Outlet,
  // Unknown top-level paths only render once the guard has let the owner into the app.
  notFoundComponent: () => (
    <AppShell>
      <NotFoundPage />
    </AppShell>
  ),
});
