import { useState } from "react";
import { AgentPrompt } from "../site/AgentPrompt";
import { CodeBlock } from "../site/CodeBlock";
import { Link } from "../site/router";
import { REGISTRY_LEGACY_NAMESPACE, REGISTRY_NAMESPACE, REGISTRY_URL } from "../content";

const ns = REGISTRY_NAMESPACE;
const legacyNs = REGISTRY_LEGACY_NAMESPACE;
const CDN = "https://unpkg.com/@0xtrou/cozy-ui/dist";

const PATHS = [
  { who: "Anyone with an AI coding agent", id: "agent-prompt", use: "Agent prompt", why: "Paste one prompt; the agent picks the right path and installs it." },
  { who: "React app, web game or simulation", id: "npm", use: "npm package", why: "One install for core UI, Game Kit, simulation controls and UI sound — no Tailwind needed." },
  { who: "Project already on shadcn/ui", id: "shadcn", use: "shadcn GitHub Registry", why: "Zero-config copy-in source for core, Game Kit, simulation, sound and 3D/VR/AR spatial." },
  { who: "3D, VR or AR scene (R3F + WebXR)", id: "spatial", use: "Cozy Spatial", why: "3D controls mounted on objects via @0xtrou/cozy-ui/spatial with shared versioning." },
  { who: "Game HUDs, telemetry & tactile audio", id: "games-and-sound", use: "GameShell, controls & sound", why: "LIFO Escape layers, shared selectedId sync and zero-asset Web Audio cues." },
  { who: "Any other stack (Vue, Svelte, plain HTML)", id: "css", use: "CSS only", why: "Plain CSS classes in one file; no React required." },
  { who: "Team using an AI coding assistant", id: "ai", use: "MCP server", why: "Reads live component docs, props and install commands directly." },
  { who: "Game team on Unity", id: "unity", use: "Unity guide", why: "Same tokens and class names mapped to USS." },
  { who: "Designer", id: "design", use: "Tokens", why: "One JSON file holds every colour, depth, material and timing token." },
];

