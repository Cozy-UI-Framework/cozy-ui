var e=`import * as React from "react";
import { cn } from "@/lib/utils";
import { GameIcon } from "./game-core";

/* Shared money pieces for the economy components (CurrencyBar, Shop,
   PurchaseDialog): currencies, prices, a wallet and a price tag. Goozz UI
   only draws the store. Charging real money stays in your game: call your
   payment provider (App Store / Google Play in-app purchase, Stripe on the
   web) from the events these components emit. */

export type Currency = {
  /** Display name, e.g. "Coins". Also used in accessible labels. */
  label: string;
  /** A React node (SVG, sprite) or an image URL. */
  icon?: React.ReactNode;
  /** Any CSS colour, used for tints and the bar chip. */
  color?: string;
};

/** How much of each currency the player has, keyed by currency id: { coin: 1250, gem: 40 }. */
export type Wallet = Record<string, number>;

/** A price in an in-game currency, e.g. { currency: "coin", amount: 120 }. \`was\` shows a struck-out old price. */
export type CurrencyPrice = { currency: string; amount: number; was?: number };
/** A real-money price, already formatted by your store SDK (App Store / Google Play / Stripe), e.g. { real: "$4.99" }. */
export type RealPrice = { real: string; was?: string };
export type Price = CurrencyPrice | RealPrice | "free";

const coinIcon = (
  <svg viewBox="0 0 32 32" aria-hidden>
    <circle cx="16" cy="16" r="12.5" fill="#F2C14E" stroke="var(--gz-outline)" strokeWidth="2.6" />
    <circle cx="16" cy="16" r="7.5" fill="none" stroke="#D49A2A" strokeWidth="2.4" />
    <path d="M10 11a8 8 0 0 1 6-3" fill="none" stroke="#FFF3C4" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);
const gemIcon = (
  <svg viewBox="0 0 32 32" aria-hidden>
    <path d="M9 6h14l6 8-13 13L3 14Z" fill="#7FC4E0" stroke="var(--gz-outline)" strokeWidth="2.6" strokeLinejoin="round" />
    <path d="M3 14h26M12 6l4 21 4-21" fill="none" stroke="#4F97C7" strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M10 9l-2.5 3.5" stroke="#E6F6FC" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

/** Two ready-made currencies. Pass your own map to any economy component. */
export const DEFAULT_CURRENCIES: Record<string, Currency> = {
  coin: { label: "Coins", icon: coinIcon, color: "#F2C14E" },
  gem: { label: "Gems", icon: gemIcon, color: "#7FC4E0" },
};

/** 1250 -> "1,250"; with compact: 12500 -> "12.5K", 3_400_000 -> "3.4M". */
export function formatAmount(n: number, compact = false): string {
  if (compact && Math.abs(n) >= 10_000) {
    return new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n);
  }
  return new Intl.NumberFormat("en").format(n);
}

export const isRealPrice = (p: Price): p is RealPrice => typeof p === "object" && "real" in p;
export const isCurrencyPrice = (p: Price): p is CurrencyPrice => typeof p === "object" && "currency" in p;

/** True when the wallet covers every in-game price. Real-money and free prices are always affordable. */
export function canAfford(price: Price | Price[], wallet: Wallet = {}): boolean {
  const list = Array.isArray(price) ? price : [price];
  const need: Record<string, number> = {};
  for (const p of list) if (isCurrencyPrice(p)) need[p.currency] = (need[p.currency] ?? 0) + p.amount;
  return Object.entries(need).every(([c, n]) => (wallet[c] ?? 0) >= n);
}

/** The wallet after paying, or null when it does not cover the price. */
export function spend(wallet: Wallet, price: Price | Price[]): Wallet | null {
  if (!canAfford(price, wallet)) return null;
  const next = { ...wallet };
  for (const p of Array.isArray(price) ? price : [price]) if (isCurrencyPrice(p)) next[p.currency] = (next[p.currency] ?? 0) - p.amount;
  return next;
}

/** Plain-text price for labels and screen readers: "120 Coins", "$4.99", "Free". */
export function priceLabel(price: Price, currencies: Record<string, Currency> = DEFAULT_CURRENCIES): string {
  if (price === "free") return "Free";
  if (isRealPrice(price)) return price.real;
  return \`\${formatAmount(price.amount)} \${currencies[price.currency]?.label ?? price.currency}\`;
}

type PriceTagProps = Omit<React.ComponentProps<"span">, "children"> & {
  price: Price;
  currencies?: Record<string, Currency>;
  /** Marks the tag as too expensive (red amount) when the wallet does not cover it. */
  wallet?: Wallet;
  size?: "sm" | "md" | "lg";
  /** Text for free items. Default "Free". */
  freeLabel?: React.ReactNode;
};

/** A price with its currency icon, an optional struck-out old price, and a "too expensive" state. */
function PriceTag({ price, currencies = DEFAULT_CURRENCIES, wallet, size = "md", freeLabel = "Free", className, ...props }: PriceTagProps) {
  const short = wallet !== undefined && !canAfford(price, wallet);
  const cur = isCurrencyPrice(price) ? currencies[price.currency] : undefined;
  return (
    <span data-slot="price-tag" data-size={size} data-short={short || undefined} className={cn("gz-price", className)} aria-label={\`\${priceLabel(price, currencies)}\${short ? ", not enough" : ""}\`} {...props}>
      {price === "free" ? <span className="gz-price__amount">{freeLabel}</span> : isRealPrice(price) ? (
        <>
          {price.was != null && <s className="gz-price__was">{price.was}</s>}
          <span className="gz-price__amount">{price.real}</span>
        </>
      ) : (
        <>
          <span className="gz-price__icon" style={cur?.color ? ({ "--cur": cur.color } as React.CSSProperties) : undefined}><GameIcon icon={cur?.icon} alt="" /></span>
          {price.was != null && <s className="gz-price__was">{formatAmount(price.was)}</s>}
          <span className="gz-price__amount">{formatAmount(price.amount)}</span>
        </>
      )}
    </span>
  );
}

export { PriceTag };
export type { PriceTagProps };
`;export{e as default};