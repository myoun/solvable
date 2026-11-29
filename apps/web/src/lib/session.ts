import { queryOptions } from "@tanstack/react-query";
import type { SessionUser, SolvedacLinkStatus } from "@solvable/core";

import { api } from "./api";

export type Session =
  | { status: "authenticated"; user: SessionUser }
  | { status: "setup_required" }
  | { status: "signed_out" };

export const sessionQuery = queryOptions({
  queryKey: ["session"],
  staleTime: Infinity,
  queryFn: async (): Promise<Session> => {
    const res = await api.api.session.$get();
    const { status } = res;
    if (res.status === 200) return { status: "authenticated", user: (await res.json()).user };
    if (res.status === 401) {
      return (await res.json()).setupRequired
        ? { status: "setup_required" }
        : { status: "signed_out" };
    }
    throw new Error(`Session check failed: ${status}`);
  },
});

export const solvedacLinkQuery = queryOptions({
  queryKey: ["solvedac", "link"],
  staleTime: Infinity,
  queryFn: async (): Promise<SolvedacLinkStatus | null> => {
    const res = await api.api.solvedac.$get();
    if (!res.ok) throw new Error(`solved.ac link check failed: ${res.status}`);
    return (await res.json()).link;
  },
});
