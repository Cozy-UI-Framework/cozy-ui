var e=`// The kit's reward chip (.gz-rwd in components.css, drawn in 2D by RewardChip in src/components/ui/reward-core.tsx):
// what a reward is, the plain text a chip is labelled with, the lengths its rule writes, and how wide and tall a chip is
// for its layout. The 2D helpers are copied here, because the foundation cannot import a module that loads React:
// tests/spatial-reward-chip.test.mjs runs the 2D functions' own source against these. Dependency-free: pnpm test.
import { formatAmount, type Currency } from "./economy-state";

/** An amount of a currency (the keys of your \`currencies\` map), e.g. { currency: "coin", amount: 120 }. */
export type CurrencyReward = { currency: string; amount: number };
/** An item, optionally more than one. \`quantity\` overrides \`item.quantity\`. The icon is a node, or an image URL. */
export type RewardItem = { id: string; name: string; icon?: unknown; quantity?: number };
export type ItemReward = { item: RewardItem; quantity?: number };
export type Reward = CurrencyReward | ItemReward;

export type RewardChipLayout = "inline" | "stack";

export const isCurrencyReward = (r: Reward): r is CurrencyReward => "currency" in r;
export const isItemReward = (r: Reward): r is ItemReward => "item" in r;
/** True for a Reward or an array of them. (The 2D check also refuses a React element; a plain object cannot be one.) */
export function isRewardValue(v: unknown): v is Reward | Reward[] {
  const one = (x: unknown) => !!x && typeof x === "object" && ("currency" in x || "item" in x);
  if (Array.isArray(v)) return v.length > 0 && v.every(one);
  return one(v);
}

/** Plain text for labels and screen readers: "120 Coins", "Rice seeds ×5". */
export function rewardLabel(reward: Reward, currencies: Record<string, Currency> = {}): string {
  if (isCurrencyReward(reward)) return \`\${formatAmount(reward.amount)} \${currencies[reward.currency]?.label ?? reward.currency}\`;
  const q = reward.quantity ?? reward.item.quantity ?? 1;
  return q > 1 ? \`\${reward.item.name} ×\${q}\` : reward.item.name;
}

/** What a chip shows, left to right: its icon (or a letter when there is none), then the text the layout gives it. */
export type RewardParts = {
  /** The icon, or null when the chip falls back to the letter. */
  icon: unknown;
  /** The first letter of the name, shown when there is no icon. */
  letter: string;
  /** The amount in bold, inline: "120" for a currency, "" for an item. */
  amount: string;
  /** The name after the amount, inline: "Coins", or the item's name. */
  name: string;
  /** "×5" for a stack of an item; "+12.5K" for a currency; "" for a single item. The stack layout's short amount. */
  short: string;
  /** The item's quantity badge, inline: "×5" in bold, or "" for one. */
  count: string;
  kind: "currency" | "item";
};

/** What a reward chip shows, as RewardChip renders it. */
export function rewardParts(reward: Reward, currencies: Record<string, Currency> = {}): RewardParts {
  if (isCurrencyReward(reward)) {
    const cur = currencies[reward.currency];
    const name = cur?.label ?? reward.currency;
    return {
      icon: cur?.icon ?? null,
      letter: name.charAt(0).toUpperCase(),
      amount: formatAmount(reward.amount),
      name,
      short: \`+\${formatAmount(reward.amount, true)}\`,
      count: "",
      kind: "currency",
    };
  }
  const q = reward.quantity ?? reward.item.quantity ?? 1;
  return {
    icon: reward.item.icon ?? null,
    letter: reward.item.name.charAt(0).toUpperCase(),
    amount: "",
    name: reward.item.name,
    short: q > 1 ? \`×\${q}\` : "",
    count: q > 1 ? \`×\${q}\` : "",
    kind: "item",
  };
}

/**
 * .gz-rwd, as its rule writes it: an inline-flex row of gap 6px, padding 3px 12px 3px 4px, a 2px outline, a pill, the
 * text 14px at 1.2 in weight 700 (the amount 800). The icon is 26px square.
 */
export const RWD_RULE = {
  gapPx: 6,
  padTopPx: 3,
  padRightPx: 12,
  padBottomPx: 3,
  padLeftPx: 4,
  borderPx: 2,
  fontPx: 14,
  lineHeight: 1.2,
  iconPx: 26,
  /** .gz-rwd__letter: 13px at 800, the letter of a reward without an icon. */
  letterPx: 13,
  /** .gz-rwd[data-layout="stack"]: 13px, gap 1px, no padding and no border; its icon is var(--rwd-icon, 36px). */
  stackFontPx: 13,
  stackGapPx: 1,
  stackIconPx: 36,
} as const;

/** The stack's icon and the inline icon as the rule sets them. */
export const RWD_ICON = { inline: RWD_RULE.iconPx, stack: RWD_RULE.stackIconPx } as const;

/** A chip's box in design px, from its own parts' measured widths: what a board lays out round it. */
export type RewardChipBox = { width: number; height: number };

/**
 * How wide and tall a chip is. Inline: the icon, the gap, the text, and the padding and border round them; the
 * text is one line at 1.2 of 14px (the amount bold, measured apart from the name). Stack: the icon over its short
 * amount, one line at 1.2 of 13px, with the 1px gap between; a stack without a short amount is just its icon.
 * \`amountWidth\` and \`nameWidth\` are the measured widths of the inline text (the amount, then " Name").
 * \`shortWidth\` is the measured width of the stack's amount.
 */
export function rewardChipSize(
  layout: RewardChipLayout,
  parts: RewardParts,
  measured: { amountWidth: number; nameWidth: number; shortWidth: number },
): RewardChipBox {
  if (layout === "stack") {
    const icon = RWD_ICON.stack;
    const line = RWD_RULE.stackFontPx * RWD_RULE.lineHeight;
    if (!parts.short) return { width: icon, height: icon };
    return { width: Math.max(icon, measured.shortWidth), height: icon + RWD_RULE.stackGapPx + line };
  }
  const iconBox = RWD_ICON.inline;
  const line = RWD_RULE.fontPx * RWD_RULE.lineHeight;
  const text = measured.amountWidth + measured.nameWidth;
  const width = RWD_RULE.padLeftPx + iconBox + RWD_RULE.gapPx + text + RWD_RULE.padRightPx + 2 * RWD_RULE.borderPx;
  const height = Math.max(iconBox, line) + RWD_RULE.padTopPx + RWD_RULE.padBottomPx + 2 * RWD_RULE.borderPx;
  return { width, height };
}

/** Where the icon of a chip stands inside its box, in design px from its left and top (the inline row centres it). */
export function rewardIconBox(layout: RewardChipLayout, box: RewardChipBox): { x: number; y: number; size: number } {
  if (layout === "stack") {
    const size = RWD_ICON.stack;
    return { x: (box.width - size) / 2, y: 0, size };
  }
  const size = RWD_ICON.inline;
  return { x: RWD_RULE.borderPx + RWD_RULE.padLeftPx, y: (box.height - size) / 2, size };
}
`;export{e as default};