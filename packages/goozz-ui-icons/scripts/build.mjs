// Builds @goozz-ui/icons into packages/goozz-ui-icons/dist:
//   react/   one ES module per icon and the shared createIcon (import from "@goozz-ui/icons" or "/react")
//   data/    the path arrays, for Goozz Spatial ("@goozz-ui/icons/data")
//   svg/     raw files: <name>.svg with the tint layer, line/<name>.svg without it
//   types/   declarations
// It refuses to build while the generated sources are stale or the lint reports anything. Run from the repository
// root: pnpm build:icons
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { ICONS } from "../src/icons/index.ts";
import { lintIcons } from "../src/lint.ts";
import { iconToSvg } from "../src/svg.ts";
import { PACKAGE, staleFiles } from "./generate.mjs";

/** Builds the package into `outDir` (dist by default). */
export async function buildIcons({ outDir = join(PACKAGE, "dist") } = {}) {
  const stale = staleFiles();
  if (stale.length) throw new Error(`generated files are out of date (${stale.join(", ")}): run packages/goozz-ui-icons/scripts/generate.mjs`);
  const problems = lintIcons(ICONS);
  if (problems.length) throw new Error(`the icon lint failed:\n  ${problems.join("\n  ")}`);
  // Vite and tsc run as their own processes: the .ts resolve hook this script runs under is for the sources only.
  const bin = (path) => join(PACKAGE, "../../node_modules", path);
  execFileSync(process.execPath, [bin("vite/bin/vite.js"), "build", "-c", join(PACKAGE, "vite.config.ts"), "--outDir", outDir], { stdio: "inherit" });
  execFileSync(process.execPath, [bin("typescript/bin/tsc"), "-p", join(PACKAGE, "tsconfig.build.json"), "--outDir", join(outDir, "types")], { stdio: "inherit" });
  mkdirSync(join(outDir, "svg/line"), { recursive: true });
  for (const icon of ICONS) {
    writeFileSync(join(outDir, "svg", `${icon.name}.svg`), iconToSvg(icon));
    writeFileSync(join(outDir, "svg/line", `${icon.name}.svg`), iconToSvg(icon, { tint: false }));
  }
  return outDir;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = await buildIcons();
  console.log(`@goozz-ui/icons: built ${ICONS.length} icons into ${out.replace(process.cwd() + "/", "")}`);
}
