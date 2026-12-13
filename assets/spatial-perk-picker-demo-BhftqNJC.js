var e=`import * as React from "react";
import { Gem, Hoe, Lantern } from "@/docs/art/game";
import { SpatialPerkPicker, type SpatialPerk } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { fitStage } from "@/docs/spatial/stage-fit";

/** The board's width and its height, in design px: a row of three cards and the foot, as the rule stacks them. */
const WIDTH = 560;
const HEIGHT = 420;
const CAMERA = { distance: 1.5, height: 0.55 };
const STAND: [number, number, number] = [0, CAMERA.height, 0.01];
const FRAME = fitStage(WIDTH, HEIGHT, { centre: STAND, distance: CAMERA.distance });

const RARITIES = {
  common: { label: "Common", color: "var(--gz-rarity-common)" },
  uncommon: { label: "Uncommon", color: "var(--gz-rarity-uncommon)" },
  rare: { label: "Rare", color: "var(--gz-rarity-rare)" },
  epic: { label: "Epic", color: "var(--gz-rarity-epic)" },
  legendary: { label: "Legendary", color: "var(--gz-rarity-legendary)" },
};

const OFFERS: SpatialPerk<null>[] = [
  { id: "ring", name: "Fire Ring", rarity: "rare", icon: <Lantern />, description: "Ten per cent more damage to the cold.", level: 0, maxLevel: 3, stats: [{ label: "Damage", value: "+10%" }], tags: ["Combat"] },
  { id: "heart", name: "Iron Heart", rarity: "epic", icon: <Hoe />, description: "Hearts hold one more hit.", level: 2, maxLevel: 3, stats: [{ label: "Hearts", value: "+1" }] },
  { id: "dust", name: "Star Dust", rarity: "legendary", icon: <Gem />, description: "Every harvest drops a little more.", locked: "Needs level 5" },
];

/** Offers that replace the first set after a reroll: same perks, new ids, so the reveal plays again. */
function rerolled(round: number): SpatialPerk<null>[] {
  return [...OFFERS].reverse().map((perk) => ({ ...perk, id: \`\${perk.id}-\${round}\` }));
}

export default function SpatialPerkPickerDemo() {
  const [offers, setOffers] = React.useState(OFFERS);
  const [value, setValue] = React.useState<string | null>(null);
  const [rerolls, setRerolls] = React.useState(2);
  const [round, setRound] = React.useState(0);
  const [status, setStatus] = React.useState("Nothing chosen yet. Choose a perk.");

  return (
    <SpatialDemoFrame status={status} camera={FRAME.camera} target={FRAME.target} orbit={FRAME.orbit}>
      <GoozzConsole />
      <SpatialPerkPicker
        id="demo-perks"
        title="Pick a perk"
        subtitle="Level up: one perk for this season."
        perks={offers}
        rarities={RARITIES}
        value={value}
        rerolls={rerolls}
        onValueChange={(id, perk) => {
          setValue(id);
          setStatus(\`Chosen: \${perk?.name ?? "none"}.\`);
        }}
        onConfirm={(perk) => setStatus(\`Confirmed: \${perk.name}.\`)}
        onReroll={() => {
          const next = round + 1;
          setRound(next);
          setRerolls((left) => left - 1);
          setOffers(rerolled(next));
          setValue(null);
          setStatus(\`Rerolled: \${rerolls - 1} left.\`);
        }}
        onSkip={() => setStatus("Skipped: coins instead.")}
        skipLabel="Skip, +50 coins"
        position={FRAME.position}
        scale={FRAME.scale}
      />
    </SpatialDemoFrame>
  );
}
`;export{e as default};