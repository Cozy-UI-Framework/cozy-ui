// The kit's purchase dialog (purchase-dialog-state.ts) held against its rule (.gz-purchase in components.css and glass.css),
// the 2D PurchaseDialog's own source (src/components/ui/purchase-dialog.tsx: its labels, its fill, its long press) and the
// Spatial part that draws it. Run: node --import ./tests/resolve-ts.mjs --test tests/spatial-purchase-dialog.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import { glass, kitPlays, plastic } from "./kit-css.mjs";
import * as local from "../src/spatial/purchase-dialog-state.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const twoDeeText = source("../src/components/ui/purchase-dialog.tsx");

/** The source of a labelled const (to the end of its object literal) or of a function (to its closing brace). */
function declaration(name) {
  const fn = twoDeeText.indexOf(`function ${name}(`);
  if (fn >= 0) return twoDeeText.slice(fn, twoDeeText.indexOf("\n}\n", fn) + 2);
  const one = twoDeeText.search(new RegExp(`const ${name}\\b[^=\\n]*=`));
  if (one < 0) throw new Error(`purchase-dialog.tsx has no ${name}`);
  const end = name === "DEFAULT_LABELS" ? twoDeeText.indexOf("\n};", one) + 3 : twoDeeText.indexOf("\n", one);
  return twoDeeText.slice(one, end);
}
// The 2D fill and default labels, run from their own source.
const twoDee = new Function(`${stripTypeScriptTypes(["DEFAULT_LABELS", "fill"].map(declaration).join("\n"))}\nreturn { DEFAULT_LABELS, fill };`)();

test("the 2D labels and fill are the Spatial dialog's, word for word", () => {
  assert.deepEqual(local.DEFAULT_PURCHASE_LABELS, twoDee.DEFAULT_LABELS);
  for (const [text, vars] of [["Bought {quantity}× {name}", { quantity: 2, name: "Seeds" }], ["Need {amount} more {currency}", { amount: "5", currency: "Coins" }], ["{missing}!", {}]]) {
    assert.equal(local.fillPurchaseText(text, vars), twoDee.fill(text, vars), text);
  }
});

test("the rule's numbers are the stylesheet's, in plastic and under Liquid Glass", () => {
  plastic.declares(".gz-purchase", "gap: var(--gz-space-3)", "max-width: 420px");
  plastic.declares(".gz-purchase__head", "gap: var(--gz-space-1)", "padding-right: 48px");
  plastic.declares(".gz-purchase__item", "padding: var(--gz-space-3)", "gap: var(--gz-space-3)", "border-radius: var(--gz-radius-lg)");
  plastic.declares(".gz-purchase__icon", "width: 64px", "height: 64px", "padding: 6px", "border-radius: var(--gz-radius-md)");
  plastic.declares(".gz-purchase__pop", "width: 96px", "height: 96px", "padding: 10px");
  plastic.declares(".gz-purchase__units", "margin-left: 0.5em", "padding: 1px 0.5em", "border: 2px solid var(--gz-outline)", "font-size: 0.7em", "font-weight: 800", "vertical-align: 0.15em");
  plastic.declares(".gz-purchase__name", "font-size: var(--gz-font-size-lg)", "line-height: 1.25");
  plastic.declares(".gz-purchase__row", "gap: var(--gz-space-3)");
  plastic.declares(".gz-purchase__qty", "min-width: 2.2ch", "font-weight: 800");
  plastic.declares(".gz-purchase__total", "padding: var(--gz-space-2) var(--gz-space-3)", "border: var(--gz-border-thin) solid var(--gz-outline-soft)", "border-radius: var(--gz-radius-md)");
  plastic.declares(".gz-purchase__free", "font-size: 19px", "font-weight: 800");
  plastic.declares(".gz-purchase__cur-icon", "width: 22px", "height: 22px");
  plastic.declares(".gz-purchase__balances", "gap: var(--gz-space-2)");
  plastic.declares(".gz-purchase__need", "padding: var(--gz-space-2) var(--gz-space-3)", "border: var(--gz-border-thin) solid var(--gz-danger)", "border-radius: var(--gz-radius-md)");
  plastic.declares(".gz-purchase__error", "padding: var(--gz-space-2) var(--gz-space-3)", "font-weight: 700", "background: var(--gz-danger)");
  plastic.declares(".gz-purchase__success-text", "font-size: var(--gz-font-size-lg)", "font-weight: 800");
  plastic.declares(".gz-purchase__actions", "gap: var(--gz-space-3)");
  plastic.declares(".gz-purchase__pop", `animation: ${local.PURCHASE_ANIMATION.pop}`);
  assert.ok(kitPlays(local.PURCHASE_ANIMATION.pop), "the pop is a shorthand the kit plays");
  assert.deepEqual([local.PURCHASE_RULE.maxWidth, local.PURCHASE_RULE.headPadRight, local.PURCHASE_RULE.icon, local.PURCHASE_RULE.iconPad, local.PURCHASE_RULE.pop, local.PURCHASE_RULE.popPad], [420, 48, 64, 6, 96, 10]);
  assert.deepEqual([local.PURCHASE_RULE.unitsMarginEm, local.PURCHASE_RULE.unitsPadYPx, local.PURCHASE_RULE.unitsPadXEm, local.PURCHASE_RULE.unitsBorderPx, local.PURCHASE_RULE.unitsFontEm, local.PURCHASE_RULE.unitsValignEm], [0.5, 1, 0.5, 2, 0.7, 0.15]);
  assert.deepEqual([local.PURCHASE_RULE.qtyMinWidthCh, local.PURCHASE_RULE.freePx, local.PURCHASE_RULE.curIcon], [2.2, 19, 22]);
  assert.equal(local.PURCHASE_RULE.nameLineHeight, 1.25);
  assert.equal(local.PURCHASE_PAINT.total, "var(--gz-surface-sunken)");
});

