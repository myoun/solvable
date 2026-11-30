import { parseProblemCapture, type ProblemCapture } from "@solvable/core";
import {
  forget,
  JUDGE_PATTERNS,
  load,
  originPattern,
  type CaptureNotice,
  type CaptureReply,
} from "./state";

interface PendingCapture {
  origin: string;
  connectionId: string;
  capture: ProblemCapture;
}

const PREFIX = "pendingCapture:";
const jobs = new Map<string, Promise<CaptureReply>>();

function serial(sourceUrl: string, action: () => Promise<CaptureReply>): Promise<CaptureReply> {
  const previous = jobs.get(sourceUrl) ?? Promise.resolve<CaptureReply>({ status: "queued" });
  const current = previous.catch(() => ({ status: "queued" as const })).then(action);
  jobs.set(sourceUrl, current);
  void current
    .finally(() => {
      if (jobs.get(sourceUrl) === current) jobs.delete(sourceUrl);
    })
    .catch(() => undefined);
  return current;
}

async function badge(status: CaptureReply["status"]) {
  await chrome.action.setBadgeText({
    text: status === "saved" ? "" : status === "queued" ? "…" : "!",
  });
  await chrome.action.setTitle({
    title:
      status === "saved"
        ? "Solvable"
        : status === "queued"
          ? "Solvable · 수집 대기 중"
          : status === "disconnected"
            ? "Solvable · 연결이 끊겼습니다"
            : "Solvable · 수집하지 못했습니다",
  });
}

function pending(value: unknown): PendingCapture | null {
  if (
    typeof value !== "object" ||
    value === null ||
    !("origin" in value) ||
    typeof value.origin !== "string" ||
    !("connectionId" in value) ||
    typeof value.connectionId !== "string" ||
    !("capture" in value)
  )
    return null;
  const capture = parseProblemCapture(value.capture);
  return capture ? { origin: value.origin, connectionId: value.connectionId, capture } : null;
}

async function upload(key: string, item: PendingCapture): Promise<CaptureReply> {
  const stored = await load();
  if (!stored.token || stored.origin !== item.origin || stored.connectionId !== item.connectionId) {
    await chrome.storage.local.remove(key);
    return { status: "disconnected" };
  }
  try {
    const response = await fetch(`${item.origin}/api/extension/captures`, {
      method: "POST",
      credentials: "omit",
      headers: { authorization: `Bearer ${stored.token}`, "content-type": "application/json" },
      body: JSON.stringify(item.capture),
    });
    if (response.status === 401) {
      const current = await load();
      if (current.token === stored.token) await forget(["token", "connectionId"]);
      await chrome.storage.local.remove(key);
      await badge("disconnected");
      return { status: "disconnected" };
    }
    if (
      response.status >= 400 &&
      response.status < 500 &&
      response.status !== 408 &&
      response.status !== 429
    ) {
      await chrome.storage.local.remove(key);
      await badge("rejected");
      return { status: "rejected" };
    }
    if (!response.ok) throw new Error("Capture upload failed");
    await chrome.storage.local.remove(key);
    const current = await load();
    if (current.origin === item.origin && current.connectionId === item.connectionId) {
      const tabs = await chrome.tabs.query({ url: originPattern(item.origin) });
      const notice: CaptureNotice = { type: "captured", sourceUrl: item.capture.sourceUrl };
      await Promise.all(
        tabs.map((tab) =>
          tab.id === undefined
            ? undefined
            : chrome.tabs.sendMessage(tab.id, notice).catch(() => undefined),
        ),
      );
      await badge("saved");
    }
    return { status: "saved" };
  } catch {
    await badge("queued");
    return { status: "queued" };
  }
}

export async function receiveCapture(capture: ProblemCapture): Promise<CaptureReply> {
  const stored = await load();
  if (!stored.origin || !stored.connectionId || !stored.token) return { status: "disconnected" };
  const item: PendingCapture = {
    origin: stored.origin,
    connectionId: stored.connectionId,
    capture,
  };
  return serial(capture.sourceUrl, async () => {
    const current = await load();
    if (current.origin !== item.origin || current.connectionId !== item.connectionId)
      return { status: "disconnected" };
    const key = `${PREFIX}${capture.sourceUrl}`;
    await chrome.storage.local.set({ [key]: item });
    return upload(key, item);
  });
}

export async function retryCaptures(): Promise<void> {
  const all = await chrome.storage.local.get(null);
  await Promise.all(
    Object.entries(all)
      .filter(([key]) => key.startsWith(PREFIX))
      .map(([key, value]) => {
        const item = pending(value);
        if (!item) return chrome.storage.local.remove(key);
        return serial(item.capture.sourceUrl, async () => {
          const current = pending((await chrome.storage.local.get(key))[key]);
          return current ? upload(key, current) : { status: "disconnected" };
        });
      }),
  );
}

export async function captureOpenTabs(reset = false): Promise<void> {
  const tabs = await chrome.tabs.query({ url: JUDGE_PATTERNS });
  await Promise.all(
    tabs.map((tab) =>
      tab.id === undefined
        ? undefined
        : chrome.tabs.sendMessage(tab.id, { type: "capture_now", reset }).catch(() => undefined),
    ),
  );
}
