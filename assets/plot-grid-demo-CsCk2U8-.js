var e=`import * as React from "react";
import { GrowthTimer } from "@/components/ui/growth-timer";
import { Inventory, type InventorySlots } from "@/components/ui/inventory";
import { PlotGrid, type PlotTile } from "@/components/ui/plot-grid";
import { applyTool, HOTBAR, startField, type FarmTool } from "./plot-grid-data";

const STATE_TEXT: Record<string, string> = { locked: "Locked", empty: "Empty ground", tilled: "Tilled soil", planted: "Planted", growing: "Growing", ready: "Ready to harvest", withered: "Withered" };

export default function Demo() {
  const [tiles, setTiles] = React.useState<PlotTile[]>(() => startField());
  const [slots, setSlots] = React.useState<InventorySlots>(HOTBAR);
  const [pick, setPick] = React.useState(0);
  const [selectedId, setSelectedId] = React.useState<string | null>("a1");
  const [gems, setGems] = React.useState(6);
  const [log, setLog] = React.useState("Pick a tool in the hotbar, then click or drag across plots.");
  const [basket, setBasket] = React.useState<Record<string, number>>({});

  const tool = (slots[pick]?.data ?? null) as FarmTool | null;
  const selected = tiles.find((t) => t.id === selectedId);

  const run = (list: PlotTile[], t: FarmTool | null) => {
    const gains: string[] = [];
    const byId = new Map(list.map((x) => [x.id, x]));
    setTiles((all) => all.map((tile) => {
      if (!byId.has(tile.id)) return tile;
      const out = applyTool(tile, t);
      if (out.gain) gains.push(out.gain);
      return out.tile;
    }));
    if (gains.length) {
      setBasket((b) => { const next = { ...b }; gains.forEach((g) => { next[g] = (next[g] ?? 0) + 1; }); return next; });
      setLog(\`Harvested \${gains.join(", ")}\`);
    } else setLog(list.length > 1 ? \`Used \${slots[pick]?.name ?? "nothing"} on \${list.length} plots\` : \`Used \${slots[pick]?.name ?? "no tool"}\`);
  };

  return (
    <div className="grid w-full gap-5 md:grid-cols-[auto_minmax(0,1fr)] md:items-start">
      <div className="grid min-w-0 gap-4">
        <div className="max-w-[340px]">
          <Inventory
            label="Tool hotbar"
            items={slots}
            onItemsChange={setSlots}
            slots={5}
            columns={5}
            slotSize={56}
            selected={pick}
            onSelect={(_, i) => setPick(i)}
            tooltip={false}
          />
        </div>
        <PlotGrid
          tiles={tiles}
          columns={4}
          tool={tool}
          selectedId={selectedId}
          onTileAction={(tile, t) => { setSelectedId(tile.id); run([tile], t as FarmTool | null); }}
          onTilesAction={(list, t) => run(list, t as FarmTool | null)}
          onDropItem={(tile, item) => { setSelectedId(tile.id); run([tile], (item.data ?? null) as FarmTool | null); }}
          onTileReady={(tile) => setTiles((all) => all.map((x) => (x.id === tile.id ? { ...x, state: "ready" } : x)))}
        />
        <p className="text-sm text-[var(--gz-text-muted)]" aria-live="polite">{log}</p>
      </div>
      <div className="grid min-w-0 gap-3 rounded-[var(--gz-radius-lg)] border-[length:var(--gz-border-thick)] border-[var(--gz-outline)] bg-[var(--gz-surface)] p-4">
        <strong className="text-[var(--gz-text)]">{selected ? (selected.crop?.name && selected.state !== "tilled" ? \`\${selected.crop.name}: \` : "") + STATE_TEXT[selected.state] : "Pick a plot"}</strong>
        {selected?.state === "growing" && selected.plantedAt != null && selected.endsAt != null && (
          <GrowthTimer
            key={\`\${selected.id}\${selected.endsAt}\`}
            variant="bar"
            label={selected.crop?.name}
            icon={selected.crop?.icon}
            startedAt={selected.plantedAt}
            endsAt={selected.endsAt}
            speedUp={{ cost: { currency: "gem", amount: 2 } }}
            wallet={{ gem: gems }}
            onSpeedUp={() => { setGems((g) => g - 2); setTiles((all) => all.map((x) => (x.id === selected.id ? { ...x, endsAt: Date.now() } : x))); }}
          />
        )}
        {selected?.state === "ready" && <p className="m-0 text-sm text-[var(--gz-text)]">Pick it with the basket.</p>}
        <p className="m-0 text-sm text-[var(--gz-text-muted)]">Gems: {gems} · Basket: {Object.keys(basket).length ? Object.entries(basket).map(([k, v]) => \`\${k} ×\${v}\`).join(", ") : "empty"}</p>
        <p className="m-0 text-sm text-[var(--gz-text-muted)]">Tip: drag a seed from the hotbar straight onto a tilled plot.</p>
      </div>
    </div>
  );
}
`;export{e as default};