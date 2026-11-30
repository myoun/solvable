import { createFileRoute } from "@tanstack/react-router";

import { LoginScreen } from "../components/entry/LoginScreen";
import { parseNext } from "../lib/entry";

export const Route = createFileRoute("/login")({
  validateSearch: (search: Record<string, unknown>): { next?: string } => {
    const next = parseNext(search.next);
    return next ? { next } : {};
  },
  component: LoginScreen,
});
