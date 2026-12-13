var e=`import * as React from "react";
import { SpatialItemInfo } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { fitStage } from "@/docs/spatial/stage-fit";
import { Grain } from "@/docs/art";
import { Gem, StrawHat } from "@/docs/art/game";

/** The three variants in a row on the console's wall: the card (340px), the panel in a 300px container, the compact card (260px). */
const CARD = 340;
const PANEL = 300;
const COMPACT = 260;
const GAP = 20;
const ROW = { width: CARD + PANEL + COMPACT + 2 * GAP, height: 250 };
/** Where the centre of each stands, in design px from the centre of the row. */
const CARD_AT = -ROW.width / 2 + CARD / 2;
const PANEL_AT = -ROW.width / 2 + CARD + GAP + PANEL / 2;
const COMPACT_AT = ROW.width / 2 - COMPACT / 2;

/** The straw hat the 2D demo compares the lotus hat with, its stats as the deltas look them up. */
const EQUIPPED = { stats: [{ label: "Heat resist", amount: 4 }, { label: "Charm", amount: 1 }] };
/** The seeds sown last season: five minutes of growing, where this packet takes four. */
const LAST_SEASON = { stats: [{ label: "Grow time", amount: 5 }] };

export default function SpatialItemInfoDemo() {
  const [log, setLog] = React.useState("Press an action on a card.");
  const pick = (what: string) => () => setLog(\`\${what} picked.\`);
  // The row fills the stage across; the camera stands as far back as the rule lets it, so the cards keep their depth.
  const stage = fitStage(ROW.width, ROW.height);
  return (
    <SpatialDemoFrame status={log} camera={stage.camera} target={stage.target} orbit={stage.orbit}>
      <GoozzConsole />
      {/* The card of the 2D demo: the lotus hat against the straw hat, its deltas and its actions. */}
      <SpatialItemInfo
        id="demo-lotus-hat"
        item={{
          name: "Lotus hat",
          icon: <StrawHat />,
          rarity: "rare",
          type: "Head",
          level: 8,
          description: "Woven by the best hands in the village.",
          stats: [
            { label: "Heat resist", value: "+7", amount: 7 },
            { label: "Charm", value: "+3", amount: 3 },
          ],
          value: 180,
          actions: [
            { id: "equip", label: "Equip", variant: "reward", onPress: pick("Equip") },
            { id: "sell", label: "Sell", variant: "secondary", onPress: pick("Sell") },
            { id: "drop", label: "Drop", variant: "ghost", onPress: pick("Drop") },
          ],
        }}
        compareTo={EQUIPPED}
        scale={stage.scale}
        position={stage.at(CARD_AT)}
      />
      {/* The compact card, the one a tooltip shows: the moon gem, its value and no actions. */}
      <SpatialItemInfo
        id="demo-moon-gem"
        variant="compact"
        item={{
          name: "Moon gem",
          icon: <Gem />,
          rarity: "legendary",
          type: "Gem",
          description: "Glows softly on festival nights.",
          value: 1200,
        }}
        scale={stage.scale}
        position={stage.at(COMPACT_AT)}
      />
      {/* The panel, which fills its container: this season's seeds, a minute sooner than last season's,
          and a Plant the granary has locked for the night. */}
      <SpatialItemInfo
        id="demo-rice-seeds"
        variant="panel"
        width={PANEL}
        item={{
          name: "Rice seeds",
          icon: <Grain />,
          quantity: 24,
          rarity: "common",
          type: "Seed · Spring",
          description: "Plant in a flooded paddy. Ready in 4 minutes.",
          stats: [
            { label: "Grow time", value: "4 min", amount: 4, better: "lower" },
            { label: "Yield", value: "×3", amount: 3 },
          ],
          value: 5,
          actions: [{ id: "plant", label: "Plant", disabled: true }],
        }}
        compareTo={LAST_SEASON}
        scale={stage.scale}
        position={stage.at(PANEL_AT)}
      />
    </SpatialDemoFrame>
  );
}
`;export{e as default};