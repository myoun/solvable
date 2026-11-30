import type { WorkerMessage } from "./protocol";

export type RunResult =
  | { status: "ok" | "error"; stdout: string; stderr: string; timeMs: number }
  /** Killed at the time limit; the interpreter was restarted for the next run. */
  | { status: "timeout"; timeMs: number }
  | { status: "unavailable"; message: string };

export interface RunnerInfo {
  version: string;
  loadMs: number;
}

/*
 * One Python interpreter in a Web Worker. A program that runs past its time limit
 * cannot be interrupted from outside without cross-origin isolation, so the worker
 * is terminated and a fresh one is started; runs are queued one at a time.
 */
export class PythonRunner {
  private worker: Worker | null = null;
  private ready: Promise<RunnerInfo> | null = null;
  private nextId = 1;
  private queue: Promise<unknown> = Promise.resolve();
  /** How long the last restart after a time limit took, if one happened. */
  lastRestartMs: number | null = null;

  /** Starts the interpreter if it is not running; resolves once it can run code. */
  start(): Promise<RunnerInfo> {
    if (this.ready) return this.ready;
    const worker = new Worker(new URL("./python.worker.ts", import.meta.url), { type: "module" });
    this.worker = worker;
    this.ready = new Promise<RunnerInfo>((resolve, reject) => {
      const onMessage = (event: MessageEvent<WorkerMessage>) => {
        const message = event.data;
        if (message.type === "ready") {
          worker.removeEventListener("message", onMessage);
          resolve({ version: message.version, loadMs: message.loadMs });
        } else if (message.type === "load_failed") {
          worker.removeEventListener("message", onMessage);
          reject(new Error(message.message));
        }
      };
      worker.addEventListener("message", onMessage);
      worker.addEventListener("error", (e) => reject(new Error(e.message)), { once: true });
    });
    this.ready.catch(() => this.stop());
    return this.ready;
  }

  stop(): void {
    this.worker?.terminate();
    this.worker = null;
    this.ready = null;
  }

  run(code: string, stdin: string, timeLimitMs: number): Promise<RunResult> {
    const job = this.queue.then(() => this.runNow(code, stdin, timeLimitMs));
    this.queue = job.catch(() => undefined);
    return job;
  }

  private async runNow(code: string, stdin: string, timeLimitMs: number): Promise<RunResult> {
    try {
      await this.start();
    } catch (e) {
      return { status: "unavailable", message: e instanceof Error ? e.message : String(e) };
    }
    const worker = this.worker!;
    const id = this.nextId++;
    const started = performance.now();

    return new Promise<RunResult>((resolve) => {
      const timer = setTimeout(() => {
        worker.removeEventListener("message", onMessage);
        this.stop();
        const restarted = performance.now();
        void this.start()
          .then(() => (this.lastRestartMs = performance.now() - restarted))
          .catch(() => undefined);
        resolve({ status: "timeout", timeMs: performance.now() - started });
      }, timeLimitMs);

      const onMessage = (event: MessageEvent<WorkerMessage>) => {
        const message = event.data;
        if (message.type !== "result" || message.id !== id) return;
        clearTimeout(timer);
        worker.removeEventListener("message", onMessage);
        const { status, stdout, stderr, timeMs } = message;
        resolve({ status, stdout, stderr, timeMs });
      };
      worker.addEventListener("message", onMessage);
      worker.postMessage({ type: "run", id, code, stdin });
    });
  }
}
