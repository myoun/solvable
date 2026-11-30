import {
  parseJudgeProblem,
  parseProblemCapture,
  type Judge,
  type ProblemCapture,
} from "@solvable/core";

/*
 * Handshake between the bookmarklet on a judge page and Solvable's /capture page,
 * sent with window.postMessage between the two windows. The page announces itself
 * ready to its opener; the bookmarklet answers with the capture it read.
 */

export const BOOKMARKLET_SOURCE = "solvable-bookmarklet";
export const CAPTURE_PAGE_SOURCE = "solvable-capture";

/** The exact sender origins a capture may arrive from, mapped to the judge they serve. */
export const JUDGE_ORIGINS: ReadonlyMap<string, Judge> = new Map([
  ["https://www.acmicpc.net", "boj"],
  ["https://acmicpc.net", "boj"],
  ["https://doj.kr", "doj"],
]);

export interface CaptureReadyMessage {
  source: typeof CAPTURE_PAGE_SOURCE;
  type: "ready";
}

export interface BookmarkletCaptureMessage {
  source: typeof BOOKMARKLET_SOURCE;
  type: "capture";
  capture: ProblemCapture;
}

export const captureReady: CaptureReadyMessage = { source: CAPTURE_PAGE_SOURCE, type: "ready" };

export function isCaptureReady(data: unknown): data is CaptureReadyMessage {
  return (
    typeof data === "object" &&
    data !== null &&
    "source" in data &&
    data.source === CAPTURE_PAGE_SOURCE &&
    "type" in data &&
    data.type === "ready"
  );
}

/** Accepts a capture message only from an exact judge origin serving the same judge. */
export function captureFromOrigin(data: unknown, origin: string): ProblemCapture | null {
  const judge = JUDGE_ORIGINS.get(origin);
  if (
    !judge ||
    typeof data !== "object" ||
    data === null ||
    !("source" in data) ||
    data.source !== BOOKMARKLET_SOURCE ||
    !("type" in data) ||
    data.type !== "capture" ||
    !("capture" in data)
  )
    return null;
  const capture = parseProblemCapture(data.capture);
  const source = capture && parseJudgeProblem(capture.sourceUrl);
  return source && source.judge === judge ? capture : null;
}

/** The bookmark itself: a tiny loader that injects the full script from this Solvable. */
export function bookmarkletHref(origin: string): string {
  const src = `${origin}/api/bookmarklet.js`;
  return `javascript:void((()=>{const s=document.createElement("script");s.src=${JSON.stringify(
    src,
  )};s.onload=()=>s.remove();document.body.appendChild(s)})())`;
}
