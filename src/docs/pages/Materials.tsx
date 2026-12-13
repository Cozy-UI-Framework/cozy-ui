import { BrandCta } from "../site/BrandCta";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Grain } from "@/docs/art";
import { CodeBlock } from "../site/CodeBlock";
import { Link } from "../site/router";

function Scene({ id }: { id: string }) {
  return (
    <Card className="w-full max-w-xs">
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Grain className="size-8" />Rice field</CardTitle>
        <CardDescription>Ready in 2 minutes</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3">
        <Progress value={70} tone="success" aria-label={`Growth, ${id}`} />
        <div className="flex flex-wrap gap-2"><Badge variant="primary">Lv 4</Badge><Badge>+14</Badge><Badge variant="info">Rain</Badge></div>
        <div className="flex items-center gap-2"><Switch id={`auto-${id}`} defaultChecked /><Label htmlFor={`auto-${id}`}>Auto-harvest</Label></div>
      </CardContent>
      <CardFooter className="flex flex-wrap gap-2">
        <Button variant="reward">Harvest</Button>
        <Button>Sell</Button>
      </CardFooter>
    </Card>
  );
}

const changes = [
  ["Controls", "Raised blocks with a wall", "Clear glass capsules: a light blur, a thin bright rim and a soft floating shadow (buttons, select, tabs, toggles, checkbox, radio, calendar days)", "Pastel sheet in crayon with a pencil outline and a clay wall"],
  ["Prominent actions", "Coloured plastic", "Tinted glass (primary, success, destructive, reward, secondary), and tinted glass badges", "Crayon-filled blocks with a dark pencil outline"],
  ["Panels and boards", "Plastic boards", "Regular glass: stronger blur and luminosity so text reads (cards, alerts, accordions, tables, calendar, dialogs, sheets, menus, popovers, toasts)", "Pale paper sheet with pencil hatching"],
  ["Fields", "Sunken wells", "Clear wells with a soft inner shadow (inputs, search, facets)", "Sunken sketched wells"],
  ["Press", "Sinks into its wall", "Swells and brightens, like a drop", "Pencil-drawn block presses to its wall, no gloss"],
  ["3D / VR / AR Spatial", "Extruded plastic meshes & solid bezels", "Glossy MeshPhysicalMaterial capsules, frosted panels with depth occlusion, glass pill labels and watch-crystal gauge lenses (WebXR-safe, no double-pass transmission)", "Matte pencil-on-paper shader over every Spatial surface, drawn on when it appears"],
];

