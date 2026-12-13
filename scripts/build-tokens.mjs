// Turns src/tokens/tokens.json into CSS and TypeScript:
//   src/styles/tokens.css   — base tokens, every palette, shadcn variable bridge (imported by the docs)
//   public/r/cozy.css       — tokens.css + components.css + glass.css + paper.css in one file (what users copy or install)
//   public/r/paper-tex/     — the Paper crayon tiles, beside cozy.css so paper.css's relative url("./paper-tex/…") resolve
//   src/spatial/tokens.ts   — the same tokens as typed defaults for Cozy Spatial (3D/AR/VR)
import { readFileSync, writeFileSync, mkdirSync, cpSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { loadTokens, renderSpatialTokens } from "./tokens.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const tokens = loadTokens();
const out = [];
const decl = (name, value, note) => `  --cz-${name}: ${value};${note ? ` /* ${note} */` : ""}`;

const palette = (p, indent = "") =>
  [`${indent}  color-scheme: ${p.scheme};`, ...Object.entries(p.colors).map(([k, v]) => indent + decl(k, v))].join("\n");

// shadcn/ui variables point at the active palette, so stock shadcn components follow it too.
const bridge = {
  background: "page", foreground: "text", card: "surface", "card-foreground": "text",
  popover: "surface", "popover-foreground": "text", primary: "primary", "primary-foreground": "primary-text",
  secondary: "secondary", "secondary-foreground": "secondary-text", muted: "surface-sunken",
  "muted-foreground": "text-muted", accent: "accent", "accent-foreground": "accent-text",
  destructive: "danger", border: "outline", input: "outline", ring: "ring",
};

out.push("/* Cozy UI tokens. GENERATED from src/tokens/tokens.json by scripts/build-tokens.mjs. Do not edit. */", "");
out.push(":root {");
for (const [group, entries] of Object.entries(tokens.base)) {
  for (const [name, { value, note }] of Object.entries(entries)) out.push(decl(`${group}-${name}`, value, note));
}
out.push("  --radius: var(--cz-radius-md);", "}", "");

const names = Object.keys(tokens.palettes);
const dark = names.find((n) => tokens.palettes[n].scheme === "dark");
out.push(`/* default palette: ${names[0]} */`, `:root {`, palette(tokens.palettes[names[0]]), "}", "");
if (dark) {
  out.push(
    `/* follow the system dark setting unless a palette or a named/light theme pack is set */`,
    `@media (prefers-color-scheme: dark) {`,
    `  :root:not([data-theme]):not([data-palette]),`,
    `  :root[data-theme="cozy"]:not([data-palette]) {`,
    palette(tokens.palettes[dark], "  "),
    "  }",
    "}",
    `:root[data-theme="dark"]:not([data-palette]) {`,
    palette(tokens.palettes[dark]),
    "}",
    "",
  );
}
for (const n of names) out.push(`[data-palette="${n}"] {`, palette(tokens.palettes[n]), "}", "");

// A nested data-material="plastic" area restores the plastic shading tokens that glass overrides
// (without overriding named theme packs such as a future data-theme="forge").
out.push('[data-material="plastic"]:not([data-theme]), [data-material="plastic"][data-theme="cozy"] {');
for (const k of ["plastic", "rim", "bevel", "specular"]) out.push(decl(`shadow-${k}`, tokens.base.shadow[k].value));
out.push("}", "");

out.push(":root, [data-palette], [data-theme] {");
for (const [k, v] of Object.entries(bridge)) out.push(`  --${k}: var(--cz-${v});`);
out.push("}", "");

const css = out.join("\n");
writeFileSync(join(root, "src/styles/tokens.css"), css);
const components = ["components.css", "glass.css", "paper.css"].map((f) => readFileSync(join(root, "src/styles", f), "utf8")).join("\n");
mkdirSync(join(root, "public/r"), { recursive: true });
// Paper's crayon tiles. The shadcn registry (cozy-theme) copies cozy.css into the user's project and cannot carry PNGs, so a
// relative ./paper-tex/ would point at nothing there: the registry copy points at the tiles this site serves instead.
// pack-assets.mjs turns them back into ./paper-tex/ for the npm package, which ships the tiles beside dist/cozy.css.
const PAPER_TEX_URL = "https://framework.solo.engineer/cozy-ui/r/paper-tex/";
writeFileSync(join(root, "public/r/cozy.css"), `${css}\n${components}`.replaceAll('url("./paper-tex/', `url("${PAPER_TEX_URL}`));
// ...and the folder ships next to it, at that address.
cpSync(join(root, "src/styles/paper-tex"), join(root, "public/r/paper-tex"), { recursive: true });
writeFileSync(join(root, "src/spatial/tokens.ts"), renderSpatialTokens(tokens));
console.log(`tokens: ${names.length} palettes -> src/styles/tokens.css, public/r/cozy.css, src/spatial/tokens.ts`);
