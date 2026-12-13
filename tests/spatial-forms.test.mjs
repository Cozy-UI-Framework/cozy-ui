// Unit tests for the choice controls of Goozz Spatial in 3D: a checkbox, a switch, a radio group, a toggle group and
// a slider. The slider's arithmetic and the drag that moves it, the one-shot animations of the kit, and the numbers
// each restates from src/styles (the 2D kit), so the two cannot drift apart unnoticed.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { reduceSpatialSliderDrag, sliderFractionOf, sliderStepped, sliderValueAt } from "../src/spatial/control-state.ts";
import {
  resolveSpatialFeedback,
  resolveSpatialGlassVeil,
  resolveSpatialKeyframes,
  resolveSpatialThumbFeedback,
  scaledSpatialFeedback,
  spatialPoseAt,
  SPATIAL_FALLBACK_COLORS,
  SPATIAL_REST,
} from "../src/spatial/material.ts";
import { kitAnimation } from "../src/spatial/kit-keyframes.ts";
import { SPATIAL_EASINGS } from "../src/spatial/motion.ts";
import { SPATIAL_TOKEN_DEFAULTS as t } from "../src/spatial/tokens.ts";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const tokens = JSON.parse(read("../src/tokens/tokens.json"));
const camel = (name) => name.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());
/** A palette from tokens.json as GoozzSpatialColors, in Liquid Glass. */
const palette = (name, extra = {}) => ({
  ...Object.fromEntries(Object.entries(tokens.palettes[name].colors).map(([k, v]) => [camel(k), v])),
  material: "glass",
  scheme: tokens.palettes[name].scheme,
  reducedTransparency: false,
  isGlass: true,
  ...extra,
});
const near = (actual, expected, what) => assert.ok(Math.abs(actual - expected) < 1e-9, `${what}: ${actual} vs ${expected}`);

/* ------------------------------------------------------------------ slider arithmetic */

test("sliderValueAt lands the thumb on its step, exactly, and never leaves its ends", () => {
  assert.equal(sliderValueAt(0.5, 0, 100, 1), 50);
  assert.equal(sliderValueAt(0.556, 0, 100, 1), 56, "the nearest step");
  assert.equal(sliderValueAt(0.5, 10, 20, 1), 15);
  assert.equal(sliderValueAt(0.3, 0, 1, 0.1), 0.3, "a step of 0.1 writes 0.3, not 0.30000000000000004");
  assert.equal(sliderValueAt(0.075, 0, 1, 0.25), 0, "a step of 0.25 stays exact too");
  assert.equal(sliderValueAt(-1, 0, 100, 1), 0);
  assert.equal(sliderValueAt(2, 0, 100, 1), 100);
  assert.equal(sliderValueAt(1, 0, 100, 30), 90, "a step that does not divide the range stops short of the end, as Radix does");
  assert.equal(sliderValueAt(0.7, 5, 5, 1), 5, "a range with no extent has one value");
  assert.equal(sliderValueAt(0.7, 0, 10, 0), 7, "a step of 0 counts as 1");
});

test("sliderStepped moves one step, ten with Shift and for Page keys, and goes to the ends for Home and End", () => {
  assert.equal(sliderStepped(60, "increment", 0, 100, 1), 61);
  assert.equal(sliderStepped(60, "decrement", 0, 100, 1), 59);
  assert.equal(sliderStepped(60, "increment", 0, 100, 1, true), 70, "Shift steps ten");
  assert.equal(sliderStepped(60, "pageUp", 0, 100, 1), 70);
  assert.equal(sliderStepped(60, "pageDown", 0, 100, 5), 10, "a page is ten steps of the slider's own step");
  assert.equal(sliderStepped(60, "min", 0, 100, 1), 0);
  assert.equal(sliderStepped(60, "max", 0, 100, 1), 100);
  assert.equal(sliderStepped(99, "increment", 0, 100, 1), 100, "a step past the end stops at the end");
  assert.equal(sliderStepped(1, "decrement", 0, 100, 1), 0);
  assert.equal(sliderStepped(0.3, "increment", 0, 1, 0.1), 0.4);
});

