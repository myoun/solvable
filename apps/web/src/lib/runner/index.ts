import { create } from "zustand";

import { sameOutput } from "./compare";
import { PythonRunner, type RunnerInfo, type RunResult } from "./runner";

export { sameOutput } from "./compare";

/** One interpreter for the whole app; it starts on first use. */
export const runner = new PythonRunner();

export const TIME_LIMIT_MS = 2000;

export type Verdict = "accepted" | "wrong" | "error" | "timeout" | "unavailable";

export interface TestResult {
  verdict: Verdict;
  timeMs: number;
  stdout: string;
  stderr: string;
}

type RunnerState =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "ready"; info: RunnerInfo; restartMs: number | null }
  | { kind: "failed"; message: string };

/** The outcome of running the code once on input the owner typed. */
export type ConsoleResult = RunResult;

interface RunState {
  runner: RunnerState;
  /** The problem whose tests are running, if any. */
  running: number | null;
  /** Last results per problem, by test id. */
  results: Record<number, Record<string, TestResult>>;
  /** Last single run per problem. */
  consoles: Record<number, ConsoleResult>;
  runOnce: (problemId: number, code: string, stdin: string, timeLimitMs?: number) => Promise<void>;
  warmUp: () => void;
  runAll: (
    problemId: number,
    code: string,
    tests: { id: string; input: string; expected: string }[],
    timeLimitMs?: number,
  ) => Promise<void>;
}

export const useRunner = create<RunState>()((set, get) => ({
  runner: { kind: "idle" },
  running: null,
  results: {},
  consoles: {},
  warmUp: () => {
    if (get().runner.kind !== "idle") return;
    set({ runner: { kind: "loading" } });
    runner
      .start()
      .then((info) => set({ runner: { kind: "ready", info, restartMs: runner.lastRestartMs } }))
      .catch((e: unknown) =>
        set({ runner: { kind: "failed", message: e instanceof Error ? e.message : String(e) } }),
      );
  },
  runOnce: async (problemId, code, stdin, timeLimitMs = TIME_LIMIT_MS) => {
    if (get().running !== null) return;
    set({ running: problemId });
    get().warmUp();
    const result = await runner.run(code, stdin, timeLimitMs);
    set((s) => ({ consoles: { ...s.consoles, [problemId]: result } }));
    await runner
      .start()
      .then((info) => set({ runner: { kind: "ready", info, restartMs: runner.lastRestartMs } }))
      .catch(() => undefined);
    set({ running: null });
  },
  runAll: async (problemId, code, tests, timeLimitMs = TIME_LIMIT_MS) => {
    if (get().running !== null) return;
    set((s) => ({ running: problemId, results: { ...s.results, [problemId]: {} } }));
    get().warmUp();
    for (const test of tests) {
      const result = await runner.run(code, test.input, timeLimitMs);
      let entry: TestResult;
      if (result.status === "timeout") {
        entry = { verdict: "timeout", timeMs: result.timeMs, stdout: "", stderr: "" };
      } else if (result.status === "unavailable") {
        entry = { verdict: "unavailable", timeMs: 0, stdout: "", stderr: result.message };
      } else {
        const verdict =
          result.status === "error"
            ? "error"
            : sameOutput(result.stdout, test.expected)
              ? "accepted"
              : "wrong";
        entry = { verdict, timeMs: result.timeMs, stdout: result.stdout, stderr: result.stderr };
      }
      set((s) => ({
        results: { ...s.results, [problemId]: { ...s.results[problemId], [test.id]: entry } },
      }));
    }
    // A timeout restarts the interpreter; refresh what the status line shows.
    await runner
      .start()
      .then((info) => set({ runner: { kind: "ready", info, restartMs: runner.lastRestartMs } }))
      .catch(() => undefined);
    set({ running: null });
  },
}));
