// The contact sheets of the icons: one HTML page per group, rendered by the real components (react-dom/server).
// Each sheet shows the group at 16, 24 and 32 px in Plastic (Village), tint off, the palette's own --gz-icon-* colours
// and one colour through the colors prop; then Lantern (dark), Liquid Glass and Paper at 16 and 24 px.
// Run by contact-sheet.mjs under the .ts resolve hook; prints a JSON object { group: html } on stdout.
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as Icons from "../src/react/index.ts";
import { CATEGORIES, ICONS, pascalName } from "../src/icons/index.ts";

const mix = (hex, t) => {
  const n = parseInt(hex.slice(1), 16);
  return `#${[n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(v + (255 - v) * t).toString(16).padStart(2, "0")).join("")}`;
};
const BASE = "#6FA8C9";
/** The colour presets: tint off, the palette's CSS variables (what the kit sets), and the colors prop (one colour). */
export const PRESETS = [
  { id: "off", label: "tint={false}", tint: false },
  { id: "palette", label: "palette (--gz-icon-*)", tint: true },
  { id: "mono", label: `one colour ${BASE} (colors)`, tint: true, colors: { primary: mix(BASE, 0.35), secondary: mix(BASE, 0.6), accent: mix(BASE, 0.15), soft: mix(BASE, 0.8) } },
];
const SECTIONS = [
  { id: "plastic", label: "Plastic · Village", palette: "village", rows: [16, 24, 32].flatMap((size) => PRESETS.map((preset) => [size, preset])) },
  { id: "lantern", label: "Plastic · Lantern (dark)", palette: "lantern", rows: [[16, PRESETS[1]], [24, PRESETS[1]], [24, PRESETS[0]]] },
  { id: "glass", label: "Liquid Glass · Village", palette: "village", material: "glass", rows: [[16, PRESETS[1]], [24, PRESETS[1]]] },
  { id: "paper", label: "Paper · Village", palette: "village", material: "paper", rows: [[16, PRESETS[1]], [24, PRESETS[1]]] },
];

const row = (icons, size, preset, key) =>
  h("div", { className: "row", key },
    h("div", { className: "label" }, h("b", null, `${size} px`), " ", preset.label),
    icons.map((icon) => {
      const Icon = Icons[pascalName(icon.name)];
      return h("div", { className: "gz-slot", key: icon.name, style: { "--slot": "52px", cursor: "default" } }, h(Icon, { size, tint: preset.tint, colors: preset.colors }));
    }),
  );

const page = (category, css) => {
  const icons = ICONS.filter((icon) => icon.category === category);
  const cozy = icons.filter((icon) => icon.style === "cozy").length;
  const body = h("main", { className: "sheet" },
    h("h1", null, `Goozz Icons · ${category}`),
    h("p", { className: "sub" }, `${icons.length} icons (${icons.length - cozy} plain, ${cozy} cozy). Line: stroke 2 in --gz-text. Details with a minSize of 20 are left out at 16 px.`),
    SECTIONS.map((section) =>
      h("section", { key: section.id, "data-palette": section.palette, "data-material": section.material, className: section.material === "glass" ? "gz-glass-backdrop part" : "part" },
        h("h2", null, section.label),
        h("div", { className: "row names" }, h("div", { className: "label" }), icons.map((icon) => h("div", { className: "name", key: icon.name }, icon.name))),
        section.rows.map(([size, preset]) => row(icons, size, preset, `${size}-${preset.id}`)),
      ),
    ),
  );
  return `<!doctype html><html lang="en" data-palette="village"><head><meta charset="utf-8"><style>${css}</style><style>
body { margin: 0; background: #fff; font-family: var(--gz-font-family, system-ui); }
.sheet { padding: 24px 28px 28px; width: max-content; background: var(--gz-page); color: var(--gz-text); }
h1 { font-size: 22px; margin: 0 0 4px; } .sub { margin: 0 0 14px; font-size: 13px; opacity: .8; }
h2 { font-size: 14px; margin: 0 0 8px; }
.part { background: var(--gz-page); color: var(--gz-text); padding: 12px 14px 4px; border-radius: 14px; margin-bottom: 12px; }
.row { display: flex; gap: 10px; align-items: center; margin-bottom: 8px; }
.label { width: 220px; font-size: 12px; flex-shrink: 0; }
.names { margin-bottom: 4px; } .name { width: 52px; font-size: 8.5px; letter-spacing: -.03em; text-align: center; overflow: hidden; white-space: nowrap; }
</style></head><body>${renderToStaticMarkup(body)}</body></html>`;
};

const css = process.argv[2] ? (await import("node:fs")).readFileSync(process.argv[2], "utf8") : "";
process.stdout.write(JSON.stringify(Object.fromEntries(CATEGORIES.map((category) => [category, page(category, css)]))));