test("sliderFractionOf is 0 at min and 1 at max, and stays inside", () => {
  assert.equal(sliderFractionOf(25, 0, 100), 0.25);
  assert.equal(sliderFractionOf(-40, 0, 100), 0);
  assert.equal(sliderFractionOf(160, 0, 100), 1);
  assert.equal(sliderFractionOf(5, 5, 5), 0);
});

test("the pointer that pressed a thumb holds it until that pointer, or a cancel, lets go", () => {
  const rest = { dragging: false, pointerId: null };
  const held = reduceSpatialSliderDrag(rest, { type: "down", pointerId: 7 });
  assert.deepEqual(held, { dragging: true, pointerId: 7 });
  assert.deepEqual(reduceSpatialSliderDrag(held, { type: "up", pointerId: 9 }), held, "another pointer's release does not let go");
  assert.deepEqual(reduceSpatialSliderDrag(held, { type: "up", pointerId: 7 }), rest);
  assert.deepEqual(reduceSpatialSliderDrag(held, { type: "cancel" }), rest);
  assert.deepEqual(reduceSpatialSliderDrag(rest, { type: "up", pointerId: 7 }), rest, "a release without a press is nothing");
  // the reducer changes nothing it was given
  const before = { ...held };
  reduceSpatialSliderDrag(held, { type: "up", pointerId: 9 });
  assert.deepEqual(held, before);
});

/* ------------------------------------------------------------------ what a thumb does */

test("a slider thumb scales when hovered and squashes when dragged, and never lifts or brightens", () => {
  const hover = resolveSpatialThumbFeedback("hover");
  assert.deepEqual([hover.scaleX, hover.scaleY, hover.brightness, hover.saturate, hover.lift], [1.1, 1.1, 1, 1, null]);
  const drag = resolveSpatialThumbFeedback("pressed");
  assert.deepEqual([drag.scaleX, drag.scaleY, drag.lift], [1.12, 0.92, null]);
  for (const state of ["rest", "pending", "disabled"]) assert.deepEqual(resolveSpatialThumbFeedback(state), resolveSpatialThumbFeedback("rest"), state);

  const press = scaledSpatialFeedback(0.9);
  assert.deepEqual([press.scaleX, press.scaleY, press.lift, press.brightness], [0.9, 0.9, null, 1], "a checkbox pressed only scales");
});

test("gz-pulse-soft breathes 1 to 0.92 and back every 1.1s, on the keyword ease-in-out", () => {
  // .gz-switch[data-pending="true"] .gz-switch__thumb, read from the rule and the keyframes of components.css.
  const pulse = kitAnimation("gz-pulse-soft 1.1s ease-in-out infinite");
  assert.deepEqual([pulse.durationMs, pulse.ease, pulse.unsupported], [1100, SPATIAL_EASINGS["ease-in-out"], undefined]);
  near(spatialPoseAt(pulse, 0).scaleX, 1, "at rest");
  near(spatialPoseAt(pulse, 550).scaleX, 0.92, "half way");
  near(spatialPoseAt(pulse, 0).scaleY, 1, "both axes alike");
  near(spatialPoseAt(pulse, 550).scaleY, 0.92, "both axes alike");
  near(spatialPoseAt(pulse, 275).scaleX, 0.96, "a quarter way: ease-in-out is half way at half a step");
  for (let ms = 0; ms <= 1100; ms += 25) {
    const scale = spatialPoseAt(pulse, ms).scaleX;
    assert.ok(scale >= 0.92 - 1e-9 && scale <= 1 + 1e-9, `${ms}ms: ${scale}`);
  }
  // The keyword's curve, not a wave: a tenth into the first step it has covered less than a cosine would (0.0955).
  assert.ok(spatialPoseAt(pulse, 55).scaleX > 1 - 0.08 * 0.0955, "ease-in-out at a tenth of a step: " + spatialPoseAt(pulse, 55).scaleX);
});

/* ------------------------------------------------------------------ one-shot animations */

