// Painting a face as CSS would paint its background (paint.ts) and the flat face an image is laid on (shapes.ts):
// the repeating gradients of the kit, striped as their rules stripe them, and a face whose UVs put an image where
// a CSS background-size and background-position put it. Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { paintRepeatingGradient } from "../src/spatial/paint.ts";
// What three makes of an outline (shapes.ts) is read through three. Where three is not installed (the PR workflow
// runs the tests without node_modules) the test that reads it says so and is skipped; the rest still run.
const shapes = await import("three")
  .then(() => import("../src/spatial/shapes.ts"))
  .catch(() => null);
const skip = shapes ? false : "three is not installed: " + "the face a UV is read from cannot be built.";


/** A canvas context that records the one gradient it is asked for, with every stop put on it. */
function recorder() {
  const calls = [];
  const ctx = {
    calls,
    createLinearGradient(x0, y0, x1, y1) {
      const gradient = { x0, y0, x1, y1, stops: [] };
      gradient.addColorStop = (at, color) => gradient.stops.push([at, color]);
      calls.push(gradient);
      return gradient;
    },
    fillRect(...args) {
      calls.push({ filled: args });
    },
    set fillStyle(value) {
      calls.push({ style: value });
    },
  };
  return { ctx, gradient: () => calls.find((call) => "stops" in call) };
};

