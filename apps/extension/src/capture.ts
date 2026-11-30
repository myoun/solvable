import { captureDocument } from "@solvable/capture";
import type { CaptureReply, CaptureRequest } from "./state";

let submitted = "";
let running = false;
let dirty = false;
let timer: ReturnType<typeof setTimeout> | undefined;

function schedule(reset = false) {
  if (reset) submitted = "";
  dirty = true;
  clearTimeout(timer);
  timer = setTimeout(() => void capture(), 400);
}

async function capture() {
  if (running) return;
  dirty = false;
  const snapshot = captureDocument(document, location.href);
  if (!snapshot) return;
  const signature = JSON.stringify(snapshot);
  if (signature === submitted) return;
  running = true;
  try {
    const reply = await chrome.runtime.sendMessage<CaptureRequest, CaptureReply>({
      type: "capture",
      capture: snapshot,
    });
    if (reply.status === "saved" || reply.status === "queued" || reply.status === "rejected")
      submitted = signature;
  } catch {
    // Reloading or removing the extension invalidates this page's content script.
  } finally {
    running = false;
    if (dirty) schedule();
  }
}

const observer = new MutationObserver(() => schedule());
observer.observe(document.documentElement, {
  childList: true,
  characterData: true,
  subtree: true,
  attributes: true,
  attributeFilter: ["src"],
});
for (const event of ["focus", "online", "popstate", "hashchange"])
  window.addEventListener(event, () => schedule());
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) schedule();
});
chrome.runtime.onMessage.addListener((message: unknown, sender) => {
  if (
    sender.id === chrome.runtime.id &&
    typeof message === "object" &&
    message !== null &&
    "type" in message &&
    message.type === "capture_now"
  )
    schedule("reset" in message && message.reset === true);
  return false;
});
schedule();
