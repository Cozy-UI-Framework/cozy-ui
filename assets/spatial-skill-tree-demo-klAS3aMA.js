var e=`import * as React from "react";
import { SpatialSkillTree, type SpatialSkillBranch, type SpatialSkillNode } from "@/spatial";
import { spentPoints } from "@/spatial/skill-tree-state";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { fitStage } from "@/docs/spatial/stage-fit";
import { Fish, Grain, Pumpkin, Sprout, Sun, Tools, Tree } from "@/docs/art";
import { Gem, Lantern, StrawHat, WateringCan } from "@/docs/art/game";

/** Nine columns and five rows: wider than the stage at its smallest fit, so the tree can be panned and zoomed. */
const NODES: SpatialSkillNode[] = [
  { id: "ember", icon: <Lantern />, name: "Ember", x: 2, y: 0, maxRank: 3, cost: 1, branch: "fire", description: "Your fires burn a little longer.", rankText: (r) => \`+\${r * 5}% fire duration\` },
  { id: "spark", icon: <Gem />, name: "Spark", x: 1, y: 1, requires: ["ember"], maxRank: 2, cost: [1, 2], branch: "fire", kind: "notable", description: "Sparks jump to the next tinder.", rankText: (r) => \`\${r} extra spark\${r === 1 ? "" : "s"}\` },
  { id: "flint", icon: <Tools />, name: "Flint", x: 3, y: 1, requires: ["ember"], branch: "fire", description: "A stone that always strikes." },
  { id: "moss", icon: <Grain />, name: "Moss", x: 0, y: 2, requires: ["spark"], branch: "earth", requiresLevel: 3, description: "Soft ground keeps the seeds." },
  { id: "root", icon: <Pumpkin />, name: "Root", x: 2, y: 2, requiresAny: ["spark", "flint"], branch: "earth", kind: "keystone", description: "The keystone of the field: plants grow faster." },
  { id: "oak", icon: <Tree />, name: "Oak", x: 4, y: 2, requires: ["flint"], branch: "earth", requiresLevel: 2, description: "A slow, sure tree." },
  { id: "wind", icon: <Sun />, name: "Wind", x: 6, y: 2, requiresAny: ["oak"], branch: "air", description: "The breeze carries your seeds." },
  { id: "gust", icon: <StrawHat />, name: "Gust", x: 5, y: 3, requires: ["wind"], branch: "air", maxRank: 2, cost: 2, description: "A sudden push." },
  { id: "mist", icon: <Fish />, name: "Mist", x: 1, y: 4, requires: ["moss"], branch: "air", description: "Cool air over the fields." },
  { id: "dew", icon: <WateringCan />, name: "Dew", x: 3, y: 4, requires: ["root"], branch: "earth", maxRank: 2, rankText: (r) => \`+\${r} dew\` },
  { id: "bloom", icon: <Sprout />, name: "Bloom", x: 8, y: 3, requires: ["gust"], branch: "air", description: "The last flower of the season." },
];

const BRANCHES: Record<string, SpatialSkillBranch> = {
  fire: { label: "Fire", color: "primary" },
  earth: { label: "Earth", color: "success" },
  air: { label: "Air", color: "info" },
};

/** The stage is 380 design px tall and the details stand beside it: the board is 800 wide, 380 + the bar and its gap. */
const FRAME = fitStage(800, 440);

export default function SpatialSkillTreeDemo() {
  const [ranks, setRanks] = React.useState<Record<string, number>>({});
  const [selected, setSelected] = React.useState<string | null>(null);
  const [status, setStatus] = React.useState("Pick a skill to see what it does.");
  const points = 6 - spentPoints(ranks, NODES);

  return (
    <SpatialDemoFrame status={status} camera={FRAME.camera} target={FRAME.target} orbit={FRAME.orbit}>
      <GoozzConsole />
      <group position={FRAME.position} scale={FRAME.scale}>
        <SpatialSkillTree
          id="demo-skill-tree"
          nodes={NODES}
          branches={BRANCHES}
          ranks={ranks}
          onRanksChange={(next, change) => {
            setRanks(next);
            setStatus(change.to > change.from ? \`Learned \${change.node.name}, rank \${change.to} of \${change.node.maxRank ?? 1}.\` : \`Refunded \${change.node.name}, rank \${change.to} of \${change.node.maxRank ?? 1}.\`);
          }}
          points={points}
          level={2}
          allowRefund
          onReset={() => {
            setRanks({});
            setStatus("Reset all skills.");
          }}
          selected={selected}
          onSelect={(node) => {
            setSelected(node?.id ?? null);
            if (node) setStatus(\`Selected: \${node.name}.\`);
          }}
          onViewChange={(view) => setStatus(\`View: zoom \${view.zoom.toFixed(2)}, pan \${Math.round(view.pan.x)}, \${Math.round(view.pan.y)}.\`)}
          width={800}
          height={380}
        />
      </group>
    </SpatialDemoFrame>
  );
}
`;export{e as default};