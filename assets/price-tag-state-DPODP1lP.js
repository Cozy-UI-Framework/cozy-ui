var e=`// The kit's price tag (.gz-price in components.css, drawn in 2D by PriceTag in src/components/ui/economy-core.tsx): the
// lengths its rule writes in em of its own font size, what it shows for a price (a currency's icon, an old price struck
// out, the amount; or a real price; or "Free"), and how wide and tall it is. Dependency-free: pnpm test.
import { formatAmount, isCurrencyPrice, isRealPrice, type Price } from "./economy-state";

export type PriceTagSize = "sm" | "md" | "lg";

/** .gz-price: font-size 15px, 13px at sm, 19px at lg. */
export const PRICE_FONT: Record<PriceTagSize, number> = { sm: 13, md: 15, lg: 19 };

/** .gz-price and its parts, as the rule writes them (em of the tag's font size unless it says px). */
export const PRICE_RULE = {
  gapEm: 0.3,
  iconEm: 1.35,
  wasEm: 0.82,
  /** .gz-price__was: text-decoration-thickness 2px, in --gz-text-muted. */
  strike: 2,
  lineHeight: 1,
} as const;

/** What a price tag is made of, left to right. */
export type PriceParts = {
  /** The currency's id when the price is in a currency: its icon stands first. */
  icon: string | null;
  /** The old price, struck out. */
  was: string | null;
  /** The amount, "$4.99", or the free label. */
  amount: string;
};

/** What a price shows, as PriceTag renders it. */
export function priceParts(price: Price, freeLabel = "Free"): PriceParts {
  if (price === "free") return { icon: null, was: null, amount: freeLabel };
  if (isRealPrice(price)) return { icon: null, was: price.was ?? null, amount: price.real };
  if (isCurrencyPrice(price)) return { icon: price.currency, was: price.was != null ? formatAmount(price.was) : null, amount: formatAmount(price.amount) };
  return { icon: null, was: null, amount: "" };
}

export type PriceBox = { x: number; y: number; width: number; height: number };
export type PriceLayout = { width: number; height: number; icon: PriceBox | null; was: PriceBox | null; amount: PriceBox; /** The struck-out line over the old price. */ strike: PriceBox | null };

/**
 * Where the parts of a tag stand in design px from its left edge and top, the way an inline-flex row of \`align-items:
 * center\` sets them with a gap of 0.3em: \`wasWidth\` and \`amountWidth\` are the measured text widths (the old price at
 * 0.82em). The tag is as tall as its tallest part: the icon (1.35em) over the 1-line text.
 */
export function layoutPrice(size: PriceTagSize, parts: PriceParts, wasWidth: number, amountWidth: number): PriceLayout {
  const u = PRICE_FONT[size];
  const gap = PRICE_RULE.gapEm * u;
  const height = Math.max(PRICE_RULE.iconEm * u, PRICE_RULE.lineHeight * u);
  let x = 0;
  const place = (width: number, tall: number): PriceBox => {
    const box = { x, y: (height - tall) / 2, width, height: tall };
    x += width + gap;
    return box;
  };
  const icon = parts.icon !== null ? place(PRICE_RULE.iconEm * u, PRICE_RULE.iconEm * u) : null;
  const was = parts.was !== null ? place(wasWidth, PRICE_RULE.lineHeight * u * PRICE_RULE.wasEm) : null;
  const amount = place(amountWidth, PRICE_RULE.lineHeight * u);
  const strike = was ? { x: was.x, y: was.y + was.height / 2 - PRICE_RULE.strike / 2, width: was.width, height: PRICE_RULE.strike } : null;
  return { width: x - gap, height, icon, was, amount, strike };
}

/** What a screen reader hears of a tag: the price, and ", not enough" when the wallet cannot cover it. */
export function priceSpoken(label: string, short: boolean): string {
  return \`\${label}\${short ? ", not enough" : ""}\`;
}
`;export{e as default};