import { createReadStream } from "node:fs";
import { copyFile, mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { tanstackRouter } from "@tanstack/router-plugin/vite";

// Solvable serves Pyodide itself instead of a CDN, so code runs offline and no third
// party sees which problems the owner works on.
const PYODIDE_FILES: Record<string, string> = {
  "pyodide.asm.mjs": "text/javascript",
  "pyodide.asm.wasm": "application/wasm",
  "python_stdlib.zip": "application/zip",
  "pyodide-lock.json": "application/json",
};

function servePyodide(): Plugin {
  const dir = dirname(createRequire(import.meta.url).resolve("pyodide/package.json"));
  let outDir = "dist";
  return {
    name: "solvable-pyodide",
    configResolved(config) {
      outDir = config.build.outDir;
    },
    configureServer(server) {
      server.middlewares.use("/pyodide", (req, res, next) => {
        const name = (req.url ?? "").replace(/^\/+/, "").split("?")[0]!;
        const type = PYODIDE_FILES[name];
        if (!type) return next();
        res.setHeader("content-type", type);
        createReadStream(join(dir, name)).pipe(res);
      });
    },
    async writeBundle() {
      const target = join(outDir, "pyodide");
      await mkdir(target, { recursive: true });
      await Promise.all(
        Object.keys(PYODIDE_FILES).map((name) => copyFile(join(dir, name), join(target, name))),
      );
    },
  };
}

export default defineConfig({
  cacheDir: process.env.SOLVABLE_VITE_CACHE_DIR,
  plugins: [
    tanstackRouter({
      target: "react",
      autoCodeSplitting: true,
    }),
    react(),
    servePyodide(),
  ],
  // Pyodide locates its own assets at runtime; pre-bundling would break that.
  optimizeDeps: { exclude: ["pyodide"] },
  worker: { format: "es" },
  server: {
    port: 5173,
    proxy: {
      "/api": process.env.SOLVABLE_API_ORIGIN ?? "http://localhost:3000",
    },
  },
});
