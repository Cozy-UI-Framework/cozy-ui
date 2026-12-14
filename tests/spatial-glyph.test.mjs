// The kit's glyphs (components/ui/glyphs.tsx: CloseGlyph, ChevronGlyph, DotsGlyph...) as the scene draws them
// (GLYPHS and paintGlyph in paint.ts): every glyph is its Goozz Icon's line paths, read from the package's data
// (packages/goozz-ui-icons/src/data) at the stroke glyphs.tsx gives it, and the painter strokes them as wide and
// fills nothing. Dependency-free.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { GLYPH, GLYPHS, paintGlyph } from "../src/spatial/paint.ts";
import { ICON_DATA } from "../packages/goozz-ui-icons/src/data/index.ts";
import { readKitGlyphs, renderTable, TABLE_FILE } from "../scripts/build-spatial-glyphs.mjs";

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

// The canvas reads a path's `d` itself; under node there is no Path2D, so one is stood in that keeps the string.
globalThis.Path2D = class {
  constructor(d) {
    this.d = d;
  }
};

test("every glyph of the kit is there, by name, as its Goozz Icon draws it, at the stroke glyphs.tsx gives it", () => {
  const glyphs = readKitGlyphs();
  assert.equal(glyphs.length, 18, "glyphs.tsx keeps all eighteen glyph names");
  assert.equal(GLYPH.box, 24);
  // Every glyph, in the order the file defines them, and none the file does not have.
  assert.deepEqual(Object.keys(GLYPHS), glyphs.map((glyph) => glyph.name));
  for (const glyph of glyphs) {
    const drawn = GLYPHS[glyph.name];
    assert.equal(drawn.icon, glyph.icon, `${glyph.name} is ${glyph.icon}`);
    assert.equal(drawn.width, glyph.width, `${glyph.name} is stroked ${glyph.width}`);
    // The line paths of the icon, as the package's data holds them, details with their minSize.
    assert.deepEqual(
      drawn.shapes.map((shape) => ({ ...shape })),
      ICON_DATA[glyph.icon].line.map((l) => (l.minSize ? { path: l.d, minSize: l.minSize } : { path: l.d })),
      `${glyph.name} is drawn with the line of ${glyph.icon}`,
    );
  }
  // The table is generated: it is what the generator writes today.
  assert.equal(readFileSync(TABLE_FILE, "utf8"), renderTable(), "src/spatial/glyph-table.ts is stale: run pnpm icons:generate");
  // The glyphs of glyphs.tsx keep their names and the strokes the kit drew them with.
  const widths = Object.fromEntries(glyphs.map((g) => [g.name, g.width]));
  assert.deepEqual(widths, { close: 3.2, check: 3.2, plus: 3.2, chevron: 3.2, search: 3.2, rain: 2.6, rice: 2.4, info: 2.6, spinner: 3.2, "arrow-up": 3.2, dots: 4, open: 3.2, refresh: 2.8, chevrons: 3.2, filter: 2.6, columns: 2.6, drop: 2.6, trash: 2.6 });
});

test("a glyph is stroked in its own units about its centre, as wide as glyphs.tsx makes it, and filled with nothing", () => {
  // CloseGlyph at 24 design px in a 2 px to 1 canvas: its two strokes, 3.2 units wide.
  const close = recorder();
  paintGlyph(close.ctx, 2, "close", 12, 10, 24, "#5A3A28");
  assert.deepEqual(close.calls, [
    ["save"],
    // The centre of the box, then the glyph's 24 units, which are 24 design px here and 48 canvas px.
    ["translate", 24, 20],
    ["scale", 2, 2],
    ["translate", -12, -12],
    ["=lineCap", "round"],
    ["=lineJoin", "round"],
    ["=strokeStyle", "#5A3A28"],
    ...GLYPHS.close.shapes.flatMap((shape) => [["=lineWidth", 3.2], ["stroke", new Path2D(shape.path)]]),
    ["restore"],
  ]);
  // InfoGlyph is stroked 2.6, every path of it.
  const info = recorder();
  paintGlyph(info.ctx, 1, "info", 8, 8, 16, "#5A3A28");
  assert.ok(info.calls.filter(([call]) => call === "=lineWidth").every(([, w]) => w === 2.6));
  // A 16px glyph draws its 24 units in 16 design px: one unit is two thirds of a px.
  assert.deepEqual(info.calls.filter(([call]) => call === "scale"), [["scale", 2 / 3, 2 / 3]]);
  // Small sizes: the drop's shine is a detail (minSize 20), left out at 16 px and painted at 24.
  const strokesOf = (size) => {
    const r = recorder();
    paintGlyph(r.ctx, 1, "drop", 12, 12, size, "#5A3A28");
    return r.calls.filter(([call]) => call === "stroke").length;
  };
  const details = GLYPHS.drop.shapes.filter((shape) => shape.minSize).length;
  assert.ok(details > 0, "the drop has a detail");
  assert.equal(strokesOf(24), GLYPHS.drop.shapes.length);
  assert.equal(strokesOf(16), GLYPHS.drop.shapes.length - details);
  assert.equal(GLYPHS.dots.width, 4, "DotsGlyph is stroked 4");
  // Turned about its centre: the chevron of a select points down while it is open.
  const turned = recorder();
  paintGlyph(turned.ctx, 1, "chevron", 12, 12, 24, "#5A3A28", 90);
  const turnedAt = turned.calls.findIndex(([call]) => call === "rotate");
  assert.ok(turnedAt > 0, "the glyph is turned");
  near(turned.calls[turnedAt][1], Math.PI / 2, "a quarter turn");
  assert.deepEqual(turned.calls.slice(turnedAt - 1, turnedAt + 1).map(([call]) => call), ["translate", "rotate"], "turned where it is centred, before it is scaled");
  // Nothing is filled, and no colour is typed for it: a glyph is its strokes, in the ink it is given.
  for (const { calls } of [close, info, turned]) assert.ok(!calls.some(([call]) => call === "fill"), "no fill");
  for (const { calls } of [close, info, turned]) assert.deepEqual(calls.filter(([call]) => call === "=fillStyle"), []);
});

function near(actual, expected, what) {
  assert.ok(Math.abs(actual - expected) < 1e-9, `${what}: ${actual} is not ${expected}`);
}
