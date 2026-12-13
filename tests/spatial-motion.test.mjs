// Unit tests for Goozz Spatial easing: CSS cubic-bezier() solved the way the browser solves it.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { easeProgress, solveBezier } from "../src/spatial/motion.ts";
import { SPATIAL_TOKEN_DEFAULTS } from "../src/spatial/tokens.ts";

test("a linear curve is the identity, clamped outside 0..1", () => {
  for (const x of [0, 0.1, 0.25, 0.5, 0.75, 0.9, 1]) assert.ok(Math.abs(solveBezier(x, [0, 0, 1, 1]) - x) < 1e-6, `x=${x}`);
  assert.equal(solveBezier(-1, [0, 0, 1, 1]), 0);
  assert.equal(solveBezier(2, [0, 0, 1, 1]), 1);
});

test("solveBezier inverts x(t) exactly on the kit's ease curves", () => {
  const bezier = (x1, y1, x2, y2, t) => 3 * (1 - t) * (1 - t) * t * y1 + 3 * (1 - t) * t * t * y2 + t * t * t;
  const timeOf = (x1, x2, t) => 3 * (1 - t) * (1 - t) * t * x1 + 3 * (1 - t) * t * t * x2 + t * t * t;
  for (const curve of [SPATIAL_TOKEN_DEFAULTS.motion.easeOut, SPATIAL_TOKEN_DEFAULTS.motion.easeBounce, SPATIAL_TOKEN_DEFAULTS.motion.easeSpring, [1, 0, 0, 1]]) {
    for (const t of [0.05, 0.2, 0.35, 0.5, 0.65, 0.8, 0.95]) {
      const x = timeOf(curve[0], curve[2], t);
      const y = bezier(curve[0], curve[1], curve[2], curve[3], t);
      assert.ok(Math.abs(solveBezier(x, curve) - y) < 1e-5, `t=${t} on ${curve}: ${solveBezier(x, curve)} vs ${y}`);
    }
    assert.ok(Math.abs(solveBezier(1, curve) - 1) < 1e-9);
    assert.equal(solveBezier(0, curve), 0);
  }
});

test("ease-out leads the clock, ease-bounce overshoots and settles on 1, flat-spot curves still resolve", () => {
  const { easeOut, easeBounce } = SPATIAL_TOKEN_DEFAULTS.motion;
  assert.ok(solveBezier(0.5, easeOut) > 0.85, `ease-out at half time: ${solveBezier(0.5, easeOut)}`);
  let previous = -1;
  for (let x = 0; x <= 1.0001; x += 0.02) {
    const y = solveBezier(x, easeOut);
    assert.ok(y >= previous - 1e-9, "ease-out never moves backwards");
    previous = y;
  }
  let peak = 0;
  for (let x = 0; x <= 1.0001; x += 0.005) peak = Math.max(peak, solveBezier(x, easeBounce));
  assert.ok(peak > 1.05 && peak < 1.2, `ease-bounce overshoots to ${peak}`);
  // x1 = x2 = 1 leaves x(t) with a gentle slope at the start, where Newton converges slowly: bisection finishes it.
  // On [1, 0, 1, 1] the curve is x(t) = 3t - 3t^2 + t^3 and y(t) = 3t^2 - 2t^3.
  for (const t of [0.02, 0.1, 0.5, 0.9]) {
    const x = 3 * t - 3 * t * t + t * t * t;
    const y = 3 * t * t - 2 * t * t * t;
    assert.ok(Math.abs(solveBezier(x, [1, 0, 1, 1]) - y) < 1e-5, `t=${t}`);
  }
});

test("easeProgress maps elapsed time onto a duration and snaps when the duration is zero", () => {
  const { easeOut } = SPATIAL_TOKEN_DEFAULTS.motion;
  assert.equal(easeProgress(0, 140, easeOut), 0);
  assert.equal(easeProgress(70, 140, easeOut), solveBezier(0.5, easeOut));
  assert.equal(easeProgress(140, 140, easeOut), 1);
  assert.equal(easeProgress(999, 140, easeOut), 1);
  assert.equal(easeProgress(0, 0, easeOut), 1);
});
