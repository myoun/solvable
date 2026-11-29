import { createFileRoute } from "@tanstack/react-router";

import { SetupScreen } from "../components/entry/SetupScreen";

export const Route = createFileRoute("/setup")({
  component: SetupScreen,
});
