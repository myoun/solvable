import type { SolvedacLinkResult, SolvedacLinkStatus } from "@solvable/core";

import type { Session } from "./session";

export type Stage = "setup" | "login" | "onboarding" | "app";

const ENTRY_PATH = {
  setup: "/setup",
  login: "/login",
  onboarding: "/onboarding",
} as const satisfies Record<Exclude<Stage, "app">, string>;

const ENTRY_PATHS: ReadonlySet<string> = new Set(Object.values(ENTRY_PATH));

export function stageOf(session: Session, link: SolvedacLinkStatus | null): Stage {
  if (session.status === "setup_required") return "setup";
  if (session.status === "signed_out") return "login";
  return link ? "app" : "onboarding";
}

export function redirectFor(stage: Stage, pathname: string): string | null {
  if (stage === "app") return ENTRY_PATHS.has(pathname) ? "/" : null;
  const target = ENTRY_PATH[stage];
  if (pathname === target) return null;
  // A capture window must land back on its page after the owner signs in.
  if (stage === "login" && pathname !== "/" && !ENTRY_PATHS.has(pathname))
    return `${target}?next=${encodeURIComponent(pathname)}`;
  return target;
}

/** Only same-site absolute paths survive the login round trip. */
export function parseNext(value: unknown): string | undefined {
  return typeof value === "string" && /^\/(?!\/)[A-Za-z0-9._~%/-]*$/.test(value)
    ? value
    : undefined;
}

const LINK_RESULTS: ReadonlySet<string> = new Set<SolvedacLinkResult>([
  "linked",
  "denied",
  "failed",
  "invalid_state",
  "signed_out",
]);

export function parseLinkResult(value: unknown): SolvedacLinkResult | undefined {
  return typeof value === "string" && LINK_RESULTS.has(value)
    ? (value as SolvedacLinkResult)
    : undefined;
}
