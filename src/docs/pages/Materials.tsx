import { BusinessDemo } from "../examples/business";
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
import { useRef, type ReactNode } from "react";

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
  ["Controls", "Raised blocks with a wall", "Clear glass capsules: a light blur, a thin bright rim and a soft floating shadow (buttons, select, tabs, toggles, checkbox, radio, calendar days)", "Pastel sheet in crayon with a pencil outline and a clay wall", "Compact, flat controls"],
  ["Prominent actions", "Coloured plastic", "Tinted glass (primary, success, destructive, reward, secondary), and tinted glass badges", "Crayon-filled blocks with a dark pencil outline", "Solid palette colours"],
  ["Panels and boards", "Plastic boards", "Regular glass: stronger blur and luminosity so text reads (cards, alerts, accordions, tables, calendar, dialogs, sheets, menus, popovers, toasts)", "Pale paper sheet with pencil hatching", "Thin borders and subtle shadows"],
  ["Fields", "Sunken wells", "Clear wells with a soft inner shadow (inputs, search, facets)", "Sunken sketched wells", "Flat fields with focus rings"],
  ["Typeface", "Goozz Sans (Text, and Display for headings of 24px and up)", "Goozz Sans, as Plastic", "Goozz Paper", "Goozz Sans with tabular figures"],
  ["Press", "Sinks into its wall", "Swells and brightens, like a drop", "Pencil-drawn block presses to its wall, no gloss", "Brightness changes in place"],
  ["3D / VR / AR Spatial", "Extruded plastic meshes & solid bezels", "Glossy MeshPhysicalMaterial capsules, frosted panels with depth occlusion, glass pill labels and watch-crystal gauge lenses (WebXR-safe, no double-pass transmission)", "Matte pencil-on-paper shader over every Spatial surface, drawn on when it appears", "2D only"],
];


/** One line of a material's anatomy: what each part of a piece is made of. */
type Part = [part: string, what: string];
type Panel = {
  id: string; name: string; badge: string; attr: string; essence: string; stageClass?: string;
  principles: [title: string, text: ReactNode][];
  anatomy: Part[];
  useFor: string[]; avoid: string[];
};

