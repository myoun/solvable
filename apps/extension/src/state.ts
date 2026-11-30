import type { ProblemCapture } from "@solvable/core";

export interface CaptureRequest {
  type: "capture";
  capture: ProblemCapture;
}

export interface CaptureReply {
  status: "saved" | "queued" | "disconnected" | "rejected";
}

export type CaptureNotice = { type: "captured"; sourceUrl: string };

export const JUDGE_PATTERNS = [
  "https://www.acmicpc.net/problem/*",
  "https://acmicpc.net/problem/*",
  "https://doj.kr/*/problems/*",
  "https://doj.kr/problems/*",
];

/** What the extension remembers, in chrome.storage.local. One Solvable at a time. */
export interface Stored {
  /** The Solvable this extension is connected to, e.g. "https://solvable.example". */
  origin?: string;
  connectionId?: string;
  token?: string;
  /** Until when a Solvable page may finish a pairing the person started from the popup. */
  pairingUntil?: number;
}

/** A connection the popup asked for while Chrome's permission prompt is open (storage.session). */
export interface PendingPairing {
  origin: string;
}

export const PAIRING_WINDOW_MS = 10 * 60 * 1000;
export const BRIDGE_SCRIPT_ID = "solvable-bridge";

export async function load(): Promise<Stored> {
  return (await chrome.storage.local.get(null)) as Stored;
}

export async function save(patch: Partial<Stored>): Promise<void> {
  await chrome.storage.local.set(patch);
}

export async function forget(keys: (keyof Stored)[]): Promise<void> {
  await chrome.storage.local.remove(keys);
}

/** Reads an address the person typed or the active tab's URL as a Solvable origin. */
export function toOrigin(value: string): string | null {
  try {
    const url = new URL(value.includes("://") ? value : `https://${value}`);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    return url.origin;
  } catch {
    return null;
  }
}

export const originPattern = (origin: string) => `${origin}/*`;

/*
 * Messages to the background worker, from the bridge and the popup. The worker
 * answers each with the extension's view of the connection.
 */
export type WorkerRequest =
  | { type: "status" }
  | { type: "pair"; connectionId: string; token: string }
  | { type: "unpair" }
  | { type: "start_pairing"; origin: string }
  | { type: "cancel_pairing" }
  | { type: "disconnect" };

export interface WorkerReply {
  origin: string | null;
  connectionId: string | null;
  pairing: boolean;
  /** Set when the request failed, e.g. Solvable rejected the token it was handed. */
  error?: "rejected" | "superseded" | "unreachable" | "forbidden";
}
