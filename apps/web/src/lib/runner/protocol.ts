/** Messages between the page and the Python worker. */

export type RunRequest = { type: "run"; id: number; code: string; stdin: string };

export type WorkerMessage =
  | { type: "ready"; loadMs: number; version: string }
  | { type: "load_failed"; message: string }
  | {
      type: "result";
      id: number;
      /** The program finished, raised, or exited with a non-zero code. */
      status: "ok" | "error";
      stdout: string;
      stderr: string;
      timeMs: number;
    };
