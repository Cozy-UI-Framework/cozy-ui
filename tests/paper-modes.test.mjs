// Unit tests for the Paper decision logic (src/paper/modes.ts): feature gates, motion modes, pencil, durations.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { detectFeatures, durationFor, kitMotionScale, normalizeMotion, resolveMotionMode, resolvePencilShown } from "../src/paper/modes.ts";

const allSupported = () => true;
const full = { supports: allSupported, smil: true, objectUrl: true, registerProperty: true, additiveAnimation: true };

test("detectFeatures with no environment: everything off", () => {
  assert.deepEqual(detectFeatures(), { draw: false, sweep: false, land: false });
});

test("detectFeatures with everything: everything on", () => {
  assert.deepEqual(detectFeatures(full), { draw: true, sweep: true, land: true });
});

test("detectFeatures: each flag alone, one at a time", () => {
  assert.deepEqual(detectFeatures({ ...full, smil: false }), { draw: false, sweep: false, land: false });
  assert.deepEqual(detectFeatures({ ...full, objectUrl: false }), { draw: false, sweep: false, land: false });
  assert.deepEqual(detectFeatures({ ...full, supports: () => false }), { draw: false, sweep: false, land: false });
  assert.deepEqual(detectFeatures({ ...full, registerProperty: false }), { draw: true, sweep: false, land: true });
  assert.deepEqual(detectFeatures({ ...full, additiveAnimation: false }), { draw: true, sweep: true, land: false });
});

test("detectFeatures: sweep and land need draw (dependency chain)", () => {
  // without SMIL nothing is drawn, so the sweep and landing cannot be on either
  const f = detectFeatures({ ...full, smil: false });
  assert.equal(f.sweep, false);
  assert.equal(f.land, false);
});

test("detectFeatures asks for the exact colour-mix and scale probes", () => {
  const asked = [];
  detectFeatures({ smil: true, objectUrl: true, supports: (p, v) => { asked.push([p, v]); return true; } });
  assert.deepEqual(asked, [
    ["color", "color-mix(in srgb, red 50%, transparent)"],
    ["scale", "1"],
  ]);
});

test("kitMotionScale: the kit's own tokens scale the drawing", () => {
  assert.equal(kitMotionScale(""), 1);
  assert.equal(kitMotionScale("   "), 1);
  assert.equal(kitMotionScale("220ms"), 1);
  assert.equal(kitMotionScale("0ms"), 0);
  assert.equal(kitMotionScale("0.44s"), 2);
  assert.equal(kitMotionScale("nonsense"), 1);
  assert.equal(kitMotionScale("abcms"), 1);
});

test("resolveMotionMode: an unavailable canvas or reduced motion always means none", () => {
  assert.equal(resolveMotionMode({ canDraw: false, reduced: false, kitScale: 1, attr: "cartoon" }), "none");
  assert.equal(resolveMotionMode({ canDraw: true, reduced: true, kitScale: 1, attr: "cartoon" }), "none");
  assert.equal(resolveMotionMode({ canDraw: true, reduced: true, kitScale: 1, cssVar: "draw", pageDefault: "cartoon" }), "none");
});

test("resolveMotionMode: a kit motion of 0 means none", () => {
  assert.equal(resolveMotionMode({ canDraw: true, reduced: false, kitScale: 0, attr: "cartoon" }), "none");
});

test("resolveMotionMode: attr beats cssVar beats the page default", () => {
  assert.equal(resolveMotionMode({ canDraw: true, reduced: false, kitScale: 1, attr: "draw", cssVar: "none", pageDefault: "none" }), "draw");
  assert.equal(resolveMotionMode({ canDraw: true, reduced: false, kitScale: 1, attr: null, cssVar: "draw", pageDefault: "none" }), "draw");
  assert.equal(resolveMotionMode({ canDraw: true, reduced: false, kitScale: 1, pageDefault: "draw" }), "draw");
  assert.equal(resolveMotionMode({ canDraw: true, reduced: false, kitScale: 1 }), "none", "no value anywhere: motion is off by default");
});

test("resolveMotionMode: none, off and false turn it off; OFF is case-insensitive", () => {
  for (const v of ["none", "off", "false", "OFF", "None"]) {
    assert.equal(resolveMotionMode({ canDraw: true, reduced: false, kitScale: 1, attr: v }), "none", v);
  }
});

test("resolveMotionMode: an unknown value is cartoon", () => {
  assert.equal(resolveMotionMode({ canDraw: true, reduced: false, kitScale: 1, attr: "wobbly" }), "cartoon");
});

test("resolveMotionMode: a boolean page default maps true to cartoon, false to none", () => {
  assert.equal(resolveMotionMode({ canDraw: true, reduced: false, kitScale: 1, pageDefault: true }), "cartoon");
  assert.equal(resolveMotionMode({ canDraw: true, reduced: false, kitScale: 1, pageDefault: false }), "none");
});

test("resolvePencilShown: attr beats cssVar beats the page default", () => {
  assert.equal(resolvePencilShown({ attr: "none", cssVar: "show", pageDefault: true }), false);
  assert.equal(resolvePencilShown({ attr: null, cssVar: "hide", pageDefault: true }), false);
  assert.equal(resolvePencilShown({ attr: null, cssVar: null, pageDefault: false }), false);
  assert.equal(resolvePencilShown({ attr: "show", cssVar: "none", pageDefault: false }), true);
  assert.equal(resolvePencilShown({ attr: null, cssVar: null, pageDefault: true }), true);
  assert.equal(resolvePencilShown({}), true, "pencil is shown by default");
});

test("resolvePencilShown: off, false and hide turn the pencil off", () => {
  for (const v of ["off", "false", "hide", "NONE"]) assert.equal(resolvePencilShown({ attr: v, pageDefault: true }), false, v);
});

test("durationFor clamps to 480..1300 ms", () => {
  assert.equal(durationFor(0, "enter"), 480);
  assert.equal(durationFor(1e9, "enter"), 1300);
  const mid = durationFor(10000, "enter");
  assert.ok(mid > 480 && mid < 1300, `mid ${mid}`);
});

test("durationFor: a redraw is 0.6 of an enter before rounding", () => {
  for (const area of [0, 2500, 40000, 1e9]) {
    const enter = durationFor(area, "enter");
    const redraw = durationFor(area, "redraw");
    assert.equal(redraw, Math.round(Math.min(1300, Math.max(480, 380 + Math.sqrt(area) * 2.6)) * 0.6));
    assert.ok(Math.abs(redraw - enter * 0.6) <= 1, `area ${area}: ${redraw} vs ${enter}`);
  }
});

test("normalizeMotion: booleans, undefined and strings", () => {
  assert.equal(normalizeMotion(true), "cartoon");
  assert.equal(normalizeMotion(undefined), "none");
  assert.equal(normalizeMotion(false), "none");
  assert.equal(normalizeMotion("draw"), "draw");
  assert.equal(normalizeMotion("NONE"), "none");
  assert.equal(normalizeMotion("Cartoon"), "cartoon");
  assert.equal(normalizeMotion("sparkle"), "cartoon");
});
