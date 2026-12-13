var e=`import * as React from "react";
import { SpatialCrafting, type SpatialCraftJob, type SpatialRecipe } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { fitStage } from "@/docs/spatial/stage-fit";
import { Barn, Grain, Tools, Tree } from "@/docs/art";
import { Gem, Lantern, Teapot } from "@/docs/art/game";
import { DropGlyph } from "@/components/ui/glyphs";

/**
 * The board is 560 design px wide; its height is the book or the bench, whichever is taller, and the queue under them:
 * about 470 design px with a picked recipe and a job running. The stage frames that, so the board is never shrunk to
 * fit the view by accident.
 */
const FRAME = fitStage(560, 470);

const RECIPES: SpatialRecipe[] = [
  { id: "cake", name: "Rice cake", category: "food", icon: <Grain />, ingredients: [{ id: "rice", name: "Rice", qty: 2, icon: <Grain /> }], output: { name: "Rice cake", icon: <Grain />, qty: 1 }, time: 3000 },
  { id: "wine", name: "Rice wine", category: "food", icon: <Teapot />, ingredients: [{ id: "rice", name: "Rice", qty: 3, icon: <Grain /> }, { id: "water", name: "Water", qty: 1, icon: <DropGlyph /> }], output: { name: "Rice wine", icon: <Teapot />, qty: 1 }, time: 8000 },
  { id: "fence", name: "Bamboo fence", category: "build", icon: <Barn />, ingredients: [{ id: "bamboo", name: "Bamboo", qty: 3, icon: <Tree /> }, { id: "scrap", name: "Iron scrap", qty: 1, icon: <Tools /> }], output: { name: "Fence", icon: <Barn />, qty: 1 }, time: 6000 },
  { id: "lantern", name: "Paper lantern", category: "build", icon: <Lantern />, ingredients: [{ id: "bamboo", name: "Bamboo", qty: 2, icon: <Tree /> }, { id: "gem", name: "Moon gem", qty: 1, icon: <Gem /> }], output: { name: "Lantern", icon: <Lantern />, qty: 1 }, locked: { reason: "Not known yet" } },
];

export default function SpatialCraftingDemo() {
  const [have, setHave] = React.useState<Record<string, number>>({ rice: 5, bamboo: 2, scrap: 1, water: 2, gem: 0 });
  const [queue, setQueue] = React.useState<SpatialCraftJob[]>([]);
  const [status, setStatus] = React.useState("Pick a recipe on the book.");
  const [picked, setPicked] = React.useState<string | null>(null);

  return (
    <SpatialDemoFrame status={status} camera={FRAME.camera} target={FRAME.target} orbit={FRAME.orbit}>
      <GoozzConsole />
      <group position={FRAME.position} scale={FRAME.scale}>
      <SpatialCrafting
        id="demo-crafting"
        recipes={RECIPES}
        have={have}
        selectedId={picked}
        onSelectedChange={(r) => {
          setPicked(r.id);
          setStatus(\`Selected: \${r.name}.\`);
        }}
        onCraft={(r, qty) => {
          setHave((h) => {
            const next = { ...h };
            for (const g of r.ingredients) next[g.id] = (next[g.id] ?? 0) - g.qty * qty;
            return next;
          });
          const now = Date.now();
          setQueue((q) => [...q, { id: \`job-\${now}\`, recipeId: r.id, qty, startedAt: now, endsAt: now + (r.time ?? 1000) * qty }]);
          setStatus(\`Crafting: \${r.name}.\`);
        }}
        queue={queue}
        onCollect={(job, r) => {
          setQueue((q) => q.filter((j) => j.id !== job.id));
          setStatus(\`Collected: \${r?.output.name ?? job.recipeId}.\`);
        }}
      />
      </group>
    </SpatialDemoFrame>
  );
}
`;export{e as default};