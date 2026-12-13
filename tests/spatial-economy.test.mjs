// The Goozz Spatial copy of the kit's money (src/spatial/economy-state.ts) agrees with the 2D economy-core: the test
// slices each function out of src/components/ui/economy-core.tsx (it loads React, so it cannot be imported), strips
// its types and runs it. Run: node --import ./tests/resolve-ts.mjs --test tests/spatial-economy.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import * as local from "../src/spatial/economy-state.ts";

const text = readFileSync(new URL("../src/components/ui/economy-core.tsx", import.meta.url), "utf8");
/** The source of `export function name`, or of the one-line `export const name = …;`, with its types stripped by the caller. */
function declaration(name) {
  const fn = text.indexOf(`export function ${name}(`);
  if (fn >= 0) return text.slice(fn, text.indexOf("\n}\n", fn) + 2).replace(/^export /, "");
  const one = text.indexOf(`export const ${name} =`);
  assert.ok(one >= 0, `economy-core.tsx has no ${name}`);
  return text.slice(one, text.indexOf("\n", one)).replace(/^export /, "");
}
const NAMES = ["formatAmount", "isRealPrice", "isCurrencyPrice", "canAfford", "spend", "priceLabel"];
// priceLabel's default parameter is the 2D kit's DEFAULT_CURRENCIES (React nodes): stood in for by their labels.
const twoDee = new Function(
  `const DEFAULT_CURRENCIES = { coin: { label: "Coins" }, gem: { label: "Gems" } };\n${stripTypeScriptTypes(NAMES.map(declaration).join("\n"))}\nreturn { ${NAMES.join(", ")} };`,
)();
const CURRENCIES = { coin: { label: "Coins" }, gem: { label: "Gems" }, energy: { label: "Energy" } };
const PRICES = [{ currency: "coin", amount: 120 }, { currency: "gem", amount: 3, was: 5 }, { real: "$4.99" }, { real: "$9.99", was: "$14.99" }, "free", { currency: "ghost", amount: 1 }];
const WALLETS = [{}, { coin: 1250, gem: 40 }, { coin: 119 }, { coin: 120, gem: 3 }];

test("the 2D functions ran from their own source answer what the 2D docs say", () => {
  assert.equal(twoDee.formatAmount(1250), "1,250");
  assert.equal(twoDee.formatAmount(12500, true), "12.5K");
  assert.equal(twoDee.formatAmount(3_400_000, true), "3.4M");
  assert.equal(twoDee.priceLabel({ currency: "coin", amount: 120 }, CURRENCIES), "120 Coins");
});

test("formatAmount agrees, plain and compact, either side of the 10,000 where the rule turns compact", () => {
  for (const n of [0, 7, 999, 1250, 9999, 10_000, 12_500, 999_999, 3_400_000, -15_000]) {
    for (const compact of [false, true]) assert.equal(local.formatAmount(n, compact), twoDee.formatAmount(n, compact), `${n} ${compact}`);
  }
});

test("the price tests, canAfford and spend agree for every kind of price and wallet", () => {
  for (const price of PRICES) {
    assert.equal(local.isRealPrice(price), twoDee.isRealPrice(price), `real ${JSON.stringify(price)}`);
    assert.equal(local.isCurrencyPrice(price), twoDee.isCurrencyPrice(price), `currency ${JSON.stringify(price)}`);
    assert.equal(local.priceLabel(price, CURRENCIES), twoDee.priceLabel(price, CURRENCIES), `label ${JSON.stringify(price)}`);
    for (const wallet of WALLETS) {
      assert.equal(local.canAfford(price, wallet), twoDee.canAfford(price, wallet), `afford ${JSON.stringify(price)} ${JSON.stringify(wallet)}`);
      assert.deepEqual(local.spend(wallet, price), twoDee.spend(wallet, price), `spend ${JSON.stringify(price)} ${JSON.stringify(wallet)}`);
    }
  }
  // A list of prices is summed per currency.
  const both = [{ currency: "coin", amount: 100 }, { currency: "coin", amount: 30 }];
  assert.equal(local.canAfford(both, { coin: 129 }), false);
  assert.equal(local.canAfford(both, { coin: 130 }), true);
  assert.deepEqual(local.spend({ coin: 130 }, both), { coin: 0 });
  assert.equal(local.canAfford(both, { coin: 129 }), twoDee.canAfford(both, { coin: 129 }));
});

test("negative: a copy that forgets to sum a list of prices would be caught", () => {
  const both = [{ currency: "coin", amount: 100 }, { currency: "coin", amount: 30 }];
  const each = (prices, wallet) => prices.every((p) => (wallet[p.currency] ?? 0) >= p.amount);
  assert.equal(each(both, { coin: 129 }), true, "each price alone is covered by 129");
  assert.notEqual(each(both, { coin: 129 }), twoDee.canAfford(both, { coin: 129 }), "but together they are not");
});
