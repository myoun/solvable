import { createFileRoute } from "@tanstack/react-router";

import { Page } from "../../components/layout/Page/Page";

export const Route = createFileRoute("/_app/workspace")({
  component: () => <Page title="작업 공간" />,
});
