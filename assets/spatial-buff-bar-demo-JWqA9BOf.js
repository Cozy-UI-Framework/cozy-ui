var e=`import * as React from "react";
import { SpatialBuffBar, SpatialButton, type SpatialBuff } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { lookAtWall } from "@/docs/spatial/stage-fit";
import { Grain, Sun } from "../art";
import { Lantern, Teapot } from "../art/game";

/** The camera: 1.5 m in front of the wall, where the stage shows the wall and the desk, and no page beyond the wall. */
const STAGE = lookAtWall(1.5);
const BAR_AT: [number, number, number] = [0, STAGE.floor + (STAGE.top - STAGE.floor) * 0.66, 0.02];
const BUTTONS_Y = STAGE.floor + (STAGE.top - STAGE.floor) * 0.24;

const art = (A: typeof Grain) => <A width="100%" height="100%" />;
const start = (): SpatialBuff[] => {
  const now = Date.now();
  return [
    { id: "fed", name: "Well fed", icon: art(Grain), description: "Crops grow 10% faster.", source: "Rice dumplings", endsAt: now + 120_000, duration: 120_000 },
    { id: "rain", name: "Rainy day", icon: art(Sun), kind: "debuff", description: "Rice cannot dry on the road.", endsAt: now + 45_000, duration: 45_000 },
    { id: "fest", name: "Festival spirit", icon: art(Lantern), stacks: 3, description: "Neighbours cheer you on.", source: "Lantern night" },
    { id: "tea", name: "Tea break", icon: art(Teapot), description: "A short rest restores energy.", source: "Jade teapot", endsAt: now + 12_000, duration: 12_000 },
  ];
};

export default function SpatialBuffBarDemo() {
  const [buffs, setBuffs] = React.useState<SpatialBuff[]>(start);
  const [fold, setFold] = React.useState(false);
  const [status, setStatus] = React.useState("Rest the pointer on a chip for its tag");
  const addTea = () =>
    setBuffs((list) => {
      const now = Date.now();
      return [...list.filter((b) => b.id !== "tea"), { id: "tea", name: "Tea break", icon: art(Teapot), description: "A short rest restores energy.", source: "Jade teapot", endsAt: now + 30_000, duration: 30_000 }];
    });
  return (
    <SpatialDemoFrame
      toggles={[{ id: "fold", label: "Fold after 2", checked: fold, onChange: setFold }]}
      status={status}
      camera={STAGE.camera}
      target={STAGE.target}
      orbit={{ minDistance: 0.6, maxDistance: 4.8 }}
    >
      <GoozzConsole />
      <SpatialBuffBar
        id="demo-buffs"
        buffs={buffs}
        max={fold ? 2 : undefined}
        position={BAR_AT}
        emptyText="No active effects."
        onExpire={(b) => {
          setBuffs((list) => list.filter((x) => x.id !== b.id));
          setStatus(\`\${b.name} wore off\`);
        }}
        onSelect={(b) => setStatus(\`Selected \${b.name}\`)}
      />
      <SpatialButton id="demo-buffs-add" label="Add Tea break (30 s)" variant="success" width={0.56} position={[-0.34, BUTTONS_Y, 0.02]} onPress={() => (addTea(), setStatus("Added Tea break"))} />
      <SpatialButton id="demo-buffs-refresh" label="Refresh all" variant="outline" width={0.42} position={[0.3, BUTTONS_Y, 0.02]} onPress={() => (setBuffs(start()), setStatus("Refreshed all"))} />
    </SpatialDemoFrame>
  );
}
`;export{e as default};