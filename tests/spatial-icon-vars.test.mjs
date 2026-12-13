// The kit's own art draws with the palette's roles (stroke="var(--gz-outline)": src/docs/art), which a browser reads in
// a page and not in the image it makes of an icon's document. resolveSvgVars (icon-source.ts) writes them out from the
// theme before the document is rasterised, and icon.tsx hands it the theme's own reader.
// Run: node --import ./tests/resolve-ts.mjs --test tests/spatial-icon-vars.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { theme } from "./kit-css.mjs";
import { resolveSvgVars } from "../src/spatial/icon-source.ts";

const icon = readFileSync(new URL("../src/spatial/icon.tsx", import.meta.url), "utf8");
const COIN = '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="12.5" fill="#F2C14E" stroke="var(--gz-outline)" stroke-width="2.6"/></svg>';

test("a var() of the palette is written out as the colour the theme reads for it", () => {
  const out = resolveSvgVars(COIN, theme);
  assert.equal(theme("--gz-outline"), "#5A3A28", "the theme reads the outline role");
  assert.ok(out.includes('stroke="#5A3A28"'), out);
  assert.ok(!out.includes("var("), "nothing is left to a browser that cannot read it");
  // Everything else of the document is untouched.
  assert.equal(out.replace("#5A3A28", "var(--gz-outline)"), COIN);
});

test("a fallback stands where the theme has no answer, and what nothing answers is left as written", () => {
  const svg = '<svg><path stroke="var(--gz-text, #000)"/><path stroke="var(--no-such, red)"/><path stroke="var( --no-such )"/></svg>';
  const out = resolveSvgVars(svg, theme);
  assert.ok(out.includes(`stroke="${theme("--gz-text")}"`), "the theme's answer wins over the fallback");
  assert.ok(out.includes('stroke="red"'), "the fallback stands where there is no answer");
  assert.ok(out.includes('stroke="var( --no-such )"'), "an unanswerable property is left as it was written");
});

test("negative: a resolver that answers nothing changes nothing", () => {
  assert.equal(resolveSvgVars(COIN, () => null), COIN);
});

test("SpatialIcon resolves the document with the theme's reader before it is rasterised", () => {
  assert.ok(icon.includes("iconSvg(resolveSvgVars(inlineClassPaint(markup, classes ?? {}), read), Math.max(1, Math.round(size * k)), ink, Math.max(1, Math.round(tall * k)))"), "the rasteriser is handed the resolved markup, its classes written in first");
  assert.ok(icon.includes("}, [icon, size, tall, k, ink, read, classes]);"), "a change of theme or of classes rasterises the icon again");
});
