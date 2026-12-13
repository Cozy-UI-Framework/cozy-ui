var e=`import * as React from "react";
import { RewardReveal, type RevealReward } from "@/components/ui/reward-reveal";
import { Button } from "@/components/ui/button";
import { Coin, Grain, Pumpkin } from "../art";
import { Gem, Teapot } from "../art/game";

const art = (A: typeof Coin) => <A width="100%" height="100%" />;

const REWARDS: RevealReward[] = [
  { id: "coin", name: "Coins", amount: 250, icon: art(Coin), rarity: "common" },
  { id: "rice", name: "Rice seeds", amount: 12, icon: art(Grain), rarity: "uncommon" },
  { id: "pumpkin", name: "Giant pumpkin", icon: art(Pumpkin), rarity: "rare" },
  { id: "teapot", name: "Jade teapot", icon: art(Teapot), rarity: "epic" },
  { id: "gem", name: "Moon gem", icon: art(Gem), rarity: "legendary" },
];

export default function Demo() {
  const [open, setOpen] = React.useState(false);
  const [log, setLog] = React.useState("");
  return (
    <div className="grid w-full gap-3">
      <div><Button onClick={() => setOpen(true)}>Open the festival chest</Button></div>
      <p className="text-sm text-[var(--gz-text-muted)]" aria-live="polite">{log || "Opens a chest and pops the rewards in one by one."}</p>
      <RewardReveal
        open={open}
        onOpenChange={setOpen}
        variant="chest"
        title="Festival chest"
        subtitle="Neighbours left you a few gifts."
        rewards={REWARDS}
        onClaim={() => { setOpen(false); setLog(\`Claimed \${REWARDS.length} rewards\`); }}
      />
    </div>
  );
}
`;export{e as default};