test("each one-shot animation takes the duration and the easing its 2D rule gives it", () => {
  const jelly = resolveSpatialKeyframes("jelly", t);
  assert.deepEqual([jelly.durationMs, jelly.ease, jelly.keys.map((key) => key.at)], [t.motion.slow, t.motion.easeOut, [0, 0.3, 0.5, 0.7, 1]]);
  assert.deepEqual(jelly.keys.map((key) => [key.scaleX, key.scaleY]), [[1, 1], [1.18, 0.86], [0.9, 1.1], [1.05, 0.96], [1, 1]]);
  const squish = resolveSpatialKeyframes("squish", t);
  assert.deepEqual([squish.durationMs, squish.ease, squish.keys], [t.motion.base, t.motion.easeOut, [{ ...SPATIAL_REST, at: 0 }, { at: 0.4, scaleX: 1.35, scaleY: 0.8 }, { ...SPATIAL_REST, at: 1 }]]);
  const stamp = resolveSpatialKeyframes("stamp", t);
  assert.deepEqual([stamp.durationMs, stamp.ease], [t.motion.base, t.motion.easeBounce]);
  const shake = resolveSpatialKeyframes("shake", t);
  assert.deepEqual([shake.durationMs, shake.ease, shake.keys.map((key) => key.x)], [360, t.motion.easeOut, [0, -6, 5, -3, 2, 0]]);
});

test("a piece is at rest before its animation and after it, on its keyframes in between, and eased between them", () => {
  const jelly = resolveSpatialKeyframes("jelly", t);
  assert.deepEqual(spatialPoseAt(jelly, -5), SPATIAL_REST);
  assert.deepEqual(spatialPoseAt(jelly, 0), SPATIAL_REST);
  assert.deepEqual(spatialPoseAt(jelly, 10_000), SPATIAL_REST, "long after it ended");
  const wide = spatialPoseAt(jelly, jelly.durationMs * 0.3);
  near(wide.scaleX, 1.18, "30%: wide");
  near(wide.scaleY, 0.86, "30%: squat");
  // half way from rest to the first key the eased progress is past halfway on ease-out
  const going = spatialPoseAt(jelly, jelly.durationMs * 0.15);
  assert.ok(going.scaleX > 1.09 && going.scaleX < 1.18, `15%: ${going.scaleX}`);
  assert.ok(going.scaleY < 0.93 && going.scaleY > 0.86, `15%: ${going.scaleY}`);
  assert.deepEqual([going.x, going.y, going.opacity, going.turn], [0, 0, 1, 0], "the parts the keyframes leave out stay at rest");

  const stamp = resolveSpatialKeyframes("stamp", t);
  const appear = spatialPoseAt(stamp, 0);
  assert.deepEqual([appear.opacity, appear.scaleX, appear.scaleY, appear.turn], [0, 1.8, 1.8, -12]);
  assert.deepEqual(spatialPoseAt(stamp, stamp.durationMs), SPATIAL_REST);

  const shake = resolveSpatialKeyframes("shake", t);
  near(spatialPoseAt(shake, 360 * 0.2).x, -6, "20% of gz-shake");
  near(spatialPoseAt(shake, 360 * 0.8).x, 2, "80% of gz-shake");
  assert.deepEqual(spatialPoseAt(shake, 360 * 0.4), { ...SPATIAL_REST, x: 5 });
  assert.deepEqual(spatialPoseAt({ keys: [], durationMs: 10, ease: t.motion.easeOut }, 5), SPATIAL_REST, "no keyframes is no movement");
});

/* ------------------------------------------------------------------ clear glass */

