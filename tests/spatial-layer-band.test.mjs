// The gradient band of a layer's face (the dialog and the sheet of the kit) held against the 2D rules (.gz-dialog and
// .gz-sheet in components.css, their Liquid Glass half in glass.css) and the words the Spatial layer keeps for them
// (layer-rule.ts, the surface's finish and shade in surface.tsx and material.ts, layer.tsx's depth and band).
// Run: node --import ./tests/resolve-ts.mjs --test tests/spatial-layer-band.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { glass, plastic } from "./kit-css.mjs";
import { LAYER_LOOK } from "../src/spatial/layer-rule.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("the 2D dialog and sheet paint the band the kit paints: the gradient through the page, 52% and 40%", () => {
  plastic.declares(".gz-dialog", "border: var(--gz-border-frame) solid var(--gz-outline)", "background: linear-gradient(180deg, var(--gz-surface-top) 0, var(--gz-page) 52%, var(--gz-surface-bottom) 100%)");
  plastic.declares(".gz-sheet", "border: var(--gz-border-frame) solid var(--gz-outline)", "background: linear-gradient(180deg, var(--gz-surface-top) 0, var(--gz-page) 40%, var(--gz-surface-bottom) 100%)");
  const material = source("../src/spatial/material.ts");
  assert.ok(material.includes("const BOARD_PAGE_AT = { dialog: 0.52, sheet: 0.4 } as const;"), "the page stop of a board is 52% for the dialog and 40% for the sheet");
  assert.ok(material.includes("function board(colors: GoozzSpatialColors, pageAt: number): SpatialShade {") && material.includes("{ at: pageAt, color: colors.page }"), "the band is surface-top, page, surface-bottom");
  assert.equal(LAYER_LOOK.dialog.shade, "dialog", "the dialog's face is the dialog shade");
  assert.equal(LAYER_LOOK.sheet.shade, "sheet", "the sheet's face is the sheet shade");
  assert.equal(LAYER_LOOK.dialog.finish, "dialog");
  assert.equal(LAYER_LOOK.sheet.finish, "sheet");
});

test("the frame, the light and the shade of a board are the 2D insets, and a dialog's drop is its 10px outline", () => {
  plastic.declares(".gz-dialog", "box-shadow: inset 0 0 0 4px var(--gz-outline-soft), inset 0 8px 0 4px rgb(255 255 255 / 0.3), inset 0 -8px 0 4px rgb(0 0 0 / 0.14), 0 10px 0 var(--gz-outline), 0 28px 42px -10px var(--gz-contact), 0 8px 16px -6px color-mix(in srgb, var(--gz-contact) 60%, transparent)");
  plastic.declares(".gz-sheet", "box-shadow: inset 0 0 0 4px var(--gz-outline-soft), 0 0 30px -6px var(--gz-contact)");
  const surface = source("../src/spatial/surface.tsx");
  assert.ok(surface.includes("const DIALOG_EDGE = { inset: 4, depth: 8, light: 0.3, shade: 0.14 } as const;"), "the light and the shade inside a dialog: 4px, 8px deep, 0.3 and 0.14");
  assert.ok(surface.includes("const BOARD_FRAME = 4;"), "the outline-soft frame of a board is 4px");
  assert.ok(surface.includes('paintInsetFrame(ctx, padding, corner, { x: 0, y: 0, spread: BOARD_FRAME, color: colors.outlineSoft, alpha: 1 }, k);'), "the frame is painted in --gz-outline-soft");
  assert.equal(LAYER_LOOK.dialog.depth, 10, "0 10px 0 var(--gz-outline): the dialog stands 10px on its outline");
  assert.equal(LAYER_LOOK.sheet.depth, "frame", "a sheet casts no solid drop: its depth is the frame");
});

test("under Liquid Glass a board has no border and no band of its own, and keeps the rim", () => {
  // One selector of the rule's list at a time, as the sheet reader takes it.
  for (const selector of [".gz-dialog", ".gz-sheet"]) glass.declares(selector, "border-width: 0", "box-shadow: var(--gz-glass-rim), 0 24px 48px -16px rgb(0 0 0 / 0.35), 0 4px 10px rgb(0 0 0 / 0.08)");
  const surface = source("../src/spatial/surface.tsx");
  assert.ok(surface.includes("return glass && finish !== \"field\" ? 0 : tokens.border[FINISH_BORDER[finish]];"), "a board's border is none under glass");
  assert.ok(surface.includes('  dialog: "frame",\n  sheet: "frame",'), "a board's border is the frame token in plastic");
});

test("the layer draws the band of its face with the look the rule gives it, and no band of its own", () => {
  const layer = source("../src/spatial/layer.tsx");
  assert.ok(layer.includes("const shade = look.shade ? resolveSpatialShade(colors, look.shade) : undefined;"), "the shade is the rule's");
  assert.ok(layer.includes("finish={look.finish}") && layer.includes("shade={shade}"), "the face is given its finish and its shade");
  assert.ok(layer.includes("band={0}"), "the layer has no outline band of its own: the 2D board has none");
  assert.ok(layer.includes("const thickness = (look.depth === \"frame\" ? tokens.border.frame : look.depth) * px(1);"), "a sheet's wall is its frame, a dialog's is its 10px");
});

test("negative: a band of 40% on the dialog would be caught", () => {
  const material = source("../src/spatial/material.ts");
  assert.ok(!material.includes("const BOARD_PAGE_AT = { dialog: 0.4, sheet: 0.4 } as const;"), "the dialog is not the sheet's 40%");
  assert.ok(material.includes("dialog: 0.52"), "and it is 52%");
});
