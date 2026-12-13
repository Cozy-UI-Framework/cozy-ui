// Scenes for the launch-shots harness (shots.html). Each scene mounts real Cozy UI components, nothing is faked.
// Add a scene here, then use it from scripts/launch-shots.mjs. See .claude/skills/launch-shots/SKILL.md.
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { CurrencyBar } from "@/components/ui/currency-bar";
import { ItemCard } from "@/components/ui/item-card";
import { Knob } from "@/components/ui/knob";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { renderCozySound, type CozySoundMaterial } from "@/lib/sound-engine";
import { Grain, Tree } from "@/docs/art";
import { Lantern } from "@/docs/art/game";
import { CARDS } from "@/docs/examples/game-data";
import VillageHud from "@/docs/examples/block-village-hud";
import CharacterScreen from "@/docs/examples/block-character-screen";
import VillageShop from "@/docs/examples/block-village-shop";
import SkillTreeDemo from "@/docs/examples/skill-tree-demo";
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
const spatial = (about: string, Demo: () => ReactNode): SceneDef => ({
  about: `${about} (Cozy Spatial, React Three Fiber; the mode bar's "Desktop 3D" / "VR" / "AR" can be clicked with actions)`,
  kind: "stage",
  target: CANVAS,
  render: () => <div className="h-full w-full p-3"><Demo /></div>,
});

const MATERIALS: { id: CozySoundMaterial; name: string; note: string }[] = [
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
function Wave({ material, cue = "press" }: { material: CozySoundMaterial; cue?: Parameters<typeof renderCozySound>[1] }) {
  const data = renderCozySound(material, cue, 8000, 1), W = 260, H = 64, n = 130, step = Math.max(1, Math.floor(data.length / n));
  const pts: string[] = [];
  for (let i = 0; i < n; i++) {
    let peak = 0;
    for (let j = i * step; j < Math.min(data.length, (i + 1) * step); j++) peak = Math.max(peak, Math.abs(data[j]));
    pts.push(`${((i / (n - 1)) * W).toFixed(1)},${(H / 2 - peak * (H / 2 - 2)).toFixed(1)}`);
  }
  const top = pts.join(" "), bottom = [...pts].reverse().map((p) => { const [x, y] = p.split(","); return `${x},${(H - Number(y)).toFixed(1)}`; }).join(" ");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} aria-hidden="true">
      <polygon points={`${top} ${bottom}`} fill="var(--cz-primary)" opacity="0.85" />
      <line x1="0" x2={W} y1={H / 2} y2={H / 2} stroke="var(--cz-outline)" strokeOpacity="0.35" />
    </svg>
  );
}

const columns = (child: (m: (typeof MATERIALS)[number]) => ReactNode) => (
  <div className="grid h-full grid-cols-3 gap-5 p-6">
    {MATERIALS.map((m) => (
      <div key={m.id} data-material={m.id} className={`shot-col grid content-center justify-items-center gap-5 rounded-[28px] p-5 ${m.id === "glass" ? "cz-glass-backdrop" : ""}`}>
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
  thumb: {
    about: "Square thumbnail: the logo's C as a real Cozy button (Paper draws it in pencil). Shoot at w=240&h=240",
    kind: "stage",
    render: () => (
      <div className="grid h-full w-full place-items-center">
        <Button variant="default" aria-label="Cozy UI" className="!h-[150px] !w-[168px] !rounded-[44px] !p-0">
          {/* The C of the logo (public/logo.svg): a cream stroke over a dark one. */}
          <svg viewBox="14 9 36 40" width="104" height="116" style={{ width: 104, height: 116 }} aria-hidden="true">
            <path d="M40.2 21.5a11.2 11.2 0 1 0 0 15" fill="none" stroke="var(--cz-outline)" strokeWidth="11" strokeLinecap="round" />
            <path d="M40.2 21.5a11.2 11.2 0 1 0 0 15" fill="none" stroke="#FFF3DC" strokeWidth="6" strokeLinecap="round" />
          </svg>
        </Button>
      </div>
    ),
  },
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
        <CodeBlock code={`npm install @0xtrou/cozy-ui\n# or copy the source with the shadcn CLI\nnpx shadcn@latest add ${REGISTRY_NAMESPACE}/cozy-theme ${REGISTRY_NAMESPACE}/button`} />
      </div>
    ),
  },
  "spatial-shop": spatial("Village shop as a 3D board", SpatialShopDemo),
  "spatial-map": spatial("World map in 3D", SpatialGameMapDemo),
  "spatial-panel": spatial("A sculpted 3D panel with buttons", SpatialPanelDemo),
  "spatial-perks": spatial("Level-up perk cards in 3D", SpatialPerkPickerDemo),
  card: {
    about: "One collectible ItemCard (?card=0..9)",
    kind: "cutout",
    render: ({ params }) => <div style={{ width: 240 }}><ItemCard card={CARDS[Number(params.get("card") ?? 0) % CARDS.length]} size="md" /></div>,
  },
  wallet: { about: "HUD wallet (CurrencyBar) with coins and gems", kind: "cutout", render: () => <CurrencyBar wallet={{ coin: 1250, gem: 40 }} /> },
  tree: { about: "Tree art, for decoration", kind: "cutout", render: () => <Tree className="size-40" /> },
  lantern: { about: "Lantern art, for decoration", kind: "cutout", render: () => <Lantern className="size-40" /> },
};
