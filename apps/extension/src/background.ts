import {
  BRIDGE_SCRIPT_ID,
  forget,
  load,
  originPattern,
  PAIRING_WINDOW_MS,
  save,
  type PendingPairing,
  type Stored,
  type WorkerReply,
  type WorkerRequest,
} from "./state";
import { captureFromSender } from "./capture-messages";
import { captureOpenTabs, receiveCapture, retryCaptures } from "./capture-upload";

/** Don't ask Solvable about the token on every status message; a page reload sends several. */
const VERIFY_EVERY_MS = 30_000;
let verifiedAt = 0;

function reply(stored: Stored, error?: WorkerReply["error"]): WorkerReply {
  return {
    origin: stored.origin ?? null,
    connectionId: stored.token ? (stored.connectionId ?? null) : null,
    pairing: (stored.pairingUntil ?? 0) > Date.now(),
    ...(error && { error }),
  };
}

function call(stored: Stored, method: "GET" | "DELETE" = "GET", token = stored.token) {
  return fetch(`${stored.origin}/api/extension/session`, {
    method,
    headers: { authorization: `Bearer ${token}` },
    credentials: "omit",
  });
}

/** Drops a token Solvable no longer accepts, e.g. one revoked from another browser. */
async function verify(stored: Stored, force = false): Promise<Stored> {
  if (!stored.origin || !stored.token) return stored;
  if (!force && Date.now() - verifiedAt < VERIFY_EVERY_MS) return stored;
  try {
    const res = await call(stored);
    if (res.status === 401) {
      await forget(["token", "connectionId"]);
      return { ...stored, token: undefined, connectionId: undefined };
    }
    if (res.ok) verifiedAt = Date.now();
  } catch {
    // Offline or Solvable is down: keep the token and try again later.
  }
  return stored;
}

async function showBridge(origin: string) {
  const registered = await chrome.scripting.getRegisteredContentScripts({
    ids: [BRIDGE_SCRIPT_ID],
  });
  const script = {
    id: BRIDGE_SCRIPT_ID,
    matches: [originPattern(origin)],
    js: ["bridge.js"],
    runAt: "document_idle" as const,
  };
  if (registered.length > 0) await chrome.scripting.updateContentScripts([script]);
  else await chrome.scripting.registerContentScripts([script]);

  // Pages that were already open don't get registered scripts until they reload.
  const tabs = await chrome.tabs.query({ url: originPattern(origin) });
  await Promise.all(
    tabs.map((tab) =>
      tab.id === undefined
        ? undefined
        : chrome.scripting
            .executeScript({ target: { tabId: tab.id }, files: ["bridge.js"] })
            .catch(() => undefined),
    ),
  );
  // Any open Solvable page finishes the pairing; open one only when there is none.
  if (tabs.length === 0) await chrome.tabs.create({ url: `${origin}/settings` });
}

async function startPairing(origin: string): Promise<WorkerReply> {
  const stored = await load();
  if (!(await chrome.permissions.contains({ origins: [originPattern(origin)] }))) {
    return reply(stored, "forbidden");
  }
  if (stored.origin && stored.origin !== origin) await disconnect(stored);
  else if (stored.token) await call(stored, "DELETE").catch(() => undefined);

  const next: Stored = { origin, pairingUntil: Date.now() + PAIRING_WINDOW_MS };
  await chrome.storage.local.clear();
  await save(next);
  await showBridge(origin);
  return reply(next);
}

/** Forgets the Solvable entirely: revokes the token there, then drops the script and permission. */
async function disconnect(stored: Stored): Promise<WorkerReply> {
  if (stored.origin && stored.token) await call(stored, "DELETE").catch(() => undefined);
  await chrome.scripting
    .unregisterContentScripts({ ids: [BRIDGE_SCRIPT_ID] })
    .catch(() => undefined);
  if (stored.origin) {
    await chrome.permissions.remove({ origins: [originPattern(stored.origin)] }).catch(() => false);
  }
  await chrome.storage.local.clear();
  return reply({});
}

