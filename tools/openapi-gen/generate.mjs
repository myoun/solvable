import { writeFile } from "node:fs/promises";
import openapiTS, { astToString } from "openapi-typescript";

const DOC_KEYS = new Set(["description", "summary"]);

function stripDocs(node) {
  if (Array.isArray(node)) return node.map(stripDocs);
  if (typeof node !== "object" || node === null) return node;
  return Object.fromEntries(
    Object.entries(node)
      .filter(([key, value]) => !(DOC_KEYS.has(key) && typeof value === "string"))
      .map(([key, value]) => [key, stripDocs(value)]),
  );
}

const [specUrl, outPath, ...flags] = process.argv.slice(2);
if (!specUrl || !outPath) {
  console.error("usage: node generate.mjs <spec-url> <out.ts> [--keep-docs]");
  process.exit(2);
}

const res = await fetch(specUrl);
if (!res.ok) throw new Error(`GET ${specUrl} → ${res.status}`);
const spec = await res.json();

const ast = await openapiTS(flags.includes("--keep-docs") ? spec : stripDocs(spec));
const banner = `// Generated from ${specUrl} by tools/openapi-gen. Do not edit.\n\n`;
await writeFile(outPath, banner + astToString(ast));
console.log(`${specUrl} → ${outPath}`);
