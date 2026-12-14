// Goozz Spatial paints in the 2D kit's typeface: Goozz Sans on Plastic and Liquid Glass, Goozz Paper under Paper, and a
// data-font choice on <html> wins over the material. Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { spatialFontChoice, spatialTypeface } from "../src/spatial/typeface.ts";
import { SPATIAL_TOKEN_DEFAULTS as t } from "../src/spatial/tokens.ts";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const SANS = '"Goozz Sans Text", ui-sans-serif, system-ui, sans-serif';
const PAPER = '"Goozz Paper", ui-rounded, system-ui, sans-serif';
// What <html> resolves to under data-material="paper" (tokens.css): both families are the Paper stack.
const paperHtml = { ...t, font: { ...t.font, family: PAPER, familyDisplay: PAPER } };

test("the defaults are Goozz Sans, with Goozz Paper as the paper token", () => {
  assert.equal(t.font.family, SANS);
  assert.match(t.font.familyDisplay, /^"Goozz Sans Display", "Goozz Sans Text"/);
  assert.equal(t.font.familyPaper, PAPER);
});

test("a control in <html>'s own material paints with <html>'s tokens", () => {
  for (const m of ["plastic", "glass", "paper"]) assert.equal(spatialTypeface(t, { material: m, domMaterial: m }), t);
  assert.equal(spatialTypeface(t, { material: "glass", domMaterial: "plastic" }).font.family, SANS, "glass follows plastic");
});

test("a control scoped to another material takes that material's face", () => {
  const paper = spatialTypeface(t, { material: "paper", domMaterial: "plastic" });
  assert.equal(paper.font.family, PAPER);
  assert.equal(paper.font.familyDisplay, PAPER);
  assert.equal(paper.font.sizeMd, t.font.sizeMd, "only the families change");
  for (const m of ["plastic", "glass"]) {
    const sans = spatialTypeface(paperHtml, { material: m, domMaterial: "paper" });
    assert.equal(sans.font.family, SANS);
    assert.equal(sans.font.familyDisplay, t.font.familyDisplay);
  }
});

test("a data-font choice on <html> wins over every material", () => {
  assert.equal(spatialTypeface(t, { material: "paper", domMaterial: "plastic", domFont: "sans" }), t);
  assert.equal(spatialTypeface(paperHtml, { material: "glass", domMaterial: "paper", domFont: "paper" }), paperHtml);
  assert.equal(spatialFontChoice("sans"), "sans");
  assert.equal(spatialFontChoice("paper"), "paper");
  for (const v of [null, undefined, "", "auto", "comic"]) assert.equal(spatialFontChoice(v), null);
});

test("the theme applies it to every control and re-reads when data-font changes", () => {
  const theme = read("src/spatial/theme.ts");
  assert.match(theme, /spatialTypeface\(liveTokens, \{ material: colors\.material/);
  assert.match(theme, /"data-material", "data-font"/);
  assert.match(theme, /getAttribute\("data-font"\)/);
});
