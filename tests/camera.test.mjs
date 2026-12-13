// The camera arithmetic of parallax scenes is pure: the same time gives the same camera, the same layer transform and
// the same ragged tear, with no random number at draw time. Dependency-free.
// Run: node --import ./tests/resolve-ts.mjs --test tests/camera.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  STAGE, WIDE, camAt, camFrame, camKick, camLength, camMix, camShake, camera, handheld, layerStyle, layerSvgTransform, layerView,
  seeded, tearClipPath, tearEdge, tearEdgeAt, tearFade, tearOutgoing, tearProgress, tiltOf,
} from "../src/lib/camera.ts";

const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} is not near ${b}`);

const KEYS = [
  { at: 0, cam: { x: 500, y: 500, z: 1 } },
  { at: 2, cam: { x: 300, y: 400, z: 4, roll: 3 } },
  { at: 4, cam: { x: 800, y: 600, z: 2 }, cut: true },
  { at: 6, cam: { x: 800, y: 600, z: 1 }, ease: "linear" },
];

test("camera fills in what a camera leaves out and never lets the zoom reach zero", () => {
  assert.deepEqual(camera({ x: 1, y: 2, z: 3 }), { x: 1, y: 2, z: 3, rx: 0, ry: 0, roll: 0 });
  assert.ok(camera({ x: 0, y: 0, z: 0 }).z > 0);
  assert.deepEqual(camAt(5, []), WIDE);
});

test("a path holds its first key before it and its last after, and eases between keys", () => {
  assert.deepEqual(camAt(-3, KEYS), camera(KEYS[0].cam));
  assert.deepEqual(camAt(99, KEYS), camera(KEYS[3].cam));
  const mid = camAt(1, KEYS); // inOut is 0.5 halfway
  near(mid.x, 400);
  near(mid.y, 450);
  near(mid.roll, 1.5);
  assert.equal(camAt(0, KEYS).z, 1);
});

test("zoom is eased in log space, so halfway between 1x and 4x is 2x", () => {
  near(camAt(1, KEYS).z, 2);
  near(camMix({ x: 0, y: 0, z: 1 }, { x: 0, y: 0, z: 9 }, 0.5).z, 3);
});

test("a cut holds the earlier camera until its time and then jumps", () => {
  assert.deepEqual(camAt(3.999, KEYS), camera(KEYS[1].cam));
  assert.deepEqual(camAt(4, KEYS), camera(KEYS[2].cam));
  assert.deepEqual(camAt(4.001, KEYS).x, camAt(4.001, KEYS).x);
  near(camAt(5, KEYS).z, Math.sqrt(2)); // linear, log space, halfway from 2x to 1x
});

test("each ease shapes only the segment that ends at its key", () => {
  const keys = [{ at: 0, cam: { x: 0, y: 0, z: 1 } }, { at: 1, cam: { x: 100, y: 0, z: 1 }, ease: "out" }];
  near(camAt(0.5, keys).x, 100 * (1 - 0.5 ** 3));
  keys[1].ease = "in";
  near(camAt(0.5, keys).x, 25);
  keys[1].ease = "linear";
  near(camAt(0.5, keys).x, 50);
});

test("keys must be sorted by time, and a path is as long as its last key", () => {
  assert.throws(() => camAt(0, [{ at: 2, cam: WIDE }, { at: 1, cam: WIDE }]));
  assert.equal(camLength(KEYS), 6);
  assert.equal(camLength([]), 0);
});

test("a kick starts at its peak, falls away linearly and ends", () => {
  assert.equal(camKick(0.9, 1), 0);
  assert.equal(camKick(1, 1), 10);
  near(camKick(1.35, 1), 5);
  assert.equal(camKick(1.7, 1), 0);
  assert.equal(camKick(1, 1, 4, 2), 4);
  near(camShake(1, [{ at: 1, amount: 3 }, { at: 1, amount: 4 }]), 7);
  assert.equal(camShake(5, []), 0);
});

test("hand-held drift is deterministic, small, and a locked camera does not move", () => {
  const a = handheld(WIDE, 3.2);
  assert.deepEqual(a, handheld(WIDE, 3.2));
  assert.notDeepEqual(a, handheld(WIDE, 3.3));
  assert.notDeepEqual(a, handheld(WIDE, 3.2, { seed: 1 }));
  assert.ok(Math.abs(a.x - 500) < 10 && Math.abs(a.y - 500) < 10 && Math.abs(a.roll) < 1);
  assert.deepEqual(handheld(WIDE, 3.2, { amount: 0 }), WIDE);
  const shaken = handheld(WIDE, 3.2, { amount: 0, shake: 20 });
  assert.ok(Math.abs(shaken.x - 500) > 0 || Math.abs(shaken.y - 500) > 0);
});

test("camFrame is the keyed camera untouched without drift or kicks, and shakes it with them", () => {
  assert.deepEqual(camFrame(1, KEYS), camAt(1, KEYS));
  assert.deepEqual(camFrame(1, KEYS, { handheld: 1 }), handheld(camAt(1, KEYS), 1, { amount: 1 }));
  assert.notDeepEqual(camFrame(1, KEYS, { kicks: [{ at: 1, amount: 30 }] }), camAt(1, KEYS));
  assert.deepEqual(camFrame(2, KEYS, { kicks: [{ at: 1, amount: 30 }] }), camAt(2, KEYS)); // the kick is over
});

test("a layer at depth 1 follows the camera, a far one less, a near one more", () => {
  const cam = { x: 700, y: 500, z: 2, roll: 4 };
  const one = layerView(cam, 1);
  assert.deepEqual([one.scale, one.x, one.y, one.roll], [2, 700, 500, 4]);
  const far = layerView(cam, 0.5);
  near(far.scale, Math.sqrt(2));
  near(far.x, 600);
  near(far.roll, 2);
  const near1 = layerView(cam, 2);
  assert.equal(near1.scale, 4);
  assert.equal(near1.x, 900);
  assert.equal(near1.roll, 4, "a layer rolls with the camera, never more");
  assert.deepEqual(layerView(cam, 0), { scale: 1, x: 500, y: 500, roll: 0 });
});

test("the at-rest camera leaves every layer exactly where it is drawn", () => {
  for (const depth of [0.3, 1, 2.4]) {
    assert.deepEqual(layerStyle(WIDE, depth), { translate: "0.000% 0.000%", rotate: "0.000deg", scale: "1.0000" });
  }
});

test("a layer's CSS properties agree with its SVG transform: the same stage point lands in the same place", () => {
  const cam = { x: 620, y: 410, z: 1.8, roll: 5 };
  for (const depth of [0.45, 1, 1.7]) {
    const v = layerView(cam, depth);
    const a = (v.roll * Math.PI) / 180;
    // Through the SVG transform: centre + R * s * (p - focus).
    const p = [250, 730];
    const svg = [500 + v.scale * (Math.cos(a) * (p[0] - v.x) - Math.sin(a) * (p[1] - v.y)), 500 + v.scale * (Math.sin(a) * (p[0] - v.x) + Math.cos(a) * (p[1] - v.y))];
    // Through the CSS properties: origin at the centre, translate then rotate then scale.
    const css = layerStyle(cam, depth);
    const [tx, ty] = css.translate.split(" ").map((s) => (parseFloat(s) * STAGE) / 100);
    const s = parseFloat(css.scale);
    const r = (parseFloat(css.rotate) * Math.PI) / 180;
    const q = [p[0] - 500, p[1] - 500];
    const out = [500 + tx + s * (Math.cos(r) * q[0] - Math.sin(r) * q[1]), 500 + ty + s * (Math.sin(r) * q[0] + Math.cos(r) * q[1])];
    near(out[0], svg[0], 0.05);
    near(out[1], svg[1], 0.05);
  }
  assert.match(layerSvgTransform(cam, 1), /^translate\(500 500\) rotate\(5\.000\) scale\(1\.8000\) translate\(-620\.00 -410\.00\)$/);
});

test("the tilt scales with strength and the cover grows with it", () => {
  assert.deepEqual(tiltOf(WIDE), { rx: 0, ry: 0, cover: 1 });
  const t = tiltOf({ x: 500, y: 500, z: 1, rx: 5, ry: -3 }, 2);
  assert.equal(t.rx, 10);
  assert.equal(t.ry, -6);
  near(t.cover, 1 + 16 * 0.012);
});

test("the seeded generator repeats for a seed and differs between seeds", () => {
  const a = seeded(5);
  const b = seeded(5);
  const run = [a(), a(), a()];
  assert.deepEqual(run, [b(), b(), b()]);
  assert.ok(run.every((n) => n >= 0 && n < 1));
  assert.notDeepEqual(run, [seeded(6)(), 0, 0].slice(0, 1).concat(run.slice(1)));
});

test("a tear edge is ragged, fixed by its seed, and keeps its shape while it travels", () => {
  const a = tearEdge(0.5, { seed: 3 });
  assert.deepEqual(a, tearEdge(0.5, { seed: 3 }));
  assert.notDeepEqual(a, tearEdge(0.5, { seed: 4 }));
  assert.equal(a.length, 31, "steps + 3 points: one beyond each end");
  // the same jitter at another progress: every point moves by the same distance along the travel axis
  const b = tearEdge(0.75, { seed: 3 });
  a.forEach((p, i) => {
    near(b[i][0] - p[0], tearEdgeAt(0.75) - tearEdgeAt(0.5), 1e-9);
    assert.equal(b[i][1], p[1]);
  });
  // it is not a straight line
  assert.ok(new Set(a.map((p) => p[0].toFixed(3))).size > 10);
});

test("the edge starts 8% outside the box and ends 8% past the other side", () => {
  assert.equal(tearEdgeAt(0), -8);
  assert.equal(tearEdgeAt(1), 108);
  assert.equal(tearEdgeAt(-1), -8);
  assert.equal(tearEdgeAt(9), 108);
  assert.ok(tearEdge(0).every(([x]) => x < 0), "before the tear the whole edge is off the box");
  assert.ok(tearEdge(1).every(([x]) => x > 100), "after it the whole edge is past the box");
});

test("the outgoing polygon keeps the far side, whichever way the tear travels", () => {
  const dirs = { right: ([x]) => x > 50, left: ([x]) => x < 50, down: ([, y]) => y > 50, up: ([, y]) => y < 50 };
  for (const [direction, far] of Object.entries(dirs)) {
    const poly = tearOutgoing(tearEdge(0.5, { direction }), direction);
    assert.ok(far(poly[0]) && far(poly[poly.length - 1]), `${direction}: the corners are on the far side`);
    const edge = tearEdge(0.5, { direction });
    const mean = edge.reduce((s, p) => s + (direction === "right" || direction === "left" ? p[0] : p[1]), 0) / edge.length;
    near(direction === "right" || direction === "down" ? mean : 100 - mean, 50, 3);
  }
});

test("the clip path is a CSS polygon of percentages", () => {
  const clip = tearClipPath(tearEdge(0.4), "right");
  assert.match(clip, /^polygon\((-?\d+(\.\d+)?% -?\d+(\.\d+)?%(, )?)+\)$/);
  assert.equal(clip.split(",").length, 33);
});

test("tear progress is 0 before, 1 after, and a fade runs from the scene to the next", () => {
  assert.equal(tearProgress(0.9, 1, 0.6), 0);
  near(tearProgress(1.3, 1, 0.6), 0.5);
  assert.equal(tearProgress(2, 1, 0.6), 1);
  assert.equal(tearFade(0), 1);
  assert.equal(tearFade(1), 0);
  near(tearFade(0.5), 0.5);
});
