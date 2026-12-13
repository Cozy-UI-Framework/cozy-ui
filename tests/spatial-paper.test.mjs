// Paper for Goozz Spatial: the material resolution and the pure drawing helpers. Dependency-free.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { resolveSpatialMaterial } from "../src/spatial/material.ts";
import { land, lineColor, resolveStyle } from "../src/paper/spatial-paper-math.ts";

test("paper resolves to plastic drawing with isPaper set", () => {
  assert.deepEqual(resolveSpatialMaterial({ domMaterial: "paper" }), {
    requested: "paper",
    effective: "plastic",
    isGlass: false,
    isPaper: true,
  });
});

test("an override of glass beats a paper attribute", () => {
  const r = resolveSpatialMaterial({ override: "glass", domMaterial: "paper" });
  assert.equal(r.requested, "glass");
  assert.equal(r.isPaper, false);
});

test("reduced transparency keeps paper and drops glass", () => {
  const r = resolveSpatialMaterial({ domMaterial: "paper", reducedTransparency: true });
  assert.equal(r.isPaper, true);
  assert.equal(r.isGlass, false);
});

test("an unknown attribute resolves to plastic", () => {
  const r = resolveSpatialMaterial({ domMaterial: "wood" });
  assert.equal(r.requested, "plastic");
  assert.equal(r.isPaper, false);
});

test("land holds still at rest and squashes as the last stroke lands", () => {
  assert.deepEqual(land(0.5), [1, 1]);
  assert.deepEqual(land(1), [1, 1]);
  const [x, y] = land(0.85);
  assert.ok(x > 1 || y < 1, `expected a squash at 0.85, got ${x}, ${y}`);
  for (let i = 0; i <= 100; i++) {
    const [sx, sy] = land(i / 100);
    assert.ok(Number.isFinite(sx) && Number.isFinite(sy), `finite at ${i}`);
  }
});

test("the outline pencil is darker than the outline in every channel", () => {
  const input = [200, 100, 150];
  const out = lineColor(input);
  input.forEach((v, i) => assert.ok(out[i] < v, `channel ${i}: ${out[i]} < ${v}`));
});

test("resolveStyle: reduced motion, per-object override and the prop", () => {
  assert.equal(resolveStyle("cartoon", true), "none");
  assert.equal(resolveStyle("cartoon", true, "draw"), "none");
  assert.equal(resolveStyle("draw", false), "draw");
  assert.equal(resolveStyle("cartoon", false, "none"), "none");
  assert.equal(resolveStyle(true, false), "cartoon");
  assert.equal(resolveStyle(undefined, false), "none");
});

test("the registry lists the paper items and their files exist", () => {
  const registry = JSON.parse(readFileSync(new URL("../registry.json", import.meta.url), "utf8"));
  const names = registry.items.map((item) => item.name);
  for (const name of ["paper", "paper-spatial"]) assert.ok(names.includes(name), `item ${name}`);
  for (const name of ["paper", "paper-spatial"]) {
    const item = registry.items.find((i) => i.name === name);
    for (const file of item.files) assert.ok(existsSync(new URL(`../${file.path}`, import.meta.url)), file.path);
  }
});

test("spatial-paper.tsx does not use the 2D painter", () => {
  const src = readFileSync(new URL("../src/paper/spatial-paper.tsx", import.meta.url), "utf8");
  assert.ok(!/from\s+["']\.\/painter["']/.test(src), "no ./painter import in the 3D wrapper");
});

test("SpatialPaper keeps a piece's drawing state off its userData", () => {
  // <mesh userData={{ ... }} /> gets a new userData object on every render (the Pump Station's occluders do): state kept there
  // was dropped mid-drawing, the reveal went NaN and those pieces rendered as blank paper.
  const src = readFileSync(new URL("../src/paper/spatial-paper.tsx", import.meta.url), "utf8");
  assert.doesNotMatch(src, /userData\.pp(Start|Style|Root|Lander|Landing|Scale0)\b/);
  assert.match(src, /new WeakMap<THREE\.Object3D, Piece>/);
});

test("SpatialPaper reads the pencil colours again when the palette changes", () => {
  const src = readFileSync(new URL("../src/paper/spatial-paper.tsx", import.meta.url), "utf8");
  assert.match(src, /cssColor\("--gz-outline"\), \[colors\]\)/);
  assert.match(src, /cssColor\("--gz-secondary"\)\), \[tint, colors\]\)/);
});

// the baked text mask (replaces two rings of 12 texture taps per fragment)
import { bakeTextMask, maskStep, MASK_FAR_MAX } from "../src/paper/spatial-paper-mask.ts";

