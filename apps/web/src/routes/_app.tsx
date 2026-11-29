import { createFileRoute, Outlet } from "@tanstack/react-router";

import { AppShell } from "../components/layout/AppShell/AppShell";
import { NotFoundPage } from "../components/layout/NotFound";

export const Route = createFileRoute("/_app")({
  component: () => (
    <AppShell>
      <Outlet />
    </AppShell>
  ),
  notFoundComponent: NotFoundPage,
});
