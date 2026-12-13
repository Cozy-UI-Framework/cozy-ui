var e=`import * as React from "react";
import { cn } from "@/lib/utils";
import { GameIcon, type GameItem } from "./game-core";
import { DEFAULT_CURRENCIES, formatAmount, type Currency } from "./economy-core";

/* Shared reward pieces for quests and daily rewards: a reward is either an
   amount of a currency or an item. The game decides what is granted; this
   only draws it. */

/** An amount of a currency (the keys of your \`currencies\` map), e.g. { currency: "coin", amount: 120 }. */
export type CurrencyReward = { currency: string; amount: number };
/** An item, optionally more than one. \`quantity\` overrides \`item.quantity\`. */
export type ItemReward = { item: GameItem; quantity?: number };
export type Reward = CurrencyReward | ItemReward;

export const isCurrencyReward = (r: Reward): r is CurrencyReward => "currency" in r;
export const isItemReward = (r: Reward): r is ItemReward => "item" in r;
/** True for a Reward or an array of them, false for a ReactNode. */
export function isRewardValue(v: unknown): v is Reward | Reward[] {
  const one = (x: unknown) => !!x && typeof x === "object" && !React.isValidElement(x) && ("currency" in x || "item" in x);
  if (Array.isArray(v)) return v.length > 0 && v.every(one);
  return one(v);
}

/** Plain text for labels and screen readers: "120 Coins", "Rice seeds ×5". */
export function rewardLabel(reward: Reward, currencies: Record<string, Currency> = DEFAULT_CURRENCIES): string {
  if (isCurrencyReward(reward)) return \`\${formatAmount(reward.amount)} \${currencies[reward.currency]?.label ?? reward.currency}\`;
  const q = reward.quantity ?? reward.item.quantity ?? 1;
  return q > 1 ? \`\${reward.item.name} ×\${q}\` : reward.item.name;
}

type RewardChipProps = Omit<React.ComponentProps<"span">, "children"> & {
  reward: Reward;
  currencies?: Record<string, Currency>;
  /** "inline": icon, then amount and name. "stack": icon above a short amount, for tiles. Default "inline". */
  layout?: "inline" | "stack";
};

/** One reward with its icon: a currency amount or an item. */
function RewardChip({ reward, currencies = DEFAULT_CURRENCIES, layout = "inline", className, style, ...props }: RewardChipProps) {
  const cur = isCurrencyReward(reward) ? currencies[reward.currency] : undefined;
  const icon = isCurrencyReward(reward) ? cur?.icon : reward.item.icon;
  const q = isItemReward(reward) ? (reward.quantity ?? reward.item.quantity ?? 1) : 0;
  const short = isCurrencyReward(reward) ? \`+\${formatAmount(reward.amount, true)}\` : q > 1 ? \`×\${q}\` : "";
  const name = isCurrencyReward(reward) ? (cur?.label ?? reward.currency) : reward.item.name;
  return (
    <span
      data-slot="reward-chip"
      data-layout={layout}
      data-kind={isCurrencyReward(reward) ? "currency" : "item"}
      role="img"
      aria-label={rewardLabel(reward, currencies)}
      className={cn("gz-rwd", className)}
      style={{ ...(cur?.color ? ({ "--cur": cur.color } as React.CSSProperties) : null), ...style }}
      {...props}
    >
      <span className="gz-rwd__icon" aria-hidden>{icon != null ? <GameIcon icon={icon} alt="" /> : <span className="gz-rwd__letter">{name.charAt(0).toUpperCase()}</span>}</span>
      {layout === "stack" ? (
        short && <span className="gz-rwd__amount" aria-hidden>{short}</span>
      ) : (
        <span className="gz-rwd__text" aria-hidden>
          {isCurrencyReward(reward) ? <><b>{formatAmount(reward.amount)}</b> {name}</> : <>{reward.item.name}{q > 1 && <b> ×{q}</b>}</>}
        </span>
      )}
    </span>
  );
}

/** A wrapping row of rewards, or nothing when empty. */
function RewardList({ rewards, currencies, layout, className, ...props }: Omit<React.ComponentProps<"div">, "children"> & { rewards: Reward[]; currencies?: Record<string, Currency>; layout?: "inline" | "stack" }) {
  if (!rewards.length) return null;
  return (
    <div data-slot="reward-list" role="list" className={cn("gz-rwd-list", className)} {...props}>
      {rewards.map((r, i) => (
        <div role="listitem" key={i}><RewardChip reward={r} currencies={currencies} layout={layout} /></div>
      ))}
    </div>
  );
}

export { RewardChip, RewardList };
export type { RewardChipProps };
`;export{e as default};