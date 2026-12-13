var e=`// The reward reveal's rule words and arithmetic (.gz-reward in components.css, its Liquid Glass half in glass.css, drawn in 2D
// by src/components/ui/reward-reveal.tsx). Dependency-free: the labels and the sentence the rewards are read as, the rule's
// lengths, and the delay of each reward's pop and glow: the stagger is a calc() in the stylesheet, so each piece is given its
// own delay here (PLAYBOOK section 6), and the animation string the kit plays is built from it.
import { rarityLabel } from "./item-info-state";

/** The 2D component's strings (DEFAULT_LABELS). \`{items}\` is filled. */
export type RewardRevealLabels = {
  rewards: string;
  received: string;
  claim: string;
  none: string;
};

export const DEFAULT_REVEAL_LABELS: RewardRevealLabels = { rewards: "Rewards", received: "You received {items}.", claim: "Claim", none: "No rewards." };

/** Fills \`{key}\` of a template from \`vars\`, a key it does not have left as it is. */
export const fillRevealText = (text: string, vars: Record<string, string>): string => text.replace(/\\{(\\w+)\\}/g, (m, k: string) => (k in vars ? vars[k] : m));

/** One reward as it is read: "3 × Seed (Rare)", the amount shown above one, the rarity's label in brackets when it has one. */
export function revealRewardText(r: { name: string; amount?: number; rarity?: string }, rarities?: Record<string, { label: string }>): string {
  const rl = rarityLabel(r.rarity, rarities);
  return \`\${r.amount != null && r.amount > 1 ? \`\${r.amount} × \` : ""}\${r.name}\${rl ? \` (\${rl})\` : ""}\`;
}

/** The sentence the rewards are read as (or the "none" line), the words of the live region. */
export function revealSummary(labels: RewardRevealLabels, items: readonly string[]): string {
  return items.length ? fillRevealText(labels.received, { items: items.join(", ") }) : labels.none;
}

/** The stagger's arithmetic: a reward's pop starts after the 520 ms lead and one stagger per reward before it. */
export const REVEAL_TIMING = {
  /** The stagger of the rewards, in ms (the 2D \`stagger\` default). */
  stagger: 140,
  /** gz-reward-pop: 560ms, the bounce ease, and a lead of 520ms before the first reward. */
  popMs: 560,
  popLeadMs: 520,
  /** gz-reward-glow: 2.2s, ease-in-out, after the pop's own lead of 1080ms. */
  glowLeadMs: 1080,
  /** The title rises after 200 ms, the subtitle after 280 ms, the actions after 400 ms. */
  titleDelayMs: 200,
  subtitleDelayMs: 280,
  actionsDelayMs: 400,
} as const;

/** Where reward \`index\` starts its pop, in ms: the lead plus its stagger. */
export function popDelayMs(index: number, stagger: number = REVEAL_TIMING.stagger): number {
  return REVEAL_TIMING.popLeadMs + index * stagger;
}

/** Where reward \`index\` starts its glow, in ms: its own lead plus its stagger. */
export function glowDelayMs(index: number, stagger: number = REVEAL_TIMING.stagger): number {
  return REVEAL_TIMING.glowLeadMs + index * stagger;
}

/** The pop of reward \`index\`: the rule's gz-reward-pop (560ms, the bounce ease) with its own delay in place of the calc(). */
export function popAnimation(index: number, stagger: number = REVEAL_TIMING.stagger): string {
  return \`gz-reward-pop \${REVEAL_TIMING.popMs}ms var(--gz-motion-ease-bounce) \${popDelayMs(index, stagger)}ms both\`;
}

/** The glow of an epic or legendary reward (gz-reward-glow, with its own delay). The glow's box-shadow is not carried: see the notes. */
export function glowAnimation(index: number, stagger: number = REVEAL_TIMING.stagger): string {
  return \`gz-reward-glow 2.2s ease-in-out \${glowDelayMs(index, stagger)}ms infinite\`;
}

/** Whether a rarity glows (the rule's :is([data-rarity="epic"], [data-rarity="legendary"])). */
export const glows = (rarity: string | undefined): boolean => rarity === "epic" || rarity === "legendary";

/** How many reward tiles stand in a row of \`width\` design px: 120 px at most, 12 px apart (auto-fit minmax(96px, 120px)). */
export function revealColumns(count: number, width: number): number {
  const tile = REVEAL_RULE.itemMax;
  const gap = REVEAL_RULE.listGapX;
  const fit = Math.max(1, Math.floor((width + gap) / (tile + gap)));
  return Math.max(1, Math.min(count, fit));
}

/** .gz-reward and its parts, the numbers the rule writes (px). */
export const REVEAL_RULE = {
  /** .gz-reward: max-width 520px, gap var(--gz-space-3), padding-top var(--gz-space-4). */
  maxWidth: 520,
  /** .gz-reward__hero: height 168px (148px at 520px and under), margin 0 -8px. */
  heroHeight: 168,
  heroHeightNarrow: 148,
  heroMarginX: 8,
  /** .gz-reward__chest: 168 x 144. */
  chestW: 168,
  chestH: 144,
  /** .gz-reward__bigstar: 110 x 110. */
  bigStar: 110,
  /** .gz-reward__badge: 132 x 132, its level at 40px, weight 800, line-height 1; its arrow 44px. */
  badge: 132,
  badgeLevelPx: 40,
  badgeArrow: 44,
  /** .gz-reward__spark: 22px, 16px (b), 14px (c). */
  sparkA: 22,
  sparkB: 16,
  sparkC: 14,
  /** .gz-reward__rays: 320 x 320. */
  rays: 320,
  /** .gz-reward__list: minmax(96px, 120px), gap 14px 12px, margin-top 4px. */
  itemMin: 96,
  itemMax: 120,
  listGapY: 14,
  listGapX: 12,
  listMarginTop: 4,
  /** .gz-reward__item: padding 12px 6px 8px, gap 4px, border thick, radius lg. */
  itemPadTop: 12,
  itemPadX: 6,
  itemPadBottom: 8,
  itemGap: 4,
  /** .gz-reward__icon: 60 x 60. */
  icon: 60,
  /** .gz-reward__amount: top -10px, right -8px, min-width 32px, padding 1px 8px, 14px, weight 800, line-height 1.5. */
  amountTop: -10,
  amountRight: -8,
  amountMinWidth: 32,
  amountPadY: 1,
  amountPadX: 8,
  amountPx: 14,
  amountWeight: 800,
  amountLineHeight: 1.5,
  /** .gz-reward__name: size-sm, weight 700, line-height 1.25. */
  namePx: 14,
  nameWeight: 700,
  nameLineHeight: 1.25,
  /** .gz-reward__rarity: size-xs, line-height 1.2. */
  rarityPx: 12,
  rarityLineHeight: 1.2,
  /** .gz-reward__actions: gap 12px, margin-top 4px. */
  actionsGap: 12,
  actionsMarginTop: 4,
  /** .gz-reward__title: size-2xl, line-height 1.15; .gz-reward__head gap 4px. */
  titleLineHeight: 1.15,
  headGap: 4,
  /** The primary button is size lg. */
  claimHeight: 52,
} as const;

/** The rule's animations the kit plays (the pop and the glow, with their delays are built above; the rest are read by name). */
export const REVEAL_ANIMATION = {
  twinkle: "gz-reward-twinkle 1.8s ease-in-out infinite",
} as const;
`;export{e as default};