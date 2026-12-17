import * as Icons from "@goozz-ui/icons";
import { components } from "../content";
import { ICON_COUNT } from "./home/icon-count";
import { TintSentence } from "../site/TintSentence";
import { Link } from "../site/router";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";

export function Introduction() {
  return (
    <article>
      <h1 className="doc-h1">Introduction</h1>
      <p className="doc-lead">
        Tactile, toy-like UI for 2D web apps, games, simulations, and 3D / VR / AR scenes. Every control has a plastic face,
        a solid wall and a soft shadow — {components.length} React components across core UI, Game Kit, simulation controls
        and Goozz Spatial (React Three Fiber + WebXR), built on Radix UI and Tailwind CSS v4, installable via npm or the
        zero-config shadcn GitHub Registry.
      </p>

      <h2 className="doc-h2">What you get</h2>
      <div className="doc-features">
        <Card>
          <CardTitle>Blocks you can press</CardTitle>
          <CardDescription>Every control has depth. Hover lifts it, pressing sinks it into its wall with a little squash — and optional procedural Web Audio sound.</CardDescription>
          <div className="flex gap-3"><Button size="sm">Press me</Button><Button size="sm" variant="secondary">Me too</Button></div>
        </Card>
        <Card>
          <CardTitle>3D, VR &amp; AR (Goozz Spatial)</CardTitle>
          <CardDescription>Mount physical 3D buttons, gauges, labels and panels directly onto objects in WebGL, VR and AR scenes via <code className="doc-inline">@goozz-ui/ui/spatial</code>, with zero Three.js footprint in 2D apps.</CardDescription>
          <div className="flex flex-wrap gap-2">
            <Badge variant="default">Desktop 3D</Badge>
            <Badge variant="outline">WebXR VR</Badge>
            <Badge variant="outline">WebXR AR</Badge>
          </div>
        </Card>
        <Card>
          <CardTitle>Games &amp; simulations</CardTitle>
          <CardDescription>A full 2D Game Kit (GameShell, inventory, cards, world map, shop, quests, crafting, farming) plus Knob, Gauge, StatusIndicator and TimeSeriesChart.</CardDescription>
          <Progress value={72} tone="success" aria-label="Demo progress" />
        </Card>
        <Card>
          <CardTitle>Five palettes &amp; four materials</CardTitle>
          <CardDescription>Village, Meadow, Lotus, River and Lantern (dark), plus four materials (Plastic, Liquid Glass, Paper and Business) and springy motion that respects reduced motion. All text pairs pass WCAG AA.</CardDescription>
          <div className="flex flex-wrap items-center gap-2">
            {["village", "meadow", "lotus", "river", "lantern"].map((p) => (
              <span key={p} data-palette={p} className="gz-badge gz-badge--primary">{p}</span>
            ))}
            <Switch defaultChecked aria-label="Demo switch" />
          </div>
        </Card>
        <Card>
          <CardTitle>Goozz Icons</CardTitle>
          <CardDescription>{ICON_COUNT} cozy line icons in <code className="doc-inline">@goozz-ui/icons</code>, with lucide-react names and props and a soft tint in your palette's colours. The kit draws its own icons with them. <TintSentence /> <Link to="/docs/icons">Browse the gallery</Link>.</CardDescription>
          <div className="flex flex-wrap items-center gap-3">
            <Icons.House size={28} /><Icons.Heart size={28} /><Icons.Coin size={28} /><Icons.Sprout size={28} /><Icons.Bell size={28} /><Icons.MapPin size={28} />
          </div>
        </Card>
      </div>

      <h2 className="doc-h2">How it is built</h2>
      <ul>
        <li><strong className="font-normal">Tokens</strong> in one JSON file become CSS variables: base sizes, depth, motion, and colour roles per palette.</li>
        <li><strong className="font-normal">Type</strong> is <Link to="/docs/fonts/goozz-sans">Goozz Sans</Link> by default (Plastic, Glass) and <Link to="/docs/fonts/goozz-paper">Goozz Paper</Link> in the Paper material; <Link to="/docs/materials#typeface"><code className="doc-inline">data-font</code></Link> picks one over the material.</li>
        <li><strong className="font-normal">Skins</strong> are plain classes (<code className="doc-inline">gz-button</code>, <code className="doc-inline">gz-card</code>) in one stylesheet, <code className="doc-inline">goozz.css</code>. Tailwind is optional.</li>
        <li><strong className="font-normal">Components</strong> follow shadcn/ui and Radix UI conventions, paired with optional procedural Web Audio cues via <Link to="/docs/sound">GoozzSoundProvider</Link>.</li>
        <li><strong className="font-normal">Icons</strong> are <Link to="/docs/icons">Goozz Icons</Link> (<code className="doc-inline">@goozz-ui/icons</code>): the kit's components draw with them, and your app can too. They take lucide-react's names and props, so a shadcn/ui project swaps one import line.</li>
        <li><strong className="font-normal">Goozz Spatial</strong> lives at <code className="doc-inline">@goozz-ui/ui/spatial</code> on React Three Fiber and WebXR, sharing the exact same design tokens, version and callbacks across Desktop 3D, VR and AR.</li>
        <li>The class names map one-to-one to <Link to="/docs/unity">Unity UI Toolkit (USS)</Link>, for games that share the look across web and native engines.</li>
      </ul>
      <p className="doc-note mt-6">
        Goozz UI is open source under the MIT license: use it in any project, commercial or not.
      </p>
    </article>
  );
}
