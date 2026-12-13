// Unit tests for the Cozy Spatial type ramp: every role is set like its 2D counterpart in the kit.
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
  // .cz-status__label { font-weight: 600 } on the line .cz-status sets: the rule's own numbers, the kit has no token for either.
  assert.deepEqual(resolveTextStyle(t, "status"), { size: 14, weight: 600, lineHeight: 1.25 });
  assert.deepEqual(resolveTextStyle(t, "display"), { size: 44, weight: 200, lineHeight: 1.3 });
  for (const variant of ["title", "label", "value", "strong", "body", "small", "status", "caption", "display"]) {
    assert.ok(resolveTextStyle(t, variant).size >= t.font.sizeXs, `${variant} stays at or above the kit minimum`);
  }
});

test("the ramp stays in step with the 2D rules it mirrors", () => {
  const css = read("../src/styles/components.css");
  const expects = [
    // title: .cz-card__title, weight from the heading rule
    ".cz-card__title { margin: 0; font-size: var(--cz-font-size-lg); line-height: var(--cz-font-line-height-heading); }",
    ":where(.cz-card__title, .cz-dialog__title, .cz-accordion__trigger, .cz-alert__title, .cz-table__head) { font-weight: var(--cz-font-weight-regular); }",
    // label: the .cz-button text
    "font-size: var(--cz-font-size-md);\n    line-height: var(--cz-font-line-height-tight);",
    // value and caption: the 2D gauge
    ".cz-gauge__readout { display: inline-flex; align-items: baseline; gap: 4px; font-size: var(--cz-font-size-xl);",
    ".cz-gauge__tick-text { fill: var(--cz-text-muted); font-size: 10px; font-weight: 700;",
    // small: .cz-card__description and every line of a block of stats
    ".cz-card__description { margin: 0; color: var(--cz-text-muted); font-size: var(--cz-font-size-sm); }",
    ".cz-iteminfo {",
    "font-size: var(--cz-font-size-sm);",
    // strong: the weight the kit gives a <strong>
    ".cz-iteminfo__value { color: var(--cz-text); font-variant-numeric: tabular-nums; }",
    // status: the label of a status pill, size-sm and half-bold; the kit's nearest weight token is weight-strong
    "gap: var(--cz-space-2);\n    font-size: var(--cz-font-size-sm);\n    line-height: 1.25;",
    ".cz-status__label { font-weight: 600; white-space: nowrap; }",
  ];
  for (const text of expects) assert.ok(css.includes(text), `components.css no longer contains: ${text}`);
  assert.ok(read("../src/components/ui/gauge.tsx").includes("<strong>{displayValue}</strong>"), "the gauge readout is a <strong>, so it is bold");
});

test("fontShorthand and lineHeightPx", () => {
  assert.equal(fontShorthand(resolveTextStyle(t, "label"), t.font.family), '400 16px "Cozy Paper", ui-rounded, system-ui, sans-serif');
  assert.equal(fontShorthand({ size: 14, weight: 700, lineHeight: 1.45 }, "Cozy"), "700 14px Cozy");
  assert.equal(lineHeightPx(resolveTextStyle(t, "title")), 26);
});

test("wrapLines breaks on words, by character for words wider than the line, and keeps paragraphs", () => {
  const len = (s) => s.length;
  assert.deepEqual(wrapLines("the cozy button", len, 9), ["the cozy", "button"]);
  assert.deepEqual(wrapLines("the cozy button", len, 15), ["the cozy button"], "exactly the width fits");
  assert.deepEqual(wrapLines("abcdefghij kl", len, 4), ["abcd", "efgh", "ij", "kl"]);
  assert.deepEqual(wrapLines("a\n\nb", len, 10), ["a", "", "b"]);
  assert.deepEqual(wrapLines("", len, 10), [""]);
  assert.deepEqual(wrapLines("  pads   spaces  ", len, 12), ["pads spaces"], "runs of spaces collapse");
});
