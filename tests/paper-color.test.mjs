// Unit tests for the Paper colour helpers (src/paper/color.ts): seeded noise, mixing, parsing, HSL jitter.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { clamp, css, jitterColor, mix, PAPER, rng, shade } from "../src/paper/color.ts";

test("rng is deterministic per seed and stays in [0, 1)", () => {
  const a = rng(5), b = rng(5), c = rng(6);
  const sa = Array.from({ length: 50 }, a), sb = Array.from({ length: 50 }, b), sc = Array.from({ length: 50 }, c);
  assert.deepEqual(sa, sb);
  assert.notDeepEqual(sa, sc);
  for (const v of sa) assert.ok(v >= 0 && v < 1, `out of range: ${v}`);
});

test("clamp limits to the range", () => {
  assert.equal(clamp(5, 0, 1), 1);
  assert.equal(clamp(-3, 0, 1), 0);
  assert.equal(clamp(0.25, 0, 1), 0.25);
  assert.equal(clamp(300, 0, 255), 255);
});

test("mix and shade hit their endpoints", () => {
  const a = [10, 20, 30], b = [200, 100, 50];
  assert.deepEqual(mix(a, b, 0), a);
  assert.deepEqual(mix(a, b, 1), b);
  assert.deepEqual(shade(a, 0), a);
  assert.deepEqual(shade(a, 1), [255, 255, 255]);
  // a negative shade moves toward the dark ink, never past it
  const dark = shade(a, -1);
  assert.deepEqual(dark, [40, 12, 24]);
});

test("css() formats an RGB colour with an alpha", () => {
  assert.equal(css([10, 20, 30]), "rgba(10,20,30,1)");
  assert.equal(css([10, 20, 30], 0.5), "rgba(10,20,30,0.5)");
});

test("jitterColor with no change returns the colour", () => {
  for (const c of [PAPER, [200, 60, 90], [30, 30, 30]]) {
    const j = jitterColor(c, 0, 0, 0);
    for (let k = 0; k < 3; k++) assert.ok(Math.abs(j[k] - c[k]) < 0.5, `channel ${k}: ${j[k]} vs ${c[k]}`);
  }
});

test("jitterColor clamps lightness and saturation", () => {
  const j = jitterColor([200, 60, 90], 0, 0, 5);
  for (const v of j) assert.ok(v >= 0 && v <= 255);
});
