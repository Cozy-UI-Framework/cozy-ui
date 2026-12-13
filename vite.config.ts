import path from "node:path";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

// GitHub Pages serves dist/ at https://goozz-ui.github.io/goozz-ui/; a Vercel rewrite in the solo-framework
// project proxies it at https://framework.solo.engineer/goozz-ui/. Both paths start with /goozz-ui/, the base.
export default defineConfig(({ mode }) => ({
  base: mode === "single" ? "./" : "/goozz-ui/",
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
      "@0xtrou/goozz-ui-xr-emulator": path.resolve(import.meta.dirname, "./packages/goozz-ui-xr-emulator/src/index.ts"),
    },
  },
  build:
    mode === "single"
      ? { outDir: "dist-single", assetsInlineLimit: 100_000_000, cssCodeSplit: false, chunkSizeWarningLimit: 10_000, rollupOptions: { output: { codeSplitting: false } } }
      : { chunkSizeWarningLimit: 600, manifest: true },
}));
