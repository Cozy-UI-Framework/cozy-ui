var e=`import * as React from "react";
import { RewardReveal, type RevealReward } from "@/components/ui/reward-reveal";
import { Button } from "@/components/ui/button";
import { Coin, Sprout } from "../art";

const art = (A: typeof Coin) => <A width="100%" height="100%" />;
const REWARDS: RevealReward[] = [
  { id: "coin", name: "Coins", amount: 100, icon: art(Coin), rarity: "common" },
  { id: "sprout", name: "Corn seeds", amount: 6, icon: art(Sprout), rarity: "uncommon" },
];

/* A level-up with a secondary action, e.g. "Claim x2" after watching something. */
export default function Demo() {
  const [open, setOpen] = React.useState(false);
  const [coins, setCoins] = React.useState(0);
  const give = (mult: number) => { setCoins((n) => n + 100 * mult); setOpen(false); };
  return (
    <div className="grid w-full gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="secondary" onClick={() => setOpen(true)}>Level up!</Button>
        <span className="text-sm text-[var(--gz-text-muted)]" aria-live="polite">Coins earned: <strong>{coins}</strong></span>
      </div>
      <RewardReveal
        open={open}
        onOpenChange={setOpen}
        variant="level-up"
        level={8}
        title="Level 8"
        subtitle="Your village grows."
        rewards={REWARDS}
        onClaim={() => give(1)}
        secondaryAction={{ label: "Claim ×2", onClick: () => give(2) }}
      />
    </div>
  );
}
`;export{e as default};