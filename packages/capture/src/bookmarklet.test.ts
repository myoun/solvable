import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { parseHTML } from "linkedom";

import { createBookmarklet, type CaptureMessageEvent, type CaptureWindow } from "./bookmarklet";
import { BOOKMARKLET_SOURCE, captureReady } from "./handshake";
import { captureDocument } from "./parsers";

const ORIGIN = "https://solvable.example";
const URL_BOJ = "https://www.acmicpc.net/problem/1000";

function fixture(name: string): Document {
  return parseHTML(readFileSync(new URL(`../test/fixtures/${name}.html`, import.meta.url), "utf8"))
    .document;
}

class FakeWindow implements CaptureWindow {
  posted: { message: unknown; targetOrigin: string }[] = [];
  closed = false;
  postMessage(message: unknown, targetOrigin: string) {
    this.posted.push({ message, targetOrigin });
  }
}

function fakeHost(url = URL_BOJ) {
  const listeners = new Set<(event: CaptureMessageEvent) => void>();
  const polls = new Set<() => void>();
  const windows: FakeWindow[] = [];
  const notifications: string[] = [];
  let blockPopup = false;
  const host = {
    document: fixture("boj"),
    url,
    solvableOrigin: ORIGIN,
    open: (target: string) => {
      expect(target).toBe(`${ORIGIN}/capture`);
      if (blockPopup) return null;
      const win = new FakeWindow();
      windows.push(win);
      return win;
    },
    listen: (handler: (event: CaptureMessageEvent) => void) => {
      listeners.add(handler);
      return () => listeners.delete(handler);
    },
    poll: (check: () => void) => {
      polls.add(check);
      return () => polls.delete(check);
    },
    notify: (message: string) => notifications.push(message),
  };
  return {
    host,
    windows,
    notifications,
    listeners,
    polls,
    blockPopup: () => {
      blockPopup = true;
    },
    deliver: (event: CaptureMessageEvent) => listeners.forEach((handler) => handler(event)),
    ready: (source: unknown, origin = ORIGIN) => ({ origin, source, data: captureReady }),
  };
}

describe("bookmarklet runner", () => {
  test("opens the capture page and answers its ready message with the DOM capture", () => {
    const f = fakeHost();
    createBookmarklet(f.host)();
    expect(f.windows).toHaveLength(1);
    expect(f.listeners.size).toBe(1);
    f.deliver(f.ready(f.windows[0]));
    expect(f.windows[0]!.posted).toEqual([
      {
        message: {
          source: BOOKMARKLET_SOURCE,
          type: "capture",
          capture: captureDocument(f.host.document, URL_BOJ),
        },
        targetOrigin: ORIGIN,
      },
    ]);
    expect(f.listeners.size).toBe(0);
    expect(f.polls.size).toBe(0);
  });

  test("ignores ready messages from another origin, window, or shape", () => {
    const f = fakeHost();
    createBookmarklet(f.host)();
    const win = f.windows[0]!;
    f.deliver(f.ready(win, "https://evil.example"));
    f.deliver(f.ready({}));
    f.deliver({ origin: ORIGIN, source: win, data: { source: "other", type: "ready" } });
    expect(win.posted).toEqual([]);
    expect(f.listeners.size).toBe(1);
  });

  test("only notifies on unsupported pages and never opens a window", () => {
    const f = fakeHost("https://www.acmicpc.net/");
    createBookmarklet(f.host)();
    expect(f.windows).toHaveLength(0);
    expect(f.listeners.size).toBe(0);
    expect(f.notifications).toHaveLength(1);
  });

  test("notifies when the popup is blocked and registers nothing", () => {
    const f = fakeHost();
    f.blockPopup();
    createBookmarklet(f.host)();
    expect(f.notifications).toHaveLength(1);
    expect(f.listeners.size).toBe(0);
    expect(f.polls.size).toBe(0);
  });

  test("running twice keeps a single listener and poll, bound to the newest window", () => {
    const f = fakeHost();
    const run = createBookmarklet(f.host);
    run();
    run();
    expect(f.windows).toHaveLength(2);
    expect(f.listeners.size).toBe(1);
    expect(f.polls.size).toBe(1);
    f.deliver(f.ready(f.windows[0]));
    expect(f.windows[1]!.posted).toEqual([]);
    f.deliver(f.ready(f.windows[1]));
    expect(f.windows[1]!.posted).toHaveLength(1);
    expect(f.listeners.size).toBe(0);
    expect(f.polls.size).toBe(0);
  });

  test("cleans up when the capture window is closed before delivering", () => {
    const f = fakeHost();
    createBookmarklet(f.host)();
    f.windows[0]!.closed = true;
    f.polls.forEach((check) => check());
    expect(f.listeners.size).toBe(0);
    expect(f.polls.size).toBe(0);
  });
});
