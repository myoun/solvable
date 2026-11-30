import { describe, expect, test } from "bun:test";
import type { ProblemCapture } from "@solvable/core";
import { captureFromSender } from "./capture-messages";

const id = "abcdefghijklmnopabcdefghijklmnop";
const capture: ProblemCapture = {
  sourceUrl: "https://www.acmicpc.net/problem/1000",
  title: "Capture test",
  sections: [{ title: "Problem", html: "<p>Test body</p>" }],
  limits: { time: null, memory: null },
  samples: [],
};

const sender: chrome.runtime.MessageSender = {
  id,
  frameId: 0,
  url: capture.sourceUrl,
  tab: {
    id: 1,
    index: 0,
    pinned: false,
    highlighted: false,
    windowId: 1,
    active: true,
    incognito: false,
    selected: true,
    discarded: false,
    autoDiscardable: true,
    groupId: -1,
    frozen: false,
  },
};

describe("capture provenance", () => {
  test("accepts this extension's top-frame judge content script", () => {
    expect(captureFromSender({ type: "capture", capture }, sender, id)).toEqual(capture);
  });
  test("rejects another extension, a child frame, and an extension page", () => {
    expect(captureFromSender({ capture }, { ...sender, id: "another-extension" }, id)).toBeNull();
    expect(captureFromSender({ capture }, { ...sender, frameId: 1 }, id)).toBeNull();
    expect(captureFromSender({ capture }, { ...sender, tab: undefined }, id)).toBeNull();
  });
  test("rejects an unsupported sender and a different problem", () => {
    expect(
      captureFromSender({ capture }, { ...sender, url: "https://solvable.example/settings" }, id),
    ).toBeNull();
    expect(
      captureFromSender(
        { capture },
        { ...sender, url: "https://www.acmicpc.net/problem/1001" },
        id,
      ),
    ).toBeNull();
  });
  test("accepts DOJ native ID obtained from its slug page", () => {
    const doj = { ...capture, sourceUrl: "https://doj.kr/ko/problems/532" };
    expect(
      captureFromSender(
        { capture: doj },
        { ...sender, url: "https://doj.kr/en/problems/capture-practice" },
        id,
      ),
    ).toEqual(doj);
    expect(captureFromSender({ capture: doj }, sender, id)).toBeNull();
  });
  test("rejects malformed capture payloads", () => {
    expect(
      captureFromSender({ capture: { ...capture, samples: [{ input: 1 }] } }, sender, id),
    ).toBeNull();
    expect(captureFromSender(null, sender, id)).toBeNull();
  });
});
