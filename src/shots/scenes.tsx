// Scenes for the launch-shots harness (shots.html). Each scene mounts real Goozz UI components, nothing is faked.
// Add a scene here, then use it from scripts/launch-shots.mjs. See .claude/skills/launch-shots/SKILL.md.
import type { ComponentType, ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { CurrencyBar } from "@/components/ui/currency-bar";
import { Gauge } from "@/components/ui/gauge";
import { ItemCard } from "@/components/ui/item-card";
import { Knob } from "@/components/ui/knob";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { renderGoozzSound, type GoozzSoundMaterial } from "@/lib/sound-engine";
import { Grain, Sun, Tree } from "@/docs/art";
import { Lantern } from "@/docs/art/game";
import { CARDS } from "@/docs/examples/game-data";
import VillageHud from "@/docs/examples/block-village-hud";
import CharacterScreen from "@/docs/examples/block-character-screen";
import VillageShop from "@/docs/examples/block-village-shop";
import SkillTreeDemo from "@/docs/examples/skill-tree-demo";
import Honeyhill from "@/docs/examples/demo-honeyhill";
import Bloomguard from "@/docs/examples/demo-bloomguard";
import LastVesper from "@/docs/examples/demo-last-vesper";
import DuckSiege from "@/docs/examples/demo-duck-siege";
import TinyFarm from "@/docs/examples/demo-farm";
import MemoryMatch from "@/docs/examples/demo-memory";
import BopTheMole from "@/docs/examples/demo-mole";
import PumpStation from "@/docs/examples/demo-pump-station";
import { AgentPrompt } from "@/docs/site/AgentPrompt";
import { CodeBlock } from "@/docs/site/CodeBlock";
import { REGISTRY_NAMESPACE } from "@/docs/content";
import SpatialShopDemo from "@/docs/examples/spatial-shop-demo";
import SpatialGameMapDemo from "@/docs/examples/spatial-game-map-demo";
import SpatialPanelDemo from "@/docs/examples/spatial-panel-demo";
import SpatialPerkPickerDemo from "@/docs/examples/spatial-perk-picker-demo";

export type SceneProps = { params: URLSearchParams };
export type SceneDef = {
  /** What the scene shows, for the skill's catalogue. */
  about: string;
  /** "stage": full frame on the page background; "cutout": tight, transparent, for floating pieces. */
  kind: "stage" | "cutout";
  render: (p: SceneProps) => ReactNode;
  /** What to screenshot, when it is not the whole scene: Spatial demos capture only their WebGL canvas. */
  target?: string;
};
const CANVAS = "[data-slot=spatial-stage]";
const spatial = (about: string, Demo: ComponentType): SceneDef => ({
  about: `${about} (Goozz Spatial, React Three Fiber; the mode bar's "Desktop 3D" / "VR" / "AR" can be clicked with actions)`,
  kind: "stage",
  target: CANVAS,
  render: () => <div className="h-full w-full p-3"><Demo /></div>,
});
/** A store game, the same docs example the store's player (/play/<id>/play) mounts, on a surface card like the player's stage.
 *  The script plays it with actions (plant, flip, bop) so the shot is mid-game. */
const game = (about: string, Demo: ComponentType): SceneDef => ({
  about: `${about} (the store's game, src/docs/examples; drive it with actions)`,
  kind: "stage",
  target: "[data-shot-target]",
  render: () => (
    <div className="grid h-full w-full place-items-center p-6">
      <div data-shot-target className="w-full max-w-[740px] p-3 pb-4"><div className="gz-card w-full p-5"><Demo /></div></div>
    </div>
  ),
});

const MATERIALS: { id: GoozzSoundMaterial; name: string; note: string }[] = [
  { id: "plastic", name: "Plastic", note: "Toys you can press" },
  { id: "glass", name: "Liquid Glass", note: "Light through glass" },
  { id: "paper", name: "Paper", note: "Coloured pencil" },
];

function FieldCard({ id }: { id: string }) {
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Grain className="size-8" />Rice field</CardTitle>
        <CardDescription>Ready in 2 minutes</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3">
        <Progress value={70} tone="success" aria-label={`Growth ${id}`} />
        <div className="flex flex-wrap gap-2"><Badge variant="primary">Lv 4</Badge><Badge>+14</Badge><Badge variant="info">Rain</Badge></div>
        <div className="flex items-center gap-2"><Switch id={`a-${id}`} defaultChecked /><Label htmlFor={`a-${id}`}>Auto-harvest</Label></div>
      </CardContent>
      <CardFooter className="flex flex-wrap gap-2"><Button variant="reward">Harvest</Button><Button>Sell</Button></CardFooter>
    </Card>
  );
}

