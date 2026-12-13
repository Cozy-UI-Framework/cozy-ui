// What a rule draws round and under its letters, read and painted: the stroke of a -webkit-text-stroke and the
// shadows of a text-shadow (css.ts: cssTextStroke, cssTextShadows; paint.ts: paintTextBlock, castTextShadows,
// textDecorReach), held to the rules that write them (.gz-button--primary's label, .gz-slot__qty, the labels of
// .gz-map), and SpatialText and SpatialButton, which take both as its rule writes them.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { cssTextShadows, cssTextStroke, withVars } from "../src/spatial/css.ts";
import { castTextShadows, paintTextBlock, textDecorReach } from "../src/spatial/paint.ts";
import { glass, plastic, theme } from "./kit-css.mjs";
import { SPATIAL_DEFAULT_PALETTE as palette } from "../src/spatial/tokens.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const text = source("../src/spatial/text.tsx");
const button = source("../src/spatial/components/spatial-button.tsx");

/** A canvas context that records every call made on it and every property put on it. */
function recorder() {
  const calls = [];
  const ctx = new Proxy(
    {},
    {
      get: (_, key) => (...args) => {
        calls.push([key, ...args]);
      },
      set: (_, key, value) => {
        calls.push([`=${String(key)}`, value]);
        return true;
      },
    },
  );
  return { ctx, calls };
}

test("the stroke of a rule's letters is read as it writes it: a width and a colour, or nothing", () => {
  // .gz-map__region-name: 4px of the map's halo, a property the map itself sets (--gz-map-halo).
  const map = withVars(theme, { "--gz-map-halo": palette.page });
  assert.deepEqual(cssTextStroke("4px var(--gz-map-halo)", map), { width: 4, color: palette.page.toLowerCase() });
  // .gz-slot__qty: 3px, a colour of the rule's own.
  assert.deepEqual(cssTextStroke("3px #2a1c12", theme), { width: 3, color: "#2a1c12" });
  // Whichever way round the rule writes them.
  assert.deepEqual(cssTextStroke("#5A3A28 1.5px", theme), { width: 1.5, color: "#5a3a28" });
  // Taken away: "0" where a rule takes it away, and "none".
  assert.deepEqual([cssTextStroke("0", theme), cssTextStroke("none", theme)], [{ width: 0, color: null }, { width: 0, color: null }]);
  // What cannot be read is null: a property nothing defines, a length in a unit the reader does not take.
  assert.deepEqual([cssTextStroke("4px var(--nothing)", theme), cssTextStroke("1em #fff", theme), cssTextStroke("", theme)], [null, null, null]);
  // The kit's own strokes, each with the paint-order that has the stroke drawn under the fill.
  const strokes = [];
  plastic.eachRule((selectors, body) => {
    if (!/-webkit-text-stroke:/.test(body)) return;
    strokes.push([selectors[0], body]);
    const written = body.match(/-webkit-text-stroke:\s*([^;]+)\s*(?:;|$)/)[1].trim();
    assert.notEqual(cssTextStroke(written, withVars(theme, { "--gz-map-halo": palette.page })), null, `${selectors[0]}: ${written} reads`);
    // The kit writes "paint-order: stroke" (.gz-slot__qty) or "stroke fill" (.gz-map): either way the stroke goes under.
    if (!/^0$/.test(written)) assert.match(body, /paint-order:\s*stroke\b/, `${selectors[0]} draws its stroke under its fill`);
  });
  assert.deepEqual(strokes.map(([selector]) => selector), [".gz-slot__qty", ".gz-map__region-name", ".gz-map__region-name[data-fog]", ".gz-map__label", ".gz-map__marker:hover .gz-map__label[data-hidden]", ".gz-map__scale"]);
});

