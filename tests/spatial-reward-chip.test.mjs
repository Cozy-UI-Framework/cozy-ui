// The kit's reward chip (reward-state.ts) held against its rule (.gz-rwd in components.css, glass.css), the 2D helpers of
// src/components/ui/reward-core.tsx (sliced from its source and run) and the Spatial part that draws it. Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import { glass, plastic } from "./kit-css.mjs";
import * as local from "../src/spatial/reward-state.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const text = source("../src/components/ui/reward-core.tsx");

/** The source of `export function name` (to its closing brace) or of the one-line `export const name = …;`. */
function declaration(name) {
  const fn = text.indexOf(`export function ${name}(`);
  if (fn >= 0) return text.slice(fn, text.indexOf("\n}\n", fn) + 2).replace(/^export /, "");
  const one = text.indexOf(`export const ${name} =`);
  if (one < 0) throw new Error(`reward-core.tsx has no ${name}`);
  return text.slice(one, text.indexOf("\n", one)).replace(/^export /, "");
}
const NAMES = ["isCurrencyReward", "isItemReward", "isRewardValue", "rewardLabel"];
// The 2D helpers' imports, stood in for: React.isValidElement (always false here: the values tested are plain objects),
// formatAmount (the economy-core function, run from the economy copy it is held to by its own test) and DEFAULT_CURRENCIES.
const twoDee = new Function(
  `const React = { isValidElement: () => false };\nconst DEFAULT_CURRENCIES = { coin: { label: "Coins" }, gem: { label: "Gems" } };\nconst formatAmount = (n, compact = false) => new Intl.NumberFormat("en", compact && Math.abs(n) >= 10000 ? { notation: "compact", maximumFractionDigits: 1 } : {}).format(n);\n${stripTypeScriptTypes(NAMES.map(declaration).join("\n"))}\nreturn { ${NAMES.join(", ")} };`,
)();

const CURRENCIES = { coin: { label: "Coins", icon: "coin.png", color: "#f5c542" }, gem: { label: "Gems" } };
const COIN = { currency: "coin", amount: 120 };
const RICE = { item: { id: "rice", name: "Rice seeds", icon: "rice.png", quantity: 1 }, quantity: 5 };
const REWARDS = [COIN, { currency: "gem", amount: 12500 }, { item: { id: "hoe", name: "Hoe" } }, RICE, { item: { id: "egg", name: "Egg", quantity: 3 } }];

test("the numbers are the rule's", () => {
  plastic.declares(".gz-rwd", "gap: 6px", "padding: 3px 12px 3px 4px", "border: 2px solid var(--gz-outline)", "border-radius: var(--gz-radius-full)", "background: var(--gz-surface-sunken)", "font-size: 14px", "line-height: 1.2");
  plastic.declares(".gz-rwd__icon", "width: 26px", "height: 26px");
  plastic.declares(".gz-rwd__letter", "font-size: 13px", "font-weight: 800", "background: var(--cur, var(--gz-surface-top))");
  plastic.declares('.gz-rwd[data-layout="stack"]', "gap: 1px", "padding: 0", "border: 0", "font-size: 13px");
  plastic.declares('.gz-rwd[data-layout="stack"] .gz-rwd__icon', "width: var(--rwd-icon, 36px)", "height: var(--rwd-icon, 36px)");
  plastic.declares(".gz-rwd__text b", "font-weight: 800");
  assert.deepEqual(
    [local.RWD_RULE.gapPx, local.RWD_RULE.padTopPx, local.RWD_RULE.padRightPx, local.RWD_RULE.padBottomPx, local.RWD_RULE.padLeftPx, local.RWD_RULE.borderPx, local.RWD_RULE.fontPx, local.RWD_RULE.lineHeight, local.RWD_RULE.iconPx],
    [6, 3, 12, 3, 4, 2, 14, 1.2, 26],
  );
  assert.deepEqual([local.RWD_RULE.letterPx, local.RWD_RULE.stackFontPx, local.RWD_RULE.stackGapPx, local.RWD_RULE.stackIconPx], [13, 13, 1, 36]);
});

test("glass takes the outline and keeps the rim, and paints the sheen over the sunken tint", () => {
  glass.declares(".gz-rwd", "border-color: transparent", "box-shadow: var(--gz-glass-rim)");
  glass.declares(".gz-rwd", "background: var(--gz-glass-sheen), color-mix(in srgb, var(--gz-surface-sunken) 60%, transparent)");
  glass.declares('.gz-rwd[data-layout="stack"]', "background: none", "box-shadow: none");
});

