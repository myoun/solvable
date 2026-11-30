import { fileURLToPath } from "node:url";

let built: Promise<string> | undefined;

/** Bundles the shared bookmarklet entry once; judge pages inject this script. */
export function bookmarkletScript(): Promise<string> {
  built ??= Bun.build({
    entrypoints: [fileURLToPath(import.meta.resolve("@solvable/capture/bookmarklet"))],
    target: "browser",
    format: "iife",
    minify: true,
  })
    .then(async (result) => {
      if (!result.success) throw new Error("Bookmarklet build failed");
      return result.outputs[0]!.text();
    })
    .catch((error: unknown) => {
      built = undefined;
      throw error;
    });
  return built;
}
