// Copies the non-JS assets into packages/goozz-ui/dist and checks the package layout.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync, existsSync, rmSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const pkg = join(root, "packages/goozz-ui");
const dist = join(pkg, "dist");
for (const f of readdirSync(dist)) if (f.startsWith("__styles")) rmSync(join(dist, f));
mkdirSync(join(dist, "fonts"), { recursive: true });
copyFileSync(join(root, "public/r/goozz.css"), join(dist, "goozz.css"));
copyFileSync(join(root, "src/tokens/tokens.json"), join(dist, "tokens.json"));
// Paper: its own stylesheet (dist/paper.css, opt-in so styles.css stays plastic and glass only)
copyFileSync(join(root, "src/styles/paper.css"), join(dist, "paper.css"));
rmSync(join(dist, "paper-tex"), { recursive: true, force: true });
const fontWeights = [["Thin", 100], ["ExtraLight", 200], ["Light", 300], ["Regular", 400], ["Medium", 500], ["SemiBold", 600], ["Bold", 700], ["ExtraBold", 800], ["Black", 900]];
// Fonts: Goozz Sans Text and Display (the default face) and Goozz Paper (the Paper material), each with its licence.
const fontFamilies = [["Goozz Sans Text", "GoozzSansText"], ["Goozz Sans Display", "GoozzSansDisplay"], ["Goozz Paper", "GoozzPaper"]];
// every weight upright and italic (Regular's italic is "Italic", the others "<Weight>Italic")
const fontStyles = fontWeights.flatMap(([n, w]) => [[n, w, false], [n === "Regular" ? "Italic" : `${n}Italic`, w, true]]);
const fontFiles = fontFamilies.flatMap(([, file]) => fontStyles.map(([n]) => `${file}-${n}.woff2`));
for (const f of [...fontFiles, "OFL.txt", "OFL-GoozzSans.txt"]) copyFileSync(join(root, "src/fonts", f), join(dist, "fonts", f));
writeFileSync(join(dist, "fonts.css"), `/* Goozz Sans (SIL OFL 1.1, fonts/OFL-GoozzSans.txt; made by Goozz from Inter) and Goozz Paper (SIL OFL 1.1, fonts/OFL.txt),
   WOFF2, weights 100 to 900, upright and italic, for Goozz UI. Goozz Sans Text is the default face, Goozz Sans Display is for large headings,
   Goozz Paper is the face of the Paper material. A browser downloads only the faces a page uses. */
${fontFamilies.flatMap(([family, file]) => fontStyles.map(([n, w, it]) => `@font-face { font-family: "${family}"; src: url("./fonts/${file}-${n}.woff2") format("woff2"); font-weight: ${w}; font-style: ${it ? "italic" : "normal"}; font-display: swap; }`)).join("\n")}
`);
copyFileSync(join(root, "LICENSE"), join(pkg, "LICENSE"));
for (const f of ["index.js", "spatial/index.js", "components/ui/button.js", "components/ui/data-table.js", "lib/utils.js", "styles.css", "goozz.css", "fonts.css", "fonts/GoozzSansText-Regular.woff2", "fonts/GoozzSansDisplay-Regular.woff2", "fonts/GoozzPaper-Regular.woff2", "fonts/GoozzSansText-Italic.woff2", "fonts/GoozzSansDisplay-BoldItalic.woff2", "fonts/GoozzPaper-Italic.woff2", "fonts/OFL.txt", "fonts/OFL-GoozzSans.txt", "tokens.json", "types/index.d.ts", "types/spatial/index.d.ts", "types/components/ui/button.d.ts", "paper/index.js", "paper.css", "types/paper/index.d.ts"]) {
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
if (rootEntry.includes("./paper/")) throw new Error("dist/index.js must not import ./paper/ (paper is its own entry: @goozz-ui/ui/paper)");
console.log("package assets ready in packages/goozz-ui/dist");
