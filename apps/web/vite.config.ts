import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { tanstackRouter } from "@tanstack/router-plugin/vite";

export default defineConfig({
  cacheDir: process.env.SOLVABLE_VITE_CACHE_DIR,
  plugins: [
    tanstackRouter({
      target: "react",
      autoCodeSplitting: true,
    }),
    react(),
  ],
  server: {
    port: 5173,
    proxy: {
      "/api": process.env.SOLVABLE_API_ORIGIN ?? "http://localhost:3000",
    },
  },
});
