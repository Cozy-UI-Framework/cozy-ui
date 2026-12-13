// The victory banner: the confetti's pure part held to src/lib/particles.ts over a sweep, the rule words of .gz-banner*
// and .gz-confetti* (components.css 446-458) held to the stylesheet, and the component's wiring by source. Run:
// node --import ./tests/resolve-ts.mjs --test tests/spatial-victory-banner.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { plastic } from "./kit-css.mjs";
import * as lib from "../src/lib/particles.ts";
import * as local from "../src/spatial/confetti-state.ts";

const component = readFileSync(new URL("../src/spatial/components/spatial-victory-banner.tsx", import.meta.url), "utf8");

test("the confetti bits are the particle helper's copy, bit for bit, at both origins", () => {
  for (const origin of ["corners", "bottom"]) {
    for (const count of [1, 6, 90]) {
      assert.deepEqual(local.confettiBits(count, origin), lib.confettiBits(count, origin), `bits ${origin} ${count}`);
    }
  }
  for (let i = 0; i < 40; i++) assert.equal(local.hash01(i, 2), lib.hash01(i, 2), `hash ${i}`);
});

test("where a bit is over a sweep of times is the particle helper's copy, both origins", () => {
  const bits = local.confettiBits(12, "corners");
  const bottom = local.confettiBits(12, "bottom");
  for (const since of [-1, 0, 0.1, 0.4, 0.9, 1.5, 2.7]) {
    for (const bit of bits) {
      assert.deepEqual(local.confettiAt(bit, since, "corners"), lib.confettiAt(bit, since, "corners"), `corners ${since}`);
    }
    for (const bit of bottom) {
      assert.deepEqual(local.confettiAt(bit, since, "bottom"), lib.confettiAt(bit, since, "bottom"), `bottom ${since}`);
    }
  }
});

test("the 2D defaults: 90 bits, six palette colours cycled, the outline and corners of the bit", () => {
  assert.equal(local.CONFETTI_COUNT, 90);
  assert.deepEqual([...local.CONFETTI_COLOURS], ["var(--gz-primary)", "var(--gz-reward)", "var(--gz-info)", "var(--gz-success-bright)", "var(--gz-surface-top)", "var(--gz-secondary)"]);
  plastic.declares(".gz-confetti__bit", "border: min(1px, calc(var(--gz-confetti-u) * 0.15)) solid var(--gz-outline)", "border-radius: calc(var(--gz-confetti-u) * 0.25)");
  assert.deepEqual({ ...local.CONFETTI_BIT }, { outlineU: 0.15, outlinePx: 1, radiusU: 0.25, outline: "var(--gz-outline)" });
});

test("the confetti's unit is 1cqw, at least the scale: the 2D rule's max(scale, 1)", () => {
  plastic.declares(".gz-confetti", "--gz-confetti-u: calc(1cqw * max(var(--gz-moment-scale, 1), 1))");
});

test("the banner's letters are the rule's sizes: 19u of font, 0.5u between, 6u for a space, 3u to the slot", () => {
  plastic.declares(".gz-banner__letter", "font-size: calc(var(--gz-moment-u) * 19)");
  plastic.declares(".gz-banner__text", "font-size: calc(var(--gz-moment-u) * 19)");
  plastic.declares(".gz-banner__letters", "gap: calc(var(--gz-moment-u) * 0.5)");
  plastic.declares(".gz-banner__space", "width: calc(var(--gz-moment-u) * 6)");
  plastic.declares(".gz-banner__inner", "gap: calc(var(--gz-moment-u) * 3)");
});

test("the component is wired to the letters' motion, the confetti's paint and the slot's pop, and is a live status", () => {
  assert.match(component, /import \{ letterState \} from "\.\.\/moment-state"/);
  assert.match(component, /const s = letterState\(t, at, i, letters\.length, \{ stagger \}\);/);
  assert.match(component, /import \{ pop \} from "\.\.\/timing"/);
  assert.match(component, /pop\(t, at \+ 0\.45, 0\.45\)/);
  assert.match(component, /paintConfetti\(ctx, k, W, H, confettiU, bits, step, CONFETTI_ORIGIN, colours, outline\)/);
  assert.match(component, /useSpatialNote\(id \?\? "victory-banner", "status", text\)/);
  assert.match(component, /return inLayer \? piece : <SpatialMomentLayer material=\{material\}>\{piece\}<\/SpatialMomentLayer>;/);
});

test("the banner's own sizes are the rule's, written once in the component", () => {
  assert.match(component, /const LETTER_U = 19;/);
  assert.match(component, /const SPACE_U = 6;/);
  assert.match(component, /const LETTER_GAP_U = 0\.5;/);
  assert.match(component, /const SLOT_GAP_U = 3;/);
});

test("the component writes no colour literal and exports one name", () => {
  assert.doesNotMatch(component, /#[0-9a-fA-F]{3,8}\b|rgba?\(|getContext\(|linear-gradient|radial-gradient/);
  assert.deepEqual(component.match(/export \{[^}]*\};/g), ["export { SpatialVictoryBanner };"]);
});