test("a clear glass veil keeps its own share, white in a light palette and ink that dims in a dark one", () => {
  const light = palette("village");
  const fill = resolveSpatialGlassVeil(light, "fill", t);
  assert.deepEqual(fill, { tintHex: "#ffffff", alpha: t.glass.fillAlpha, fg: light.text, meshOpacity: t.glass.fillAlpha });
  assert.equal(resolveSpatialGlassVeil(light, "hover", t).alpha, t.glass.fillHoverAlpha, "the hover veil is the --gz-glass-fill-hover share");
  assert.equal(resolveSpatialGlassVeil(light, "hover", t).tintHex, "#ffffff");

  const dark = palette("lantern");
  assert.equal(dark.scheme, "dark");
  assert.deepEqual(resolveSpatialGlassVeil(dark, "fill", t), { tintHex: "#0c0a14", alpha: t.glass.fillAlphaDark, fg: dark.text, meshOpacity: t.glass.fillAlphaDark });
  assert.deepEqual(resolveSpatialGlassVeil(dark, "hover", t), { tintHex: "#ffffff", alpha: t.glass.fillHoverAlphaDark, fg: dark.text, meshOpacity: t.glass.fillHoverAlphaDark });
  assert.ok(t.glass.fillHoverAlphaDark < t.glass.fillAlphaDark, "in a dark palette the hover veil is the fainter one");

  // prefers-reduced-transparency: the 2D rule falls back to opaque surfaces
  const solid = resolveSpatialGlassVeil({ ...light, reducedTransparency: true }, "fill", t);
  assert.deepEqual(solid, { tintHex: light.surface, alpha: 1, fg: light.text, meshOpacity: 1 });
  assert.deepEqual(resolveSpatialGlassVeil({ ...light, reducedTransparency: true }, "hover", t), { tintHex: light.surfaceTop, alpha: 1, fg: light.text, meshOpacity: 1 });
  // the defaults are plastic colours and the veil still resolves
  assert.equal(resolveSpatialGlassVeil(SPATIAL_FALLBACK_COLORS, "fill").alpha, t.glass.fillAlpha);
});

/* ------------------------------------------------------------------ parity with the 2D rules */