/** A waveform of a real cue render, drawn as a filled envelope. */
function Wave({ material, cue = "press" }: { material: GoozzSoundMaterial; cue?: Parameters<typeof renderGoozzSound>[1] }) {
  const data = renderGoozzSound(material, cue, 8000, 1), W = 260, H = 64, n = 130, step = Math.max(1, Math.floor(data.length / n));
  const pts: string[] = [];
  for (let i = 0; i < n; i++) {
    let peak = 0;
    for (let j = i * step; j < Math.min(data.length, (i + 1) * step); j++) peak = Math.max(peak, Math.abs(data[j]));
    pts.push(`${((i / (n - 1)) * W).toFixed(1)},${(H / 2 - peak * (H / 2 - 2)).toFixed(1)}`);
  }
  const top = pts.join(" "), bottom = [...pts].reverse().map((p) => { const [x, y] = p.split(","); return `${x},${(H - Number(y)).toFixed(1)}`; }).join(" ");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} aria-hidden="true">
      <polygon points={`${top} ${bottom}`} fill="var(--gz-primary)" opacity="0.85" />
      <line x1="0" x2={W} y1={H / 2} y2={H / 2} stroke="var(--gz-outline)" strokeOpacity="0.35" />
    </svg>
  );
}

const columns = (child: (m: (typeof MATERIALS)[number]) => ReactNode) => (
  <div className="grid h-full grid-cols-3 gap-5 p-6">
    {MATERIALS.map((m) => (
      <div key={m.id} data-material={m.id} className={`shot-col grid content-center justify-items-center gap-5 rounded-[28px] p-5 ${m.id === "glass" ? "gz-glass-backdrop" : ""}`}>
        <div className="text-center">
          <div className="text-2xl text-text">{m.name}</div>
          <div className="text-sm text-text-muted">{m.note}</div>
        </div>
        {child(m)}
      </div>
    ))}
  </div>
);

