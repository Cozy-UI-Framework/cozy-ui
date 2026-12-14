// Library build of @goozz-ui/icons (packages/goozz-ui-icons/dist): ES modules only, one module per source file
// (preserveModules), so an app's bundler keeps only the icons it imports. React stays external. Run through
// scripts/build.mjs, which also writes the types and the raw SVG files.
import { defineConfig } from "vite";

const here = import.meta.dirname;

export default defineConfig({
  root: here,
  publicDir: false,
  logLevel: "warn",
  build: {
    outDir: `${here}/dist`,
    emptyOutDir: true,
    minify: false,
    sourcemap: false,
    lib: { entry: { "react/index": `${here}/src/react/index.ts`, "data/index": `${here}/src/data/index.ts` }, formats: ["es"] },
    rollupOptions: {
      external: [/^react($|\/)/],
      output: { preserveModules: true, preserveModulesRoot: `${here}/src`, entryFileNames: "[name].js" },
    },
  },
});