test("the shadows of a rule's letters are read as a box-shadow's are: never inside, never spread", () => {
  // .gz-button--primary: the label's shade, 1px down, in the wall of the primary face.
  assert.deepEqual(cssTextShadows("0 1px 0 var(--gz-primary-wall)", theme), [{ x: 0, y: 1, blur: 0, spread: 0, color: palette.primaryWall.toLowerCase(), alpha: 1 }]);
  // A blurred one in a colour-mix() the token reader skips, and more than one of them.
  assert.deepEqual(
    cssTextShadows("0 1px 0 #000, 0 0 4px color-mix(in srgb, var(--gz-danger) 40%, transparent)", theme).map((one) => [one.x, one.y, one.blur, one.spread, one.alpha]),
    [[0, 1, 0, 0, 1], [0, 0, 4, 0, 0.4]],
  );
  // "none" is none; what cannot be read is null, as is a shadow inside the letters or one with a spread, which text never has.
  assert.deepEqual(cssTextShadows("none", theme), []);
  assert.deepEqual([cssTextShadows("0 1px 0 var(--nothing)", theme), cssTextShadows("inset 0 1px 0 #000", theme), cssTextShadows("0 1px 0 2px #000", theme)], [null, null, null]);
  // The kit's own: a tinted button's label in plastic, none under Liquid Glass and none on a disabled button.
  for (const [variant, wall] of [["primary", "primaryWall"], ["success", "successWall"], ["destructive", "dangerWall"]]) {
    const written = `0 1px 0 var(--gz-${variant === "destructive" ? "danger" : variant}-wall)`;
    plastic.declares(`.gz-button--${variant}`, `text-shadow: ${written}`);
    assert.deepEqual(cssTextShadows(written, theme), [{ x: 0, y: 1, blur: 0, spread: 0, color: palette[wall].toLowerCase(), alpha: 1 }]);
  }
  for (const variant of ["secondary", "reward"]) assert.ok(!/-webkit-text-stroke|text-shadow/.test(plastic.rulesOf(`.gz-button--${variant}`)[0]), `.gz-button--${variant}'s label throws no shade`);
  const underGlass = glass.declaration('.gz-button:where(:not(.gz-button--ghost, :disabled, [aria-disabled="true"]))', "text-shadow");
  assert.equal(underGlass, "none");
  assert.deepEqual(cssTextShadows(underGlass, theme), []);
  plastic.declares('.gz-button:disabled:not([data-loading="true"]):not([data-pending="true"])', "text-shadow: none");
  // A region name of the map has both: a stroke 4 wide, and a shade 1px down, both in the halo.
  plastic.declares(".gz-map__region-name", "-webkit-text-stroke: 4px var(--gz-map-halo)", "text-shadow: 0 1px 0 var(--gz-map-halo)");
});

test("the letters are stroked under their fill, and their shadows are cast apart and laid under them", () => {
  const block = { lines: ["12", "34"], width: 20, height: 40 };
  const style = { size: 16, weight: 400, lineHeight: 1.25 };
  const box = { x: 2, y: 3 };
  const stroke = { width: 4, color: "#f4ecd8" };
  const shadows = [{ x: 0, y: 1, blur: 0, spread: 0, color: "#5A3A28", alpha: 1 }];
  // At 2 canvas px to a design px: each line box 40 canvas px, its middle 20 past the top of the block.
  const painted = recorder();
  paintTextBlock(painted.ctx, block, style, "Goozz Paper", "#ffffff", box, "left", 2, { stroke, shadows });
  assert.deepEqual(painted.calls, [
    ["=font", "400 32px Goozz Paper"],
    ["=textBaseline", "middle"],
    ["=textAlign", "left"],
    // The stroke first: round joins, as wide as 4 design px are at this scale.
    ["save"],
    ["=lineJoin", "round"],
    ["=strokeStyle", "#f4ecd8"],
    ["=lineWidth", 8],
    ["strokeText", "12", 2, 23],
    ["strokeText", "34", 2, 63],
    ["restore"],
    // Under node there is no canvas to cast the shadows apart on (createCanvas gives none), so the letters are filled plain.
    ["=fillStyle", "#ffffff"],
    ["fillText", "12", 2, 23],
    ["fillText", "34", 2, 63],
  ]);
  // In a browser the shadows are cast on a canvas of their own and laid under the letters before the last fill.
  const painter = String(paintTextBlock);
  const cast = painter.indexOf("castTextShadows(cast.ctx, block, style, family, color, box, align, scale, shadows)");
  const laid = painter.indexOf("ctx.drawImage(cast.canvas, 0, 0)");
  const filled = painter.lastIndexOf("ctx.fillStyle = color;");
  assert.ok(cast > 0 && laid > cast && filled > laid, "the shadows are cast, laid, and the letters filled over them");
  // With neither, nothing is stroked and nothing is cast.
  const plain = recorder();
  paintTextBlock(plain.ctx, block, style, "Goozz Paper", "#ffffff", box, "center", 1);
  assert.deepEqual(plain.calls, [["=font", "400 16px Goozz Paper"], ["=textBaseline", "middle"], ["=textAlign", "center"], ["=fillStyle", "#ffffff"], ["fillText", "12", 12, 13], ["fillText", "34", 12, 33]]);
  // A stroke of no width is no stroke.
  const hairline = recorder();
  paintTextBlock(hairline.ctx, block, style, "Goozz Paper", "#ffffff", box, "left", 1, { stroke: { width: 0, color: "#000000" }, shadows: [] });
  assert.ok(!hairline.calls.some(([call]) => call === "strokeText"));
  // How far what is drawn reaches past the line boxes, in design px: half a stroke, and each shadow with its blur.
  assert.deepEqual(
    [{}, { stroke }, { shadows }, { stroke, shadows }, { shadows: [{ x: 3, y: 4, blur: 3, spread: 0, color: "#000000", alpha: 1 }] }].map(textDecorReach),
    [0, 2, 1, 2, 8],
  );
});