test("the choice controls restate the numbers of the 2D rules they mirror", () => {
  const css = read("../src/styles/components.css");
  for (const text of [
    // the checkbox: a 28px well, a pressed 0.9, a success block on its wall inside a 2px band over a 3px lip, a stamping check
    ".gz-checkbox:active:not(:disabled) { scale: 0.9; }",
    "box-shadow: var(--gz-shadow-rim), inset 0 -3px 0 rgb(0 0 0 / 0.2), 0 3px 0 var(--gz-success-wall), 0 3px 0 2px var(--gz-outline);",
    ".gz-checkbox svg { width: 18px; height: 18px; animation: gz-stamp var(--gz-motion-base) var(--gz-motion-ease-bounce); }",
    ".gz-checkbox:disabled { opacity: 0.55; cursor: not-allowed; }",
    // the switch: a thumb 2px up, 3px of outline under it and a 3px lip, 28px across when checked, squishing as it lands
    ".gz-switch[data-pending=\"true\"] { cursor: progress; filter: saturate(0.85); }",
    ".gz-switch[data-pending=\"true\"] .gz-switch__thumb { animation: gz-pulse-soft 1.1s ease-in-out infinite; }",
    "box-shadow: inset 0 -3px 0 rgb(0 0 0 / 0.12), 0 3px 0 var(--gz-outline), 0 6px 6px -2px var(--gz-contact);",
    "translate: 0 -2px;",
    ".gz-switch[data-state=\"checked\"] .gz-switch__thumb { translate: 28px -2px; animation: gz-squish var(--gz-motion-base) var(--gz-motion-ease-out); }",
    ".gz-switch:disabled:not([data-pending=\"true\"]) { opacity: 0.55; border-style: dashed; cursor: not-allowed; }",
    "animation: gz-shake 360ms var(--gz-motion-ease-out) 1;",
    "0 0 0 3px color-mix(in srgb, var(--gz-danger) 26%, transparent);",
    // the radio: a 16px dot, 1px up, on 2px of outline, jelling as it is chosen
    ".gz-radio:disabled { opacity: 0.55; cursor: not-allowed; }",
    "box-shadow: 0 2px 0 var(--gz-outline);",
    "animation: gz-jelly var(--gz-motion-slow) var(--gz-motion-ease-out);",
    // the toggle group: a key 4px up (5px hovered), pressed 1px into the tray when chosen, 0.5 when disabled
    ".gz-toggle:hover { translate: 0 -3px; box-shadow: var(--gz-shadow-rim), 0 5px 0 var(--gz-outline); }",
    "box-shadow: var(--gz-shadow-well), 0 1px 0 var(--gz-outline); translate: 0 1px;",
    ".gz-toggle:disabled { opacity: 0.5; cursor: not-allowed; }",
    "padding: var(--gz-space-1) var(--gz-space-1) calc(var(--gz-space-1) + 4px);",
    // the slider: a 16px track, a thumb 1.1 hovered, 1.12 by 0.92 and 2px down while dragged, on 4px of outline over a 4px lip
    ".gz-slider { position: relative; display: flex; align-items: center; width: 100%; height: 44px; touch-action: none; user-select: none; }",
    ".gz-slider[data-disabled]:not([data-pending=\"true\"]) { opacity: 0.55; }",
    ".gz-slider__thumb:hover { scale: 1.1; }",
    ".gz-slider__thumb:active { cursor: grabbing; scale: 1.12 0.92; translate: 0 2px; }",
    "box-shadow: inset 0 -4px 0 rgb(0 0 0 / 0.12), 0 4px 0 var(--gz-outline), 0 8px 8px -3px var(--gz-contact);",
    ".gz-slider__range { position: absolute; height: 100%; background: linear-gradient(180deg, rgb(255 255 255 / 0.5) 0 25%, transparent 55%, rgb(0 0 0 / 0.15) 100%), var(--gz-reward); }",
    "box-shadow: var(--gz-shadow-well), 0 0 0 3px color-mix(in srgb, var(--gz-danger) 25%, transparent);",
    // the keyframes the one-shot animations and the pulse restate
    "@keyframes gz-jelly { 0% { scale: 1; } 30% { scale: 1.18 0.86; } 50% { scale: 0.9 1.1; } 70% { scale: 1.05 0.96; } 100% { scale: 1; } }",
    "@keyframes gz-squish { 0% { scale: 1; } 40% { scale: 1.35 0.8; } 100% { scale: 1; } }",
    "@keyframes gz-stamp { 0% { opacity: 0; scale: 1.8; rotate: -12deg; } 100% { opacity: 1; scale: 1; rotate: 0deg; } }",
    "@keyframes gz-shake { 0%, 100% { translate: 0 0; } 20% { translate: -6px 0; } 40% { translate: 5px 0; } 60% { translate: -3px 0; } 80% { translate: 2px 0; } }",
    "@keyframes gz-pulse-soft { 0%, 100% { scale: 1; } 50% { scale: 0.92; } }",
  ]) {
    assert.ok(css.includes(text), `components.css no longer contains: ${text}`);
  }

  const glass = read("../src/styles/glass.css");
  for (const text of [
    // the clear veil, white in a light palette and the ink a dark one dims with
    "--gz-glass-fill: light-dark(rgb(255 255 255 / var(--gz-glass-fill-alpha)), rgb(12 10 20 / var(--gz-glass-fill-alpha-dark)));",
    "--gz-glass-fill-hover: light-dark(rgb(255 255 255 / var(--gz-glass-fill-hover-alpha)), rgb(255 255 255 / var(--gz-glass-fill-hover-alpha-dark)));",
    // the thumbs under glass: a catchlight over the hover veil
    "background: radial-gradient(circle at 35% 28%, rgb(255 255 255 / 0.9) 0 14%, rgb(255 255 255 / 0) 42%), var(--gz-glass-fill-hover);",
    // a hovered segment is the fill alone; a chosen one the hover veil with the text colour
    ".gz-toggle:hover:not([data-state=\"on\"]) { background: var(--gz-glass-fill); }",
    ".gz-tabs__indicator, .gz-toggle[data-state=\"on\"] {",
    "background: var(--gz-glass-sheen), var(--gz-glass-fill-hover);",
    // with transparency reduced both veils are opaque surfaces
    "--gz-glass-fill: var(--gz-surface);",
    "--gz-glass-fill-hover: var(--gz-surface-top);",
  ]) {
    assert.ok(glass.includes(text), `glass.css no longer contains: ${text}`);
  }
  assert.equal(resolveSpatialGlassVeil(palette("lantern"), "fill", t).tintHex, "#0c0a14", "the ink of --gz-glass-fill in a dark palette, rgb(12 10 20)");
  assert.equal(t.motion.slow, 360, "gz-shake runs the --gz-motion-slow duration");
  // the pending switch keeps its own saturation, not the 0.92 a pending button takes from the token
  assert.notEqual(0.85, resolveSpatialFeedback("plastic", "pending", t).saturate);
});