export function Installation() {
  const [css, setCss] = useState<string | null>(null);
  return (
    <article>
      <h1 className="doc-h1">Installation</h1>
      <AgentPrompt className="mt-6" />
      <p className="doc-lead">
        One installation guide for every Cozy UI surface — React apps, 2D web games, simulation dashboards, tactile Web Audio sound, and 3D / VR / AR Spatial controls.
      </p>

      <div className="doc-table-wrap">
        <table className="doc-table">
          <thead><tr><th>You are</th><th>Use</th><th>Why this path</th></tr></thead>
          <tbody>
            {PATHS.map((p) => (
              <tr key={p.id}><td>{p.who}</td><td><a href={`#${p.id}`}>{p.use}</a></td><td>{p.why}</td></tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="doc-h2" id="npm">React app: npm package</h2>
      <p className="doc-p">
        Fastest to ship. Works with React 18 or 19 in Vite, Next.js or Remix — Tailwind is optional. One package includes core UI components, the 2D <Link to="/docs/game-ui">Game Kit</Link> (including <code className="doc-inline">GameShell</code>), simulation controls (<code className="doc-inline">Knob</code>, <code className="doc-inline">Gauge</code>, <code className="doc-inline">StatusIndicator</code>, <code className="doc-inline">TimeSeriesChart</code>, <code className="doc-inline">SelectionProvider</code>), procedural <Link to="/docs/sound">UI Sound</Link> (<code className="doc-inline">CozySoundProvider</code>), and the optional <Link to="/docs/spatial">Cozy Spatial (3D / VR / AR)</Link> subpath.
      </p>
      <p className="doc-p">
        Import the styles once in your root entry file: <code className="doc-inline">src/main.tsx</code> (Vite), <code className="doc-inline">app/layout.tsx</code> (Next.js App Router), <code className="doc-inline">pages/_app.tsx</code> (Pages Router) or <code className="doc-inline">app/root.tsx</code> (Remix, React Router).
      </p>
      <CodeBlock code="npm install @0xtrou/cozy-ui" />
      <CodeBlock className="mt-3" title="app.tsx" code={`import "@0xtrou/cozy-ui/fonts.css";\nimport "@0xtrou/cozy-ui/styles.css";\nimport { Button, CozySoundProvider, Toaster, TooltipProvider, toast } from "@0xtrou/cozy-ui";\n\nexport default function App() {\n  return (\n    <CozySoundProvider>\n      <TooltipProvider>\n        <Toaster />\n        <Button variant="reward" onClick={() => toast.success("Harvested!")}>Harvest</Button>\n      </TooltipProvider>\n    </CozySoundProvider>\n  );\n}`} />
      <ul className="doc-p mt-4 list-disc pl-5">
        <li>On Tailwind CSS v4: import <code className="doc-inline">@0xtrou/cozy-ui/cozy.css</code> instead of <code className="doc-inline">styles.css</code>.</li>
        <li>Tree-shakable: each component is its own ES module, and root 2D imports pull zero Three.js or WebXR code. Import a single control directly if you like: <code className="doc-inline">@0xtrou/cozy-ui/button</code>, <code className="doc-inline">@0xtrou/cozy-ui/game-shell</code>, <code className="doc-inline">@0xtrou/cozy-ui/knob</code>.</li>
      </ul>

      <h2 className="doc-h2" id="shadcn">shadcn/ui project: own the code (GitHub Registry)</h2>
      <p className="doc-p">
        Best when you want to customise every component. Cozy UI ships as a native{" "}
        <a href="https://ui.shadcn.com/docs/registry/github" rel="noopener">shadcn GitHub Registry</a> — no{" "}
        <code className="doc-inline">components.json</code> registry config required. Needs shadcn/ui with Tailwind CSS v4; run{" "}
        <code className="doc-inline">npx shadcn@latest init</code> first if you have no <code className="doc-inline">components.json</code>.
      </p>
      <h3 className="doc-h3 mt-6">1. Add the theme, font and components</h3>
      <CodeBlock
        className="mt-3"
        title="Core UI"
        code={`npx shadcn@latest add ${ns}/cozy-theme ${ns}/button ${ns}/card\nnpm install @fontsource/nunito`}
      />
      <CodeBlock
        className="mt-3"
        title="Game Kit, Simulation Controls, UI Sound & 3D / VR / AR Spatial"
        code={`# GameShell & Game Kit\nnpx shadcn@latest add ${ns}/game-shell ${ns}/inventory ${ns}/item-info ${ns}/game-map\n\n# Simulation controls & synced selection\nnpx shadcn@latest add ${ns}/selection-core ${ns}/knob ${ns}/gauge ${ns}/status-indicator ${ns}/time-series-chart\n\n# Procedural Web Audio UI sound\nnpx shadcn@latest add ${ns}/sound\n\n# Cozy Spatial (3D / VR / AR on React Three Fiber + WebXR)\nnpx shadcn@latest add ${ns}/spatial-button ${ns}/spatial-gauge ${ns}/spatial-label ${ns}/spatial-panel`}
      />
      <p className="doc-p mt-3">
        Browse what is available with <code className="doc-inline">npx shadcn@latest list {ns}</code> and{" "}
        <code className="doc-inline">npx shadcn@latest search {ns} -q knob</code>. To pin a release, add the tag to the item, for example{" "}
        <code className="doc-inline">{ns}/button#v0.7.2</code>. A pin applies to that item only: the Cozy items it depends on are read from the default branch. When every part must come from one version, install the <Link to="/docs/installation#npm">npm package</Link> instead.
      </p>
      <h3 className="doc-h3 mt-6">2. Import the styles</h3>
      <p className="doc-p">
        In your global CSS file, after the shadcn variables, so the cozy palette wins. <code className="doc-inline">cozy-theme</code> writes{" "}
        <code className="doc-inline">styles/cozy.css</code>; use the relative path to it:
      </p>
      <CodeBlock title="app/globals.css" code={`@import "@fontsource/nunito/400.css";\n@import "@fontsource/nunito/200.css";\n@import "./styles/cozy.css";\n\nbody {\n  background: var(--cz-page);\n  color: var(--cz-text);\n  font-family: var(--cz-font-family);\n}`} />
      <details className="mt-4">
        <summary className="cursor-pointer py-2">Using an older shadcn CLI? Configure the URL registry</summary>
        <p className="doc-p">Older CLI versions that do not support GitHub Registries can point <code className="doc-inline">components.json</code> at the static JSON mirror:</p>
        <CodeBlock className="mt-2" title="components.json" code={`{\n  "registries": {\n    "${legacyNs}": "${REGISTRY_URL}/{name}.json"\n  }\n}`} />
      </details>
      <details className="mt-4" onToggle={(e) => (e.currentTarget as HTMLDetailsElement).open && css === null && import("../../../public/r/cozy.css?raw").then((m) => setCss(m.default))}>
        <summary className="cursor-pointer py-2">No CLI? Copy cozy.css by hand</summary>
        <p className="doc-p">Then copy component files from each page's <strong className="font-normal">Manual</strong> tab. They need <code className="doc-inline">radix-ui</code>, <code className="doc-inline">class-variance-authority</code>, <code className="doc-inline">clsx</code>, <code className="doc-inline">tailwind-merge</code> (and <code className="doc-inline">sonner</code> for toasts).</p>
        <CodeBlock title="styles/cozy.css" code={css ?? "/* Loading… */"} maxHeight={480} />
      </details>

      <h2 className="doc-h2" id="spatial">3D, VR &amp; AR: Cozy Spatial</h2>
      <p className="doc-p">
        Cozy Spatial ships inside <code className="doc-inline">@0xtrou/cozy-ui</code> under the{" "}
        <code className="doc-inline">@0xtrou/cozy-ui/spatial</code> subpath — sharing the exact system version while keeping 2D apps completely free of Three.js. It works with three.js r159+ through React Three Fiber v9 and <code className="doc-inline">@react-three/xr</code> v6. Install the optional peer dependencies alongside Cozy UI (or copy the source via the GitHub Registry command above):
      </p>
      <CodeBlock
        title="Terminal"
        code={`npm install @0xtrou/cozy-ui three @react-three/fiber @react-three/xr\n# or copy source directly via shadcn GitHub Registry\nnpx shadcn@latest add ${ns}/spatial-button ${ns}/spatial-gauge ${ns}/spatial-label ${ns}/spatial-panel`}
      />
      <CodeBlock
        className="mt-3"
        title="SpatialScene.tsx"
        code={`import { Canvas } from "@react-three/fiber";\nimport { CozySoundProvider } from "@0xtrou/cozy-ui";\nimport {\n  SpatialProvider,\n  SpatialA11yMirror,\n  SpatialButton,\n  SpatialGauge,\n  SpatialOrbitControls,\n} from "@0xtrou/cozy-ui/spatial";\n\nexport function SpatialScene({ pressure, testing, onTest }: Props) {\n  return (\n    <CozySoundProvider>\n      <SpatialProvider>\n        <Canvas shadows camera={{ position: [0, 1.3, 3], fov: 42 }}>\n          <SpatialGauge label="PRESSURE" value={pressure} min={0} max={10} unit="bar" position={[-0.22, 0.75, 0.48]} />\n          <SpatialButton label="Test" variant="reward" pending={testing} position={[0.22, 0.78, 0.47]} onPress={onTest} />\n          <SpatialOrbitControls />\n        </Canvas>\n        <SpatialA11yMirror />\n      </SpatialProvider>\n    </CozySoundProvider>\n  );\n}`}
      />
      <p className="doc-p mt-4">
        See <Link to="/docs/spatial">Cozy Spatial (3D / VR / AR)</Link> for Desktop 3D, VR controller ray, AR tabletop placement and occlusion rules, or try the live <Link to="/demos/pump-station">Pump Station (3D / VR / AR)</Link> playground.
      </p>

      <h2 className="doc-h2" id="games-and-sound">Games, simulations &amp; UI sound</h2>
      <p className="doc-p">
        Everything below is included in <code className="doc-inline">@0xtrou/cozy-ui</code> (and individually installable from the GitHub Registry):
      </p>
      <ul className="doc-p list-disc pl-5">
        <li><strong className="font-normal">Viewport &amp; layer stack:</strong> wrap playable 2D/3D stages in <Link to="/docs/components/game-shell">GameShell</Link> for HUD slots, desktop docked panels that turn into mobile touch bottom sheets, and LIFO <code className="doc-inline">Escape</code> focus return.</li>
        <li><strong className="font-normal">Simulation controls &amp; shared selection:</strong> combine <code className="doc-inline">SelectionProvider</code> with <Link to="/docs/components/knob">Knob</Link>, <Link to="/docs/components/gauge">Gauge</Link>, <Link to="/docs/components/status-indicator">StatusIndicator</Link> and <Link to="/docs/components/time-series-chart">TimeSeriesChart</Link> so your 3D scene, 2D schematic, chart and inspector stay synced on one <code className="doc-inline">selectedId</code> with standard <code className="doc-inline">pending</code> / <code className="doc-inline">error</code> / <code className="doc-inline">disabled</code> states.</li>
        <li><strong className="font-normal">Tactile Web Audio sound:</strong> wrap any screen in <code className="doc-inline">CozySoundProvider</code> for zero-asset procedural press, panel, tick, drag/drop, success and error cues with mute, volume and per-cue overrides. See <Link to="/docs/sound">UI Sound &amp; Theme Packs</Link>.</li>
      </ul>

      <h2 className="doc-h2" id="css">Any stack: CSS only</h2>
      <p className="doc-p">For Vue, Svelte, server-rendered pages or a quick prototype. You get the look and motion; behaviour such as dialogs, menus and focus is yours to add.</p>
      <CodeBlock title="index.html" code={`<link rel="stylesheet" href="${CDN}/fonts.css" />\n<link rel="stylesheet" href="${CDN}/cozy.css" />\n\n<button class="cz-button cz-button--reward">Harvest</button>\n<div class="cz-card"><div class="cz-card__title">Rice field</div></div>`} />

      <h2 className="doc-h2" id="ai">AI assistant: MCP server</h2>
      <p className="doc-p">Your assistant looks up components, props and install commands from the real docs, so it writes working code the first time.</p>
      <CodeBlock code="claude mcp add cozy-ui -- npx -y @0xtrou/cozy-ui-mcp" />
      <p className="doc-p mt-4">Cursor, VS Code, mcpfs and other clients: see <Link to="/docs/mcp">MCP server</Link>.</p>

      <h2 className="doc-h2" id="unity">Game team: Unity UI Toolkit</h2>
      <p className="doc-p">Keep one visual language between your web pages and your game. Tokens become USS variables and class names stay the same: <Link to="/docs/unity">Unity guide</Link>.</p>

      <h2 className="doc-h2" id="design">Designer: tokens</h2>
      <p className="doc-p"><code className="doc-inline">@0xtrou/cozy-ui/tokens.json</code> holds radius, depth, shadows, spacing, type, motion and the five palettes. See <Link to="/docs/tokens">Tokens</Link> and <Link to="/docs/palettes">Palettes</Link>.</p>

      <h2 className="doc-h2" id="palette">Choose a palette, material &amp; theme</h2>
      <p className="doc-p">
        Every path: set <code className="doc-inline">{'<html data-palette="meadow">'}</code> (or leave it out to follow the system — Village by day, Lantern at night). There are three materials, set with <code className="doc-inline">data-material</code> on the page or on one section: Plastic is the default (no attribute),{" "}
        <code className="doc-inline">{'data-material="glass"'}</code> is Liquid Glass and <code className="doc-inline">{'data-material="paper"'}</code> is Paper (see <Link to="/docs/materials">Materials</Link>). <code className="doc-inline">cozy.css</code> already includes Paper; with <code className="doc-inline">styles.css</code> also import <code className="doc-inline">@0xtrou/cozy-ui/paper.css</code>. Use <code className="doc-inline">{'data-theme="cozy"'}</code> for custom theme pack extensions.
      </p>
    </article>
  );
}
