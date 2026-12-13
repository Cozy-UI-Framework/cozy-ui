// The kit's character portrait (portrait-state.ts, character-state.ts) held against its rules (.gz-portrait* in
// components.css and glass.css) and the 2D component (src/components/ui/character-portrait.tsx). Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { glass, plastic } from "./kit-css.mjs";
import { CHARACTER_PORTRAIT, CHARACTER_PORTRAIT_GLASS, GLASS_FLOAT } from "../src/spatial/character-state.ts";
import { PORTRAIT_CLASSES, PORTRAIT_FRAMED, PORTRAIT_KIT, PORTRAIT_SIDE, portraitArtSide, portraitVars } from "../src/spatial/portrait-state.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const portrait = source("../src/components/ui/character-portrait.tsx");
const component = source("../src/spatial/components/spatial-character-portrait.tsx");

test("the portrait's class table is the sheet's own declarations, each one whole", () => {
  assert.equal(PORTRAIT_KIT, "gz-portrait");
  for (const [name, declarations] of Object.entries(PORTRAIT_CLASSES)) {
    plastic.declares(`.${name}`, ...declarations.split(";").map((d) => d.trim()));
  }
  assert.equal(PORTRAIT_CLASSES["gz-portrait__skin"], "fill: var(--portrait-skin); stroke: var(--gz-outline)");
  assert.equal(Object.keys(PORTRAIT_CLASSES).length, 12, "every class the 2D svg draws with");
  assert.deepEqual(portraitVars({ skin: "#abc" }), { "--portrait-skin": "#abc" });
  assert.deepEqual(portraitVars({}), {}, "a portrait with no colours of its own sets none");
});

test("the lengths and words are the rule's, in plastic and under Liquid Glass", () => {
  plastic.declares(".gz-portrait", "display: inline-block", "aspect-ratio: 1");
  plastic.declares(".gz-portrait", "--portrait-skin: color-mix(in oklab, var(--gz-reward) 40%, white)");
  plastic.declares(".gz-portrait--framed", "padding: 6%", "border-radius: 50%", "background: var(--gz-surface)", "box-shadow: 0 calc(var(--gz-depth-lift) * 1.5) 0 var(--gz-primary-wall)");
  assert.equal(PORTRAIT_SIDE, 96);
  assert.deepEqual([PORTRAIT_FRAMED.padShare, PORTRAIT_FRAMED.borderFactor], [0.06, 1.5]);
  assert.equal(CHARACTER_PORTRAIT.boxShadow, "0 4px 0 var(--gz-outline)");
  assert.equal(GLASS_FLOAT, "0 8px 22px -8px rgb(0 0 0 / 0.28), 0 2px 5px rgb(0 0 0 / 0.08)");
  assert.ok(CHARACTER_PORTRAIT_GLASS.boxShadow.includes("var(--gz-glass-rim)"));
});

test("the 2D portrait's own lines this file reads", () => {
  for (const line of [
    "export function CharacterPortrait({",
    "  const dim = typeof size === \"number\" ? `${size}px` : size;",
    "      <svg viewBox=\"0 0 200 200\" width=\"100%\" height=\"100%\" aria-hidden=\"true\" focusable=\"false\">",
    "        <circle cx={100} cy={110} r={82} className=\"gz-portrait__skin\" strokeWidth={7} />",
  ]) {
    assert.ok(portrait.includes(line), `the 2D source has no line: ${line}`);
  }
});

test("the framed badge leaves the art its share of the side", () => {
  assert.equal(portraitArtSide(96, false), 96);
  assert.ok(Math.abs(portraitArtSide(100, true) - 88) < 1e-9, "a 6% padding each side leaves 88%");
});

test("the component is the 2D portrait's svg through SpatialIcon, framed on a round face when asked", () => {
  assert.ok(component.includes("export { SpatialCharacterPortrait };"), "one export");
  assert.ok(component.includes("from \"@/components/ui/character-portrait\""), "the 2D portrait is drawn");
  assert.ok(component.includes("<SpatialIcon"), "through SpatialIcon");
  assert.ok(component.includes("framed"), "the framed badge");
  assert.ok(component.includes("useSpatialNote("), "a labelled portrait is an image on the mirror");
});

test("the component hands SpatialIcon the classes, the kit and the colours of the portrait", () => {
  assert.ok(component.includes("classes={PORTRAIT_CLASSES} kit={PORTRAIT_KIT} vars={vars}"), "the svg's classes are written in");
});

test("negative: a framed portrait's art is smaller than its badge", () => {
  assert.ok(portraitArtSide(96, true) < 96, "the badge pads the art");
});
