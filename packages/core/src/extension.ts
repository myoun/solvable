/** A browser extension that holds a token for this Solvable. */
export interface ExtensionConnection {
  id: string;
  /** Browser and OS of the browser that connected, e.g. "Edge · Windows". */
  label: string;
  createdAt: string;
  lastUsedAt: string | null;
}

export interface IssuedExtensionToken {
  connection: ExtensionConnection;
  token: string;
}

/*
 * Messages between a Solvable page and the extension's bridge script, sent with
 * window.postMessage on the page's own window. Each side tags its messages with
 * its own `source`, so neither reacts to what it sent itself.
 */

export const BRIDGE_SOURCE = "solvable-extension";
export const PAGE_SOURCE = "solvable-page";

export interface BridgeStatus {
  /** Id of the connection whose token the extension holds, or null when it holds none. */
  connectionId: string | null;
  /** The person asked the extension to connect, and is waiting for this page to finish it. */
  pairing: boolean;
}

export type BridgeMessage =
  | ({ source: typeof BRIDGE_SOURCE; type: "status" } & BridgeStatus)
  | { source: typeof BRIDGE_SOURCE; type: "pair_failed" }
  | { source: typeof BRIDGE_SOURCE; type: "captured"; sourceUrl: string };

export type PageMessage =
  | { source: typeof PAGE_SOURCE; type: "hello" }
  | { source: typeof PAGE_SOURCE; type: "pair"; connectionId: string; token: string }
  | { source: typeof PAGE_SOURCE; type: "unpair" };

export function isBridgeMessage(data: unknown): data is BridgeMessage {
  if (
    typeof data !== "object" ||
    data === null ||
    !("source" in data) ||
    data.source !== BRIDGE_SOURCE ||
    !("type" in data)
  )
    return false;
  if (data.type === "pair_failed") return true;
  if (data.type === "captured") return "sourceUrl" in data && typeof data.sourceUrl === "string";
  return (
    data.type === "status" &&
    "connectionId" in data &&
    (data.connectionId === null || typeof data.connectionId === "string") &&
    "pairing" in data &&
    typeof data.pairing === "boolean"
  );
}

export function isPageMessage(data: unknown): data is PageMessage {
  if (
    typeof data !== "object" ||
    data === null ||
    !("source" in data) ||
    data.source !== PAGE_SOURCE ||
    !("type" in data)
  )
    return false;
  if (data.type === "hello" || data.type === "unpair") return true;
  return (
    data.type === "pair" &&
    "connectionId" in data &&
    typeof data.connectionId === "string" &&
    "token" in data &&
    typeof data.token === "string"
  );
}
