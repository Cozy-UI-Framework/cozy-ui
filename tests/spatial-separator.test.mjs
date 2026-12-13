// The kit's separator (separator-state.ts) held against the rule that draws it (.gz-separator in
// components.css, its Liquid Glass half in glass.css) and the 2D component that renders it
// (src/components/ui/separator.tsx): the 2px of the groove, what each material paints it with, and the light
// line its box-shadow throws. Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { cssColorText, cssOuterShadows, cssPx } from "../src/spatial/css.ts";
import { glass, plastic, theme } from "./kit-css.mjs";
import { parseOuterShadows } from "../src/spatial/shadows.ts";
import { SEPARATOR, SEPARATOR_GLASS, SEPARATOR_LENGTH, SEPARATOR_PLASTIC } from "../src/spatial/separator-state.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const twoDee = source("../src/components/ui/separator.tsx");
const spatial = source("../src/spatial/components/spatial-separator.tsx");

test("the numbers are the ones .gz-separator is drawn with", () => {
  plastic.declares(
    ".gz-separator",
    "flex-shrink: 0",
    "border: 0",
    "background: var(--gz-outline-soft)",
    "box-shadow: 0 1px 0 color-mix(in srgb, var(--gz-surface-top) 80%, transparent)",
  );
  plastic.declares(".gz-separator[data-orientation=\"horizontal\"]", "width: 100%", "height: 2px");
  plastic.declares(".gz-separator[data-orientation=\"vertical\"]", "width: 2px", "height: 100%", "box-shadow: 1px 0 0 color-mix(in srgb, var(--gz-surface-top) 80%, transparent)");
  assert.equal(SEPARATOR.thickness, cssPx("2px", theme), "the groove is 2px thick, either way it runs");
  assert.deepEqual([SEPARATOR.thickness, SEPARATOR_LENGTH], [2, 384]);
  // The words each material paints the groove with are the rule's own: the light line of a horizontal groove
  // is the base rule's (the vertical rule takes it over with a line beside it).
  assert.equal(plastic.declaration(".gz-separator", "background"), SEPARATOR_PLASTIC.background);
  assert.equal(plastic.declaration(".gz-separator", "box-shadow"), SEPARATOR_PLASTIC.horizontalLight);
  assert.equal(plastic.declaration(".gz-separator[data-orientation=\"vertical\"]", "box-shadow"), SEPARATOR_PLASTIC.verticalLight);
  // The 2D component takes the orientation and the decorativeness Radix does, and nothing else.
  assert.ok(twoDee.includes('orientation = "horizontal"') && twoDee.includes("decorative = true"), "the 2D separator is decorative by default");
});

test("under Liquid Glass the groove is a strip of tinted glass, and the sheet keeps one rule for both orientations", () => {
  glass.declares(".gz-separator", "background: color-mix(in srgb, var(--gz-outline) 18%, transparent)", "box-shadow: 0 1px 0 rgb(255 255 255 / 0.45)");
  assert.equal(glass.declaration(".gz-separator", "background"), SEPARATOR_GLASS.background);
  assert.equal(glass.declaration(".gz-separator", "box-shadow"), SEPARATOR_GLASS.light);
  // No glass rule names an orientation: the vertical groove keeps the light line under it, as it is written.
  assert.ok(!glass.text.includes(".gz-separator[data-orientation"), "glass.css keeps one rule for the separator");
  // The line reads whole through the kit's reader, and the cast's own reader takes the resolved colour.
  assert.deepEqual(
    parseOuterShadows(`0 1px 0 ${cssColorText("color-mix(in srgb, var(--gz-surface-top) 80%, transparent)", theme)}`).map(({ y, blur, alpha }) => [y, blur, alpha]),
    [[1, 0, 0.8]],
  );
  assert.deepEqual(
    parseOuterShadows(SEPARATOR_GLASS.light).map(({ y, blur, alpha }) => [y, blur, alpha]),
    [[1, 0, 0.45]],
  );
  // The component reads the entry with cssOuterShadows and hands the cast the colour it resolves.
  assert.ok(spatial.includes("cssOuterShadows(lightWords, read)"), "the light line is read whole, color-mix and all");
  assert.ok(spatial.includes("colorWithAlpha(entry.color, entry.alpha)"), "the resolved colour carries its alpha");
});

test("the groove is a flat piece that casts its light line, and takes no place on the mirror", () => {
  // A flat piece: no relief, no border, no radius, its face painted from the rule's words.
  assert.ok(spatial.includes('finish="none"') && spatial.includes('relief="flat"') && spatial.includes("radius={0}"), "the groove is flat");
  assert.ok(spatial.includes("paintBackground(ctx, background, read,"), "the groove is painted from the rule's own words");
  assert.ok(spatial.includes("{shadow && <SpatialCast size={size} shadow={shadow} />}"), "the light line is a SpatialCast behind the piece");
  // Decorative, as the 2D one is: no mirror, no control.
  assert.ok(!spatial.includes("registerMirror") && !spatial.includes("useSpatialControl"), "the groove takes no place on the mirror");
  // The page says where the groove stands, and what is not carried.
  const entry = source("../src/docs/entries/spatial-separator.ts");
  assert.ok(entry.includes('section: "Layout"'), "separator is a Layout page, as in the 2D sidebar");
  assert.ok(entry.includes("not carried"), "the page names what is not carried");
});
