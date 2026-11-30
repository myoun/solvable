import { createFileRoute } from "@tanstack/react-router";

import { CaptureScreen } from "../../components/capture/CaptureScreen";
import { Page } from "../../components/layout/Page/Page";

export const Route = createFileRoute("/_app/capture")({
  component: () => (
    <Page title="문제 캡처">
      <CaptureScreen />
    </Page>
  ),
});
