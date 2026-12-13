var e=`import * as React from "react";
import { Crafting, type CraftJob, type Recipe } from "@/components/ui/crafting";
import { Button } from "@/components/ui/button";
import { CRAFT_CATEGORIES, RECIPES, START_HAVE } from "./crafting-data";

export default function Demo() {
  const [have, setHave] = React.useState<Record<string, number>>(START_HAVE);
  const [queue, setQueue] = React.useState<CraftJob[]>([]);
  const [log, setLog] = React.useState("");

  const craft = (recipe: Recipe, qty: number) => {
    // The game takes the ingredients and starts the job.
    setHave((h) => { const n = { ...h }; for (const g of recipe.ingredients) n[g.id] = (n[g.id] ?? 0) - g.qty * qty; return n; });
    const now = Date.now();
    setQueue((q) => [...q, { id: \`\${recipe.id}-\${now}\`, recipeId: recipe.id, qty, startedAt: now, endsAt: now + (recipe.time ?? 0) * qty }]);
    setLog(\`Started \${qty}× \${recipe.name}\`);
  };
  const collect = (job: CraftJob, recipe?: Recipe) => {
    setQueue((q) => q.filter((j) => j.id !== job.id));
    setLog(\`Collected \${recipe ? recipe.output.qty * job.qty : job.qty}× \${recipe?.output.name ?? job.recipeId}\`);
  };

  return (
    <div className="grid w-full gap-4">
      <Crafting recipes={RECIPES} have={have} categories={CRAFT_CATEGORIES} defaultSelectedId="dumpling" onCraft={craft} queue={queue} onCollect={collect} />
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant="secondary" onClick={() => setHave((h) => ({ ...h, wood: (h.wood ?? 0) + 5, scrap: (h.scrap ?? 0) + 5, gem: (h.gem ?? 0) + 2 }))}>Gather materials</Button>
        <p className="text-sm text-[var(--gz-text-muted)]" aria-live="polite">{log || "Pick a recipe, set a quantity and press Craft."}</p>
      </div>
    </div>
  );
}
`;export{e as default};