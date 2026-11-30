import { queryOptions, type QueryClient } from "@tanstack/react-query";
import { create } from "zustand";
import {
  isBridgeMessage,
  parseJudgeProblem,
  PAGE_SOURCE,
  type BridgeStatus,
  type ExtensionConnection,
  type IssuedExtensionToken,
  type PageMessage,
} from "@solvable/core";

import { api } from "./api";
import { sessionQuery } from "./session";
import { statementQueryKey } from "./statements";

/** How long to wait for the bridge to answer before deciding no extension is listening. */
const BRIDGE_TIMEOUT_MS = 500;

export const extensionConnectionsQuery = queryOptions({
  queryKey: ["extension", "connections"],
  queryFn: async (): Promise<ExtensionConnection[]> => {
    const res = await api.api.extension.connections.$get();
    if (!res.ok) throw new Error(`Extension connections failed: ${res.status}`);
    return (await res.json()).connections;
  },
});

type BridgeState =
  { kind: "checking" } | { kind: "absent" } | ({ kind: "present"; failed: boolean } & BridgeStatus);

export const useBridge = create<{ state: BridgeState }>(() => ({ state: { kind: "checking" } }));

type Outgoing = {
  [K in PageMessage["type"]]: Omit<Extract<PageMessage, { type: K }>, "source">;
}[PageMessage["type"]];

function post(message: Outgoing) {
  window.postMessage({ source: PAGE_SOURCE, ...message }, window.location.origin);
}

let client: QueryClient | undefined;
let pairing = false;
/** The connection this page last issued, revoked again if the extension turns it down. */
let issued: string | undefined;
let autoPaired = false;
let timeout: ReturnType<typeof setTimeout> | undefined;

function signedIn(): boolean {
  return client?.getQueryData(sessionQuery.queryKey)?.status === "authenticated";
}

/** Issues a token for the extension in this browser and hands it over through the bridge. */
export async function pairExtension(): Promise<void> {
  if (pairing) return;
  pairing = true;
  try {
    const res = await api.api.extension.connections.$post();
    if (!res.ok) throw new Error(`Extension pairing failed: ${res.status}`);
    const { connection, token } = (await res.json()) as IssuedExtensionToken;
    issued = connection.id;
    post({ type: "pair", connectionId: connection.id, token });
    await client?.invalidateQueries({ queryKey: extensionConnectionsQuery.queryKey });
  } finally {
    pairing = false;
  }
}

export async function revokeExtension(id: string): Promise<void> {
  const res = await api.api.extension.connections[":id"].$delete({ param: { id } });
  if (!res.ok && (res.status as number) !== 404)
    throw new Error(`Extension revoke failed: ${res.status}`);
  const { state } = useBridge.getState();
  if (state.kind === "present" && state.connectionId === id) post({ type: "unpair" });
  await client?.invalidateQueries({ queryKey: extensionConnectionsQuery.queryKey });
}

/** Asks the bridge, if one is on this page, to report the extension's state. */
export function helloExtension(): void {
  post({ type: "hello" });
  clearTimeout(timeout);
  timeout = setTimeout(() => {
    if (useBridge.getState().state.kind === "checking")
      useBridge.setState({ state: { kind: "absent" } });
  }, BRIDGE_TIMEOUT_MS);
}

/** Listens for the extension's bridge script; call once at startup. */
export function initExtensionBridge(queryClient: QueryClient): void {
  client = queryClient;
  window.addEventListener("message", (event) => {
    if (event.source !== window || !isBridgeMessage(event.data)) return;
    const message = event.data;
    if (message.type === "captured") {
      const source = parseJudgeProblem(message.sourceUrl);
      if (source) void queryClient.invalidateQueries({ queryKey: statementQueryKey(source) });
      return;
    }
    clearTimeout(timeout);

    if (message.type === "pair_failed") {
      if (issued) void revokeExtension(issued).catch(() => undefined);
      issued = undefined;
      const { state } = useBridge.getState();
      if (state.kind === "present") useBridge.setState({ state: { ...state, failed: true } });
      return;
    }

    const { connectionId, pairing: requested } = message;
    const previous = useBridge.getState().state;
    const failed = connectionId === null && previous.kind === "present" && previous.failed;
    useBridge.setState({ state: { kind: "present", connectionId, pairing: requested, failed } });
    // Finish a pairing started from the popup, once per page so a failure can't loop.
    if (requested && connectionId === null && !failed && !autoPaired && signedIn()) {
      autoPaired = true;
      void pairExtension().catch(() => undefined);
    }
    if (connectionId !== null && signedIn()) {
      void queryClient.invalidateQueries({ queryKey: extensionConnectionsQuery.queryKey });
    }
  });
  helloExtension();
}
