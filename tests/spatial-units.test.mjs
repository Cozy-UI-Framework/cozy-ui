// Unit tests for Goozz Spatial unit helpers: token parsers, gradients, design px -> metres, canvas resolution.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  canvasSizeFor,
  parseCubicBezier,
  parseLinearGradient,
  parseMs,
  parsePx,
  parseRatio,
  pxToMeters,
  SPATIAL_TEXTURE_MAX_PX,
  SPATIAL_TEXTURE_PX_PER_METER,
} from "../src/spatial/units.ts";
import { SPATIAL_TOKEN_DEFAULTS } from "../src/spatial/tokens.ts";

test("token parsers accept the unit they name and fall back otherwise", () => {
  assert.equal(parsePx("7px", 0), 7);
  assert.equal(parsePx(" 999px ", 0), 999);
  assert.equal(parsePx("1.5rem", 12), 12);
  assert.equal(parsePx(undefined, 12), 12);
  assert.equal(parseMs("140ms", 0), 140);
  assert.equal(parseMs("1s", 80), 80);
  assert.equal(parseRatio("82%", 0), 0.82);
  assert.equal(parseRatio("1.45", 0), 1.45);
  assert.equal(parseRatio("thin", 1), 1);
  assert.deepEqual(parseCubicBezier("cubic-bezier(0.2, 0.8, 0.2, 1)", [0, 0, 1, 1]), [0.2, 0.8, 0.2, 1]);
  assert.deepEqual(parseCubicBezier("cubic-bezier(0.34,1.56,0.64,1)", [0, 0, 1, 1]), [0.34, 1.56, 0.64, 1]);
  assert.deepEqual(parseCubicBezier("ease-out", [0, 0, 1, 1]), [0, 0, 1, 1]);
  assert.deepEqual(parseCubicBezier("cubic-bezier(0.2, 0.8, 0.2)", [0, 0, 1, 1]), [0, 0, 1, 1]);
});

test("parseLinearGradient reads the dome and specular gradients the kit ships as tokens", () => {
  const dome = parseLinearGradient(SPATIAL_TOKEN_DEFAULTS.shadow.plastic);
  assert.equal(dome.angle, 180);
  assert.deepEqual(dome.stops, [
    { at: 0, color: "rgb(255 255 255 / 0.4)" },
    { at: 0.32, color: "rgb(255 255 255 / 0.12)" },
    { at: 0.56, color: "rgb(255 255 255 / 0.02)" },
    { at: 1, color: "rgb(0 0 0 / 0.11)" },
  ]);
  const specular = parseLinearGradient(SPATIAL_TOKEN_DEFAULTS.shadow.specular);
  assert.equal(specular.angle, 90);
  assert.deepEqual(specular.stops, [
    { at: 0, color: "rgb(255 255 255 / 0.72)" },
    { at: 0.72, color: "rgb(255 255 255 / 0.36)" },
    { at: 1, color: "transparent" },
  ]);
});

test("parseLinearGradient spreads stops that carry no position, as CSS does", () => {
  const spread = parseLinearGradient("linear-gradient(rgba(255,255,255,0.5), rgb(0 0 0 / 0.2) 40%, #fff, #000, currentColor)");
  assert.deepEqual(
    spread.stops.map((s) => Number(s.at.toFixed(4))),
    [0, 0.4, 0.6, 0.8, 1],
  );
  assert.deepEqual(
    parseLinearGradient("linear-gradient(#111, #222)").stops.map((s) => s.at),
    [0, 1],
  );
  assert.equal(parseLinearGradient("none"), null);
  assert.equal(parseLinearGradient("radial-gradient(circle, #fff, #000)"), null);
  assert.equal(parseLinearGradient("linear-gradient(#fff)"), null, "a gradient needs two stops");
});

test("design px map to metres at the scale of the provider", () => {
  assert.ok(Math.abs(pxToMeters(48) - 0.18) < 1e-12, "control-md is the default 0.18 m button height");
  assert.ok(Math.abs(pxToMeters(112) - 0.42) < 1e-12, "the default SpatialButton width is 112 design px");
  assert.ok(Math.abs(pxToMeters(48, 2) - 0.36) < 1e-12);
});

test("canvasSizeFor keeps 4.8 canvas px per design px at any scale and caps the long side", () => {
  assert.equal(SPATIAL_TEXTURE_PX_PER_METER, 1280);
  assert.deepEqual(canvasSizeFor(0.42, 0.18), [538, 230]);
  // twice the scale: the same 0.42 m is 56 design px wide, so it gets the same 4.8 canvas px per design px
  assert.deepEqual(canvasSizeFor(0.42, 0.18, 2), [269, 115]);
  assert.deepEqual(canvasSizeFor(4, 2), [SPATIAL_TEXTURE_MAX_PX, 1024]);
  assert.deepEqual(canvasSizeFor(0, 0), [1, 1]);
});
