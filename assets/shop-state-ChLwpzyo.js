var e=`// The arithmetic of the kit's shop (.gz-shop in components.css, glass.css; drawn in 2D by src/components/ui/shop.tsx): the
// card grid (auto-fill over a card's width, gaps of 18px between rows and 12px across), a card's art (62% of its width, at
// most 120px), its text stack (gap 4px), its foot (gap 6px), the buy button's state, and the strings the 2D file builds.
// The pure parts of the 2D file (the state of an item, the words of its button) are copied and held to its source by
// tests/spatial-shop.test.mjs.

/** \`.gz-shop__grid\`: \`repeat(auto-fill, minmax(min(var(--card, 168px), 100%), 1fr))\`, \`gap: 18px 12px\`. */
export const SHOP_GRID = { cardSize: 168, rowGap: 18, colGap: 12 } as const;
/** \`.gz-shop__art\`: width 62%, max-width 120px; a pack's art 70% and at most 132px. */
export const SHOP_ART = { share: 0.62, max: 120, packShare: 0.7, packMax: 132 } as const;
/** \`.gz-shop__text\` gap 4px; \`.gz-shop__foot\` gap 6px. */
export const SHOP_GAP = { text: 4, foot: 6 } as const;
/** The 2D strings, as the 2D file gives them. */
export const SHOP_LABELS = {
  buy: "Buy", soldOut: "Sold out", owned: "Owned", all: "All", free: "Free", notEnough: "not enough",
} as const;

/** How many cards a row holds in a width: the auto-fill count of \`minmax(card, 1fr)\` with the column gap, never below one. */
export function shopColumns(width: number, cardSize: number = SHOP_GRID.cardSize, colGap: number = SHOP_GRID.colGap): number {
  return Math.max(1, Math.floor((width + colGap) / (cardSize + colGap)));
}

/** The side of a card's art, in design px, for a card of the given width (a pack's is larger). */
export function shopArtSide(cardWidth: number, pack: boolean): number {
  return pack ? Math.min(cardWidth * SHOP_ART.packShare, SHOP_ART.packMax) : Math.min(cardWidth * SHOP_ART.share, SHOP_ART.max);
}

/** The state of an item, as the 2D file works it out (the copied arithmetic). */
export type ShopItemState = { soldOut: boolean; owned: boolean; affordable: boolean; canBuy: boolean; lowStock: boolean };
export function shopItemState(
  item: { soldOut?: boolean; owned?: boolean; disabled?: boolean; stock?: number },
  affordable: boolean,
  lowStockAt: number,
): ShopItemState {
  const soldOut = !!item.soldOut || item.stock === 0;
  const owned = !!item.owned;
  const canBuy = !soldOut && !owned && !item.disabled && affordable;
  const low = item.stock != null && item.stock > 0 && item.stock <= lowStockAt;
  return { soldOut, owned, affordable, canBuy, lowStock: low };
}

/** The words of a card's buy button: the real money text, "Free", or "Buy" (copied). */
export function shopButtonText(real: string | undefined, isFree: boolean, buy: string = SHOP_LABELS.buy, free: string = SHOP_LABELS.free): string {
  return real ?? (isFree ? free : buy);
}

/** The card's spoken button name: "Buy Paper lantern, 45 coins" (and ", not enough" when unaffordable). */
export function shopBuyName(name: string, priceText: string, affordable: boolean, buy: string = SHOP_LABELS.buy, notEnough: string = SHOP_LABELS.notEnough): string {
  return \`\${buy} \${name}, \${priceText}\${!affordable ? \`, \${notEnough}\` : ""}\`;
}

/** The number of stock left, as the 2D card shows it ("3 left"). */
export const shopLeft = (n: number): string => \`\${n} left\`;
`;export{e as default};