export const SCENES: Record<string, SceneDef> = {
  hud: { about: "Village HUD block: map, harvest button, level-up perk cards", kind: "stage", render: () => <VillageHud /> },
  character: { about: "Character screen block: sheet, backpack, collection", kind: "stage", render: () => <CharacterScreen /> },
  shop: { about: "Village shop block: wallet, tabs, deal, shelves", kind: "stage", render: () => <VillageShop /> },
  "skill-tree": { about: "Skill tree demo with points and branches", kind: "stage", render: () => <div className="h-full w-full p-4"><SkillTreeDemo /></div> },
  materials: { about: "The same card in Plastic, Liquid Glass and Paper, side by side (ignores ?material)", kind: "stage", render: () => columns((m) => <FieldCard id={m.id} />) },
  sound: {
    about: "Sound: one column per material with a real waveform of its press cue and the controls that make sounds",
    kind: "stage",
    render: () => columns((m) => (
      <>
        <Wave material={m.id} />
        <Button size="lg" variant="reward">Press me</Button>
        <div className="flex items-center gap-3"><Switch defaultChecked aria-label={`Sound ${m.id}`} /><Knob value={60} min={0} max={100} step={10} size="sm" label="Ticks" /></div>
      </>
    )),
  },
  install: {
    about: "Install with one prompt: agent prompt and the npm / shadcn command",
    kind: "stage",
    render: () => (
      <div className="grid h-full content-start gap-4 p-8">
        <h2 className="home-h2 m-0">Install it in one prompt.</h2>
        <AgentPrompt maxHeight={230} />
        <CodeBlock code={`npm install @goozz-ui/ui\n# or copy the source with the shadcn CLI\nnpx shadcn@latest add ${REGISTRY_NAMESPACE}/goozz-theme ${REGISTRY_NAMESPACE}/button`} />
      </div>
    ),
  },
  "spatial-shop": spatial("Village shop as a 3D board", SpatialShopDemo),
  "spatial-map": spatial("World map in 3D", SpatialGameMapDemo),
  "spatial-panel": spatial("A sculpted 3D panel with buttons", SpatialPanelDemo),
  "spatial-perks": spatial("Level-up perk cards in 3D", SpatialPerkPickerDemo),
  // The store's games and app (Goozz Play), as the player runs them.
  "honeyhill": {about:"Goozz Grand Prix in Honeyhill",kind:"stage",target:".honeyhill",render:()=> <Honeyhill />},
  "bloomguard": {about:"Bloomguard in Lantern Vale",kind:"stage",target:".bloomguard",render:()=> <Bloomguard />},
  "last-vesper": {about:"The Last Vesper",kind:"stage",target:".vesper",render:()=> <LastVesper />},
  "duck-siege": {about:"Duck Siege at Lotus Gate",kind:"stage",target:".duck-siege",render:()=> <DuckSiege />},
  "tiny-farm": game("Tiny Farm: plots, seed picker, coins and level", TinyFarm),
  "memory-match": game("Memory Match: a 12-card board", MemoryMatch),
  "bop-the-mole": game("Bop the Mole: nine burrows, timer bar and score", BopTheMole),
  "pump-station": {
    about: "Pump Station app: the 3D control room (WebGL) in its GameShell with the 2D schematic and the Inspector; the mode bar above is left out",
    kind: "stage",
    target: "[data-slot=game-shell]",
    render: () => <div className="h-full w-full p-3"><PumpStation /></div>,
  },
  card: {
    about: "One collectible ItemCard (?card=0..9)",
    kind: "cutout",
    render: ({ params }) => <div style={{ width: 240 }}><ItemCard card={CARDS[Number(params.get("card") ?? 0) % CARDS.length]} size="md" /></div>,
  },
  wallet: {
    about: "HUD wallet (CurrencyBar) with coins and gems (?coin=1250&gem=40)",
    kind: "cutout",
    render: ({ params }) => <CurrencyBar wallet={{ coin: Number(params.get("coin") ?? 1250), gem: Number(params.get("gem") ?? 40) }} />,
  },
  gauge: {
    about: "A pressure Gauge with its zones (?value=0..10)",
    kind: "cutout",
    render: ({ params }) => (
      <Card className="w-[230px] items-center p-4">
        <Gauge value={Number(params.get("value") ?? 5.6)} min={0} max={10} unit="bar" label="Pressure" zones={[{ from: 0, to: 6, tone: "success" }, { from: 6, to: 8.5, tone: "warning" }, { from: 8.5, to: 10, tone: "danger" }]} />
      </Card>
    ),
  },
  score: {
    about: "A score chip: badges as the games show them (?text=Score 12)",
    kind: "cutout",
    render: ({ params }) => <Badge variant="reward" className="px-4 py-2 text-2xl">{params.get("text") ?? "Score 12"}</Badge>,
  },
  sun: { about: "Sun art, for decoration", kind: "cutout", render: () => <Sun className="size-40" /> },
  tree: { about: "Tree art, for decoration", kind: "cutout", render: () => <Tree className="size-40" /> },
  lantern: { about: "Lantern art, for decoration", kind: "cutout", render: () => <Lantern className="size-40" /> },
};
