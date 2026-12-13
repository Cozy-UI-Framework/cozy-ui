// The display text: every rule word of .gz-display (components.css 300-324) that the state module keeps is held to the
// stylesheet; the arithmetic that writes the em lengths in px is pinned; the component's wiring is read by source.
// Run: node --import ./tests/resolve-ts.mjs --test tests/spatial-display-text.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { plastic } from "./kit-css.mjs";
import { DISPLAY_HERO, DISPLAY_LINE_HEIGHT, DISPLAY_SIZE_PX, DISPLAY_TONE, DISPLAY_WEIGHT, displayShadow, displaySize, displayStroke } from "../src/spatial/display-text-state.ts";

const source = readFileSync(new URL("../src/spatial/components/spatial-display-text.tsx", import.meta.url), "utf8");

test("the base rule is the stylesheet's: weight, line, letter-spacing, the stroke and the wall in em", () => {
  plastic.declares(".gz-display", "font-weight: 900", "line-height: 0.95", "letter-spacing: 0.01em");
  plastic.declares(".gz-display", "-webkit-text-stroke-width: max(3px, 0.075em)", "-webkit-text-stroke-color: var(--edge)", "text-shadow: 0 0.07em 0 var(--edge)");
  plastic.declares(".gz-display", "--face: light-dark(var(--gz-surface), var(--gz-text))", "--edge: var(--gz-outline)");
  assert.equal(DISPLAY_WEIGHT, 900);
  assert.equal(DISPLAY_LINE_HEIGHT, 0.95);
});

test("the four sizes are the rule's rem values at the 16px root, the hero its clamp", () => {
  plastic.declares(".gz-display--md", "font-size: 2.25rem");
  plastic.declares(".gz-display--lg", "font-size: 3.5rem");
  plastic.declares(".gz-display--xl", "font-size: 5rem");
  plastic.declares(".gz-display--hero", "font-size: clamp(4rem, 12vw, 10rem)");
  assert.deepEqual(DISPLAY_SIZE_PX, { md: 2.25 * 16, lg: 3.5 * 16, xl: 5 * 16 });
  assert.deepEqual([DISPLAY_HERO.floor, DISPLAY_HERO.cap], [4 * 16, 10 * 16]);
});

test("each tone's face and edge are the rule's own declarations", () => {
  plastic.declares(".gz-display--reward", "--face: var(--gz-reward)");
  plastic.declares(".gz-display--primary", "--face: var(--gz-primary)", "--edge: var(--gz-primary-wall)");
  plastic.declares(".gz-display--success", "--face: var(--gz-success-bright)", "--edge: var(--gz-success-wall)");
  plastic.declares(".gz-display--info", "--face: var(--gz-accent)", "--edge: var(--gz-outline)");
  assert.deepEqual(DISPLAY_TONE.primary, { face: "var(--gz-primary)", edge: "var(--gz-primary-wall)" });
  assert.deepEqual(DISPLAY_TONE.success, { face: "var(--gz-success-bright)", edge: "var(--gz-success-wall)" });
  assert.deepEqual(DISPLAY_TONE.info, { face: "var(--gz-accent)", edge: "var(--gz-outline)" });
  assert.deepEqual(DISPLAY_TONE.reward, { face: "var(--gz-reward)", edge: "var(--gz-outline)" });
  assert.deepEqual(DISPLAY_TONE.surface, { face: "light-dark(var(--gz-surface), var(--gz-text))", edge: "var(--gz-outline)" });
});

test("the sizes resolve in design px: the stroke is max(3px, 0.075em), the wall 0.07em", () => {
  assert.equal(displaySize("md"), 36);
  assert.equal(displaySize("lg"), 56);
  assert.equal(displaySize("xl"), 80);
  assert.equal(displayStroke(36, "var(--gz-outline)"), "3px var(--gz-outline)", "the 3px floor");
  assert.equal(displayStroke(56, "var(--gz-outline)"), "4.2px var(--gz-outline)");
  assert.equal(displayStroke(80, "var(--gz-outline)"), "6px var(--gz-outline)");
  assert.equal(displayShadow(56, "var(--gz-outline)"), "0 3.92px 0 var(--gz-outline)");
});

test("the hero is the board's width times 0.12, held between 4rem and 10rem; no surface gives the cap", () => {
  assert.equal(displaySize("hero"), 160, "no surface: the cap");
  assert.equal(displaySize("hero", 1500), 160, "wide board (1500 * 0.12 is past the cap): the cap");
  assert.equal(displaySize("hero", 800), 96, "800 * 0.12");
  assert.equal(displaySize("hero", 300), 64, "narrow board: the floor");
});

test("the component is the SpatialText of the face, with the tone's ink carried by the ink context", () => {
  assert.match(source, /import \{ SpatialText, type SpatialTextAnchor \} from "\.\.\/text"/);
  assert.match(source, /<SpatialInkContext\.Provider value=\{face\}>/);
  assert.match(source, /tone="auto"/, "the text takes the ink the context carries, not a palette tone");
  assert.match(source, /variant=\{\{ size: px, weight: DISPLAY_WEIGHT, lineHeight: DISPLAY_LINE_HEIGHT \}\}/);
  assert.match(source, /stroke=\{displayStroke\(px, words\.edge\)\}/);
  assert.match(source, /shadow=\{displayShadow\(px, words\.edge\)\}/);
  assert.match(source, /if \(!face\) throw new Error/, "a face that cannot be read throws, it is never guessed");
});

test("the component is a text: no colour literal, no canvas, no gradient, no mirror role", () => {
  assert.doesNotMatch(source, /#[0-9a-fA-F]{3,8}\b|rgba?\(|getContext\(|linear-gradient|radial-gradient/);
  assert.doesNotMatch(source, /useSpatialControl|useSpatialNote/, "static: the 2D span has no role");
});

test("the component exports exactly the one name the collect reads", () => {
  const exported = source.match(/export \{[^}]*\};/g) ?? [];
  assert.deepEqual(exported, ["export { SpatialDisplayText };"]);
});
