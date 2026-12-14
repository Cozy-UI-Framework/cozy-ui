// Unit tests for the Goozz Spatial type ramp: every role is set like its 2D counterpart in the kit.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fontShorthand, lineHeightPx, resolveTextStyle, wrapLines } from "../src/spatial/text-style.ts";
import { SPATIAL_TOKEN_DEFAULTS as t } from "../src/spatial/tokens.ts";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("each role takes size, weight and line height from the tokens its 2D counterpart uses", () => {
  assert.deepEqual(resolveTextStyle(t, "title"), { size: 20, weight: 400, lineHeight: 1.3 });
  assert.deepEqual(resolveTextStyle(t, "label"), { size: 16, weight: 400, lineHeight: 1.2 });
  assert.deepEqual(resolveTextStyle(t, "value"), { size: 24, weight: 700, lineHeight: 1.2 });
  assert.deepEqual(resolveTextStyle(t, "body"), { size: 16, weight: 400, lineHeight: 1.45 });
  assert.deepEqual(resolveTextStyle(t, "small"), { size: 14, weight: 400, lineHeight: 1.45 });
  assert.deepEqual(resolveTextStyle(t, "caption"), { size: 12, weight: 700, lineHeight: 1.45 });
  assert.deepEqual(resolveTextStyle(t, "strong"), { size: 16, weight: 700, lineHeight: 1.2 });
  // .gz-status__label { font-weight: 600 } on the line .gz-status sets: the rule's own numbers, the kit has no token for either.
  assert.deepEqual(resolveTextStyle(t, "status"), { size: 14, weight: 600, lineHeight: 1.25 });
  assert.deepEqual(resolveTextStyle(t, "display"), { size: 44, weight: 400, lineHeight: 1.3 });
  for (const variant of ["title", "label", "value", "strong", "body", "small", "status", "caption", "display"]) {
    assert.ok(resolveTextStyle(t, variant).size >= t.font.sizeXs, `${variant} stays at or above the kit minimum`);
  }
});

test("the ramp stays in step with the 2D rules it mirrors", () => {
  const css = read("../src/styles/components.css");
  const expects = [
    // title: .gz-card__title, weight from the heading rule
    ".gz-card__title { margin: 0; font-size: var(--gz-font-size-lg); line-height: var(--gz-font-line-height-heading); }",
    ":where(.gz-card__title, .gz-dialog__title, .gz-accordion__trigger, .gz-alert__title, .gz-table__head) { font-weight: var(--gz-font-weight-regular); }",
    // label: the .gz-button text
    "font-size: var(--gz-font-size-md);\n    line-height: var(--gz-font-line-height-tight);",
    // value and caption: the 2D gauge
    ".gz-gauge__readout { display: inline-flex; align-items: baseline; gap: 4px; font-size: var(--gz-font-size-xl);",
    ".gz-gauge__tick-text { fill: var(--gz-text-muted); font-size: 10px; font-weight: 700;",
    // small: .gz-card__description and every line of a block of stats
    ".gz-card__description { margin: 0; color: var(--gz-text-muted); font-size: var(--gz-font-size-sm); }",
    ".gz-iteminfo {",
    "font-size: var(--gz-font-size-sm);",
    // strong: the weight the kit gives a <strong>
    ".gz-iteminfo__value { color: var(--gz-text); font-variant-numeric: tabular-nums; }",
    // status: the label of a status pill, size-sm and half-bold; the kit's nearest weight token is weight-strong
    "gap: var(--gz-space-2);\n    font-size: var(--gz-font-size-sm);\n    line-height: 1.25;",
    ".gz-status__label { font-weight: 600; white-space: nowrap; }",
  ];
  for (const text of expects) assert.ok(css.includes(text), `components.css no longer contains: ${text}`);
  assert.ok(read("../src/components/ui/gauge.tsx").includes("<strong>{displayValue}</strong>"), "the gauge readout is a <strong>, so it is bold");
});

test("fontShorthand and lineHeightPx", () => {
  assert.equal(fontShorthand(resolveTextStyle(t, "label"), t.font.family), '400 16px "Goozz Sans Text", ui-sans-serif, system-ui, sans-serif');
  assert.equal(fontShorthand(resolveTextStyle(t, "label"), t.font.familyPaper), '400 16px "Goozz Paper", ui-rounded, system-ui, sans-serif', "the Paper material's face");
  assert.equal(fontShorthand({ size: 14, weight: 700, lineHeight: 1.45 }, "Goozz"), "700 14px Goozz");
  assert.equal(lineHeightPx(resolveTextStyle(t, "title")), 26);
});

test("wrapLines breaks on words, by character for words wider than the line, and keeps paragraphs", () => {
  const len = (s) => s.length;
  assert.deepEqual(wrapLines("the warm button", len, 9), ["the warm", "button"]);
  assert.deepEqual(wrapLines("the warm button", len, 15), ["the warm button"], "exactly the width fits");
  assert.deepEqual(wrapLines("abcdefghij kl", len, 4), ["abcd", "efgh", "ij", "kl"]);
  assert.deepEqual(wrapLines("a\n\nb", len, 10), ["a", "", "b"]);
  assert.deepEqual(wrapLines("", len, 10), [""]);
  assert.deepEqual(wrapLines("  pads   spaces  ", len, 12), ["pads spaces"], "runs of spaces collapse");
});
