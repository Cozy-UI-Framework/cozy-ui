// The kit's shop (shop-state.ts) held against its rules (.gz-shop* in components.css, glass.css) and the 2D component
// (src/components/ui/shop.tsx): the copied lines are the 2D file's, the grid and the card are the rule's numbers.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { glass, plastic } from "./kit-css.mjs";
import {
  SHOP_ART, SHOP_GAP, SHOP_GRID, SHOP_LABELS, shopArtSide, shopButtonText, shopBuyName, shopColumns, shopItemState, shopLeft,
} from "../src/spatial/shop-state.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const shop = source("../src/components/ui/shop.tsx");
const component = source("../src/spatial/components/spatial-shop.tsx");

test("the lengths are the rule's, in plastic and under Liquid Glass", () => {
  plastic.declares(".gz-shop__grid", "gap: 18px 12px", "grid-template-columns: repeat(auto-fill, minmax(min(var(--card, 168px), 100%), 1fr))");
  plastic.declares(".gz-shop__art", "width: 62%", "max-width: 120px", "aspect-ratio: 1");
  plastic.declares('.gz-shop__item[data-kind="pack"] .gz-shop__art', "width: 70%", "max-width: 132px");
  plastic.declares(".gz-shop__text", "gap: 4px");
  plastic.declares(".gz-shop__foot", "gap: 6px");
  plastic.declares(".gz-shop__name", "font-size: var(--gz-font-size-sm)", "line-height: 1.25");
  plastic.declares('.gz-shop__item[data-sold-out] .gz-shop__art', "filter: grayscale(0.85)", "opacity: 0.55");
  assert.deepEqual([SHOP_GRID.cardSize, SHOP_GRID.rowGap, SHOP_GRID.colGap], [168, 18, 12]);
  assert.deepEqual([SHOP_ART.share, SHOP_ART.max, SHOP_ART.packShare, SHOP_ART.packMax], [0.62, 120, 0.7, 132]);
  assert.deepEqual([SHOP_GAP.text, SHOP_GAP.foot], [4, 6]);
});

test("the 2D file's lines this file copies", () => {
  for (const line of [
    "  const soldOut = !!item.soldOut || item.stock === 0;",
    "    const affordable = wallet === undefined || canAfford(item.price, wallet);",
    "    const canBuy = !soldOut && !owned && !item.disabled && affordable;",
    "    const low = item.stock != null && item.stock > 0 && item.stock <= lowStock;",
    "    const buttonText = real ? real.real : isFree ? L.free : L.buy;",
    "const plain = (i: ShopItem<unknown>) => i.label ?? (typeof i.name === \"string\" ? i.name : i.id);",
    "  left: (n) => `${n} left`,",
  ]) {
    assert.ok(shop.includes(line), `the 2D source has no line: ${line}`);
  }
  assert.equal(SHOP_LABELS.buy, "Buy");
  assert.equal(shopLeft(3), "3 left");
});

test("the grid's columns, the art's side and the state of an item", () => {
  assert.equal(shopColumns(500), 2, "(500 + 12) / 180 is 2.8: two cards of 168 px");
  assert.equal(shopColumns(540), 3);
  assert.equal(shopColumns(10), 1, "never below one");
  assert.ok(Math.abs(shopArtSide(168, false) - 104.16) < 1e-9, "62% of the card");
  assert.equal(shopArtSide(300, false), 120, "capped at 120");
  assert.equal(shopArtSide(300, true), 132, "a pack's art is capped at 132");
  const priced = shopItemState({ stock: 2 }, true, 5);
  assert.deepEqual(priced, { soldOut: false, owned: false, affordable: true, canBuy: true, lowStock: true });
  assert.equal(shopItemState({ stock: 0 }, true, 5).soldOut, true, "no stock is sold out");
  assert.equal(shopItemState({ owned: true }, true, 5).canBuy, false, "an owned item cannot be bought");
  assert.equal(shopItemState({}, false, 5).canBuy, false, "an unaffordable item cannot be bought");
  assert.equal(shopItemState({ disabled: true }, true, 5).canBuy, false);
  assert.equal(shopButtonText(undefined, false), "Buy");
  assert.equal(shopButtonText(undefined, true), "Free");
  assert.equal(shopButtonText("$4.99", false), "$4.99");
  assert.equal(shopBuyName("Paper lantern", "45 coins", true), "Buy Paper lantern, 45 coins");
  assert.equal(shopBuyName("Jade teapot", "1320 coins", false), "Buy Jade teapot, 1320 coins, not enough");
});

test("negative: an unaffordable item is not buyable, whatever its stock", () => {
  assert.equal(shopItemState({ stock: 9 }, false, 5).canBuy, false);
});

test("the component is the 2D shop's tabs, its grid of cards and its buy buttons on the kit's parts", () => {
  assert.ok(component.includes("export { SpatialShop };"), "one export");
  assert.ok(component.includes("<SpatialTabs") && component.includes("<SpatialTabsTrigger"), "the categories are tabs");
  assert.ok(component.includes("\"listitem\"") && component.includes("\"list\""), "the cards are list items on the mirror");
  assert.ok(component.includes("<SpatialButton"), "each card has a buy button");
  assert.ok(component.includes("disabled={!state.canBuy}") || component.includes("disabled={!canBuy}"), "an unaffordable buy is disabled");
  assert.ok(component.includes("shopItemState("), "the state is the copied arithmetic");
  assert.ok(component.includes("<SpatialPriceTag"), "the price is a SpatialPriceTag");
});
