// The kit's price tag (price-tag-state.ts) held against its rule (.gz-price in components.css), the 2D PriceTag
// (src/components/ui/economy-core.tsx) and the Spatial part that draws it. Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { plastic } from "./kit-css.mjs";
import { PRICE_FONT, PRICE_RULE, layoutPrice, priceParts, priceSpoken } from "../src/spatial/price-tag-state.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const near = (a, b, what) => assert.ok(Math.abs(a - b) < 1e-9, `${what}: ${a} is not ${b}`);

test("the numbers are the rule's", () => {
  plastic.declares(".gz-price", "gap: 0.3em", "font-size: 15px", "line-height: 1");
  plastic.declares('.gz-price[data-size="sm"]', "font-size: 13px");
  plastic.declares('.gz-price[data-size="lg"]', "font-size: 19px");
  plastic.declares(".gz-price__icon", "width: 1.35em", "height: 1.35em");
  plastic.declares(".gz-price__was", "color: var(--gz-text-muted)", "font-size: 0.82em", "text-decoration-thickness: 2px");
  plastic.declares(".gz-price[data-short] .gz-price__amount", "color: var(--gz-danger-ink)");
  assert.deepEqual(PRICE_FONT, { sm: 13, md: 15, lg: 19 });
  assert.deepEqual([PRICE_RULE.gapEm, PRICE_RULE.iconEm, PRICE_RULE.wasEm, PRICE_RULE.strike, PRICE_RULE.lineHeight], [0.3, 1.35, 0.82, 2, 1]);
});

test("a tag shows what the 2D PriceTag renders for each kind of price", () => {
  assert.deepEqual(priceParts({ currency: "coin", amount: 1250 }), { icon: "coin", was: null, amount: "1,250" });
  assert.deepEqual(priceParts({ currency: "gem", amount: 40, was: 80 }), { icon: "gem", was: "80", amount: "40" });
  assert.deepEqual(priceParts({ real: "$4.99", was: "$9.99" }), { icon: null, was: "$9.99", amount: "$4.99" });
  assert.deepEqual(priceParts("free"), { icon: null, was: null, amount: "Free" });
  assert.equal(priceParts("free", "Gratis").amount, "Gratis");
  const twoDee = source("../src/components/ui/economy-core.tsx");
  assert.ok(twoDee.includes('aria-label={`${priceLabel(price, currencies)}${short ? ", not enough" : ""}`}'), "the spoken text of the 2D tag");
  assert.equal(priceSpoken("120 Coins", true), "120 Coins, not enough");
  assert.equal(priceSpoken("120 Coins", false), "120 Coins");
});

test("the parts stand left to right with a gap of 0.3em, centred on the tag's height", () => {
  const parts = priceParts({ currency: "coin", amount: 120, was: 200 });
  const tag = layoutPrice("md", parts, 20, 30);
  near(tag.height, 20.25, "1.35em of 15px is taller than the 15px line");
  near(tag.icon.x, 0, "icon x");
  near(tag.icon.width, 20.25, "icon side");
  near(tag.was.x, 20.25 + 4.5, "the old price after a gap");
  near(tag.amount.x, 20.25 + 4.5 + 20 + 4.5, "the amount after it");
  near(tag.width, 20.25 + 4.5 + 20 + 4.5 + 30, "no gap after the last part");
  near(tag.was.height, 15 * 0.82, "old price at 0.82em");
  near(tag.strike.width, 20, "struck out as wide as the old price");
  near(tag.strike.y + tag.strike.height / 2, tag.was.y + tag.was.height / 2, "through its middle");
  const free = layoutPrice("lg", priceParts("free"), 0, 40);
  assert.deepEqual([free.icon, free.was, free.strike, free.width], [null, null, null, 40]);
});

test("negative: a tag that forgot its icon would be narrower by the icon and one gap", () => {
  const withIcon = layoutPrice("sm", priceParts({ currency: "coin", amount: 5 }), 0, 10).width;
  const without = layoutPrice("sm", priceParts({ real: "$5" }), 0, 10).width;
  near(withIcon - without, 1.35 * 13 + 0.3 * 13, "the icon and its gap");
});

test("the part reads the rule's words through the theme and draws no look of its own", () => {
  const part = source("../src/spatial/price-tag.tsx");
  assert.ok(part.includes('tone={short ? "danger" : "auto"}'), "the amount turns danger when the wallet falls short");
  assert.ok(part.includes("canAfford(price, wallet)"));
  assert.ok(part.includes("<SpatialIcon") && part.includes("<SpatialImage"), "an icon is a node or a URL, as GameIcon takes it");
  assert.ok(!/"#[0-9a-fA-F]{3,8}"|\brgba?\(/.test(part), "no colour literal");
});
