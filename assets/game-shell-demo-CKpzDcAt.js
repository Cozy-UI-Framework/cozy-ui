var e=`import * as React from "react";
import {
  GameShell,
  GameShellHud,
  GameShellMenu,
  GameShellMenuItem,
  GameShellOverlay,
  GameShellPanel,
  GameShellStage,
  useGameShell,
  useGameShellMobile,
} from "@/components/ui/game-shell";
import { Gem, InventoryBag, List } from "@goozz-ui/icons";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Inventory } from "@/components/ui/inventory";
import { ItemInfo } from "@/components/ui/item-info";
import type { GameItem } from "@/components/ui/game-core";
import { BAG, ITEMS } from "./game-data";

function ShellStatusBadge() {
  const { layers, isMobile } = useGameShell();
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge variant="secondary">{isMobile ? "Mobile sheet" : "Desktop dock"}</Badge>
      <Badge variant={layers.length ? "primary" : "outline"}>
        Layers: {layers.length ? layers.map((l) => l.id).join(" → ") : "stage active"}
      </Badge>
    </div>
  );
}

export default function Demo() {
  const [bag, setBag] = React.useState(BAG);
  const [bagOpen, setBagOpen] = React.useState(false);
  const [inspected, setInspected] = React.useState<GameItem | null>(null);
  const [stageClicks, setStageClicks] = React.useState(0);
  const [events, setEvents] = React.useState<string[]>(["Stage ready. Open Inventory, pick an item, then press Escape twice."]);

  const phone = useGameShellMobile();
  const [logOpen, setLogOpen] = React.useState(false);
  const log = React.useCallback((msg: string) => {
    setEvents((prev) => [msg, ...prev].slice(0, 5));
  }, []);

  return (
    <div className={phone ? "flex w-full flex-col" : "grid w-full gap-3"} data-phone-layout={phone || undefined}>
      <GameShell
        layout={phone ? "fill" : "container"}
        className={phone ? "flex-1" : undefined}
        onStageFocus={() => log("Focus returned to stage (gameplay input active)")}
        onLayersChange={(layers) => log(layers.length ? \`Stack: [\${layers.map((l) => l.id).join(" → ")}]\` : "All layers closed")}
      >
        <GameShellStage
          label="Cloudvale meadow stage"
          onClick={() => {
            setStageClicks((c) => c + 1);
            log(\`Stage tap #\${stageClicks + 1}\`);
          }}
        >
          <div
            className={\`flex h-full \${phone ? "min-h-0" : "min-h-[520px]"} flex-col items-center justify-center gap-3 p-6 text-center\`}
            style={{
              background:
                "radial-gradient(60% 55% at 50% 35%, color-mix(in srgb, var(--gz-reward) 24%, var(--gz-page-sky)), var(--gz-page))",
            }}
          >
            <div className="text-xl font-bold">Playable Stage</div>
            <p className="max-w-sm text-sm text-[var(--gz-text-muted)]">
              Click or tap anywhere here to verify scene input passes through empty HUD space. Taps received:{" "}
              <strong>{stageClicks}</strong>
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              <Button variant="default" onClick={(e) => { e.stopPropagation(); setBagOpen(true); }}>
                Open Inventory
              </Button>
              <Button
                variant="secondary"
                onClick={(e) => {
                  e.stopPropagation();
                  setBagOpen(true);
                  setInspected(ITEMS.gem);
                }}
              >
                Open Inventory + Item Info
              </Button>
            </div>
          </div>
        </GameShellStage>

        {phone ? (
          // A phone: one compact row. The bag stays one tap away; the rest is in the "⋯" menu.
          <GameShellHud position="top" compact>
            <Badge variant={layers0(bagOpen, inspected) ? "primary" : "outline"}>{layers0(bagOpen, inspected) ? "Layers open" : "Stage active"}</Badge>
            <Button size="icon-sm" variant="reward" className="ml-auto" aria-label={bagOpen ? "Hide bag" : "Open bag"} aria-pressed={bagOpen} onClick={() => setBagOpen((o) => !o)}>
              <InventoryBag size={20} aria-hidden />
            </Button>
            <GameShellMenu title="Cloudvale" className="ml-0">
              <GameShellMenuItem icon={<Gem size={20} />} onClick={() => { setBagOpen(true); setInspected(ITEMS.gem); }}>Inventory + Item Info</GameShellMenuItem>
              <GameShellMenuItem icon={<List size={20} tint={false} />} onClick={() => setLogOpen(true)}>Callback &amp; focus log</GameShellMenuItem>
            </GameShellMenu>
          </GameShellHud>
        ) : (
          <>
            <GameShellHud position="top">
              <ShellStatusBadge />
              <div className="flex items-center gap-2">
                <Button size="sm" variant="reward" onClick={() => setBagOpen((o) => !o)}>
                  {bagOpen ? "Hide Bag" : "Bag"}
                </Button>
              </div>
            </GameShellHud>

            <GameShellHud position="bottom">
              <Badge variant="outline">Tip: Escape closes 1 layer at a time</Badge>
            </GameShellHud>
          </>
        )}
        <GameShellOverlay layerId="shell-log" open={logOpen} onOpenChange={setLogOpen} title="Callback & focus log" size="sm">
          <div className="grid gap-1 text-xs text-[var(--gz-text-muted)]" aria-live="polite">
            {events.map((line, i) => <div key={i}>{line}</div>)}
          </div>
        </GameShellOverlay>

        <GameShellPanel
          layerId="inventory"
          open={bagOpen}
          onOpenChange={(open) => {
            setBagOpen(open);
            if (!open) setInspected(null);
          }}
          title="Backpack"
          description="Pick any item to inspect it in a stacked overlay."
        >
          <Inventory
            items={bag}
            onItemsChange={setBag}
            slots={18}
            columns={3}
            onSelect={(item) => {
              if (item) {
                setInspected(item);
                log(\`Opened Item Info for \${item.name}\`);
              }
            }}
          />
        </GameShellPanel>

        <GameShellOverlay
          layerId="item-info"
          open={!!inspected}
          onOpenChange={(open) => {
            if (!open) setInspected(null);
          }}
          title={inspected?.name ?? "Item details"}
          description="Press Escape or tap outside to close only this layer."
          size="sm"
        >
          {inspected && (
            <ItemInfo
              item={inspected}
              variant="panel"
              actions={[
                {
                  id: "use",
                  label: "Use",
                  variant: "reward",
                  onSelect: (it) => {
                    log(\`Used \${it.name}\`);
                    setInspected(null);
                  },
                },
              ]}
            />
          )}
        </GameShellOverlay>
      </GameShell>

      {!phone && <div className="rounded-xl border-2 border-[var(--gz-outline-soft)] bg-[var(--gz-surface-sunken)] p-3 text-xs text-[var(--gz-text-muted)]" aria-live="polite">
        <div className="mb-1 font-semibold text-[var(--gz-text)]">Callback &amp; focus log</div>
        {events.map((line, i) => (
          <div key={i}>{line}</div>
        ))}
      </div>}
    </div>
  );
}

const layers0 = (bag: boolean, item: unknown) => bag || !!item;
`;export{e as default};