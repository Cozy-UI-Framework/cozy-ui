// The screen flash: the rule words of .gz-flash (components.css 338-339) held to the stylesheet; the 2D defaults and the
// flash curve held to src/lib/moments.ts; the immersive peak (halved) and the component's wiring. The 2D "screen" blend
// is not carried by a plane: the test says so by reading the component's own note.
// Run: node --import ./tests/resolve-ts.mjs --test tests/spatial-screen-flash.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { plastic } from "./kit-css.mjs";
import * as moments from "../src/lib/moments.ts";
import * as local from "../src/spatial/speed-lines-state.ts";

const component = readFileSync(new URL("../src/spatial/components/spatial-screen-flash.tsx", import.meta.url), "utf8");
const twoDMoments = readFileSync(new URL("../src/lib/moments.ts", import.meta.url), "utf8");

test("the rule is the stylesheet's: the wash of each tone, and the screen blend", () => {
  plastic.declares(".gz-flash", "background: color-mix(in srgb, var(--gz-surface-top) 55%, white)", "mix-blend-mode: screen");
  plastic.declares('.gz-flash[data-tone="reward"]', "background: color-mix(in srgb, var(--gz-reward) 45%, white)");
  assert.equal(local.FLASH_COLOR.surface, "color-mix(in srgb, var(--gz-surface-top) 55%, white)");
  assert.equal(local.FLASH_COLOR.reward, "color-mix(in srgb, var(--gz-reward) 45%, white)");
});

test("the 2D defaults are the flash's: 0.1 s either side, peak 0.85", () => {
  assert.deepEqual({ ...local.FLASH_DEFAULT }, { width: 0.1, peak: 0.85 });
  assert.match(twoDMoments, /const \{ width = 0\.1, peak = 0\.85 \} = opts;/);
});

test("the flash curve is the moments' flashOpacity, peak by peak", () => {
  for (const t of [-0.2, 0, 0.05, 0.5, 0.52, 0.6, 1.2]) {
    assert.equal(local.flashAlpha(t, [0.5, 1.2]), moments.flashOpacity(t, [0.5, 1.2], { width: 0.1, peak: 0.85 }), `t ${t}`);
    assert.equal(local.flashAlpha(t, 0.5, { width: 0.3, peak: 0.6 }), moments.flashOpacity(t, 0.5, { width: 0.3, peak: 0.6 }), `wide ${t}`);
  }
});

test("an immersive session halves the peak: the same time gives half the opacity", () => {
  assert.equal(local.flashPeak(0.85, false), 0.85);
  assert.equal(local.flashPeak(0.85, true), 0.425);
  assert.equal(local.flashAlpha(0.5, 0.5, { immersive: true }), 0.425);
  assert.equal(local.flashAlpha(0.5, 0.5), 0.85);
});

test("the component is one plane whose opacity is the flash, nothing under reduced motion or between peaks", () => {
  assert.match(component, /import \{ SpatialSessionContext \} from "\.\.\/layer"/);
  assert.match(component, /const immersive = React\.useContext\(SpatialSessionContext\)/);
  assert.match(component, /if \(reduced \|\| alpha <= 0\.01\) return null;/);
  assert.match(component, /<SpatialUnlitMaterial color=\{colour\} opacity=\{alpha\} depthWrite=\{false\} \/>/);
  assert.match(component, /<planeGeometry args=\{\[frame\.width \* frame\.unit, frame\.height \* frame\.unit\]\} \/>/);
});

test("the component writes no colour literal and exports one name", () => {
  assert.doesNotMatch(component, /#[0-9a-fA-F]{3,8}\b|rgba?\(|getContext\(|linear-gradient|radial-gradient/);
  assert.deepEqual(component.match(/export \{[^}]*\};/g), ["export { SpatialScreenFlash };"]);
});
