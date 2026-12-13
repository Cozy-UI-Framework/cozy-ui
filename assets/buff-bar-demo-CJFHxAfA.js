var e=`import * as React from "react";
import { BuffBar, type Buff } from "@/components/ui/buff-bar";
import { Button } from "@/components/ui/button";
import { Grain, Sun } from "../art";
import { Lantern, Teapot } from "../art/game";

const art = (A: typeof Grain) => <A width="100%" height="100%" />;
const start = (): Buff[] => {
  const now = Date.now();
  return [
    { id: "fed", name: "Well fed", icon: art(Grain), description: "Crops grow 10% faster.", source: "Rice dumplings", endsAt: now + 120_000, duration: 120_000 },
    { id: "rain", name: "Rainy day", icon: art(Sun), kind: "debuff", description: "Rice cannot dry on the road.", endsAt: now + 45_000, duration: 45_000 },
    { id: "fest", name: "Festival spirit", icon: art(Lantern), stacks: 3, description: "Neighbours cheer you on.", source: "Lantern night" },
    { id: "tea", name: "Tea break", icon: art(Teapot), description: "A short rest restores energy.", source: "Jade teapot", endsAt: now + 12_000, duration: 12_000 },
  ];
};

export default function Demo() {
  const [buffs, setBuffs] = React.useState<Buff[]>(start);
  const [log, setLog] = React.useState("");
  const add = () => setBuffs((list) => {
    const n = Date.now();
    return [...list.filter((b) => b.id !== "tea"), { id: "tea", name: "Tea break", icon: art(Teapot), description: "A short rest restores energy.", source: "Jade teapot", endsAt: n + 30_000, duration: 30_000 }];
  });
  return (
    <div className="grid w-full gap-4">
      <BuffBar
        buffs={buffs}
        onExpire={(b) => { setBuffs((list) => list.filter((x) => x.id !== b.id)); setLog(\`\${typeof b.name === "string" ? b.name : b.id} wore off\`); }}
        onSelect={(b) => setLog(\`Selected \${typeof b.name === "string" ? b.name : b.id}\`)}
        emptyText="No active effects."
      />
      <div className="flex flex-wrap gap-2">
        <Button size="sm" onClick={add}>Add Tea break (30 s)</Button>
        <Button size="sm" variant="secondary" onClick={() => setBuffs(start())}>Refresh all</Button>
      </div>
      <p className="text-sm text-[var(--gz-text-muted)]" aria-live="polite">{log || "Hover or focus an icon for details."}</p>
    </div>
  );
}
`;export{e as default};