function canvasOf(w, h, fill, draw) {
  const d = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i++) d.set([...fill, 255], i * 4);
  draw?.((x, y, c) => { const o = (y * w + x) * 4; d.set([...c, 255], o); });
  return d;
}
const at = (m, x, y, flip = true) => { const row = flip ? m.h - 1 - y : y; return { a: m.rgba[(row * m.w + x) * 4 + 3] / 255 * MASK_FAR_MAX, n: m.near[row * m.w + x] / 255 * MASK_FAR_MAX, r: m.rgba[(row * m.w + x) * 4] }; };

test("mask: a flat colour has no text and keeps its own colour", () => {
  const m = bakeTextMask(canvasOf(128, 128, [200, 100, 50]), 128, 128);
  const p = at(m, 64, 64);
  assert.equal(p.a, 0); assert.equal(p.n, 0);
  assert.ok(Math.abs(p.r - 200) <= 1);
});

test("mask: a one-pixel stroke is found from 12 texels away, and not from 40", () => {
  const w = 128, h = 128;
  const m = bakeTextMask(canvasOf(w, h, [255, 255, 255], (set) => { for (let y = 0; y < h; y++) set(64, y, [0, 0, 0]); }), w, h);
  assert.ok(at(m, 52, 64).a > 0.16, "on the far ring: ink");
  assert.equal(at(m, 24, 64).a, 0);
  assert.ok(at(m, 39, 64).n > 0.16, "on the near ring (25 away)");
  assert.equal(at(m, 20, 64).n, 0);
});

test("mask: at 1/4 size (2048 px canvas) a thin stroke is still found", () => {
  const w = 2048, h = 256;
  assert.equal(maskStep(w, h), 4);
  const m = bakeTextMask(canvasOf(w, h, [255, 255, 255], (set) => { for (let y = 0; y < h; y++) set(1002, y, [0, 0, 0]); }), w, h);
  assert.equal(m.w, 512);
  assert.ok(at(m, 247, 32).a > 0.16);
});

test("mask: transparent texels count as ink (labels on see-through planes)", () => {
  const w = 64, h = 64, d = canvasOf(w, h, [255, 255, 255]);
  for (let i = 0; i < w * h; i++) if (i % w >= 40) d[i * 4 + 3] = 0;
  assert.ok(at(bakeTextMask(d, w, h), 36, 32).a >= 0.25 - 1e-6);
});

test("mask: rows follow flipY", () => {
  const w = 64, h = 64, d = canvasOf(w, h, [255, 255, 255], (set) => { for (let x = 0; x < w; x++) set(x, 2, [0, 0, 0]); });   // ink at the TOP of the canvas
  const up = bakeTextMask(d, w, h, true, true), down = bakeTextMask(d, w, h, true, false);
  assert.ok(at(up, 32, 8, true).a > 0.16 && at(down, 32, 8, false).a > 0.16);
  assert.equal(at(up, 32, 56, true).a, 0);
});

test("spatial-paper: the mask is sampled once and the module is SSR-safe", () => {
  const src = readFileSync(new URL("../src/paper/spatial-paper.tsx", import.meta.url), "utf8");
  assert.ok(!/for \(int k = 0; k < 12/.test(src), "no ring loops in the shader");
  assert.match(src, /quality\?: PaperQuality/);
  assert.match(src, /onBeforeRender/);
});

test("a piece that appears after its component is drawn (a check mark on tick) shows at once, not drawn in again", async () => {
  const { pieceStart } = await import("../src/paper/spatial-paper-math.ts");
  assert.equal(pieceStart(undefined, 5, 5.3), 5.3, "the first pieces keep their stagger");
  assert.equal(pieceStart(7, 5, 5.3), 5.3, "pieces found while the component is still drawing join it");
  assert.equal(pieceStart(4, 5, 5.3), -1e9, "a piece added after the drawing ended shows at once");
});

test("SpatialPaper re-skins new pieces every frame and draws nothing in by default", () => {
  const src = readFileSync(new URL("../src/paper/spatial-paper.tsx", import.meta.url), "utf8");
  assert.doesNotMatch(src, /% 15\)/, "the re-scan must not skip frames: a new piece would show in plastic first");
  assert.match(src, /motion = "none"/, "motion is off by default, like the 2D painter");
  for (const f of ["../src/docs/spatial/demo-stage.tsx", "../src/docs/spatial/pump-station-scene.tsx"])
    assert.match(readFileSync(new URL(f, import.meta.url), "utf8"), /<SpatialPaper motion=\{paperMotion\}>/, `${f} follows the Paper motion choice`);
});
