/*
 * Runs on the connected Solvable's pages and relays between the page and the
 * background worker. It never sees the token after handing it on.
 */
import { BRIDGE_SOURCE, isPageMessage, type BridgeMessage } from "@solvable/core";

import type { WorkerReply, WorkerRequest } from "./state";

declare global {
  interface Window {
    __solvableBridge?: true;
  }
}

type ToPage = {
  [K in BridgeMessage["type"]]: Omit<Extract<BridgeMessage, { type: K }>, "source">;
}[BridgeMessage["type"]];

function toPage(message: ToPage) {
  window.postMessage({ source: BRIDGE_SOURCE, ...message }, window.location.origin);
}

async function ask(request: WorkerRequest): Promise<void> {
  let reply: WorkerReply;
  try {
    reply = await chrome.runtime.sendMessage<WorkerRequest, WorkerReply>(request);
  } catch {
    return; // The extension was reloaded or removed; this script is orphaned.
  }
  if (request.type === "pair" && reply.error) toPage({ type: "pair_failed" });
  toPage({ type: "status", connectionId: reply.connectionId, pairing: reply.pairing });
}

if (!window.__solvableBridge) {
  window.__solvableBridge = true;

  window.addEventListener("message", (event) => {
    if (event.source !== window || !isPageMessage(event.data)) return;
    const message = event.data;
    if (message.type === "hello") void ask({ type: "status" });
    else if (message.type === "pair") {
      void ask({ type: "pair", connectionId: message.connectionId, token: message.token });
    } else void ask({ type: "unpair" });
  });

  // The popup connected or disconnected: tell the page without waiting for it to ask.
  chrome.storage.onChanged.addListener((_changes, area) => {
    if (area === "local") void ask({ type: "status" });
  });

  chrome.runtime.onMessage.addListener((message: unknown, sender) => {
    if (
      sender.id === chrome.runtime.id &&
      typeof message === "object" &&
      message !== null &&
      "type" in message &&
      message.type === "captured" &&
      "sourceUrl" in message &&
      typeof message.sourceUrl === "string"
    )
      toPage({ type: "captured", sourceUrl: message.sourceUrl });
    return false;
  });

  void ask({ type: "status" });
}
