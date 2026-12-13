// The combo counter: the rule words of .gz-combo (components.css 400-402) held to the stylesheet; the badge's font as the
// rule's 1.1em of the root; the default tone by count; the component's wiring. Run:
// node --import ./tests/resolve-ts.mjs --test tests/spatial-combo-counter.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { plastic } from "./kit-css.mjs";
import { COMBO_BADGE, comboFontScale, comboTone } from "../src/spatial/scoreboard-state.ts";

const component = readFileSync(new URL("../src/spatial/components/spatial-combo-counter.tsx", import.meta.url), "utf8");

test("the combo is inline-flex, and its badge is 1.1em of the root with the rule's padding and weight", () => {
  plastic.declares(".gz-combo", "display: inline-flex");
  plastic.declares(".gz-combo__badge", "font-size: 1.1em", "padding: 0.15em 0.8em", "font-weight: 900");
  assert.equal(COMBO_BADGE.em, 1.1);
});

test("the badge's font is the root's 16px at 1.1em, drawn from the badge's own 14px font", () => {
  assert.equal(comboFontScale(16, 14), (1.1 * 16) / 14);
});

test("the default tone is primary from three hits up, secondary below", () => {
  assert.equal(comboTone(0), "secondary");
  assert.equal(comboTone(2), "secondary");
  assert.equal(comboTone(3), "primary");
  assert.equal(comboTone(9), "primary");
});

test("the component is a SpatialBadge popped by counterScale of its clock, with nothing drawn at zero unless asked", () => {
  assert.match(component, /import \{ counterScale \} from "\.\.\/moment-state"/);
  assert.match(component, /const changedAt = useSpatialChangedAt\(count, \{ t, frame, given: changedAtProp, initial: 0 \}\);/);
  assert.match(component, /const pop = reduced \? 1 : counterScale\(t, changedAt\);/);
  assert.match(component, /if \(count <= 0 && !showZero\) return null;/);
  assert.match(component, /scale=\{scale \* fontScale \* pop\}/);
});

test("the component writes no colour literal and exports one name", () => {
  assert.doesNotMatch(component, /#[0-9a-fA-F]{3,8}\b|rgba?\(|getContext\(|linear-gradient|radial-gradient/);
  assert.deepEqual(component.match(/export \{[^}]*\};/g), ["export { SpatialComboCounter };"]);
});
