/*
 * Builds the unpacked extension into dist/. Load it from chrome://extensions with
 * "Load unpacked". Pass --watch to rebuild on changes.
 */
import { watch } from "node:fs";
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";

const root = import.meta.dir;
const outAt = process.argv.indexOf("--out");
const dist = outAt > 0 ? process.argv[outAt + 1]! : join(root, "dist");
// Verification runs grant their own Solvable up front, since nobody can click Chrome's prompt.
const grantedOrigin = process.env.SOLVABLE_EXTENSION_GRANT;
const styles = join(root, "../web/src/styles");

async function build() {
  await rm(dist, { recursive: true, force: true });
  await mkdir(dist, { recursive: true });

  const result = await Bun.build({
    entrypoints: ["background", "bridge", "popup", "capture"].map((name) =>
      join(root, "src", `${name}.ts`),
    ),
    outdir: dist,
    target: "browser",
    // Content scripts can't be modules; an IIFE works for every entry.
    format: "iife",
    minify: false,
  });
  if (!result.success) {
    for (const log of result.logs) console.error(log);
    throw new Error("Extension build failed");
  }

  const manifest = JSON.parse(await readFile(join(root, "static/manifest.json"), "utf8"));
  if (grantedOrigin)
    manifest.host_permissions = [
      ...manifest.host_permissions,
      `${new URL(grantedOrigin).origin}/*`,
    ];
  await writeFile(join(dist, "manifest.json"), JSON.stringify(manifest, null, 2));
  await cp(join(root, "static/popup.html"), join(dist, "popup.html"));

  // The popup wears Solvable's own tokens and themes so both look the same.
  const sheets = await Promise.all(
    [
      join(styles, "reset.css"),
      join(styles, "tokens.css"),
      join(styles, "themes.css"),
      join(root, "static/popup.css"),
    ].map((path) => readFile(path, "utf8")),
  );
  await writeFile(join(dist, "popup.css"), sheets.join("\n"));
  console.log(`Built ${dist}`);
}

await build();

if (process.argv.includes("--watch")) {
  let queued: ReturnType<typeof setTimeout> | undefined;
  for (const dir of [join(root, "src"), join(root, "static"), styles]) {
    watch(dir, { recursive: true }, () => {
      clearTimeout(queued);
      queued = setTimeout(() => build().catch(console.error), 100);
    });
  }
}
