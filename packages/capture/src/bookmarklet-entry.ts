import { createBookmarklet } from "./bookmarklet";

/*
 * Injected by the bookmark's loader on a judge page. The Solvable origin comes from
 * this script's own src. One window global dedupes repeat injections: a second run
 * reuses the first runner instead of registering anything again.
 */

const KEY = "__solvableBookmarkletRun";
type Globals = typeof globalThis & { [KEY]?: () => void };

function notify(message: string) {
  document.querySelector("[data-solvable-toast]")?.remove();
  const toast = document.createElement("div");
  toast.setAttribute("data-solvable-toast", "");
  toast.setAttribute("role", "status");
  toast.textContent = message;
  toast.style.cssText =
    "position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:2147483647;" +
    "max-width:80vw;padding:10px 16px;background:#18181b;color:#fafafa;border-radius:8px;" +
    "font:14px/1.5 system-ui,sans-serif;box-shadow:0 8px 24px rgb(0 0 0 / 24%)";
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

const globals = window as Globals;
const script = document.currentScript;
if (globals[KEY]) {
  globals[KEY]();
} else if (script instanceof HTMLScriptElement && script.src) {
  const run = createBookmarklet({
    document,
    url: location.href,
    solvableOrigin: new URL(script.src).origin,
    open: (url) => window.open(url, "solvable-capture"),
    listen: (handler) => {
      window.addEventListener("message", handler);
      return () => window.removeEventListener("message", handler);
    },
    poll: (check) => {
      const timer = setInterval(check, 500);
      return () => clearInterval(timer);
    },
    notify,
  });
  globals[KEY] = run;
  run();
}
