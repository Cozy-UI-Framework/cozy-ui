// The skill charge: the rule words of .gz-charge* (components.css 432-442) and .gz-progress held to the stylesheet; the
// iris and shake arithmetic; the component's wiring by source. Run:
// node --import ./tests/resolve-ts.mjs --test tests/spatial-skill-charge.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { plastic } from "./kit-css.mjs";
import { CHARGE_BAR_PX, CHARGE_LAYOUT, CHARGE_LINE_TONE, CHARGE_WASH, chargeIrisRadius, chargeShakePx } from "../src/spatial/charge-state.ts";

const component = readFileSync(new URL("../src/spatial/components/spatial-skill-charge.tsx", import.meta.url), "utf8");

test("the wash is the rule's radial gradient, and the speed lines are the same colour as the speed lines page", () => {
  plastic.declares(".gz-charge__bg", `background: ${CHARGE_WASH}`);
  plastic.declares(".gz-charge .gz-speed-lines", "color: color-mix(in srgb, var(--gz-surface-top) 55%, transparent)");
  assert.equal(CHARGE_WASH, "radial-gradient(circle at 50% 48%, color-mix(in srgb, var(--gz-reward) 45%, white) 0%, var(--gz-reward) 38%, var(--gz-primary) 100%)");
});

test("the layout is the stage's, the portrait's, the name's and the power row's sizes in u", () => {
  plastic.declares(".gz-charge__stage", "gap: calc(var(--gz-moment-u) * 2.5)");
  plastic.declares(".gz-charge__portrait", "width: calc(var(--gz-moment-u) * 24)");
  plastic.declares(".gz-charge__name", "gap: calc(var(--gz-moment-u) * 0.3)");
  plastic.declares(".gz-charge__line", "font-size: calc(var(--gz-moment-u) * 7.5)");
  plastic.declares(".gz-charge__power", "width: calc(var(--gz-moment-u) * 70)", "font-size: calc(var(--gz-moment-u) * 2.4)", "gap: calc(var(--gz-moment-u) * 2)");
  plastic.declares(".gz-charge__percent", "min-width: 3.4em");
  plastic.declares(".gz-progress", "height: 22px");
  assert.deepEqual({ ...CHARGE_LAYOUT }, { gapU: 2.5, portraitU: 24, lineU: 7.5, nameGapU: 0.3, powerWidthU: 70, powerFontU: 2.4, powerGapU: 2, percentMinEm: 3.4, shakeU: 1.2, nameTiltDeg: 4 });
  assert.equal(CHARGE_BAR_PX, 22);
});

test("the first line of the name is the primary tone, the rest the reward tone", () => {
  assert.deepEqual({ ...CHARGE_LINE_TONE }, { first: "primary", rest: "reward" });
});

test("the iris is the clip-path circle: open * 120% of the panel's diagonal over root 2", () => {
  assert.equal(chargeIrisRadius(1, 100, 100), 120);
  assert.equal(chargeIrisRadius(0.5, 100, 100), 60);
  assert.equal(chargeIrisRadius(0, 100, 100), 0);
});

test("the shake is the 2D translate: x and y times 1.2 u, the y as the sheet gives it", () => {
  assert.deepEqual(chargeShakePx({ x: 1, y: -0.5 }, 2), { x: 2.4, y: -1.2 });
  assert.deepEqual(chargeShakePx({ x: 0, y: 0 }, 9), { x: 0, y: 0 });
});

test("the component is wired to the charge's motion, the iris wash, the stage and the power bar", () => {
  assert.match(component, /import \{ chargeState, shakeOffset \} from "\.\.\/moment-state"/);
  assert.match(component, /const s = chargeState\(moment\.t, \{ at, from, to, until, nameAt \}\);/);
  assert.match(component, /if \(!s\.visible\) return null;/);
  assert.match(component, /const iris = chargeIrisRadius\(s\.open, W, H\);/);
  assert.match(component, /paintChargeWash\(ctx, k, W, H, CHARGE_WASH, read, iris, alpha\)/);
  assert.match(component, /<SpatialProgress label=\{label\} value=\{s\.percent\} max=\{100\} tone="reward"/);
  assert.match(component, /<SpatialSpeedLines kind="radial" at=\{at\} \/>/);
  assert.match(component, /return inLayer \? piece : <SpatialMomentLayer material=\{material\}>\{piece\}<\/SpatialMomentLayer>;/);
});

test("the component writes no colour literal and exports one name", () => {
  assert.doesNotMatch(component, /#[0-9a-fA-F]{3,8}\b|rgba?\(|getContext\(|linear-gradient|radial-gradient/);
  assert.deepEqual(component.match(/export \{[^}]*\};/g), ["export { SpatialSkillCharge };"]);
});
