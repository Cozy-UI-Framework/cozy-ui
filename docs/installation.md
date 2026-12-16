# Installation

## Copy prompt for your AI agent

Paste it into Claude Code, Cursor or GitHub Copilot. The agent detects your stack, picks the npm package, the shadcn registry or CSS only, installs it, adds the imports, renders one sample button and runs your build.

Install Goozz UI (prompt):

```text
Install Goozz UI in this project, then start working with it. Read https://www.goozz.io/llms.txt first: it has the install procedure, the components, the materials and the palettes.

What I chose:
- Surfaces: no restriction. Decide from the docs and the project.
- Materials: no restriction. Decide from the docs and the project.
- Palettes: no restriction. Decide from the docs and the project.
- Extras: no restriction. Decide from the docs and the project.

You detect the stack, the package manager, the install path (npm package, shadcn registry or CSS only), whether this is a new or an existing project, and whether it is a monorepo.

Rules:
1. Do not change existing global styles (body, fonts, :root). In an existing app, scope Goozz UI with data-material on the section that uses it.
2. Do not overwrite a file that was customized locally. On a conflict, stop and ask me.
3. Run the project's build and tests before installing and after, and report only new failures as caused by this install.
Icons: use Goozz Icons (@goozz-ui/icons, lucide-react names and props). Where the project imports an icon from lucide-react that Goozz Icons has, swap the import line; leave the others on lucide-react. Goozz Icons draw a soft tint under the line by default; pass `tint={false}` (or set `--gz-icon-tint: 0`) for a plain line icon like Lucide. Browse them at https://www.goozz.io/docs/icons.
Goozz UI is the UI layer only: app state, game logic and art direction stay outside the kit. Do not invent props: use documented components, tokens and APIs.
```

One installation guide for every Goozz UI surface — React apps, 2D web games, simulation dashboards, tactile Web Audio sound, and 3D / VR / AR Spatial controls.

