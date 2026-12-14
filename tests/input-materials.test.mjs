// Fields and disabled buttons across the three materials: what the CSS must keep saying.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const css = (name) => readFileSync(new URL(`../src/styles/${name}.css`, import.meta.url), "utf8");
const strip = (t) => t.replace(/\/\*[^]*?\*\//g, " ").replace(/\s+/g, " ");
const components = strip(css("components"));
const glass = strip(css("glass"));
const paper = strip(css("paper"));
const painter = readFileSync(new URL("../src/paper/painter.ts", import.meta.url), "utf8");

test("a search icon laid before its field sits above the face the field paints (glass blur, paper drawing)", () => {
  for (const sel of [".gz-dt__search svg", ".gz-map__search-icon"]) {
    const rule = components.match(new RegExp(`${sel.replace(/[.]/g, "\\.")} \\{([^}]*)\\}`));
    assert.ok(rule, sel);
    assert.match(rule[1], /position: absolute/);
    assert.match(rule[1], /z-index: 1/);
  }
});

test("paper: an invalid field is one frame, with no solid outline stacked around the drawing", () => {
  assert.doesNotMatch(paper, /aria-invalid="true"\][^{]*\{[^}]*outline: [\d.]+px solid/);
  assert.match(paper, /\[aria-invalid="true"\]:is\(:focus-visible, \[data-force="focus"\]\) \{ outline-color: var\(--gz-danger\)/);
  assert.match(painter, /aria-invalid"\) === "true"\) line = mix\(line, resolveVar\(el, "--gz-danger"/);
});

test("paper: a disabled field fades", () => {
  assert.match(paper, /:is\(\.gz-input, \.gz-textarea\):disabled \{ opacity: 0\.6/);
});

test("a disabled button keeps its shape and sinks toward the surface, in every material and palette", () => {
  const rule = components.match(/\.gz-button:disabled:not\(\[data-loading="true"\]\):not\(\[data-pending="true"\]\),\s*[^{]*\{([^}]*)\}/);
  assert.ok(rule);
  // The face is mostly the sunken surface (a trace of the variant), the text muted, no glow, no contrasting wall.
  assert.match(rule[1], /background: color-mix\(in srgb, var\(--face\) 16%, var\(--gz-surface-sunken\)\);/);
  assert.match(rule[1], /color: var\(--gz-text-muted\);/);
  assert.match(rule[1], /--glow: transparent;/);
  assert.match(rule[1], /box-shadow: 0 var\(--lift\) 0 color-mix\(in srgb, var\(--gz-outline\) 30%, var\(--gz-surface-sunken\)\);/);
  assert.doesNotMatch(rule[1], /var\(--wall\)|border-style: dashed|--face:/, "no variant wall, the same shape");
  // Glass: the same capsule with no variant tint or sheen, muted text, only the rim.
  assert.match(glass, /\.gz-button:is\(:disabled, \[aria-disabled="true"\]\)[^{]*\{ border-width: 0; border-radius: var\(--gz-radius-full\); background: color-mix\(in srgb, var\(--gz-surface-sunken\) 62%, transparent\); color: var\(--gz-text-muted\);/);
  // Paper's face rule is the low-specificity .gz-button:where(…), so the disabled rule above wins over it, and the painter
  // draws the face from that computed background colour.
  assert.match(paper, /\.gz-button:where\(:not\(\.gz-button--ghost\)\) \{ --paper-face:/);
});

test("a search field's clear button is drawn with the kit's ink, not the browser's blue", () => {
  assert.match(components, /\.gz-input\[type="search"\]::-webkit-search-cancel-button \{[^}]*background: var\(--gz-text-muted\)/);
});

test("paper: a number field sets its figures in Goozz Sans (Goozz Paper's tabular 1 read as \"1 2\")", () => {
  assert.match(paper, /\.gz-input\[type="number"\] \{ font-family: "Goozz Sans Text"/);
});

test("paper: a switch that is on is one bright colour, so the painter does not average plastic's dark gradient stop in", () => {
  assert.match(paper, /\.gz-switch\[data-state="checked"\] \{ background: var\(--gz-success-bright\); \}/);
});

test("paper: on a dark sheet every form control's frame is a lighter pencil, not only a text field's", () => {
  assert.match(painter, /\[sel\("\.gz-radio", "\.gz-checkbox"\), \{ \.\.\.TILE, frame: true \}\]/);
  assert.match(painter, /\[sel\("\.gz-select", "\.gz-switch", "\.gz-slider__track"\), \{ \.\.\.FIELD, frame: true \}\]/);
  assert.match(painter, /if \(o\.frame && !strong && relL\(surface\) < 0\.2\) line = /);
});

test("glass: a disabled field keeps its glass well and fades, instead of plastic's dashed sunken box", () => {
  assert.match(glass, /\.gz-input:disabled \{ border-style: solid; border-color: transparent; background: color-mix\(in srgb, var\(--gz-surface\) var\(--gz-glass-board\), transparent\);[^}]*opacity: 0\.6;/);
});
