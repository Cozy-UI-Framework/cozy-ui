var e=`// The purchase dialog's rule words and arithmetic (.gz-purchase in components.css, its Liquid Glass half in glass.css, drawn
// in 2D by src/components/ui/purchase-dialog.tsx). Dependency-free apart from the economy state module: the labels, the
// fill of a template, the totals of a quantity, the held stepper's count, and the stacking of the dialog's rows.
import { canAfford, isCurrencyPrice, type Price, type Wallet } from "./economy-state";

/** The 2D component's strings, word for word (DEFAULT_LABELS). \`{quantity}\`, \`{name}\`, \`{amount}\`, \`{currency}\`, \`{units}\` are filled. */
export type PurchaseDialogLabels = {
  title: string;
  claimTitle: string;
  description: string;
  confirm: string;
  claim: string;
  cancel: string;
  retry: string;
  quantity: string;
  decrease: string;
  increase: string;
  units: string;
  total: string;
  free: string;
  balance: string;
  need: string;
  getMore: string;
  pending: string;
  successTitle: string;
  success: string;
  claimed: string;
  close: string;
  error: string;
};

export const DEFAULT_PURCHASE_LABELS: PurchaseDialogLabels = {
  title: "Buy item?",
  claimTitle: "Claim item?",
  description: "Check the price, then confirm.",
  confirm: "Buy",
  claim: "Claim",
  cancel: "Cancel",
  retry: "Try again",
  quantity: "Quantity",
  decrease: "Fewer",
  increase: "More",
  units: "×{units}",
  total: "Total",
  free: "Free",
  balance: "Balance",
  need: "Need {amount} more {currency}",
  getMore: "Get more",
  pending: "Processing…",
  successTitle: "Done!",
  success: "Bought {quantity}× {name}",
  claimed: "Claimed {quantity}× {name}",
  close: "Close",
  error: "Something went wrong. Please try again.",
};

/** Fills \`{key}\` of a template from \`vars\`, a missing key to nothing: the 2D \`fill\`. */
export const fillPurchaseText = (tpl: string, vars: Record<string, string | number>): string =>
  tpl.replace(/\\{(\\w+)\\}/g, (_, k: string) => String(vars[k] ?? ""));

/** The purchases chosen, clamped to the most they may be: a real-money price is one, and a count is at least one. The 2D \`clamp\`. */
export function clampQuantity(n: number, max: number): number {
  return Math.min(max, Math.max(1, Math.round(n) || 1));
}

/** The most purchases the stepper takes: one for a real-money price, else maxQuantity floored and at least one. */
export function maxPurchases(hasReal: boolean, maxQuantity: number): number {
  return hasReal ? 1 : Math.max(1, Math.floor(maxQuantity));
}

/** A price for \`quantity\` purchases: a currency price's amount (and its was-price) times the count; any other price as it is. */
export function scalePrice(p: Price, quantity: number): Price {
  if (!isCurrencyPrice(p)) return p;
  return { ...p, amount: p.amount * quantity, was: p.was != null ? p.was * quantity : undefined };
}

/** The amount each currency must pay for the totals: the currency id to its sum (the real and free prices pay none). */
export function amountsOf(totals: Price[]): Record<string, number> {
  const need: Record<string, number> = {};
  for (const p of totals) if (isCurrencyPrice(p)) need[p.currency] = (need[p.currency] ?? 0) + p.amount;
  return need;
}

/** Whether the confirm button is on: the wallet covers the totals (or there is no wallet to tell), and no purchase is running. */
export function canConfirm(totals: Price[], wallet: Wallet | undefined, busy: boolean): boolean {
  return (wallet ? canAfford(totals, wallet) : true) && !busy;
}

/**
 * What a held stepper button adds, in purchases, after \`elapsedMs\` of holding it down: nothing before the 2D long press
 * (500 ms, useLongPress), then one step of ten at that moment, and another every REPEAT_MS while it is held.
 */
export const STEPPER = { longPressMs: 500, longStep: 10, repeatMs: 120 } as const;
export function stepperRepeat(elapsedMs: number): number {
  if (elapsedMs < STEPPER.longPressMs) return 0;
  return 1 + Math.floor((elapsedMs - STEPPER.longPressMs) / STEPPER.repeatMs);
}

/** The rows of the dialog: each row's top from the one before it, a gap between them; and the bottom of the last. */
export function stackRows(heights: readonly number[], gap: number): { tops: number[]; end: number } {
  const tops: number[] = [];
  let y = 0;
  for (const h of heights) {
    tops.push(y);
    y += h + gap;
  }
  return { tops, end: heights.length ? y - gap : 0 };
}

/** .gz-purchase and its parts, the numbers the rule writes (px unless it says em, or a token in the component). */
export const PURCHASE_RULE = {
  /** .gz-purchase: max-width 420px. */
  maxWidth: 420,
  /** .gz-purchase__head: padding-right 48px, so the title stays clear of the close control. */
  headPadRight: 48,
  /** .gz-purchase__item: padding var(--gz-space-3), gap var(--gz-space-3). */
  itemPadToken: "3",
  /** .gz-purchase__icon, .gz-purchase__pop: 64px, padding 6px. */
  icon: 64,
  iconPad: 6,
  /** .gz-purchase__pop: 96px, padding 10px. */
  pop: 96,
  popPad: 10,
  /** .gz-purchase__units: margin-left 0.5em, padding 1px 0.5em, border 2px, font-size 0.7em, weight 800, vertical-align 0.15em. */
  unitsMarginEm: 0.5,
  unitsPadYPx: 1,
  unitsPadXEm: 0.5,
  unitsBorderPx: 2,
  unitsFontEm: 0.7,
  unitsWeight: 800,
  unitsValignEm: 0.15,
  /** .gz-purchase__name: line-height 1.25 at size-lg. */
  nameLineHeight: 1.25,
  /** .gz-purchase__qty: min-width 2.2ch, weight 800. */
  qtyMinWidthCh: 2.2,
  qtyWeight: 800,
  /** .gz-purchase__total: padding var(--gz-space-2) var(--gz-space-3). */
  totalPadYToken: "2",
  totalPadXToken: "3",
  /** .gz-purchase__free: 19px, weight 800. */
  freePx: 19,
  freeWeight: 800,
  /** .gz-purchase__cur-icon: 22px. */
  curIcon: 22,
  /** .gz-purchase__need: padding var(--gz-space-2) var(--gz-space-3). */
  needPadYToken: "2",
  needPadXToken: "3",
  /** .gz-purchase__error: padding var(--gz-space-2) var(--gz-space-3), weight 700. */
  errorWeight: 700,
  /** .gz-purchase__success-text: size-lg, weight 800. */
  successWeight: 800,
  /** .gz-purchase__success: padding var(--gz-space-3) 0. */
  successPadToken: "3",
  /** The stepper's glyph: an svg of 16px with a 3px stroke, as the 2D buttons draw it (round caps). */
  glyphPx: 16,
  glyphStroke: 3,
} as const;

/** The rule's words the component keeps: the item's rarity edge, the gradient of the total and the need. */
export const PURCHASE_PAINT = {
  item: "radial-gradient(circle at 18% 50%, color-mix(in srgb, var(--rarity, transparent) 22%, transparent), transparent 60%), var(--gz-surface)",
  icon: "radial-gradient(circle at 50% 38%, color-mix(in srgb, var(--rarity, transparent) 22%, transparent), transparent 70%), var(--gz-surface-sunken)",
  total: "var(--gz-surface-sunken)",
  need: "color-mix(in srgb, var(--gz-danger) 14%, color-mix(in srgb, var(--gz-surface-top) var(--gz-glass-board), transparent))",
  error: "var(--gz-danger)",
} as const;

/** The pop of the success icon (gz-purchase-pop, 0.6s, the spring): the rule's own words; reduced motion shows it settled. */
export const PURCHASE_ANIMATION = {
  pop: "gz-purchase-pop 0.6s var(--gz-motion-ease-spring) both",
  popDuration: 600,
} as const;
`;export{e as default};