/** The colour the stops give at a share of the gradient line, read the way a canvas reads them (straight alpha). */
function colourAt(stops, at) {
  const rgba = (color) => {
    const m = color.match(/^rgba?\(\s*([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\s*\)$/);
    return m ? [Number(m[1]), Number(m[2]), Number(m[3]), m[4] === undefined ? 1 : Number(m[4])] : null;
  };
  const before = [...stops].reverse().find(([at0]) => at0 <= at) ?? stops[0];
  const after = stops.find(([at0]) => at0 >= at) ?? stops[stops.length - 1];
  const a = rgba(before[1]);
  const b = rgba(after[1]);
  const share = after[0] === before[0] ? 0 : (at - before[0]) / (after[0] - before[0]);
  return a && b ? a.map((v, i) => v + (b[i] - v) * share) : null;
}

const STRIPES = [
  { at: 0, color: "rgba(255, 255, 255, 0)" },
  { at: 8, color: "rgba(255, 255, 255, 0)" },
  { at: 8, color: "rgba(255, 255, 255, 0.18)" },
  { at: 16, color: "rgba(255, 255, 255, 0.18)" },
];
const CLEAR = [255, 255, 255, 0];
const STRIPE = [255, 255, 255, 0.18];
const same = (actual, expected, what) => assert.ok(actual && actual.every((v, i) => Math.abs(v - expected[i]) < 1e-9), `${what}: ${actual}`);

test("a repeating gradient stripes the way the kit's rule does: .gz-progress__fill's -45deg bands, 8px clear and 8px white", () => {
  // One tile of it, 22.63px square in design px, painted 109 canvas px wide: the canvas shares of the line.
  const { ctx, gradient } = recorder();
  const tile = 109;
  assert.equal(paintRepeatingGradient(ctx, STRIPES, -45, { x: 0, y: 0, w: tile, h: tile }), true);
  const made = gradient();
  assert.ok(made, "one gradient was asked for");
  assert.deepEqual(ctx.calls.at(-1).filled, [0, 0, tile, tile], "and the box was filled with it");
  // -45deg runs from the bottom-right corner to the top-left one, one round further on each side.
  const side = tile * Math.SQRT1_2;
  const reach = 2 * side + 32;
  const near = (actual, expected, what) => assert.ok(Math.abs(actual - expected) < 1e-9, `${what}: ${actual} is not ${expected}`);
  near(made.x0 - made.x1, side * Math.SQRT2 * 0 + (Math.SQRT1_2 * reach), "runs toward the top left");
  near(made.y0, tile / 2 + Math.SQRT1_2 * (reach / 2), "from the bottom");
  near(made.y1, tile / 2 - Math.SQRT1_2 * (reach / 2), "to the top");
  near(made.x0, tile / 2 + Math.SQRT1_2 * (reach / 2), "from the right");
  near(made.x1, tile / 2 - Math.SQRT1_2 * (reach / 2), "to the left");

  // What the line shows at a point so many px from where the box's own line starts: the round starts there.
  const at = (px) => (px + 16 + side) / reach;
  same(colourAt(made.stops, at(4)), CLEAR, "4px in: clear");
  same(colourAt(made.stops, at(12)), STRIPE, "12px in: white");
  same(colourAt(made.stops, at(20)), CLEAR, "the round comes round: 20px in is clear");
  same(colourAt(made.stops, at(28)), STRIPE, "and 28px in is white");
  same(colourAt(made.stops, at(2 * side - 4)), STRIPE, "4px before the far corner: white");
  // The rounds run back from the start of the line too: 4px before it is 12px into the round before.
  same(colourAt(made.stops, at(-4)), STRIPE, "4px before the start: white");
  same(colourAt(made.stops, at(-12)), CLEAR, "12px before the start: clear");
});

test("a repeating gradient over a box lays its rounds from where the box's gradient line starts, as the 2D rule does", () => {
  // .gz-plot-something's hatch and the scanlines of the kit: 180deg, 4px dark and 7px clear, round of 11px.
  const { ctx, gradient } = recorder();
  assert.equal(paintRepeatingGradient(ctx, [{ at: 0, color: "rgba(0, 0, 0, 0.28)" }, { at: 4, color: "rgba(0, 0, 0, 0.28)" }, { at: 4, color: "rgba(0, 0, 0, 0)" }, { at: 11, color: "rgba(0, 0, 0, 0)" }], 180, { x: 20, y: 30, w: 200, h: 50 }), true);
  const made = gradient();
  // Straight down: x does not move, and the line reaches one round past the box on each side.
  assert.deepEqual([made.x0, made.x1], [120, 120]);
  const near = (actual, expected, what) => assert.ok(Math.abs(actual - expected) < 1e-9, `${what}: ${actual} is not ${expected}`);
  near(made.y0, 30 - 11, "starts one round above the box");
  near(made.y1, 80 + 11, "and ends one round below it");
  const at = (px) => (px + 11) / 72;
  same(colourAt(made.stops, at(2)), [0, 0, 0, 0.28], "2px down: dark");
  same(colourAt(made.stops, at(7.5)), [0, 0, 0, 0], "7.5px down: clear");
  same(colourAt(made.stops, at(13)), [0, 0, 0, 0.28], "13px down: dark again");
  same(colourAt(made.stops, at(49.5)), [0, 0, 0, 0], "the last half px of the box: clear");
  // What cannot be a gradient fills nothing.
  assert.equal(paintRepeatingGradient(ctx, STRIPES.slice(0, 1), 180, { x: 0, y: 0, w: 10, h: 10 }), false, "one stop is no round");
  assert.equal(paintRepeatingGradient(ctx, STRIPES, 180, { x: 0, y: 0, w: 0, h: 0 }), false, "no box");
});

test("a face built for an image maps it 0..1 across its width and height, whatever its rounded corners", { skip }, () => {
  const { createFaceGeometry } = shapes;
  for (const [width, height, radius] of [[0.6, 0.18, 0.09], [0.2, 0.2, 0.04], [1, 0.3, 0]]) {
    const face = createFaceGeometry("rect", width, height, radius);
    const position = face.getAttribute("position");
    const uv = face.getAttribute("uv");
    assert.equal(uv.count, position.count);
    // Indexed: a vertex once, on both attributes; a square has four, a rounded outline one on every arc step.
    assert.ok(radius > 0 ? uv.count > 8 : uv.count === 4, `vertices of the face: ${uv.count}`);
    for (let i = 0; i < uv.count; i++) {
      // The attribute is 32-bit floats: a vertex sits within that precision of where the image puts it.
      assert.ok(Math.abs(uv.getX(i) - (position.getX(i) / width + 0.5)) < 1e-6 && Math.abs(uv.getY(i) - (position.getY(i) / height + 0.5)) < 1e-6, `vertex ${i}`);
    }
    const us = uv.array.filter((_, i) => i % 2 === 0);
    const vs = uv.array.filter((_, i) => i % 2 === 1);
    assert.ok(Math.abs(Math.min(...us)) < 1e-6 && Math.abs(Math.max(...us) - 1) < 1e-6, `u runs the width: ${Math.min(...us)} to ${Math.max(...us)}`);
    assert.ok(Math.abs(Math.min(...vs)) < 1e-6 && Math.abs(Math.max(...vs) - 1) < 1e-6, `v runs the height: ${Math.min(...vs)} to ${Math.max(...vs)}`);
    face.dispose();
  }
});
