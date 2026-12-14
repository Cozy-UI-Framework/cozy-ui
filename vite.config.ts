import path from "node:path";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

// GitHub Pages serves dist/ at the root of its custom domain, https://www.goozz.io/ (public/CNAME), so the base is "/".
export default defineConfig(({ mode }) => ({
  base: mode === "single" ? "./" : "/",
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
      "@goozz-ui/xr-emulator": path.resolve(import.meta.dirname, "./packages/goozz-ui-xr-emulator/src/index.ts"),
      // Goozz Icons from source in the docs site and its tests; the npm package depends on the published one.
      "@goozz-ui/icons": path.resolve(import.meta.dirname, "./packages/goozz-ui-icons/src/react/index.ts"),
    },
  },
  build:
    mode === "single"
      ? { outDir: "dist-single", assetsInlineLimit: 100_000_000, cssCodeSplit: false, chunkSizeWarningLimit: 10_000, rollupOptions: { output: { codeSplitting: false } } }
      : { chunkSizeWarningLimit: 600, manifest: true },
}));
