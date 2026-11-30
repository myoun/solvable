/// <reference lib="webworker" />
import { loadPyodide, type PyodideAPI } from "pyodide";

import type { RunRequest, WorkerMessage } from "./protocol";

declare const self: DedicatedWorkerGlobalScope;

const post = (message: WorkerMessage) => self.postMessage(message);

/*
 * Runs one program against one input. Each run gets a fresh __main__ namespace, so
 * names from an earlier test case never leak into the next; imported modules stay
 * cached, which only makes later runs faster.
 */
const HARNESS = `
import io, linecache, sys, traceback, time
def _solvable_run(code, stdin):
    out, err = io.StringIO(), io.StringIO()
    sys.stdin, sys.stdout, sys.stderr = io.StringIO(stdin), out, err
    ok = True
    # Lets tracebacks quote the owner's source lines.
    linecache.cache["main.py"] = (len(code), None, code.splitlines(True), "main.py")
    started = time.perf_counter()
    try:
        exec(compile(code, "main.py", "exec"), {"__name__": "__main__"})
    except SystemExit as e:
        ok = e.code in (None, 0)
        if not ok and not isinstance(e.code, int):
            err.write(str(e.code) + "\\n")
    except BaseException as e:
        ok = False
        # Skip the harness frame so the trace starts at the owner's code.
        err.write("".join(traceback.format_exception(type(e), e, e.__traceback__.tb_next)))
    finally:
        elapsed = (time.perf_counter() - started) * 1000
        sys.stdin, sys.stdout, sys.stderr = sys.__stdin__, sys.__stdout__, sys.__stderr__
    return ok, out.getvalue(), err.getvalue(), elapsed
`;

let pyodide: PyodideAPI | undefined;
let run:
  ((code: string, stdin: string) => { toJs(): [boolean, string, string, number] }) | undefined;

async function start() {
  const started = performance.now();
  try {
    pyodide = await loadPyodide({ indexURL: new URL("/pyodide/", self.location.origin).href });
    pyodide.runPython(HARNESS);
    run = pyodide.globals.get("_solvable_run");
    post({ type: "ready", loadMs: performance.now() - started, version: pyodide.version });
  } catch (e) {
    post({ type: "load_failed", message: e instanceof Error ? e.message : String(e) });
  }
}

self.onmessage = (event: MessageEvent<RunRequest>) => {
  const request = event.data;
  if (request.type !== "run" || !run) return;
  const result = run(request.code, request.stdin);
  const [ok, stdout, stderr, timeMs] = result.toJs();
  (result as unknown as { destroy?: () => void }).destroy?.();
  post({ type: "result", id: request.id, status: ok ? "ok" : "error", stdout, stderr, timeMs });
};

void start();
