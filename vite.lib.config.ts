// Library build for the npm package (packages/goozz-ui/dist):
// - one ES module per source file (preserveModules), so bundlers tree-shake unused components
// - each component also importable on its own: "@goozz-ui/ui/button"
// - styles.css built from src/lib.css; JS stays readable (libraries are minified by the app's bundler)
import path from "node:path";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

const external = [
  /^react($|\/)/,
  /^react-dom($|\/)/,
  /^radix-ui/,
  /^@radix-ui\//,
  "class-variance-authority",
  "clsx",
  "tailwind-merge",
  "sonner",
  /^@tanstack\/react-table/,
  /^three($|\/)/,
  /^@react-three\//,
  // Goozz Icons is a dependency of @goozz-ui/ui, not bundled into it.
  /^@goozz-ui\/icons($|\/)/,
];

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": path.resolve(import.meta.dirname, "./src") } },
  publicDir: false,
  build: {
    outDir: "packages/goozz-ui/dist",
    emptyOutDir: true,
    sourcemap: true,
    minify: false,
    cssMinify: true,
    cssCodeSplit: false,
    lib: { entry: { "creative/spatial": "src/creative/spatial.tsx", "creative/index": "src/creative/index.ts", index: "src/index.ts", "spatial/index": "src/spatial/index.ts", "paper/index": "src/paper/index.ts", "__styles": "src/lib-styles.ts" }, formats: ["es"], cssFileName: "styles" },
    rollupOptions: {
      external,
      output: {
        preserveModules: true,
        preserveModulesRoot: "src",
        entryFileNames: "[name].js",
        banner: (chunk) => (chunk.fileName.endsWith(".js") && (chunk.fileName.includes("components/") || chunk.fileName.startsWith("spatial/") || chunk.fileName.startsWith("creative/")) ? '"use client";' : ""),
      },
    },
  },
});