test("under Liquid Glass the item and the total are panes, the need a tinted pane, and the pop keeps its rim", () => {
  glass.declares(".gz-purchase__item", "border-color: color-mix(in srgb, var(--rarity, var(--gz-outline)) 40%, transparent)", "box-shadow: var(--gz-glass-rim)");
  glass.declares(".gz-purchase__total", "border-color: color-mix(in srgb, var(--rarity, var(--gz-outline)) 40%, transparent)", "box-shadow: var(--gz-glass-rim)");
  glass.declares(".gz-purchase__need", "border-color: color-mix(in srgb, var(--gz-danger) 55%, transparent)", "box-shadow: var(--gz-glass-rim)");
});

test("the arithmetic: the quantity clamps, a real price is one, the totals and the shortfall", () => {
  assert.equal(local.clampQuantity(0, 5), 1);
  assert.equal(local.clampQuantity(9, 5), 5);
  assert.equal(local.maxPurchases(true, 20), 1, "a real-money price is one purchase");
  assert.equal(local.maxPurchases(false, 0), 1);
  assert.deepEqual(local.scalePrice({ currency: "coin", amount: 5, was: 6 }, 3), { currency: "coin", amount: 15, was: 18 });
  assert.equal(local.scalePrice("free", 3), "free");
  assert.deepEqual(local.amountsOf([{ currency: "coin", amount: 30 }, { currency: "gem", amount: 2 }, "free"]), { coin: 30, gem: 2 });
  assert.equal(local.canConfirm([{ currency: "coin", amount: 30 }], { coin: 12 }, false), false, "short of coins: no confirm");
  assert.equal(local.canConfirm([{ currency: "coin", amount: 30 }], { coin: 30 }, false), true);
  assert.equal(local.canConfirm([{ currency: "coin", amount: 30 }], { coin: 30 }, true), false, "a purchase running: no confirm");
  assert.equal(local.canConfirm([{ currency: "coin", amount: 30 }], undefined, false), true, "no wallet: the dialog never blocks the button");
});

test("a held stepper waits for the 2D long press, then steps once and again while it is held", () => {
  assert.equal(local.stepperRepeat(0), 0);
  assert.equal(local.stepperRepeat(499), 0, "no step before 500 ms");
  assert.equal(local.stepperRepeat(500), 1, "the long press steps once at 500 ms");
  assert.equal(local.stepperRepeat(500 + local.STEPPER.repeatMs), 2);
  assert.equal(local.STEPPER.longPressMs, 500, "the 2D onLong fires at 500 ms");
  assert.equal(local.STEPPER.longStep, 10, "and steps by ten");
});

test("the rows of the dialog stack with a gap between them and end at the last", () => {
  assert.deepEqual(local.stackRows([10, 20, 30], 8), { tops: [0, 18, 46], end: 76 });
  assert.deepEqual(local.stackRows([], 8), { tops: [], end: 0 });
});

test("the Spatial part is the 2D dialog's props on the kit's dialog, with the stepper and the confirm on the mirror", () => {
  const part = source("../src/spatial/components/spatial-purchase-dialog.tsx");
  for (const prop of ["open", "defaultOpen", "onOpenChange", "item", "wallet", "currencies", "maxQuantity", "quantity", "defaultQuantity", "onQuantityChange", "onConfirm", "status", "error", "onDone", "onGetMore", "realMoneyNote", "trigger", "labels"]) {
    assert.ok(new RegExp(`\\b${prop}\\??:`).test(part), `SpatialPurchaseDialogProps has ${prop}`);
  }
  assert.ok(part.includes("<SpatialDialog"), "the purchase dialog is the kit's dialog");
  assert.ok(part.includes("useSpatialControl"), "every control is on the input model");
  assert.ok(!/"#[0-9a-fA-F]{3,8}"|\brgba?\(/.test(part), "no colour literal");
  assert.ok(!part.includes("getContext("), "no canvas in the component");
});

test("negative: a stepper whose long press came at 600 ms (not 500) would fail the arithmetic", () => {
  assert.equal(local.stepperRepeat(499), 0, "499 ms is no step");
  assert.equal(local.stepperRepeat(500), 1, "500 ms is the first step: a threshold of 600 would give 0 here");
});
