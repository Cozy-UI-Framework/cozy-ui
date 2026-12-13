// Unit tests for the Paper grain and motion constants (src/paper/grain.ts). Pure checks only: no canvas.
// Painting needs a canvas, so it is covered by the Opus screenshots (see the Paper brief), not here.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { MOTION, Paper, Pencil, paintPencil, paintWaxTile, motionFrame } from "../src/paper/grain.ts";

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