export function Materials() {
  return (
    <article>
      <h1 className="doc-h1">Materials</h1>
      <p className="doc-lead">Three materials: soft plastic (default), Liquid Glass and Paper, a coloured-pencil look. Every component has a glass version: controls become clear capsules, panels and boards become regular glass, after Apple's Liquid Glass guidance. Glass looks best over colour or a picture. Paper draws every component like a pencil sketch. All three work with every palette.</p>

      {/* two stages a row: three 210px stages were too cramped for the card (titles wrapped); Paper takes the next row */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <figure className="m-0 grid gap-2">
          <div className="doc-stage" data-material="plastic">
            <Scene id="plastic" />
          </div>
          <figcaption className="text-sm text-text-muted">Plastic (default)</figcaption>
        </figure>
        <figure className="m-0 grid gap-2">
          <div className="doc-stage cz-glass-backdrop" data-material="glass">
            <Scene id="glass" />
          </div>
          <figcaption className="text-sm text-text-muted"><code className="doc-inline">data-material="glass"</code></figcaption>
        </figure>
        <figure className="m-0 grid gap-2 sm:col-span-2">
          <div className="doc-stage" data-material="paper">
            <Scene id="paper" />
          </div>
          <figcaption className="text-sm text-text-muted"><code className="doc-inline">data-material="paper"</code></figcaption>
        </figure>
      </div>

      <h2 className="doc-h2" id="use">Turn it on</h2>
      <p className="doc-p">For the whole app, or one section such as a game HUD or a hero:</p>
      <CodeBlock code={`<html data-material="glass" data-palette="lotus">\n\n<!-- or one section, with a warm backdrop so the glass has something to show -->\n<section data-material="glass" class="cz-glass-backdrop">…</section>`} />
      <p className="doc-p mt-4">Inside a glass page, <code className="doc-inline">data-material="plastic"</code> turns one area back to plastic.</p>
      <p className="doc-p">Glass reads best over colour or a picture. <code className="doc-inline">cz-glass-backdrop</code> paints soft palette-coloured light; any image or scene behind works too.</p>

      <h2 className="doc-h2" id="what-changes">What changes</h2>
      <div className="doc-table-wrap">
        <table className="doc-table">
          <thead><tr><th>Part</th><th>Plastic</th><th>Glass</th><th>Paper</th></tr></thead>
          <tbody>{changes.map(([a, b, c, d]) => <tr key={a}><td>{a}</td><td>{b}</td><td>{c}</td><td>{d}</td></tr>)}</tbody>
        </table>
      </div>

      <h2 className="doc-h2" id="spatial-glass">3D, VR &amp; AR (Cozy Spatial)</h2>
      <p className="doc-p">
        <Link to="/docs/spatial">Cozy Spatial</Link> reads <code className="doc-inline">data-material="glass"</code> automatically (or accepts a{" "}
        <code className="doc-inline">material="glass"</code> prop on <code className="doc-inline">SpatialProvider</code> or any individual{" "}
        <code className="doc-inline">SpatialButton</code>, <code className="doc-inline">SpatialLabel</code>, <code className="doc-inline">SpatialPanel</code> or{" "}
        <code className="doc-inline">SpatialGauge</code>). 3D buttons shift into translucent capsules that swell on press, panels become frosted slabs with real depth occlusion,
        and gauges gain a glossy watch-crystal lens — tuned for stereo VR/AR frame rates and automatically falling back to solid surfaces under{" "}
        <code className="doc-inline">prefers-reduced-transparency: reduce</code>. Try it live in the <Link to="/demos/pump-station">Pump Station (3D / VR / AR)</Link> playground.
      </p>

      <h2 className="doc-h2" id="paper">Paper (coloured pencil)</h2>
      <p className="doc-p">
        Paper draws each component as a sheet of coloured pencil: a clay wall, a crayon fill in slightly different shades, a pencil outline and paper grain.
        On its own it is a CSS skin: <code className="doc-inline">data-material="paper"</code> on <code className="doc-inline">&lt;html&gt;</code> gives the look with gradient stand-ins.
        Add the painter (<code className="doc-inline">@0xtrou/cozy-ui/paper</code>) and each component is painted at once. The draw-on animation is opt-in (see Motion below).
      </p>
      <CodeBlock title="CSS only" code={`<html data-material="paper" data-palette="village">`} />
      <p className="doc-p mt-4">With the painter, opt in once, in the browser. Nothing paints on the server, and the import is safe to prerender:</p>
      <CodeBlock title="React" code={`import "@0xtrou/cozy-ui/paper.css"; // with styles.css (cozy.css already includes Paper)
import { PAPER_BOOT, usePaperPencil } from "@0xtrou/cozy-ui/paper";\n\n// in a component under the app root: everything is drawn at once\nusePaperPencil();                  // or usePaperPencil({ motion: "draw", pencil: false }) to draw it on\n\n// only with motion on: an inline script in <head>, so a piece can wait for its drawing before first paint\n<script dangerouslySetInnerHTML={{ __html: PAPER_BOOT }} />`} />
      <CodeBlock title="Without React" code={`import { initPaperPencil } from "@0xtrou/cozy-ui/paper";\n\nconst dispose = initPaperPencil(document, { motion: "cartoon", pencil: true });   // motion is off unless you ask for it`} />
      <p className="doc-p mt-4">The painter only paints components whose nearest <code className="doc-inline">data-material</code> is <code className="doc-inline">paper</code>, so it can stay mounted while the page switches material.</p>

      <h3 className="doc-h3" id="paper-motion">Motion</h3>
      <p className="doc-p">
        Motion is off by default: every component is drawn at once. Opt in and the drawing plays: on twos, a pencil traces the outline and colours the fill, then the piece lands with a small squash. It takes about 1.3 seconds at most, and never blocks the page.
        Turn it on or change it where you need it. The most specific setting wins:
      </p>
      <div className="doc-table-wrap">
        <table className="doc-table">
          <thead><tr><th>Setting</th><th>Values</th><th>Scope</th></tr></thead>
          <tbody>
            <tr><td><code className="doc-inline">data-pp-motion</code></td><td><code className="doc-inline">cartoon</code>, <code className="doc-inline">draw</code>, <code className="doc-inline">none</code> (the default when nothing is set)</td><td>On an element or an ancestor. Most specific</td></tr>
            <tr><td><code className="doc-inline">--pp-motion</code></td><td>the same values</td><td>CSS, inherited</td></tr>
            <tr><td><code className="doc-inline">initPaperPencil(root, &#123; motion &#125;)</code></td><td><code className="doc-inline">"none"</code> (default), <code className="doc-inline">"draw"</code>, <code className="doc-inline">"cartoon"</code>, or <code className="doc-inline">true</code> (cartoon) / <code className="doc-inline">false</code></td><td>The page default</td></tr>
            <tr><td><code className="doc-inline">data-pp-pencil</code>, <code className="doc-inline">--pp-pencil</code></td><td><code className="doc-inline">show</code> (default), <code className="doc-inline">none</code></td><td>Only when a motion plays: hides the pencil; the drawing plays the same</td></tr>
            <tr><td><code className="doc-inline">{"{ pencil }"}</code></td><td><code className="doc-inline">true</code> (default), <code className="doc-inline">false</code></td><td>The page default for the pencil</td></tr>
            <tr><td><code className="doc-inline">--pp-speed</code></td><td>a number; <code className="doc-inline">2</code> is twice as slow</td><td>CSS, for reviewing the motion</td></tr>
            <tr><td><code className="doc-inline">--pp-ink</code>, <code className="doc-inline">--pp-random</code></td><td>ink 0.1 to 1; random 0 (no colour or angle variation) to 1 (default)</td><td>CSS, the pencil's strength and variation</td></tr>
          </tbody>
        </table>
      </div>
      <CodeBlock title="Opt in" code={`initPaperPencil(document, { motion: "draw" });                   // drawn on, no pencil sprite\ninitPaperPencil(document, { motion: "cartoon", pencil: true });   // drawn on by a pencil\n\n<!-- or one area, whatever the page default is -->\n<section data-material="paper" data-pp-motion="cartoon">…</section>`} />
      <p className="doc-p mt-4">
        The motion is always off under <code className="doc-inline">prefers-reduced-motion: reduce</code>, and when the kit's own motion is switched off with <code className="doc-inline">--cz-motion-base: 0ms</code>.
        The kit's motion speed also scales the drawing.
      </p>

      <h3 className="doc-h3" id="spatial-paper">3D, VR &amp; AR (Spatial Paper)</h3>
      <p className="doc-p">
        <code className="doc-inline">SpatialPaper</code> re-skins every Spatial surface inside it with the pencil shader, from <code className="doc-inline">@0xtrou/cozy-ui/spatial</code>. It reads{" "}
        <code className="doc-inline">data-material="paper"</code> on its own, so the same scene switches material without changes. Put it inside <code className="doc-inline">&lt;Canvas&gt;</code>:
      </p>
      <CodeBlock title="React Three Fiber" code={`import { Canvas } from "@react-three/fiber";\nimport { SpatialPaper } from "@0xtrou/cozy-ui/spatial";\n\n<Canvas>\n  <SpatialPaper motion="cartoon">\n    {/* your Spatial scene */}\n  </SpatialPaper>\n</Canvas>`} />
      <p className="doc-p mt-4">
        <code className="doc-inline">motion</code> takes the same values as above, and a single object can opt out with <code className="doc-inline">userData.ppMotion = "none"</code>.
        Reduced motion turns it off. <code className="doc-inline">active</code> follows the material by default, so toggling back to plastic or glass restores the solid look.
      </p>

      <h2 className="doc-h2" id="accessible">Readable by default</h2>
      <ul className="doc-p list-disc pl-5">
        <li>Tinted glass with light text is deepened first, dark palettes dim the glass instead of lightening it, and boards keep 72% of their colour, so every text pair passes WCAG AA in all five palettes, over the page and over the backdrop's colour pools (checked by <code className="doc-inline">pnpm contrast</code>).</li>
        <li>Paper button and badge labels are solved to a 6:1 contrast target on the average face (WCAG AA is 4.5:1); body text on cards and sheets is not solved but measured: dark palettes are drawn on a dark sheet so the grain never lights up under pale text, and <code className="doc-inline">pnpm contrast</code> renders the real pixels and fails if the 5th percentile under any text drops below 4.5:1. In 3D, labels are clamped so that no texel under a label falls below 5:1.</li>
        <li>With <code className="doc-inline">prefers-reduced-transparency</code> or <code className="doc-inline">prefers-contrast: more</code>, glass turns solid and the blur is off.</li>
      </ul>

      <h2 className="doc-h2" id="tune">Tune it</h2>
      <CodeBlock title="CSS" code={`[data-material="glass"] {\n  --cz-glass-fill: light-dark(rgb(255 255 255 / 0.2), rgb(12 10 20 / 0.28));\n  --cz-glass-tint: 82%;   /* colour kept on tinted (prominent) glass */\n  --cz-glass-board: 72%;  /* surface colour kept on dialogs, menus, sheets */\n  --cz-glass-control-filter: blur(3px) saturate(1.8) brightness(1.06);\n  --cz-glass-board-filter: blur(22px) saturate(1.8) brightness(1.04);\n}`} />
      <p className="doc-p mt-4">Lower values make the glass clearer but can drop text contrast; run your colours through a contrast check if you change them.</p>
      <BrandCta />
    </article>
  );
}
