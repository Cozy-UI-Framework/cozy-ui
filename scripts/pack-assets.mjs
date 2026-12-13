// Copies the non-JS assets into packages/cozy-ui/dist and checks the package layout.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync, existsSync, rmSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const pkg = join(root, "packages/cozy-ui");
const dist = join(pkg, "dist");
for (const f of readdirSync(dist)) if (f.startsWith("__styles")) rmSync(join(dist, f));
mkdirSync(join(dist, "fonts"), { recursive: true });
// public/r/cozy.css points at the site's crayon tiles (for shadcn installs, scripts/build-tokens.mjs); the package ships them itself
writeFileSync(join(dist, "cozy.css"), readFileSync(join(root, "public/r/cozy.css"), "utf8").replaceAll('url("https://framework.solo.engineer/cozy-ui/r/paper-tex/', 'url("./paper-tex/'));
copyFileSync(join(root, "src/tokens/tokens.json"), join(dist, "tokens.json"));
// Paper: its own stylesheet (dist/paper.css, opt-in so styles.css does not carry the tiles; Vite library mode would
// inline them as base64) and the crayon tiles that it and cozy.css point at (./paper-tex/*.png)
copyFileSync(join(root, "src/styles/paper.css"), join(dist, "paper.css"));
mkdirSync(join(dist, "paper-tex"), { recursive: true });
for (const f of readdirSync(join(root, "src/styles/paper-tex"))) if (f.endsWith(".png")) copyFileSync(join(root, "src/styles/paper-tex", f), join(dist, "paper-tex", f));
for (const f of ["Nunito-Regular.woff2", "Nunito-ExtraLight.woff2", "OFL.txt"]) copyFileSync(join(root, "src/fonts", f), join(dist, "fonts", f));
writeFileSync(join(dist, "fonts.css"), `/* Nunito (SIL OFL 1.1, fonts/OFL.txt), Latin & Latin Extended subset, for Cozy UI. */
@font-face { font-family: "Nunito"; src: url("./fonts/Nunito-Regular.woff2") format("woff2"); font-weight: 400; font-display: swap; }
@font-face { font-family: "Nunito"; src: url("./fonts/Nunito-ExtraLight.woff2") format("woff2"); font-weight: 200; font-display: swap; }
`);
copyFileSync(join(root, "LICENSE"), join(pkg, "LICENSE"));
for (const f of ["index.js", "spatial/index.js", "components/ui/button.js", "components/ui/data-table.js", "lib/utils.js", "styles.css", "cozy.css", "fonts.css", "tokens.json", "types/index.d.ts", "types/spatial/index.d.ts", "types/components/ui/button.d.ts", "paper/index.js", "paper.css", "types/paper/index.d.ts", "paper-tex/crayon-light.png", "paper-tex/crayon-dark.png", "paper-tex/crayon-fine.png", "paper-tex/crayon-hatch.png"]) {
  if (!existsSync(join(dist, f))) throw new Error(`missing dist/${f}`);
}
const rootEntry = readFileSync(join(dist, "index.js"), "utf8");
if (/\bfrom\s+["'](?:three|@react-three\/)/.test(rootEntry) || rootEntry.includes("./spatial/")) {
  throw new Error("dist/index.js must not import Three.js, @react-three/* or spatial/* (keep 2D apps lightweight)");
}
// the 2D paper painter must stay free of Three.js: only spatial-paper.js may import it
for (const f of readdirSync(join(dist, "paper")).filter((f) => f.endsWith(".js") && f !== "spatial-paper.js")) {
  if (/\bfrom\s+["'](?:three|@react-three\/)/.test(readFileSync(join(dist, "paper", f), "utf8"))) throw new Error(`dist/paper/${f} must not import Three.js or @react-three/*`);
}
if (rootEntry.includes("./paper/")) throw new Error("dist/index.js must not import ./paper/ (paper is its own entry: @0xtrou/cozy-ui/paper)");
console.log("package assets ready in packages/cozy-ui/dist");
