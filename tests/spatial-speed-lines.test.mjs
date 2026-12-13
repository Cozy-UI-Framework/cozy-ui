// The speed lines: the rule words of .gz-speed-lines (components.css 336-337) held to the stylesheet; the line geometry
// and the 2D defaults held to src/lib/particles.ts and src/components/ui/speed-lines.tsx; the component's wiring by source.
// Run: node --import ./tests/resolve-ts.mjs --test tests/spatial-speed-lines.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { plastic } from "./kit-css.mjs";
import * as lib from "../src/lib/particles.ts";
import * as local from "../src/spatial/speed-lines-state.ts";

const component = readFileSync(new URL("../src/spatial/components/spatial-speed-lines.tsx", import.meta.url), "utf8");
const twoD = readFileSync(new URL("../src/components/ui/speed-lines.tsx", import.meta.url), "utf8");

test("the rule is the stylesheet's: the colour, and the fill of its polygons and rects", () => {
  plastic.declares(".gz-speed-lines", "color: color-mix(in srgb, var(--gz-surface-top) 55%, transparent)");
  plastic.declares(".gz-speed-lines polygon", "fill: currentColor");
  plastic.declares(".gz-speed-lines rect", "fill: currentColor");
  assert.equal(local.SPEED_LINES_COLOR, "color-mix(in srgb, var(--gz-surface-top) 55%, transparent)");
  assert.equal(local.SPEED_LINES_VIEW, 100, "the 2D viewBox");
});

test("the 2D defaults are the component's: 64 radial lines and 26 streaks", () => {
  assert.deepEqual({ ...local.SPEED_LINES_DEFAULT }, { radial: 64, streak: 26 });
  assert.match(twoD, /count \?\? 64/);
  assert.match(twoD, /count \?\? 26/);
});

test("the line geometry is the particle helpers' copy, for every line of a sweep", () => {
  for (const t of [0, 0.37, 1.5, 3.2]) {
    for (const count of [1, 8, 64]) {
      assert.deepEqual(local.speedLinesRadial(count, t, 1.3), lib.speedLinesRadial(count, t, 1.3), `radial ${count} at ${t}`);
      assert.deepEqual(local.speedLinesStreak(count, t), lib.speedLinesStreak(count, t), `streak ${count} at ${t}`);
    }
  }
  for (let i = 0; i < 40; i++) assert.equal(local.hash01(i, 3), lib.hash01(i, 3), `hash ${i}`);
});

test("the time is rounded down to the repaint step, and starts at the moment's start", () => {
  assert.equal(local.speedLinesTime(1.234, 0), Math.floor(1.234 * 30) / 30);
  assert.equal(local.speedLinesTime(2.5, 2.5), 0, "at the start");
  assert.equal(local.speedLinesTime(2.5, 2.0), Math.floor(0.5 * 30) / 30);
});

test("the component draws one plane of the lines in the read colour, on the moment layer", () => {
  assert.match(component, /import \{ SpatialPaint \} from "\.\.\/paint-plane"/);
  assert.match(component, /<SpatialPaint size=\{\{ width: frame\.width, height: frame\.height \}\} unit=\{frame\.unit\} paint=\{paint\} \/>/);
  assert.match(component, /const colour = cssColorText\(color \?\? SPEED_LINES_COLOR, read\)/);
  assert.match(component, /return inLayer \? piece : <SpatialMomentLayer material=\{material\}>\{piece\}<\/SpatialMomentLayer>;/, "stands its own layer when used alone");
  assert.match(component, /time=\{speedLinesTime\(moment\.t, moment\.at\)\}/);
});

test("the component writes no colour literal and exports one name", () => {
  assert.doesNotMatch(component, /#[0-9a-fA-F]{3,8}\b|rgba?\(|getContext\(|linear-gradient|radial-gradient/);
  assert.deepEqual(component.match(/export \{[^}]*\};/g), ["export { SpatialSpeedLines };"]);
});
