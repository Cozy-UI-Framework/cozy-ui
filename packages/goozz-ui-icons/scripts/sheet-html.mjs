// The contact sheet of the icons as one HTML page per material, rendered by the real components (react-dom/server).
// Run by contact-sheet.mjs under the .ts resolve hook; prints a JSON object { material: html } on stdout.
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as Icons from "../src/react/index.ts";
import { ICONS, pascalName } from "../src/icons/index.ts";

const SIZES = [16, 24, 32];
const mix = (hex, t) => {
  const n = parseInt(hex.slice(1), 16);
  return `#${[n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(v + (255 - v) * t).toString(16).padStart(2, "0")).join("")}`;
};
const BASE = "#6FA8C9";
/** The colour presets: none (natural), CSS variables on the row (a kit palette), the colors prop (one colour). */
export const PRESETS = [
  { id: "off", label: "tint={false}", tint: false },
  { id: "natural", label: "Natural", tint: true },
  { id: "palette", label: "Kit palette (CSS vars)", tint: true, vars: { "--gz-icon-primary": "#F0B48C", "--gz-icon-secondary": "#E9C77E", "--gz-icon-accent": "#E58F7A", "--gz-icon-soft": "#BFE3EE" } },
  { id: "mono", label: `One colour ${BASE} (colors prop)`, tint: true, colors: { primary: mix(BASE, 0.35), secondary: mix(BASE, 0.6), accent: mix(BASE, 0.15), soft: mix(BASE, 0.8) } },
];
export const MATERIALS = [["plastic", "Plastic"], ["glass", "Liquid Glass"], ["paper", "Paper"]];

const page = (material, label, css) => {
  const rows = SIZES.flatMap((size) =>
    PRESETS.map((preset) =>
      h("div", { className: "row", key: `${size}-${preset.id}`, style: preset.vars },
        h("div", { className: "label" }, h("b", null, `${size} px`), " ", preset.label),
        ICONS.map((icon) => {
          const Icon = Icons[pascalName(icon.name)];
          return h("div", { className: "gz-slot", key: icon.name, style: { "--slot": "52px", cursor: "default" } }, h(Icon, { size, tint: preset.tint, colors: preset.colors }));
        }),
      ),
    ),
  );
  const body = h("main", { "data-material": material === "plastic" ? undefined : material, "data-palette": "village", className: material === "glass" ? "gz-glass-backdrop sheet" : "sheet" },
    h("h1", null, `Goozz Icons · phase 1 samples · ${label}`),
    h("p", { className: "sub" }, "12 samples (3 plain, 9 cozy) at 16, 24 and 32 px; tint off, then three colour presets. Line: stroke 2, currentColor (--gz-text)."),
    h("div", { className: "row names" }, h("div", { className: "label" }), ICONS.map((icon) => h("div", { className: "name", key: icon.name }, icon.name))),
    rows,
  );
  return `<!doctype html><html lang="en" data-palette="village"><head><meta charset="utf-8"><style>${css}</style><style>
body { margin: 0; background: var(--gz-page); color: var(--gz-text); font-family: var(--gz-font-family, system-ui); }
.sheet { padding: 28px 32px 32px; width: max-content; }
h1 { font-size: 22px; margin: 0 0 4px; } .sub { margin: 0 0 18px; font-size: 13px; opacity: .8; }
.row { display: flex; gap: 10px; align-items: center; margin-bottom: 10px; }
.label { width: 300px; font-size: 13px; flex-shrink: 0; }
.names { margin-bottom: 6px; } .name { width: 52px; font-size: 9px; letter-spacing: -.02em; text-align: center; overflow: hidden; white-space: nowrap; }
</style></head><body>${renderToStaticMarkup(body)}</body></html>`;
};

const css = process.argv[2] ? (await import("node:fs")).readFileSync(process.argv[2], "utf8") : "";
process.stdout.write(JSON.stringify(Object.fromEntries(MATERIALS.map(([id, label]) => [id, page(id, label, css)]))));
