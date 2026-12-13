// Goozz Spatial parallax and paper tear held against the 2D camera, the stylesheet, their pages and their demos. The 2D
// camera (src/lib/camera.ts) and its Spatial copy (src/spatial/cam.ts) are one arithmetic; the diorama's rig is the 2D layer
// transform in depth; the torn rim is the rule of .gz-paper-tear. Dependency-free (pages and demos are read as text).
// Run: node --import ./tests/resolve-ts.mjs --test tests/spatial-parallax.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import * as lib from "../src/lib/camera.ts";
import * as local from "../src/spatial/cam.ts";
import { PARALLAX, layerPlacement, parallaxRig } from "../src/spatial/parallax-state.ts";
import { TEAR_EDGE, TEAR_SHEET, tearSheet } from "../src/spatial/paper-tear-state.ts";
import { cssColorText } from "../src/spatial/css.ts";
import { plastic, theme } from "./kit-css.mjs";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const code = (text) => text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} is not near ${b}`);

test("the Spatial camera is the 2D camera: the same file but for its import and one comment", () => {
  const strip = (text) => text.replace(/^\/\/ (Goozz Spatial keeps|This is the Goozz Spatial copy|holds the two).*\n/gm, "").replace(/from "\.\/tim(eline|ing)"/, 'from "./T"');
  assert.equal(strip(source("../src/spatial/cam.ts")), strip(source("../src/lib/camera.ts")));
  assert.deepEqual(Object.keys(local).sort(), Object.keys(lib).sort());
});

test("both cameras draw the same shots, drift, layers and tears", () => {
  const keys = [
    { at: 0, cam: { x: 500, y: 500, z: 1 } },
    { at: 2, cam: { x: 300, y: 400, z: 4, roll: 3, rx: 2 } },
    { at: 3, cam: { x: 800, y: 600, z: 2 }, cut: true },
    { at: 5, cam: { x: 100, y: 100, z: 1 }, ease: "out" },
  ];
  for (const t of [-1, 0, 0.7, 2, 2.999, 3, 4, 9]) {
    assert.deepEqual(local.camAt(t, keys), lib.camAt(t, keys), `camAt ${t}`);
    assert.deepEqual(local.camFrame(t, keys, { handheld: 1, kicks: [{ at: 2, amount: 9 }] }), lib.camFrame(t, keys, { handheld: 1, kicks: [{ at: 2, amount: 9 }] }), `camFrame ${t}`);
    assert.deepEqual(local.layerStyle(local.camAt(t, keys), 0.6), lib.layerStyle(lib.camAt(t, keys), 0.6), `layerStyle ${t}`);
  }
  for (const direction of ["right", "left", "down", "up"]) {
    assert.deepEqual(local.tearEdge(0.4, { seed: 9, direction }), lib.tearEdge(0.4, { seed: 9, direction }), direction);
  }
});

test("the layers stand at real distances and keep the size they are drawn", () => {
  const D = PARALLAX.distance;
  assert.deepEqual(layerPlacement(1), { z: 0, scale: 1 });
  near(layerPlacement(0.5).z, -D);
  near(layerPlacement(0.5).scale, 2);
  assert.ok(layerPlacement(1.8).z > 0 && layerPlacement(1.8).z < D, "a near layer is in front of the focus plane, not past the camera");
  assert.deepEqual(layerPlacement(0), layerPlacement(PARALLAX.minDepth), "a layer at depth 0 is held at the smallest depth");
  // From the camera, a layer's scale over its distance is the focus plane's: it shows at its drawn size.
  for (const d of [0.3, 0.5, 1.4, 1.8]) near(layerPlacement(d).scale / (D - layerPlacement(d).z), 1 / D);
});

test("the at-rest camera is the identity rig, and a pan, zoom and roll move the diorama the way the camera would", () => {
  assert.deepEqual(parallaxRig({ x: 500, y: 500, z: 1 }), { tilt: [0, 0, 0], roll: [0, 0, 0], position: [0, 0, 0] });
  const pan = parallaxRig({ x: 750, y: 500, z: 1 });
  near(pan.position[0], -0.4, 1e-12);
  assert.equal(pan.position[1], 0);
  near(parallaxRig({ x: 500, y: 250, z: 1 }).position[1], -0.225, 1e-12); // the camera looks up, so the diorama moves down
  const zoom = parallaxRig({ x: 500, y: 500, z: 2 });
  near(zoom.position[2], PARALLAX.distance / 2, 1e-12);
  near(parallaxRig({ x: 500, y: 500, z: 1, roll: 10 }).roll[2], (-10 * Math.PI) / 180, 1e-12);
  const t = parallaxRig({ x: 500, y: 500, z: 1, rx: 4, ry: -6 }, { tilt: 2 });
  near(t.tilt[0], (-8 * Math.PI) / 180, 1e-12);
  near(t.tilt[1], (-12 * Math.PI) / 180, 1e-12);
});

test("depth separates layers in 3D as in 2D: a pan moves a nearer layer's image further", () => {
  // Project a layer's centre through the viewer at (0, 0, distance) after the rig moved it by a pan of 100 stage units.
  const D = PARALLAX.distance;
  const rig = parallaxRig({ x: 600, y: 500, z: 1 });
  const shift = (depth) => {
    const { z } = layerPlacement(depth);
    const x = rig.position[0]; // the layer's centre moved by the rig, at its own z (the rig does not change z for a pan)
    return (x * D) / (D - z); // perspective: x on the screen at the focus plane's scale
  };
  assert.ok(Math.abs(shift(1.8)) > Math.abs(shift(1)) && Math.abs(shift(1)) > Math.abs(shift(0.5)) && Math.abs(shift(0.5)) > Math.abs(shift(0.2)));
  near(shift(1), -0.16, 1e-12);
  // 2D: the layer moves by depth times the pan; in 3D by 1 / (distance ratio) = depth.
  for (const d of [0.5, 1.8]) near(shift(d) / shift(1), d, 1e-9);
});

test("the torn rim is the 2D rule: its colours and widths are in the stylesheet", () => {
  const widths = (selector) => plastic.declaration(selector, "stroke-width");
  assert.equal(plastic.declaration(".gz-paper-tear__shadow", "stroke"), TEAR_EDGE.shadow.color);
  assert.equal(plastic.declaration(".gz-paper-tear__rim", "stroke"), TEAR_EDGE.rim.color);
  assert.equal(plastic.declaration(".gz-paper-tear__fibre", "stroke"), TEAR_EDGE.fibre.color);
  assert.equal(widths(".gz-paper-tear__shadow"), "calc(var(--gz-space-2) * 2.25)");
  assert.equal(TEAR_EDGE.shadow.width, 8 * 2.25);
  assert.equal(widths(".gz-paper-tear__rim"), "calc(var(--gz-space-2) * 1.75)");
  assert.equal(TEAR_EDGE.rim.width, 8 * 1.75);
  assert.equal(widths(".gz-paper-tear__fibre"), "var(--gz-border-thin)");
  assert.equal(TEAR_EDGE.fibre.width, 2);
  assert.equal(plastic.declaration(".gz-paper-tear__fibre", "stroke-dasharray"), TEAR_EDGE.fibre.dash.join(" "));
  for (const text of [TEAR_SHEET, TEAR_EDGE.shadow.color, TEAR_EDGE.rim.color, TEAR_EDGE.fibre.color]) assert.ok(cssColorText(text, theme), `${text} can be read as a colour`);
});

test("the sheet is whole before the tear, ragged while it runs and gone after, on the 2D edge", () => {
  assert.equal(tearSheet(0.5, { at: 1 }).phase, "whole");
  assert.equal(tearSheet(5, { at: 1 }).phase, "gone");
  const mid = tearSheet(1.3, { at: 1, duration: 0.6, seed: 4 });
  assert.equal(mid.phase, "tearing");
  assert.deepEqual(mid.edge, lib.tearEdge(0.5, { seed: 4 }));
  assert.deepEqual(mid.shadow, lib.tearEdge(0.5, { seed: 4, offset: 0.8 }));
  assert.equal(tearSheet(0, { progress: 1 }).phase, "gone");
  assert.equal(tearSheet(9, { progress: 0 }).phase, "whole");
});

test("the components read the camera and the clock and draw through the foundation", () => {
  for (const [file, name] of [["spatial-parallax", "SpatialParallax, SpatialParallaxLayer"], ["spatial-paper-tear", "SpatialPaperTear"]]) {
    const component = source(`../src/spatial/components/${file}.tsx`);
    const stripped = code(component);
    assert.ok(component.trimEnd().endsWith(`export { ${name} };`), `${file} ends with the export line the collect script reads`);
    assert.ok(!stripped.includes('"#') && !/\brgba?\(/.test(stripped) && !/<\w*Material\b/.test(stripped), `${file} decides no look`);
    assert.ok(stripped.includes("useSpatialTime("), `${file} reads the clock`);
  }
  const parallax = code(source("../src/spatial/components/spatial-parallax.tsx"));
  for (const fragment of ["camFrame(", "parallaxRig(", "layerPlacement(", 'prefersReducedMotion() && t === undefined']) assert.ok(parallax.includes(fragment), `SpatialParallax uses ${fragment}`);
  assert.match(parallax, /rest: 0/, "reduced motion holds the first key");
  const tear = code(source("../src/spatial/components/spatial-paper-tear.tsx"));
  for (const fragment of ["tearSheet(", "paintTornSheet(", "SpatialPaint", "TEAR_EDGE"]) assert.ok(tear.includes(fragment), `SpatialPaperTear uses ${fragment}`);
});

test("the pages document every prop and have a demo on the demo frame", () => {
  for (const [slug, props] of [
    ["spatial-parallax", ["camera", "path", "t", "handheld", "shakes", "tilt", "size", "distance", "position", "id", "SpatialParallaxLayer: depth"]],
    ["spatial-paper-tear", ["at", "duration", "progress", "t", "direction", "seed", "size", "position", "material", "id"]],
  ]) {
    const entry = source(`../src/docs/entries/${slug}.ts`);
    const rows = [...entry.matchAll(/\{ name: "([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(rows, props, `${slug} rows`);
    assert.equal(entry.match(/^\s+section: "([^"]+)"/m)?.[1], "Props & camera");
    assert.match(entry, new RegExp(`examples: \\[\\s*\\{\\s*id: "${slug}-demo"`));
    const demo = `../src/docs/examples/${slug}-demo.tsx`;
    assert.ok(existsSync(new URL(demo, import.meta.url)));
    assert.ok(source(demo).includes("SpatialDemoFrame"));
  }
  const exported = (file, names) => names.forEach((n) => assert.ok(source(file).includes(n), `${file} exports ${n}`));
  exported("../src/spatial/index.ts", ["parallaxRig", "tearSheet", "CamKey", "TearDirection"]);
});
