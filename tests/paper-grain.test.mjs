// Unit tests for the Paper grain and motion constants (src/paper/grain.ts). Pure checks only: no canvas.
// Painting needs a canvas, so it is covered by the Opus screenshots (see the Paper brief), not here.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { MOTION, Paper, Pencil, paintPencil, paintWaxTile, motionFrame, rankOrder } from "../src/paper/grain.ts";

test("MOTION: fps is 12 (drawn on twos)", () => {
  assert.equal(MOTION.fps, 12);
});

test("MOTION: the outline finishes before the fill starts", () => {
  assert.ok(MOTION.outline[1] <= MOTION.fill[0], `${MOTION.outline[1]} > ${MOTION.fill[0]}`);
  assert.ok(MOTION.fill[1] <= 1 && MOTION.content[1] === 1);
  assert.ok(MOTION.ramp > 0 && MOTION.ramp < 0.2);
});

test("Paper and Pencil are classes", () => {
  assert.equal(typeof Paper, "function");
  assert.equal(typeof Pencil, "function");
  assert.equal(/^class\b/.test(Function.prototype.toString.call(Paper)), true);
  assert.equal(/^class\b/.test(Function.prototype.toString.call(Pencil)), true);
});

test("paintPencil, paintWaxTile and motionFrame are functions", () => {
  assert.equal(typeof paintPencil, "function");
  assert.equal(typeof paintWaxTile, "function");
  assert.equal(typeof motionFrame, "function");
});

test("paintCrayonTile is gone (dropped in the port)", async () => {
  const mod = await import("../src/paper/grain.ts");
  assert.equal("paintCrayonTile" in mod, false);
});
// canvas needed: covered by Opus screenshots (paintPencil, paintWaxTile, motionFrame output)

test("rankOrder: the same order as a stable comparison sort (ties in index order, -0 equal to 0, negatives first)", () => {
  // the grain's ranking was idx.sort((p, q) => t[p] - t[q]); the radix sort that replaced it must give the same grain, bit for bit
  let seed = 7; const R = () => ((seed = (seed * 1103515245 + 12345) >>> 0) / 4294967296);
  for (let trial = 0; trial < 60; trial++) {
    const n = 1 + Math.floor(R() * 3000), t = new Float32Array(n);
    for (let i = 0; i < n; i++) { const k = R(); t[i] = k < 0.15 ? 0 : k < 0.25 ? -0 : k < 0.5 ? Math.round((R() - 0.5) * 20) : (R() - 0.5) * 1000; }
    const want = new Uint32Array(n); for (let i = 0; i < n; i++) want[i] = i;
    want.sort((p, q) => t[p] - t[q]);
    assert.deepEqual([...rankOrder(t)], [...want], `trial ${trial}`);
  }
});
