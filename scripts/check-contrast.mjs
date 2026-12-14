// WCAG 2.x contrast check for every palette: text roles on the surfaces they sit on.
// Fails (exit 1) if any pair is under 4.5:1. Run: pnpm --filter ui-kit contrast
import { readFileSync } from "node:fs";
const { base, palettes } = JSON.parse(readFileSync(new URL("../src/tokens/tokens.json", import.meta.url)));
const lum = (hex) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const pairs = [
  ["text", "page"], ["text", "surface"], ["text-muted", "surface"], ["text-muted", "page"], ["text", "surface-sunken"],
  ["primary-text", "primary"], ["secondary-text", "secondary"], ["success-text", "success"], ["reward-text", "reward"],
  ["danger-text", "danger"], ["info-text", "info"], ["accent-text", "accent"], ["danger", "surface"],
  ["text", "tint-success"], ["text", "tint-info"], ["text", "tint-danger"], ["tooltip-text", "tooltip"],
];
let bad = 0;
for (const [name, p] of Object.entries(palettes)) {
  const rows = pairs.map(([fg, bg]) => { const r = ratio(p.colors[fg], p.colors[bg]); if (r < 4.5) bad++; return `${r < 4.5 ? "FAIL" : "ok  "} ${r.toFixed(2).padStart(5)}  ${fg} on ${bg}`; });
  console.log(`\n${name}\n${rows.join("\n")}`);
}
// Liquid Glass (src/styles/glass.css), checked over the page and over each colour pool of the
// backdrop (reward, primary, success 40%, info 36%). Every share comes from tokens.json (base.glass), the
// same numbers the stylesheet and Goozz Spatial read. Clear controls: white fill-alpha (dark palettes: ink
// fill-alpha-dark). Tinted controls: primary/success/danger deepened toward --gz-text and kept at tint;
// reward/secondary tint-soft. Boards and panels (dialog, sheet, menu, popover, toast, card, alert, table,
// calendar): board. Badges follow the same tint rules as buttons.
const mix = (a, b, t) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * t + parseInt(b.slice(i, i + 2), 16) * (1 - t)).toString(16).padStart(2, "0")).join("");
const camel = (s) => s.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());
const g = Object.fromEntries(Object.entries(base.glass).map(([k, { value }]) => [camel(k), parseFloat(value) / (value.trim().endsWith("%") ? 100 : 1)]));
for (const [name, p] of Object.entries(palettes)) {
  const c = p.colors;
  const backs = { page: c.page, reward: mix(c.reward, c.page, 0.4), primary: mix(c.primary, c.page, 0.4), success: mix(c.success, c.page, 0.4), info: mix(c.info, c.page, 0.36) };
  // clear glass carries only --gz-text labels; dark palettes dim (ink) instead of lighten
  const clear = (b) => (p.scheme === "dark" ? mix("#0c0a14", b, g.fillAlphaDark) : mix("#ffffff", b, g.fillAlpha));
  const checks = [
    ["text on clear glass", c.text, clear],
    ...["primary", "success", "danger", "info"].map((r) => [`${r}-text on tinted glass`, c[`${r}-text`], (b) => mix(mix(c[r], c.text, g.deepen), b, r === "info" ? g.tintInfo : g.tint)]),
    ...["reward", "secondary", "accent"].map((r) => [`${r}-text on tinted glass`, c[`${r}-text`], (b) => mix(c[r], b, g.tintSoft)]),
    ...["tint-success", "tint-info", "tint-danger"].map((r) => [`text on ${r} glass panel`, c.text, (b) => mix(c[r], b, g.board)]),
    ["text on glass board", c.text, (b) => mix(c.surface, b, g.board)],
    ["text-muted on glass board", c["text-muted"], (b) => mix(c.surface, b, g.board)],
  ];
  const rows = checks.map(([label, fg, bgOf]) => {
    const [worst, r] = Object.entries(backs).map(([k, b]) => [k, ratio(fg, bgOf(b))]).sort((x, y) => x[1] - y[1])[0];
    if (r < 4.5) bad++;
    return `${r < 4.5 ? "FAIL" : "ok  "} ${r.toFixed(2).padStart(5)}  ${label} (worst over ${worst})`;
  });
  console.log(`\n${name} (glass)\n${rows.join("\n")}`);
}
// Game rarity badges: --gz-text on a 24% rarity tint of the surface (src/styles/components.css).
for (const [name, p] of Object.entries(palettes)) {
  const c = p.colors;
  const rar = { common: mix(c["text-muted"], c.surface, 0.55), uncommon: c.success, rare: c.info, epic: "#8e5bd0", legendary: c.reward };
  const rows = Object.entries(rar).map(([k, col]) => {
    const r = ratio(c.text, mix(col, c.surface, 0.24)); if (r < 4.5) bad++;
    return `${r < 4.5 ? "FAIL" : "ok  "} ${r.toFixed(2).padStart(5)}  text on ${k} rarity badge`;
  });
  console.log(`\n${name} (rarity)\n${rows.join("\n")}`);
}
// Danger as text (--gz-danger-ink: errors, "not enough" prices, stat drops) on cards (surface, surface-top, surface-sunken).
for (const [name, p] of Object.entries(palettes)) {
  const c = p.colors;
  const rows = ["surface", "surface-top", "surface-sunken"].map((k) => {
    const r = ratio(mix(c.danger, c.text, 0.78), c[k]); if (r < 4.5) bad++;
    return `${r < 4.5 ? "FAIL" : "ok  "} ${r.toFixed(2).padStart(5)}  danger text (--gz-danger-ink) on ${k}`;
  });
  console.log(`\n${name} (economy)\n${rows.join("\n")}`);
}
// Paper (src/styles/paper.css and the painter in src/paper/). The pencil leaves paper specks, so a pencilled sheet
// reads lighter than its token: the sheet is checked at its worst speck. CTA labels get the painter's own solve
// (labelSafe in src/paper/contrast.ts): move the face in 2% steps until the label reaches base.paper cta-contrast.
// The targets come from tokens; the math is inline so this script still runs under plain node.
const cta = Number(base.paper["cta-contrast"].value);
const labelFloor = Number(base.paper["label-floor"].value); // the 3D floor (src/spatial); read here so both checks share one source
const WHITE = "#ffffff";
const PAPER = "#fffbf4"; // PAPER in src/paper/color.ts: the cream sheet (bare grain on light palettes)
const DARK_SHEET = Number(readFileSync(new URL("../src/paper/contrast.ts", import.meta.url), "utf8").match(/DARK_SHEET = ([\d.]+)/)[1]); // read from the painter's source
const SHADE = "#280c18"; // the painter's dark side for negative shade (prototype shade(c, t < 0))
const toward = (a, b, t) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("");
const luminance = (hex) => lum(hex);
const labelSafe = (fill, label) => {
  if (ratio(fill, label) >= cta) return fill;
  const dark = luminance(label) > luminance(fill);
  let t = fill;
  for (let i = 1; i <= 40 && ratio(t, label) < cta; i++) t = dark ? toward(fill, SHADE, i * 0.02) : toward(fill, WHITE, i * 0.02);
  return t;
};
for (const [name, p] of Object.entries(palettes)) {
  const c = p.colors;
  const rows = [];
  // (1) text and text-muted on the pale sheet: surface tinted 42% toward secondary, then the speck colours the painter really
  // makes (src/paper/painter.ts + contrast.ts sheetFor): the bare grain is the sheet's paper (cream PAPER on light palettes; on
  // dark palettes the face pulled DARK_SHEET toward black). Wax peaks and the rest of the grain are measured on real pixels by
  // check-paper-pixels.mjs, run below.
  const sheet = toward(c.surface, c.secondary, 0.42);
  const dark = luminance(c.surface) < 0.2;
  const paperSheet = dark ? toward(sheet, "#000000", DARK_SHEET) : PAPER;
  const specks = [sheet, paperSheet];
  const paperFg = { text: c.text, "text-muted": c["text-muted"] };
  for (const fg of ["text", "text-muted"]) {
    const [worst, r] = specks.map((f) => [f, ratio(paperFg[fg], f)]).sort((x, y) => x[1] - y[1])[0];
    if (r < 4.5) bad++;
    rows.push(`${r < 4.5 ? "FAIL" : "ok  "} ${r.toFixed(2).padStart(5)}  ${fg} on pencilled sheet (worst speck ${worst})`);
  }
  // (2) each CTA label on the face the painter makes: the face lightened 6% toward white, then labelSafe.
  for (const role of ["primary", "success", "danger", "info", "reward", "secondary", "accent"]) {
    const label = c[`${role}-text`];
    const fill = labelSafe(toward(c[role], WHITE, 0.06), label);
    const r = ratio(fill, label);
    if (r < 4.5) bad++;
    rows.push(`${r < 4.5 ? "FAIL" : "ok  "} ${r.toFixed(2).padStart(5)}  ${role}-text on pencilled ${role} (target ${cta}, fill ${fill})`);
  }
  // (3) text on the tinted panels.
  for (const tint of ["tint-success", "tint-info", "tint-danger"]) {
    const r = ratio(c.text, c[tint]); if (r < 4.5) bad++;
    rows.push(`${r < 4.5 ? "FAIL" : "ok  "} ${r.toFixed(2).padStart(5)}  text on ${tint} (paper panel)`);
  }
  console.log(`\n${name} (paper; label floor ${labelFloor})\n${rows.join("\n")}`);
}
// Goozz Icons (packages/goozz-ui-icons): the line is drawn in --gz-text over each tint role, so every role colour
// keeps the line legible at 3:1 (WCAG 1.4.11, non-text contrast).
for (const [name, p] of Object.entries(palettes)) {
  const rows = ["icon-primary", "icon-secondary", "icon-accent", "icon-soft"].map((role) => {
    const colour = p.colors[role];
    if (!colour) { bad++; return `FAIL   ---  --gz-${role} is missing`; }
    const r = ratio(p.colors.text, colour); if (r < 3) bad++;
    return `${r < 3 ? "FAIL" : "ok  "} ${r.toFixed(2).padStart(5)}  text (icon line) on ${role} (3:1)`;
  });
  console.log(`\n${name} (icon tint roles)\n${rows.join("\n")}`);
}
// (4) the real pixels under paper text are checked by `pnpm paper:pixels` (scripts/check-paper-pixels.mjs): it renders
// a built site in Playwright, so it runs after `pnpm build`, not in the commit hook.
process.exit(bad ? 1 : 0);
