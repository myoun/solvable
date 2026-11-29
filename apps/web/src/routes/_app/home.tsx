import { createFileRoute } from "@tanstack/react-router";

import { Page } from "../../components/layout/Page/Page";

export const Route = createFileRoute("/_app/home")({
  component: () => <Page title="홈" />,
});