async function handle(request: WorkerRequest, senderOrigin: string | null): Promise<WorkerReply> {
  const stored = await load();
  // The bridge runs on web pages; only the connected Solvable may change the connection.
  const fromPage = senderOrigin !== null;
  if (fromPage && senderOrigin !== stored.origin) return reply({});

  switch (request.type) {
    case "status":
      void retryCaptures();
      return reply(await verify(stored));
    case "pair": {
      if (!fromPage) return reply(stored);
      // A second Solvable tab may answer the same pairing; the first token stays.
      const pairing = (stored.pairingUntil ?? 0) > Date.now();
      if (stored.token && !pairing) return reply(stored, "superseded");
      const next = { ...stored, token: request.token, connectionId: request.connectionId };
      const verified = await verify(next, true);
      if (!verified.token) return reply(stored, "rejected");
      await save({ token: request.token, connectionId: request.connectionId });
      await forget(["pairingUntil"]);
      void captureOpenTabs(true);
      void retryCaptures();
      return reply({ ...verified, pairingUntil: undefined });
    }
    case "unpair":
      await forget(["token", "connectionId"]);
      return reply({ ...stored, token: undefined, connectionId: undefined });
    case "start_pairing":
      return fromPage ? reply(stored) : startPairing(request.origin);
    case "cancel_pairing":
      if (fromPage) return reply(stored);
      await forget(["pairingUntil"]);
      return reply({ ...stored, pairingUntil: undefined });
    case "disconnect":
      return fromPage ? reply(stored) : disconnect(stored);
  }
}

chrome.runtime.onMessage.addListener((request: unknown, sender, sendResponse) => {
  if (typeof request !== "object" || request === null || !("type" in request)) return false;
  if (request.type === "capture") {
    const capture = captureFromSender(request, sender, chrome.runtime.id);
    if (!capture) {
      sendResponse({ status: "rejected" });
      return false;
    }
    receiveCapture(capture).then(sendResponse, () => sendResponse({ status: "queued" }));
    return true;
  }
  if (!isWorkerRequest(request)) return false;
  const fromExtension =
    sender.id === chrome.runtime.id && sender.origin === `chrome-extension://${chrome.runtime.id}`;
  const senderOrigin = fromExtension ? null : (sender.origin ?? null);
  if (!fromExtension && senderOrigin === null) return false;

  handle(request, senderOrigin).then(sendResponse, () => sendResponse(reply({}, "unreachable")));
  return true;
});

function isWorkerRequest(value: unknown): value is WorkerRequest {
  if (typeof value !== "object" || value === null || !("type" in value)) return false;
  if (
    value.type === "status" ||
    value.type === "unpair" ||
    value.type === "cancel_pairing" ||
    value.type === "disconnect"
  )
    return true;
  if (value.type === "start_pairing") return "origin" in value && typeof value.origin === "string";
  return (
    value.type === "pair" &&
    "token" in value &&
    typeof value.token === "string" &&
    "connectionId" in value &&
    typeof value.connectionId === "string"
  );
}

chrome.tabs.onActivated.addListener(() => {
  void captureOpenTabs();
  void retryCaptures();
});
chrome.tabs.onUpdated.addListener((_id, change) => {
  if (change.status === "complete") {
    void captureOpenTabs();
    void retryCaptures();
  }
});
chrome.runtime.onStartup.addListener(() => {
  void retryCaptures();
});

// The popup can close while Chrome shows the permission prompt; finish what it started.
chrome.permissions.onAdded.addListener(async ({ origins }) => {
  const { pending } = (await chrome.storage.session.get("pending")) as { pending?: PendingPairing };
  if (!pending || !origins?.includes(originPattern(pending.origin))) return;
  await chrome.storage.session.remove("pending");
  await startPairing(pending.origin);
});
