// The outlines of Goozz Spatial faces: the corners a CSS border-radius draws, in the path its texture is painted
// along (geometry.ts) and in the shape a surface extrudes (shapes.ts, read through three). Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { pathRoundedRect } from "../src/spatial/geometry.ts";
// What three makes of an outline (shapes.ts) is read through three. Where three is not installed (the PR workflow
// runs the tests without node_modules) the test that reads it says so and is skipped; the rest still run.
const shapes = await import("three")
  .then(() => import("../src/spatial/shapes.ts"))
  .catch(() => null);
const skip = shapes ? false : "three is not installed: " + "the shapes a surface extrudes cannot be built.";


/** A canvas context that only records the path it is asked to trace. */
function tracing() {
  const calls = [];
  const ctx = {
    calls,
    moveTo: (...args) => calls.push(["moveTo", ...args]),
    lineTo: (...args) => calls.push(["lineTo", ...args]),
    arcTo: (...args) => calls.push(["arcTo", ...args]),
    closePath: () => calls.push(["closePath"]),
  };
  return { ctx, calls };
};

test("a face's corners are circular arcs, as a CSS border-radius rounds them: every point of the outline is on an edge or on a corner's circle", { skip }, () => {
  const { createFaceShape, createRoundedRectShape, createRingShape } = shapes;
  // The bug this holds: the corners were quadratic curves, which hug the corner closer than a circle does. A
  // border's inner edge came out squarer than the 2D kit's, by half a pixel on a button and more on a pill.
  const [width, height, radius] = [0.384, 0.192, 0.045];
  const hw = width / 2;
  const hh = height / 2;
  for (const shape of [createRoundedRectShape(width, height, radius), createFaceShape("rect", width, height, radius)]) {
    const centres = [
      [hw - radius, hh - radius],
      [-hw + radius, hh - radius],
      [-hw + radius, -hh + radius],
      [hw - radius, -hh + radius],
    ];
    const points = shape.getPoints(64);
    assert.ok(points.length > 40);
    for (const point of points) {
      const onEdge = (Math.abs(Math.abs(point.x) - hw) < 1e-9 && Math.abs(point.y) <= hh - radius + 1e-9) || (Math.abs(Math.abs(point.y) - hh) < 1e-9 && Math.abs(point.x) <= hw - radius + 1e-9);
      const onCircle = centres.some(([cx, cy]) => Math.abs(Math.hypot(point.x - cx, point.y - cy) - radius) < 1e-6);
      assert.ok(onEdge || onCircle, `a point off the outline: ${point.x}, ${point.y}`);
    }
    // The middle of the top-right corner stands a radius from the corner's centre, on the diagonal: a quadratic
    // corner with the same legs stands 0.71 of it.
    const middle = points.filter((p) => p.x > hw - radius && p.y > hh - radius).reduce((best, p) => (p.x + p.y > best.x + best.y ? p : best));
    const [cx, cy] = centres[0];
    assert.ok(Math.abs(Math.hypot(middle.x - cx, middle.y - cy) - radius) < 1e-6);
    assert.ok(Math.abs(Math.atan2(middle.y - cy, middle.x - cx) - Math.PI / 4) < 0.04, "the corner is sampled about its middle");
  }
  // A radius past a side's half is a capsule, and none at all is a rectangle.
  assert.equal(createRoundedRectShape(0.3, 0.1, 0.2).getPoints(8).length, createRoundedRectShape(0.3, 0.1, 0.05).getPoints(8).length);
  assert.ok(createRoundedRectShape(0.3, 0.1, 0).getPoints(8).every((p) => Math.abs(Math.abs(p.x) - 0.15) < 1e-9 || Math.abs(Math.abs(p.y) - 0.05) < 1e-9));
  // A ring's hole is the same outline, nearer in.
  const ring = createRingShape("rect", width, height, radius, 0, 0.003);
  assert.equal(ring.holes.length, 1);
  assert.ok(ring.holes[0].getPoints(64).every((p) => Math.abs(p.x) <= hw + 1e-9 && Math.abs(p.y) <= hh + 1e-9), "the hole lies inside the outline");
});

test("the path a face's texture is painted along has the same corners, tangent arcs, and clamps the radius as the shape does", () => {
  const { ctx, calls } = tracing();
  pathRoundedRect(ctx, 10, 20, 100, 50, 12);
  assert.deepEqual(calls, [
    ["moveTo", 22, 20],
    ["lineTo", 98, 20],
    ["arcTo", 110, 20, 110, 32, 12],
    ["lineTo", 110, 58],
    ["arcTo", 110, 70, 98, 70, 12],
    ["lineTo", 22, 70],
    ["arcTo", 10, 70, 10, 58, 12],
    ["lineTo", 10, 32],
    ["arcTo", 10, 20, 22, 20, 12],
    ["closePath"],
  ]);
  // A radius past half the short side makes a capsule: the arcs' radii stop at half of it, and the straight runs
  // along it are still asked for, at no length.
  calls.length = 0;
  pathRoundedRect(ctx, 0, 0, 100, 50, 40);
  assert.deepEqual(
    calls.filter((call) => call[0] === "arcTo").map((call) => call[5]),
    [25, 25, 25, 25],
  );
  assert.deepEqual(
    calls.filter((call) => call[0] === "lineTo"),
    [
      ["lineTo", 75, 0],
      ["lineTo", 100, 25],
      ["lineTo", 25, 50],
      ["lineTo", 0, 25],
    ],
  );
});