test("a shadow is cast by filling the letters under it, and the letters are wiped off what is left", () => {
  const block = { lines: ["12"], width: 20, height: 20 };
  const style = { size: 16, weight: 400, lineHeight: 1.25 };
  const shadow = { x: 0, y: 1, blur: 3, spread: 0, color: "#5A3A28", alpha: 0.38 };
  const { ctx, calls } = recorder();
  castTextShadows(ctx, block, style, "Goozz Paper", "rgba(90, 58, 40, 0.78)", { x: 0, y: 0 }, "left", 2, [shadow, { ...shadow, x: -1, y: 0, blur: 0 }]);
  assert.deepEqual(calls, [
    ["=font", "400 32px Goozz Paper"],
    ["=textBaseline", "middle"],
    ["=textAlign", "left"],
    // One shadow at a time: its colour with its alpha, its offset and its blur at the scale of the canvas.
    ["save"],
    ["=shadowColor", "rgba(90, 58, 40, 0.38)"],
    ["=shadowOffsetX", 0],
    ["=shadowOffsetY", 2],
    ["=shadowBlur", 6],
    ["=fillStyle", "rgba(90, 58, 40, 0.78)"],
    ["fillText", "12", 0, 20],
    ["restore"],
    ["save"],
    ["=shadowColor", "rgba(90, 58, 40, 0.38)"],
    ["=shadowOffsetX", -2],
    ["=shadowOffsetY", 0],
    ["=shadowBlur", 0],
    ["=fillStyle", "rgba(90, 58, 40, 0.78)"],
    ["fillText", "12", 0, 20],
    ["restore"],
    // Then the letters are wiped off, so the shadows alone are left, whole under letters of any translucency.
    ["=globalCompositeOperation", "destination-out"],
    ["fillText", "12", 0, 20],
    ["=globalCompositeOperation", "source-over"],
  ]);
});

test("SpatialText and SpatialButton take the stroke and the shadow as their rules write them", () => {
  // SpatialText reads both through the theme, keeps room for what they draw past the letters, and types no colour for them.
  for (const line of [
    "const readStroke = strokeWords ? cssTextStroke(strokeWords, read) : null;",
    "const shadows = shadowWords ? cssTextShadows(shadowWords, read) : null;",
    "const margin = TEXT_MARGIN + textDecorReach(decor) * scale;",
    "align, k * scale, decor);",
  ]) {
    assert.ok(text.includes(line), `SpatialText no longer says "${line}"`);
  }
  assert.ok(!/strokeStyle|shadowColor/.test(text), "SpatialText paints no stroke or shadow of its own: paint.ts does");
  // SpatialButton gives its label the shade of its variant, in plastic alone and never on a disabled button.
  for (const [variant, written] of [["primary", "0 1px 0 var(--gz-primary-wall)"], ["success", "0 1px 0 var(--gz-success-wall)"], ["destructive", "0 1px 0 var(--gz-danger-wall)"]]) {
    plastic.declares(`.gz-button--${variant}`, `text-shadow: ${written}`);
    assert.ok(button.includes(`${variant}: "${written}"`), `SpatialButton keeps .gz-button--${variant}'s text-shadow as it is written`);
  }
  assert.ok(button.includes('const labelShadow = disabled || colors.isGlass ? "none" : (LABEL_SHADOW[variant] ?? "none");'), "the shade is thrown in plastic alone, and not by a disabled button");
  assert.ok(button.includes("<ButtonFace label={label} pending={pending} shadow={labelShadow} size={size} />"), "the label is given its shade");
});
