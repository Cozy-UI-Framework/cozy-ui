// The wiring of the moment layer (src/spatial/moment.tsx) by its source text, as spatial-icon.test.mjs holds its
// component: the clock takes the piece's own time, else the nearest SpatialClock, else the live clock; reduced motion
// shows at + rest; the layer stands in front of the camera at the distance the view-anchored layers use and gives
// its pieces the view's size in design px. Plus the section list the moments are sorted under.
// Run: node --import ./tests/resolve-ts.mjs --test tests/spatial-moment.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SPATIAL_SECTION_ORDER } from "../src/docs/entries/spatial/sections.ts";

const source = readFileSync(new URL("../src/spatial/moment.tsx", import.meta.url), "utf8");
const body = source.slice(source.indexOf("export type SpatialMomentOptions"));

test("the moment clock takes its time from useSpatialTime, with at + rest as the settled state", () => {
  assert.match(source, /import \{ useSpatialTime \} from "\.\/clock"/);
  assert.match(body, /useSpatialTime\(undefined, \{ rest: at \+ rest \}\)/, "reduced motion with no clock shows at + rest");
  assert.match(body, /reduced: prefersReducedMotion\(\) && !frame/, "reduced is true only when the settled state is the one shown");
});

test("a clock-driven moment is recognised by the sensed time, NaN meaning no clock", () => {
  assert.match(body, /useSpatialTime\(undefined, \{ rest: Number\.NaN, active: false \}\)/);
  assert.match(body, /const frame = !Number\.isNaN\(sensed\)/);
});

test("the changed-at hook is the 2D useChangedAt: the frame's given time, else a live one", () => {
  assert.match(body, /export function useSpatialChangedAt\(value: unknown, \{ t, frame, given, initial \}/);
  assert.match(body, /return frame \? given : live;/);
  assert.match(body, /if \(previous\.current !== value\) \{[\s\S]*setLive\(t\);/);
});

test("the layer stands at the view-anchored distance and sizes its frame from the projection, in design px", () => {
  assert.match(source, /import \{ SPATIAL_LAYER_DISTANCE \} from "\.\/layer-rule"/);
  assert.match(body, /distance = SPATIAL_LAYER_DISTANCE/);
  assert.match(body, /const unit = px\(1\) \* scale;/, "one design px is the theme's px, times the layer's scale");
  assert.match(body, /\(2 \* distance\) \/ projection\[0\] \/ unit/, "the frame width is the view's width at that distance");
  assert.match(body, /setFrame\(\{ width, height, u: width \/ 100, unit \}\)/, "--gz-moment-u is 1% of the view's width");
});

test("the layer is put down in the world once in a WebXR session, as a view-anchored layer is", () => {
  assert.match(body, /const inSession = React\.useContext\(SpatialSessionContext\)/);
  assert.match(body, /if \(!inSession \|\| !putDown\.current\)/);
});

test("the placed group keeps the matrix the layer composes: it is not rebuilt from its parent", () => {
  assert.match(source, /matrixAutoUpdate=\{false\} matrixWorldAutoUpdate=\{false\}/);
});

test("the component writes no colour literal and its module stays under 200 lines", () => {
  assert.doesNotMatch(source, /#[0-9a-fA-F]{3,8}\b|rgba?\(/);
  assert.ok(source.split("\n").length < 200, `moment.tsx is ${source.split("\n").length} lines`);
});

test("Motion & video sits in the section order after Navigation, as the 2D sidebar has it", () => {
  const order = [...SPATIAL_SECTION_ORDER];
  const at = order.indexOf("Motion & video");
  assert.ok(at > -1, "section listed");
  assert.equal(order[at - 1], "Navigation");
  assert.equal(order[at + 1], "Game kit");
});
