import { createFileRoute } from "@tanstack/react-router";

import { Page } from "../../components/layout/Page/Page";

export const Route = createFileRoute("/_app/records")({
  component: () => <Page title="기록" />,
});
