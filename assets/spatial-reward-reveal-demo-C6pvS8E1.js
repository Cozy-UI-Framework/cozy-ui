var e=`import * as React from "react";
import { SpatialButton, SpatialRewardReveal, type SpatialRevealReward } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { fitStage } from "@/docs/spatial/stage-fit";
import { Coin, Grain } from "@/docs/art";
import { Gem } from "@/docs/art/game";

/** The reveal stands in front of the camera; the console's wall has the button that opens it. */
const OPEN = { x: -0.4, y: 0.36, width: 0.4 };
const STAGE = fitStage(520, 520, { centre: [0, 0.25, 0.03] });

const REWARDS: SpatialRevealReward[] = [
  { id: "coins", name: "Coins", amount: 40, icon: <Coin /> },
  { id: "seeds", name: "Rice seeds", amount: 12, rarity: "common", icon: <Grain /> },
  { id: "charm", name: "Lucky charm", rarity: "epic", icon: <Gem /> },
];

export default function SpatialRewardRevealDemo() {
  const [open, setOpen] = React.useState(false);
  const [status, setStatus] = React.useState("Open the chest on the console.");
  return (
    <SpatialDemoFrame status={status} camera={STAGE.camera} target={STAGE.target} orbit={STAGE.orbit}>
      <GoozzConsole />
      <SpatialButton id="demo-reveal-open" label="Open the chest" width={OPEN.width} position={[OPEN.x, OPEN.y, 0.02]} onPress={() => setOpen(true)} />
      <SpatialRewardReveal
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) setStatus("Closed the chest without claiming.");
        }}
        variant="chest"
        title="You found a chest!"
        subtitle="Three things were inside."
        rewards={REWARDS}
        onClaim={() => {
          setOpen(false);
          setStatus("Claimed 40 coins, 12 rice seeds and a lucky charm.");
        }}
        // The board is taller than the view at the dialog's own distance: it stands a little farther, so all of it shows.
        distance={3.2}
      />
    </SpatialDemoFrame>
  );
}
`;export{e as default};