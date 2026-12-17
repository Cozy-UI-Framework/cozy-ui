// Turns src/tokens/tokens.json into CSS and TypeScript:
//   src/styles/tokens.css   — base tokens, every palette, shadcn variable bridge (imported by the docs)
//   public/r/goozz.css       — tokens.css + components.css + glass.css + paper.css + business.css in one file (what users copy or install)
//   src/spatial/tokens.ts   — the same tokens as typed defaults for Goozz Spatial (3D/AR/VR)
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { loadTokens, renderSpatialTokens } from "./tokens.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const tokens = loadTokens();
const out = [];
const decl = (name, value, note) => `  --gz-${name}: ${value};${note ? ` /* ${note} */` : ""}`;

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

out.push("/* Goozz UI tokens. GENERATED from src/tokens/tokens.json by scripts/build-tokens.mjs. Do not edit. */", "");
out.push(":root {");
for (const [group, entries] of Object.entries(tokens.base)) {
  for (const [name, { value, note }] of Object.entries(entries)) out.push(decl(`${group}-${name}`, value, note));
}
out.push("  --radius: var(--gz-radius-md);", "}", "");

const names = Object.keys(tokens.palettes);
const dark = names.find((n) => tokens.palettes[n].scheme === "dark");
out.push(`/* default palette: ${names[0]} */`, `:root {`, palette(tokens.palettes[names[0]]), "}", "");
if (dark) {
  out.push(
    `/* follow the system dark setting unless a palette or a named/light theme pack is set */`,
    `@media (prefers-color-scheme: dark) {`,
    `  :root:not([data-theme]):not([data-palette]),`,
    `  :root[data-theme="goozz"]:not([data-palette]) {`,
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
out.push('[data-material="plastic"]:not([data-theme]), [data-material="plastic"][data-theme="goozz"] {');
for (const k of ["plastic", "rim", "bevel", "specular"]) out.push(decl(`shadow-${k}`, tokens.base.shadow[k].value));
out.push("}", "");

// The typeface: Goozz Sans on Plastic and Liquid Glass (the :root tokens), Goozz Paper under the Paper material.
// data-font="sans" | "paper" (on <html> or any section) picks one over the material; the nearest data-font wins.
// font-family is inherited as a computed value, so an element that changes the tokens sets font-family again.
const font = tokens.base.font;
const sans = [`  --gz-font-family: ${font.family.value};`, `  --gz-font-family-display: ${font["family-display"].value};`];
const paperFace = ["  --gz-font-family: var(--gz-font-family-paper);", "  --gz-font-family-display: var(--gz-font-family-paper);"];
const inside = (outer, inner) => `[data-font="${outer}"] [data-font="${inner}"], [data-font="${outer}"] [data-font="${inner}"] [data-material]:not([data-font])`;
out.push(
  "/* typeface per material (after :root, so it wins there; a data-font choice comes later and wins over it) */",
  '[data-material="paper"] {', ...paperFace, "}",
  ':where([data-material="paper"] :is([data-material="plastic"], [data-material="glass"], [data-material="business"])) {', ...sans, "}",
  "/* data-font: a typeface chosen over the material's */",
  '[data-font="sans"], [data-font="sans"] [data-material]:not([data-font]) {', ...sans, "}",
  '[data-font="paper"], [data-font="paper"] [data-material]:not([data-font]) {', ...paperFace, "}",
  `${inside("sans", "paper")} {`, ...paperFace, "}",
  `${inside("paper", "sans")} {`, ...sans, "}",
  "@layer base {",
  "  :where([data-material], [data-font]) { font-family: var(--gz-font-family); }",
  "}",
  "",
);

out.push(":root, [data-palette], [data-theme] {");
for (const [k, v] of Object.entries(bridge)) out.push(`  --${k}: var(--gz-${v});`);
out.push("}", "");

const css = out.join("\n");
writeFileSync(join(root, "src/styles/tokens.css"), css);
const components = ["components.css", "glass.css", "paper.css", "business.css"].map((f) => readFileSync(join(root, "src/styles", f), "utf8")).join("\n");
mkdirSync(join(root, "public/r"), { recursive: true });
writeFileSync(join(root, "public/r/goozz.css"), `${css}\n${components}`);
writeFileSync(join(root, "src/spatial/tokens.ts"), renderSpatialTokens(tokens));
console.log(`tokens: ${names.length} palettes -> src/styles/tokens.css, public/r/goozz.css, src/spatial/tokens.ts`);
