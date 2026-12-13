var e=`import * as React from "react";
import { SpatialCharacterInfo, useGoozzSpatialTheme, type SpatialCharacterAction } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { fitStage } from "@/docs/spatial/stage-fit";
import { MeasuredBoard, MEASURED_STAND } from "@/docs/spatial/stage-measure";
import { Grain, Pumpkin } from "@/docs/art";
import { CatFace, DuckFace, StrawHat, Hoe } from "@/docs/art/game";

/** The sheet of the 2D demo: Mai, the rice farmer south of the bridge. */
const MAI = {
  name: "Mai",
  portrait: <CatFace />,
  rarity: "rare",
  title: "Rice farmer",
  level: 12,
  xp: { value: 640, max: 1000 },
  bars: [
    { id: "hp", label: "Health", value: 82, max: 100, tone: "success" as const },
    { id: "energy", label: "Energy", value: 35, max: 60, tone: "info" as const },
    { id: "mood", label: "Mood", value: 9, max: 10, tone: "reward" as const, valueText: "Cheerful" },
  ],
  status: [
    { id: "fed", label: "Well fed", tone: "success" as const },
    { id: "rain", label: "Rain soon", tone: "info" as const },
    { id: "chief", label: "Village chief", tone: "primary" as const },
  ],
  description: "Runs the paddies south of the bamboo bridge. Up before the rooster, asleep before the owl.",
  attributes: [
    { id: "str", label: "Strength", value: "12", icon: <Grain />, bonus: 2 },
    { id: "dex", label: "Craft", value: "9", icon: <Pumpkin /> },
    { id: "cha", label: "Charm", value: "14", bonus: 3 },
    { id: "luck", label: "Luck", value: "7" },
  ],
  equipment: [
    { id: "head", label: "Head", item: { name: "Straw hat", icon: <StrawHat />, rarity: "uncommon", corner: "E" } },
    { id: "tool", label: "Tool", item: { name: "Iron hoe", icon: <Hoe />, rarity: "uncommon", meter: 0.85 } },
    { id: "back", label: "Back", locked: true },
  ],
};

/** The compact sheet of the demo: a villager of the HUD, portrait, name, level and bars. */
const BINH = {
  name: "Bình",
  portrait: <DuckFace />,
  rarity: "common",
  title: "Fisher",
  level: 4,
  xp: { value: 120, max: 400 },
  bars: [{ id: "hp", label: "Health", value: 55, max: 80, tone: "success" as const }],
};

/** The row the two sheets make, at its tallest: Mai's 460px sheet, the row's gap, Bình's 300px one. The camera is set for it; the sheets take the rule's own place and scale for what they draw. */
const ROW = { width: 460 + 24 + 300, height: 600 };
/**
 * Where the camera stands: 2.2 m in front of the sheets, as far back as the rule goes. Mai's sheet is a tall
 * board — a 460px sheet over its portrait, bars, tiles and actions — and Bình's compact one stands beside it: the
 * row is framed there, a little shrunk. (The demo was hand-placed at 3.4 m, and Mai's sheet was cut at its left.)
 */
const CAMERA = { distance: 2.2 };
const FRAME = fitStage(ROW.width, ROW.height, { centre: MEASURED_STAND, distance: CAMERA.distance });

export default function SpatialCharacterInfoDemo() {
  const [picked, setPicked] = React.useState<string | null>("head");
  const [log, setLog] = React.useState("Press an equipment slot of Mai's sheet.");
  const { tokens } = useGoozzSpatialTheme();
  const pick = (slot: { id: string; label: string }) => {
    setPicked(slot.id);
    setLog(\`\${slot.label} picked.\`);
  };
  // The 2D demo's actions, under the sheet: each the kit's own small button.
  const actions: SpatialCharacterAction[] = [
    { id: "visit", label: "Visit farm", variant: "reward", onPress: () => setLog("Off to Mai's farm.") },
    { id: "gift", label: "Send gift", variant: "secondary", onPress: () => setLog("A gift sent to Mai.") },
  ];
  return (
    <SpatialDemoFrame status={log} camera={FRAME.camera} target={FRAME.target} orbit={FRAME.orbit}>
      <GoozzConsole />
      {/* The two sheets stand in a row by the stage rule, for what they draw. Mai's is the sheet of the 2D demo:
          its slots pressable, the chosen one in the ring of --gz-reward, and the demo's two actions under it. Bình's
          is the compact sheet of the HUD — portrait, name, level, xp and the bars, no status, description,
          attributes or equipment, as the 2D compact renders none. */}
      <MeasuredBoard distance={CAMERA.distance} gap={tokens.space["6"]}>
        <SpatialCharacterInfo id="demo-mai" character={MAI} selectedEquipment={picked} onEquipmentSelect={pick} actions={actions} />
        <SpatialCharacterInfo id="demo-binh" variant="compact" character={BINH} />
      </MeasuredBoard>
    </SpatialDemoFrame>
  );
}
`;export{e as default};