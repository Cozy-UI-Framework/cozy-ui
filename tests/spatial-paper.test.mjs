// Paper for Cozy Spatial: the material resolution and the pure drawing helpers. Dependency-free.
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
  assert.match(src, /cssColor\("--cz-outline"\), \[colors\]\)/);
  assert.match(src, /cssColor\("--cz-secondary"\)\), \[tint, colors\]\)/);
});