const PANELS: Panel[] = [
  {
    id: "plastic", name: "Plastic", badge: "Default", attr: "plastic", essence: "Toys you can press. Every control is a small, soft object with a face, a wall and a weight.",
    principles: [
      ["An object, not a picture", <>Every control is a face standing on a solid wall. The wall's height (<code className="doc-inline">--gz-depth-lift</code>, 7px) says how far the piece can travel when you press it.</>],
      ["The press is physical", <>Hover lifts the face (<code className="doc-inline">--gz-depth-lift-hover</code>). A press pushes it down into its wall until only <code className="doc-inline">--gz-depth-press</code> is left, with a slight squash, like soft plastic under a thumb.</>],
      ["Soft light from above", <>A satin dome on the face, a rim light and a bevel lip (<code className="doc-inline">--gz-shadow-plastic</code>, <code className="doc-inline">--gz-shadow-specular</code>, <code className="doc-inline">--gz-shadow-rim</code>, <code className="doc-inline">--gz-shadow-bevel</code>). Light always comes from the top.</>],
      ["Chunky and rounded", <>Thick outlines in the palette's own ink (<code className="doc-inline">--gz-outline</code>, never black), generous radii and big hit areas. Nothing is thin or sharp.</>],
      ["Springy motion", <>Things arrive with a little overshoot (<code className="doc-inline">--gz-motion-ease-bounce</code>): popovers pop, dialogs bounce in, toasts land.</>],
    ],
    anatomy: [
      ["Face", "Solid palette colour with a satin dome"],
      ["Edge", "A thick outline in the palette's ink"],
      ["Depth", "A solid side wall under every raised piece; fields are sunken wells"],
      ["Light", "From the top: specular, rim light and a bevel lip"],
      ["Press", "Sinks into its wall, with a small squash"],
      ["Motion", "Pop, bounce and wiggle, on an overshooting ease"],
    ],
    useFor: ["Games and game HUDs", "Consumer and kids' apps", "Dashboards that should feel friendly", "Anywhere a press should feel satisfying"],
    avoid: ["Very dense screens where every row would get a wall: use the flat variants (ghost, outline) or lower --gz-depth-lift"],
  },
  {
    id: "glass", name: "Liquid Glass", badge: "data-material=\"glass\"", attr: "glass", stageClass: "gz-glass-backdrop", essence: "Clear glass that floats above your content, after Apple's Liquid Glass. The colour comes from what is behind it.",
    principles: [
      ["Content first", <>Glass floats above the content and lets it show through. Controls are clear capsules; nothing covers more than it has to.</>],
      ["Two kinds of glass", <>Controls are clear glass with a light blur (<code className="doc-inline">--gz-glass-control-filter</code>). Panels, dialogs, menus and toasts are regular glass: a stronger blur and more of the surface colour (<code className="doc-inline">--gz-glass-board</code>, 72%), so text on them reads.</>],
      ["Colour from behind", <>Only prominent actions are tinted (<code className="doc-inline">--gz-glass-tint</code>, 82% of their colour). Everything else takes its colour from the page under it, so glass needs colour or a picture behind it: <code className="doc-inline">gz-glass-backdrop</code> paints soft pools of the palette's light.</>],
      ["Edges of light, not ink", <>No outlines: a thin bright rim (<code className="doc-inline">--gz-glass-rim</code>), a sheen at the top and a soft floating shadow (<code className="doc-inline">--gz-glass-float</code>).</>],
      ["The press is a drop", <>Pressed glass swells (<code className="doc-inline">--gz-glass-press-scale</code>, 1.06) and brightens, like a drop of water, instead of sinking.</>],
    ],
    anatomy: [
      ["Face", "Clear or tinted glass, blurred and saturated"],
      ["Edge", "A thin bright rim, no outline"],
      ["Depth", "Floats on a soft shadow; fields are clear wells with an inner shadow"],
      ["Light", "A sheen at the top, the backdrop's colour through the glass"],
      ["Press", "Swells and brightens"],
      ["Motion", "The kit's motion, on glass"],
    ],
    useFor: ["Over photos, video, maps or a 3D scene", "Heroes and landing pages", "HUDs over a game world, AR"],
    avoid: ["Flat, plain backgrounds: there is nothing for the glass to show, so it reads as grey. Add gz-glass-backdrop or an image"],
  },
  {
    id: "paper", name: "Paper", badge: "data-material=\"paper\"", attr: "paper", essence: "Coloured pencil on paper. Every component is drawn by hand, and no two are drawn the same.",
    principles: [
      ["Drawn, not rendered", <>Each component is a sheet coloured in pencil: a sketched outline, crayon hatching in the component's own colour, a clay wall under it and the tooth of the paper showing through.</>],
      ["A hand is never twice the same", <>Each piece picks its own pencil, a slightly different hue, pressure and stroke angle, from its place in four co-prime cycles, so neighbours never look alike (<code className="doc-inline">--pp-random</code>; <code className="doc-inline">--pp-seed</code> reshuffles).</>],
      ["One family of colour", <>The outline is the palette's ink mixed with the wall, never black. A strong colour (a button, a badge) gets a darker line in its own hue.</>],
      ["No gloss", <>Paper turns off the plastic's dome, glint, rim light and bevel. Depth is a clay wall and a pencil line, nothing shines.</>],
      ["Labels stay readable", <>Where the label sits, the pencil presses harder and the colour is solved to a 6:1 contrast target, so a drawn button reads like a solid one.</>],
      ["Drawing is optional motion", <>By default everything is drawn at once. A page, a section or one piece can have it drawn in front of you, with or without the pencil (see <a href="#paper-motion">Motion</a>).</>],
    ],
    anatomy: [
      ["Face", "Crayon hatching in the component's colour, paper grain showing"],
      ["Edge", "A doubled, slightly wobbly pencil outline"],
      ["Depth", "A clay wall under the sheet, hatched where it shows"],
      ["Light", "None: matte, no sheen, no highlight"],
      ["Press", "The drawn block presses to its wall"],
      ["Motion", "Optional: sketched outline, then the colouring, then the label, on twos"],
    ],
    useFor: ["Goozz and story games", "Education and children's apps", "Journals, onboarding and marketing pages", "Anywhere warmth matters more than precision"],
    avoid: ["Pieces that change size many times a second: a drawing is redrawn once its size settles, so a constantly resizing area keeps the painter busy"],
  },
  {
    id: "business", name: "Business", attr: "business", badge: 'data-material="business"',
    essence: "Compact controls for data-heavy 2D apps. Add a customer, then search or sort the accounts below.",
    principles: [
      ["Stable controls", "Buttons stay in place when pressed so repeated actions hit the same target."],
      ["Readable numbers", "Tabular digits and right-aligned amounts make columns easier to compare."],
      ["Clear hierarchy", "Thin dividers separate records. Floating menus and dialogs cast a deeper shadow."],
    ],
    anatomy: [["Fields", "6px corners and a visible focus ring"], ["Rows", "40px minimum for data cells"], ["Actions", "Solid palette colours without gloss"]],
    useFor: ["CRM and operations dashboards", "Forms and account settings"],
    avoid: ["3D scenes and game HUDs that rely on depth cues"],
  },
];

function MaterialPanel({ panel, children }: { panel: Panel; children?: ReactNode }) {
  return (
    <section className="doc-material" aria-labelledby={panel.id}>
      <header className="doc-material__head">
        <div>
          <h2 className="doc-h2 doc-material__title" id={panel.id}>{panel.name}</h2>
          <p className="doc-material__essence">{panel.essence}</p>
        </div>
        <Badge variant={panel.id === "plastic" ? "primary" : "outline"} className="doc-material__badge">{panel.badge}</Badge>
      </header>
      <div className={`doc-stage doc-material__stage ${panel.stageClass ?? ""}`} data-material={panel.attr}>
        {panel.id === "business" ? <BusinessDemo /> : <Scene id={panel.id} />}
      </div>
      <h3 className="doc-h3" id={`${panel.id}-language`}>Design language</h3>
      <ol className="doc-material__principles">
        {panel.principles.map(([t, text]) => <li key={t}><strong>{t}.</strong> {text}</li>)}
      </ol>
      <h3 className="doc-h3" id={`${panel.id}-anatomy`}>Anatomy</h3>
      <div className="doc-table-wrap mt-3">
        <table className="doc-table">
          <tbody>{panel.anatomy.map(([part, what]) => <tr key={part}><th scope="row">{part}</th><td>{what}</td></tr>)}</tbody>
        </table>
      </div>
      <div className="doc-material__fit">
        <div><h4>Use it for</h4><ul>{panel.useFor.map((u) => <li key={u}>{u}</li>)}</ul></div>
        <div><h4>Think twice</h4><ul>{panel.avoid.map((u) => <li key={u}>{u}</li>)}</ul></div>
      </div>
      {children}
    </section>
  );
}

/** The three ways a Paper piece can appear, each on its own stage, with a button that draws it again. */
const PAPER_WAYS = [
  { id: "none", title: "Default", text: "Drawn at once.", motion: "none", pencil: "none" },
  { id: "draw", title: "Animated", text: "Sketched, then coloured in.", motion: "draw", pencil: "none" },
  { id: "cartoon", title: "Animated + pencil", text: "On twos, the pencil at work.", motion: "cartoon", pencil: "show" },
] as const;
function PaperWays() {
  const refs = useRef<(HTMLDivElement | null)[]>([]);
  const again = (i: number) => { const el = refs.current[i]; if (el) import("@/paper").then(({ replayPaper }) => replayPaper(el)); };
  return (
    <div className="doc-material__ways">
      {PAPER_WAYS.map((w, i) => (
        <figure key={w.id} className="m-0 grid gap-2">
          <div ref={(el) => { refs.current[i] = el; }} className="doc-stage doc-material__way" data-material="paper" data-pp-motion={w.motion} data-pp-pencil={w.pencil}>
            <div className="grid justify-items-start gap-3">
              <div className="flex flex-wrap gap-2"><Badge variant="primary">Lv 4</Badge><Badge>+14</Badge></div>
              <Button variant="reward" size="sm">Harvest</Button>
            </div>
          </div>
          <figcaption className="grid justify-items-start gap-2 text-sm">
            <span><strong className="font-semibold text-text">{w.title}</strong> <code className="doc-inline">{w.motion}</code><br /><span className="text-text-muted">{w.text}</span></span>
            {w.id !== "none" && <Button size="sm" variant="outline" onClick={() => again(i)}>Draw again</Button>}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

export function Materials() {
  const [plastic, glass, paper, business] = PANELS;
  return (
    <article>
      <h1 className="doc-h1">Materials</h1>
      <p className="doc-lead">Four materials, one set of components: soft Plastic (the default), Liquid Glass, coloured-pencil Paper and Business for 2D applications. Each one has its own design language: how a piece is lit, where its edge is, how deep it sits and what a press feels like. All four work with every palette, and a page can mix them by section.</p>

      <nav className="doc-material__jump" aria-label="Materials">
        {PANELS.map((p) => (
          <a key={p.id} href={`#${p.id}`} className="doc-material__jumpcard">
            <strong>{p.name}</strong>
            <span>{p.essence.split(".")[0]}.</span>
          </a>
        ))}
      </nav>

      <h2 className="doc-h2" id="use">Turn it on</h2>
      <p className="doc-p">Set <code className="doc-inline">data-material</code> on the page or on one section. Plastic needs nothing: it is what you get without the attribute.</p>
      <CodeBlock code={`<html data-material="glass" data-palette="lotus">\n\n<!-- or one section: a game HUD, a hero, a journal -->\n<section data-material="paper">…</section>\n\n<!-- inside a glass or paper page, back to plastic -->\n<div data-material="plastic">…</div>`} />

      <MaterialPanel panel={plastic}>
        <h3 className="doc-h3" id="plastic-tune">Tune it</h3>
        <CodeBlock title="CSS" code={`:root {\n  --gz-depth-lift: 7px;        /* wall height of a raised piece */\n  --gz-depth-lift-hover: 9px;  /* how far it rises on hover */\n  --gz-depth-press: 1px;       /* what is left of the wall when pressed */\n}`} />
      </MaterialPanel>

      <MaterialPanel panel={glass}>
        <h3 className="doc-h3" id="glass-use">Turn it on</h3>
      <CodeBlock code={`<html data-material="glass" data-palette="lotus">\n\n<!-- or one section, with a warm backdrop so the glass has something to show -->\n<section data-material="glass" class="gz-glass-backdrop">…</section>`} />
      <p className="doc-p mt-4">Inside a glass page, <code className="doc-inline">data-material="plastic"</code> turns one area back to plastic.</p>
      <p className="doc-p">Glass reads best over colour or a picture. <code className="doc-inline">gz-glass-backdrop</code> paints soft palette-coloured light; any image or scene behind works too.</p>

        <h3 className="doc-h3" id="tune">Tune it</h3>
      <CodeBlock title="CSS" code={`[data-material="glass"] {\n  --gz-glass-fill: light-dark(rgb(255 255 255 / 0.2), rgb(12 10 20 / 0.28));\n  --gz-glass-tint: 82%;   /* colour kept on tinted (prominent) glass */\n  --gz-glass-board: 72%;  /* surface colour kept on dialogs, menus, sheets */\n  --gz-glass-control-filter: blur(3px) saturate(1.8) brightness(1.06);\n  --gz-glass-board-filter: blur(22px) saturate(1.8) brightness(1.04);\n}`} />
      <p className="doc-p mt-4">Lower values make the glass clearer but can drop text contrast; run your colours through a contrast check if you change them.</p>
        <h3 className="doc-h3" id="spatial-glass">3D, VR &amp; AR (Goozz Spatial)</h3>
      <p className="doc-p">
        <Link to="/docs/spatial">Goozz Spatial</Link> reads <code className="doc-inline">data-material="glass"</code> automatically (or accepts a{" "}
        <code className="doc-inline">material="glass"</code> prop on <code className="doc-inline">SpatialProvider</code> or any individual{" "}
        <code className="doc-inline">SpatialButton</code>, <code className="doc-inline">SpatialLabel</code>, <code className="doc-inline">SpatialPanel</code> or{" "}
        <code className="doc-inline">SpatialGauge</code>). 3D buttons shift into translucent capsules that swell on press, panels become frosted slabs with real depth occlusion,
        and gauges gain a glossy watch-crystal lens — tuned for stereo VR/AR frame rates and automatically falling back to solid surfaces under{" "}
        <code className="doc-inline">prefers-reduced-transparency: reduce</code>. Try it live in the <Link to="/demos/pump-station">Pump Station (3D / VR / AR)</Link> playground.
      </p>

      </MaterialPanel>

      <MaterialPanel panel={paper}>
        <h3 className="doc-h3" id="paper-use">Turn it on</h3>
        <p className="doc-p">
          On its own Paper is a CSS skin: <code className="doc-inline">data-material="paper"</code> gives the look with gradient stand-ins.
          Add the painter (<code className="doc-inline">@goozz-ui/ui/paper</code>) and each component is drawn for real, at once by default.
        </p>
      <CodeBlock title="CSS only" code={`<html data-material="paper" data-palette="village">`} />
      <p className="doc-p mt-4">With the painter, opt in once, in the browser. Nothing paints on the server, and the import is safe to prerender:</p>
      <CodeBlock title="React" code={`import "@goozz-ui/ui/paper.css"; // with styles.css (goozz.css already includes Paper)
import { PAPER_BOOT, usePaperPencil } from "@goozz-ui/ui/paper";\n\n// in a component under the app root: everything is drawn at once\nusePaperPencil();                  // or usePaperPencil({ motion: "draw", pencil: false }) to draw it on\n\n// only with motion on: an inline script in <head>, so a piece can wait for its drawing before first paint\n<script dangerouslySetInnerHTML={{ __html: PAPER_BOOT }} />`} />
      <CodeBlock title="Without React" code={`import { initPaperPencil } from "@goozz-ui/ui/paper";\n\nconst dispose = initPaperPencil(document, { motion: "cartoon", pencil: true });   // motion is off unless you ask for it`} />
      <p className="doc-p mt-4">The painter only paints components whose nearest <code className="doc-inline">data-material</code> is <code className="doc-inline">paper</code>, so it can stay mounted while the page switches material.</p>

      <h3 className="doc-h3" id="paper-motion">Motion</h3>
      <p className="doc-p">
        Motion is off by default: every component is drawn at once. Opt in and the drawing plays: on twos, a pencil traces the outline and colours the fill, then the piece lands with a small squash. It takes about 1.3 seconds at most, and never blocks the page.
        Turn it on or change it where you need it. The most specific setting wins:
      </p>
      <PaperWays />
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
        The motion is always off under <code className="doc-inline">prefers-reduced-motion: reduce</code>, and when the kit's own motion is switched off with <code className="doc-inline">--gz-motion-base: 0ms</code>.
        The kit's motion speed also scales the drawing.
      </p>

      <h3 className="doc-h3" id="spatial-paper">3D, VR &amp; AR (Spatial Paper)</h3>
      <p className="doc-p">
        <code className="doc-inline">SpatialPaper</code> re-skins every Spatial surface inside it with the pencil shader, from <code className="doc-inline">@goozz-ui/ui/spatial</code>. It reads{" "}
        <code className="doc-inline">data-material="paper"</code> on its own, so the same scene switches material without changes. Put it inside <code className="doc-inline">&lt;Canvas&gt;</code>:
      </p>
      <CodeBlock title="React Three Fiber" code={`import { Canvas } from "@react-three/fiber";\nimport { SpatialPaper } from "@goozz-ui/ui/spatial";\n\n<Canvas>\n  <SpatialPaper motion="cartoon">\n    {/* your Spatial scene */}\n  </SpatialPaper>\n</Canvas>`} />
      <p className="doc-p mt-4">
        <code className="doc-inline">motion</code> takes the same values as above, and a single object can opt out with <code className="doc-inline">userData.ppMotion = "none"</code>.
        Reduced motion turns it off. <code className="doc-inline">active</code> follows the material by default, so toggling back to plastic or glass restores the solid look.
      </p>

      </MaterialPanel>

      <h2 className="doc-h2" id="typeface">Typeface</h2>
      <p className="doc-p">
        Goozz UI is set in <Link to="/docs/fonts/goozz-sans">Goozz Sans</Link> by default, in Plastic and Liquid Glass: Goozz Sans Text for text and
        Goozz Sans Display (<code className="doc-inline">--gz-font-family-display</code>) for headings of 24px and up. Under the Paper material it is set in{" "}
        <Link to="/docs/fonts/goozz-paper">Goozz Paper</Link>. Both come with <code className="doc-inline">@goozz-ui/ui/fonts.css</code>.
      </p>
      <p className="doc-p">
        To pick the face yourself, whatever the material, set <code className="doc-inline">data-font</code> on the page or on one section, like{" "}
        <code className="doc-inline">data-material</code>. Without it, the face follows the material. The nearest <code className="doc-inline">data-font</code> wins;
        Goozz Spatial follows <code className="doc-inline">data-font</code> on <code className="doc-inline">&lt;html&gt;</code>.
      </p>
      <CodeBlock code={`<!-- Plastic, set in Goozz Paper -->\n<html data-font="paper">\n\n<!-- Paper, set in Goozz Sans -->\n<section data-material="paper" data-font="sans">…</section>`} />
      <div className="doc-table-wrap mt-4">
        <table className="doc-table">
          <thead><tr><th>Attribute</th><th>Face</th><th>Tokens</th></tr></thead>
          <tbody>
            <tr><td>none (the default)</td><td>The material's: Goozz Sans, or Goozz Paper under Paper</td><td rowSpan={3}><code className="doc-inline">--gz-font-family</code>, <code className="doc-inline">--gz-font-family-display</code></td></tr>
            <tr><td><code className="doc-inline">data-font="sans"</code></td><td>Goozz Sans Text and Display</td></tr>
            <tr><td><code className="doc-inline">data-font="paper"</code></td><td>Goozz Paper</td></tr>
          </tbody>
        </table>
      </div>

      <MaterialPanel panel={business}>
        <CodeBlock code={'<section data-material="business" data-palette="river">…</section>'} />
        <p className="doc-p">Included in styles.css and goozz.css. Menus and dialogs follow the Business section that opens them, including its palette. Demo records reset on reload.</p>
      </MaterialPanel>
      <h2 className="doc-h2" id="what-changes">Side by side</h2>
      <p className="doc-p">The same part, in each material:</p>
      <div className="doc-table-wrap">
        <table className="doc-table">
          <thead><tr><th>Part</th><th>Plastic</th><th>Glass</th><th>Paper</th><th>Business</th></tr></thead>
          <tbody>{changes.map(([a, b, c, d, e]) => <tr key={a}><td>{a}</td><td>{b}</td><td>{c}</td><td>{d}</td><td>{e}</td></tr>)}</tbody>
        </table>
      </div>

      <h2 className="doc-h2" id="accessible">Readable by default</h2>
      <ul className="doc-p list-disc pl-5">
        <li>Tinted glass with light text is deepened first, dark palettes dim the glass instead of lightening it, and boards keep 72% of their colour, so every text pair passes WCAG AA in all five palettes, over the page and over the backdrop's colour pools (checked by <code className="doc-inline">pnpm contrast</code>).</li>
        <li>Paper button and badge labels are solved to a 6:1 contrast target on the average face (WCAG AA is 4.5:1); body text on cards and sheets is not solved but measured: dark palettes are drawn on a dark sheet so the grain never lights up under pale text, and <code className="doc-inline">pnpm contrast</code> renders the real pixels and fails if the 5th percentile under any text drops below 4.5:1. In 3D, labels are clamped so that no texel under a label falls below 5:1.</li>
        <li>With <code className="doc-inline">prefers-reduced-transparency</code> or <code className="doc-inline">prefers-contrast: more</code>, glass turns solid and the blur is off.</li>
      </ul>

      <BrandCta />
    </article>
  );
}
