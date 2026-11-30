import type { ProblemCapture } from "@solvable/core";

import { BOOKMARKLET_SOURCE, isCaptureReady } from "./handshake";
import { captureDocument } from "./parsers";

export interface CaptureWindow {
  postMessage(message: unknown, targetOrigin: string): void;
  readonly closed: boolean;
}

export interface CaptureMessageEvent {
  origin: string;
  source: unknown;
  data: unknown;
}

/** Everything the runner needs from the judge page, so the flow is testable without a browser. */
export interface BookmarkletHost {
  document: Document;
  url: string;
  solvableOrigin: string;
  open: (url: string) => CaptureWindow | null;
  /** Registers a message handler and returns its disposer. */
  listen: (handler: (event: CaptureMessageEvent) => void) => () => void;
  /** Runs a check periodically and returns its disposer. */
  poll: (check: () => void) => () => void;
  notify: (message: string) => void;
}

/**
 * Builds the bookmarklet's run function. Each run reads the loaded DOM only, opens
 * the capture page, and answers its ready message once. Running again replaces the
 * previous run's listener and poll instead of stacking them.
 */
export function createBookmarklet(host: BookmarkletHost): () => void {
  let dispose: (() => void) | null = null;
  const stop = () => {
    dispose?.();
    dispose = null;
  };
  return function run() {
    stop();
    const capture: ProblemCapture | null = captureDocument(host.document, host.url);
    if (!capture) {
      host.notify("캡처할 수 있는 문제 페이지가 아닙니다.");
      return;
    }
    const opened = host.open(`${host.solvableOrigin}/capture`);
    if (!opened) {
      host.notify("팝업이 차단되었습니다. 팝업을 허용한 뒤 다시 실행하세요.");
      return;
    }
    const stopListening = host.listen((event) => {
      if (
        event.origin !== host.solvableOrigin ||
        event.source !== opened ||
        !isCaptureReady(event.data)
      )
        return;
      opened.postMessage(
        { source: BOOKMARKLET_SOURCE, type: "capture", capture },
        host.solvableOrigin,
      );
      stop();
    });
    const stopPolling = host.poll(() => {
      if (opened.closed) stop();
    });
    dispose = () => {
      stopListening();
      stopPolling();
    };
  };
}