test("the copied 2D helpers agree with reward-core.tsx on every kind of reward and value", () => {
  for (const r of REWARDS) {
    assert.equal(local.isCurrencyReward(r), twoDee.isCurrencyReward(r), `currency ${JSON.stringify(r)}`);
    assert.equal(local.isItemReward(r), twoDee.isItemReward(r), `item ${JSON.stringify(r)}`);
    assert.equal(local.rewardLabel(r, CURRENCIES), twoDee.rewardLabel(r, CURRENCIES), `label ${JSON.stringify(r)}`);
  }
  for (const v of [COIN, [COIN, RICE], [], [COIN, "x"], "text", null, 7, { name: "no" }]) {
    assert.equal(local.isRewardValue(v), twoDee.isRewardValue(v), `value ${JSON.stringify(v)}`);
  }
  assert.equal(local.rewardLabel(COIN, CURRENCIES), "120 Coins");
  assert.equal(local.rewardLabel(RICE), "Rice seeds ×5");
  assert.equal(local.rewardLabel({ item: { id: "hoe", name: "Hoe" } }), "Hoe");
});

test("the parts a chip shows, as RewardChip renders them", () => {
  assert.deepEqual(local.rewardParts(COIN, CURRENCIES), { icon: "coin.png", letter: "C", amount: "120", name: "Coins", short: "+120", count: "", kind: "currency" });
  assert.deepEqual(local.rewardParts({ currency: "gem", amount: 12500 }, CURRENCIES).short, "+12.5K");
  assert.deepEqual(local.rewardParts(RICE).count, "×5");
  assert.equal(local.rewardParts(RICE).short, "×5");
  assert.equal(local.rewardParts({ item: { id: "hoe", name: "Hoe" } }).short, "");
  assert.equal(local.rewardParts({ currency: "gem", amount: 3 }, CURRENCIES).icon, null, "a currency without an icon falls back to the letter");
});

test("an inline chip is its icon, the gap, its text and the padding and border round them", () => {
  const parts = local.rewardParts(COIN, CURRENCIES);
  const box = local.rewardChipSize("inline", parts, { amountWidth: 20, nameWidth: 50, shortWidth: 0 });
  assert.equal(box.width, 4 + 26 + 6 + 20 + 50 + 12 + 2 * 2, "padding left, icon, gap, text, padding right, border");
  assert.ok(Math.abs(box.height - (26 + 3 + 3 + 2 * 2)) < 1e-9, "the 26px icon is taller than the 16.8px line");
  assert.deepEqual(local.rewardIconBox("inline", box), { x: 2 + 4, y: (box.height - 26) / 2, size: 26 });
});

test("a stack chip is its icon over a short amount, one line of 13px apart by 1px", () => {
  const parts = local.rewardParts({ currency: "gem", amount: 12500 }, CURRENCIES);
  const box = local.rewardChipSize("stack", parts, { amountWidth: 0, nameWidth: 0, shortWidth: 40 });
  assert.ok(Math.abs(box.height - (36 + 1 + 13 * 1.2)) < 1e-9, "icon 36, gap 1, line 15.6");
  assert.equal(box.width, 40, "as wide as the short amount when that is wider than the icon");
  const bare = local.rewardChipSize("stack", local.rewardParts({ item: { id: "hoe", name: "Hoe" } }), { amountWidth: 0, nameWidth: 0, shortWidth: 0 });
  assert.deepEqual(bare, { width: 36, height: 36 }, "no short amount: the icon alone");
  assert.deepEqual(local.rewardIconBox("stack", box), { x: (40 - 36) / 2, y: 0, size: 36 }, "the icon sits at the top, centred across the 40px stack");
});

test("the part reads the rule's words through the theme and draws no look of its own", () => {
  const part = source("../src/spatial/reward-chip.tsx");
  assert.ok(part.includes('tone="sunken"'), "the face is the rule's sunken pill");
  assert.ok(part.includes('useSpatialNote(id, "img", rewardLabel(reward, currencies))'), "the chip is an image named by its reward, as the 2D role is");
  assert.ok(part.includes("<SpatialImage") && part.includes("<SpatialIcon"), "an icon is a URL or a node, as GameIcon takes it");
  assert.ok(part.includes("RWD_RULE.borderPx"), "the 2px outline is the rule's");
  assert.ok(!/"#[0-9a-fA-F]{3,8}"|\brgba?\(/.test(part), "no colour literal");
  assert.ok(!/\bfillStyle\s*=\s*"/.test(part), "the disc colour is read through the theme, not written");
});

test("negative: a chip that forgot the 2px outline would be 4px narrower and 4px shorter", () => {
  const parts = local.rewardParts(COIN, CURRENCIES);
  const real = local.rewardChipSize("inline", parts, { amountWidth: 20, nameWidth: 50, shortWidth: 0 });
  const bare = { width: real.width - 4, height: real.height - 4 };
  assert.equal(real.width - bare.width, 2 * local.RWD_RULE.borderPx);
  assert.equal(real.height - bare.height, 2 * local.RWD_RULE.borderPx);
});