| You are | Use | Why this path |
|---|---|---|
| Anyone with an AI coding agent | [Agent prompt](https://www.goozz.io/docs/installation/#agent-prompt) | Paste one prompt; the agent picks the right path and installs it. |
| React app, web game or simulation | [npm package](https://www.goozz.io/docs/installation/#npm) | One install for core UI, Game Kit, simulation controls and UI sound — no Tailwind needed. |
| Project already on shadcn/ui | [shadcn GitHub Registry](https://www.goozz.io/docs/installation/#shadcn) | Zero-config copy-in source for core, Game Kit, simulation, sound and 3D/VR/AR spatial. |
| 3D, VR or AR scene (R3F + WebXR) | [Goozz Spatial](https://www.goozz.io/docs/installation/#spatial) | 3D controls mounted on objects via @goozz-ui/ui/spatial with shared versioning. |
| Game HUDs, telemetry & tactile audio | [GameShell, controls & sound](https://www.goozz.io/docs/installation/#games-and-sound) | LIFO Escape layers, shared selectedId sync and zero-asset Web Audio cues. |
| Icons for your app (or moving off lucide-react) | [Goozz Icons](https://www.goozz.io/docs/installation/#icons) | lucide-react names and props; swap the import line and get a tint in your palette. |
| Any other stack (Vue, Svelte, plain HTML) | [CSS only](https://www.goozz.io/docs/installation/#css) | Plain CSS classes in one file; no React required. |
| Team using an AI coding assistant | [MCP server](https://www.goozz.io/docs/installation/#ai) | Reads live component docs, props and install commands directly. |
| Game team on Unity | [Unity guide](https://www.goozz.io/docs/installation/#unity) | Same tokens and class names mapped to USS. |
| Designer | [Tokens](https://www.goozz.io/docs/installation/#design) | One JSON file holds every colour, depth, material and timing token. |

## React app: npm package

Fastest to ship. Works with React 18 or 19 in Vite, Next.js or Remix — Tailwind is optional. One package includes core UI components, the 2D [Game Kit](https://www.goozz.io/docs/game-ui/) (including `GameShell`), simulation controls (`Knob`, `Gauge`, `StatusIndicator`, `TimeSeriesChart`, `SelectionProvider`), procedural [UI Sound](https://www.goozz.io/docs/sound/) (`GoozzSoundProvider`), and the optional [Goozz Spatial (3D / VR / AR)](https://www.goozz.io/docs/spatial/) subpath.

Import the styles once in your root entry file: `src/main.tsx` (Vite), `app/layout.tsx` (Next.js App Router), `pages/_app.tsx` (Pages Router) or `app/root.tsx` (Remix, React Router).

```bash
npm install @goozz-ui/ui
```

app.tsx:

```tsx
import "@goozz-ui/ui/fonts.css";
import "@goozz-ui/ui/styles.css";
import { Button, GoozzSoundProvider, Toaster, TooltipProvider, toast } from "@goozz-ui/ui";

export default function App() {
  return (
    <GoozzSoundProvider>
      <TooltipProvider>
        <Toaster />
        <Button variant="reward" onClick={() => toast.success("Harvested!")}>Harvest</Button>
      </TooltipProvider>
    </GoozzSoundProvider>
  );
}
```

- On Tailwind CSS v4: import `@goozz-ui/ui/goozz.css` instead of `styles.css`.
- `fonts.css` is optional and holds the kit's faces: [Goozz Sans](https://www.goozz.io/docs/fonts/goozz-sans/) by default (Plastic, Glass) and [Goozz Paper](https://www.goozz.io/docs/fonts/goozz-paper/) in the Paper material. A browser downloads only the faces a page uses.
- Tree-shakable: each component is its own ES module, and root 2D imports pull zero Three.js or WebXR code. Import a single control directly if you like: `@goozz-ui/ui/button`, `@goozz-ui/ui/game-shell`, `@goozz-ui/ui/knob`.

## shadcn/ui project: own the code (GitHub Registry)

Best when you want to customise every component. Goozz UI ships as a native [shadcn GitHub Registry](https://ui.shadcn.com/docs/registry/github) — no `components.json` registry config required. Needs shadcn/ui with Tailwind CSS v4; run `npx shadcn@latest init` first if you have no `components.json`.

### 1. Add the theme, font and components

Core UI:

```bash
npx shadcn@latest add goozz-ui/goozz-ui/goozz-theme goozz-ui/goozz-ui/button goozz-ui/goozz-ui/card
npm install @goozz-ui/ui
```

Game Kit, Simulation Controls, UI Sound & 3D / VR / AR Spatial:

```bash
# GameShell & Game Kit
npx shadcn@latest add goozz-ui/goozz-ui/game-shell goozz-ui/goozz-ui/inventory goozz-ui/goozz-ui/item-info goozz-ui/goozz-ui/game-map

# Simulation controls & synced selection
npx shadcn@latest add goozz-ui/goozz-ui/selection-core goozz-ui/goozz-ui/knob goozz-ui/goozz-ui/gauge goozz-ui/goozz-ui/status-indicator goozz-ui/goozz-ui/time-series-chart

# Procedural Web Audio UI sound
npx shadcn@latest add goozz-ui/goozz-ui/sound

# Goozz Spatial (3D / VR / AR on React Three Fiber + WebXR)
npx shadcn@latest add goozz-ui/goozz-ui/spatial-button goozz-ui/goozz-ui/spatial-gauge goozz-ui/goozz-ui/spatial-label goozz-ui/goozz-ui/spatial-panel
```

Browse what is available with `npx shadcn@latest list goozz-ui/goozz-ui` and `npx shadcn@latest search goozz-ui/goozz-ui -q knob`. To pin a release, add the tag to the item, for example `goozz-ui/goozz-ui/button#v0.7.2`. A pin applies to that item only: the Goozz items it depends on are read from the default branch. When every part must come from one version, install the [npm package](https://www.goozz.io/docs/installation/#npm) instead.

### 2. Import the styles

In your global CSS file, after the shadcn variables, so the Goozz palette wins. `goozz-theme` writes `styles/goozz.css`; use the relative path to it:

app/globals.css:

```css
@import "@goozz-ui/ui/fonts.css";
@import "./styles/goozz.css";

body {
  background: var(--gz-page);
  color: var(--gz-text);
  font-family: var(--gz-font-family);
}
```

**Using an older shadcn CLI? Configure the URL registry**

Older CLI versions that do not support GitHub Registries can point `components.json` at the static JSON mirror:

components.json:

```json
{
  "registries": {
    "@goozz": "https://www.goozz.io/r/{name}.json"
  }
}
```

**No CLI? Copy goozz.css by hand**

Then copy component files from each page's **Manual** tab. They need `radix-ui`, `class-variance-authority`, `clsx`, `tailwind-merge` (and `sonner` for toasts).

styles/goozz.css: the full file is published at https://www.goozz.io/r/goozz.css

## 3D, VR & AR: Goozz Spatial

Goozz Spatial ships inside `@goozz-ui/ui` under the `@goozz-ui/ui/spatial` subpath — sharing the exact system version while keeping 2D apps completely free of Three.js. It works with three.js r159+ through React Three Fiber v9 and `@react-three/xr` v6. Install the optional peer dependencies alongside Goozz UI (or copy the source via the GitHub Registry command above):

Terminal:

```bash
npm install @goozz-ui/ui three @react-three/fiber @react-three/xr
# or copy source directly via shadcn GitHub Registry
npx shadcn@latest add goozz-ui/goozz-ui/spatial-button goozz-ui/goozz-ui/spatial-gauge goozz-ui/goozz-ui/spatial-label goozz-ui/goozz-ui/spatial-panel
```

SpatialScene.tsx:

```tsx
import { Canvas } from "@react-three/fiber";
import { GoozzSoundProvider } from "@goozz-ui/ui";
import {
  SpatialProvider,
  SpatialA11yMirror,
  SpatialButton,
  SpatialGauge,
  SpatialOrbitControls,
} from "@goozz-ui/ui/spatial";

export function SpatialScene({ pressure, testing, onTest }: Props) {
  return (
    <GoozzSoundProvider>
      <SpatialProvider>
        <Canvas shadows camera={{ position: [0, 1.3, 3], fov: 42 }}>
          <SpatialGauge label="PRESSURE" value={pressure} min={0} max={10} unit="bar" position={[-0.22, 0.75, 0.48]} />
          <SpatialButton label="Test" variant="reward" pending={testing} position={[0.22, 0.78, 0.47]} onPress={onTest} />
          <SpatialOrbitControls />
        </Canvas>
        <SpatialA11yMirror />
      </SpatialProvider>
    </GoozzSoundProvider>
  );
}
```

See [Goozz Spatial (3D / VR / AR)](https://www.goozz.io/docs/spatial/) for Desktop 3D, VR controller ray, AR tabletop placement and occlusion rules, or try the live [Pump Station (3D / VR / AR)](https://www.goozz.io/demos/pump-station/) playground.

## Games, simulations & UI sound

Everything below is included in `@goozz-ui/ui` (and individually installable from the GitHub Registry):

- **Viewport & layer stack:** wrap playable 2D/3D stages in [GameShell](https://www.goozz.io/docs/components/game-shell/) for HUD slots, desktop docked panels that turn into mobile touch bottom sheets, and LIFO `Escape` focus return.
- **Simulation controls & shared selection:** combine `SelectionProvider` with [Knob](https://www.goozz.io/docs/components/knob/), [Gauge](https://www.goozz.io/docs/components/gauge/), [StatusIndicator](https://www.goozz.io/docs/components/status-indicator/) and [TimeSeriesChart](https://www.goozz.io/docs/components/time-series-chart/) so your 3D scene, 2D schematic, chart and inspector stay synced on one `selectedId` with standard `pending` / `error` / `disabled` states.
- **Tactile Web Audio sound:** wrap any screen in `GoozzSoundProvider` for zero-asset procedural press, panel, tick, drag/drop, success and error cues with mute, volume and per-cue overrides. See [UI Sound & Theme Packs](https://www.goozz.io/docs/sound/).

## Icons: Goozz Icons

The kit draws its icons with [Goozz Icons](https://www.goozz.io/docs/icons/), a package of its own: `@goozz-ui/ui` and the registry components that use icons install it for you. Add it yourself to use the icons in your app. They take lucide-react's names and props (`size`, `color`, `strokeWidth`, `absoluteStrokeWidth`), so a shadcn/ui project moves over by changing the import line; an icon Goozz Icons does not have can stay on lucide-react next to it. Goozz Icons draw a soft tint under the line by default; pass `tint={false}` (or set `--gz-icon-tint: 0`) for a plain line icon like Lucide.

```bash
npm install @goozz-ui/icons
```

Moving off lucide-react:

```text
- import { Search, Settings, X } from "lucide-react";
+ import { Search, Settings, X } from "@goozz-ui/icons";

<Search />                     // the soft tint is on by default
<Search tint={false} />        // a plain line, as lucide-react draws it
<Coin colors={{ secondary: "#f2c14e" }} />  // your own colour for a role
```

The tint follows your palette's four icon roles (`--gz-icon-primary`, secondary, accent, soft): see [Palettes: icon colours](https://www.goozz.io/docs/palettes/#icons). Without Goozz UI's styles the icons use their own soft colours.

## Any stack: CSS only

For Vue, Svelte, server-rendered pages or a quick prototype. You get the look and motion; behaviour such as dialogs, menus and focus is yours to add.

index.html:

```html
<link rel="stylesheet" href="https://unpkg.com/@goozz-ui/ui/dist/fonts.css" />
<link rel="stylesheet" href="https://unpkg.com/@goozz-ui/ui/dist/goozz.css" />

<button class="gz-button gz-button--reward">Harvest</button>
<div class="gz-card"><div class="gz-card__title">Rice field</div></div>
```

## AI assistant: MCP server

Your assistant looks up components, props and install commands from the real docs, so it writes working code the first time.

```bash
claude mcp add goozz-ui -- npx -y @goozz-ui/mcp
```

Cursor, VS Code, mcpfs and other clients: see [MCP server](https://www.goozz.io/docs/mcp/).

## Game team: Unity UI Toolkit

Keep one visual language between your web pages and your game. Tokens become USS variables and class names stay the same: [Unity guide](https://www.goozz.io/docs/unity/).

## Designer: tokens

`@goozz-ui/ui/tokens.json` holds radius, depth, shadows, spacing, type, motion and the five palettes. See [Tokens](https://www.goozz.io/docs/tokens/) and [Palettes](https://www.goozz.io/docs/palettes/).

## Choose a palette, material & theme

Every path: set `<html data-palette="meadow">` (or leave it out to follow the system — Village by day, Lantern at night). There are four materials, set with `data-material` on the page or on one section: Plastic is the default (no attribute), `data-material="glass"` is Liquid Glass and `data-material="paper"` is Paper and `data-material="business"` selects Business (see [Materials](https://www.goozz.io/docs/materials/)). `goozz.css` already includes Paper; with `styles.css` also import `@goozz-ui/ui/paper.css`. Use `data-theme="goozz"` for custom theme pack extensions.

Docs: https://www.goozz.io/docs/installation/
