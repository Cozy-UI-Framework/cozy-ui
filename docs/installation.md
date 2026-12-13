# Installation

## Copy prompt for your AI agent

Paste it into Claude Code, Cursor or GitHub Copilot. The agent detects your stack, picks the npm package, the shadcn registry or CSS only, installs it, adds the imports, renders one sample button and runs your build.

Install Cozy UI (prompt):

```text
Install Cozy UI in this project, then start working with it. Read https://framework.solo.engineer/cozy-ui/llms.txt first: it has the install procedure, the components, the materials and the palettes.

What I chose:
- Surfaces: no restriction. Decide from the docs and the project.
- Materials: no restriction. Decide from the docs and the project.
- Palettes: no restriction. Decide from the docs and the project.
- Extras: no restriction. Decide from the docs and the project.

You detect the stack, the package manager, the install path (npm package, shadcn registry or CSS only), whether this is a new or an existing project, and whether it is a monorepo.

Rules:
1. Do not change existing global styles (body, fonts, :root). In an existing app, scope Cozy UI with data-material on the section that uses it.
2. Do not overwrite a file that was customized locally. On a conflict, stop and ask me.
3. Run the project's build and tests before installing and after, and report only new failures as caused by this install.
Cozy UI is the UI layer only: app state, game logic and art direction stay outside the kit. Do not invent props: use documented components, tokens and APIs.
```

One installation guide for every Cozy UI surface — React apps, 2D web games, simulation dashboards, tactile Web Audio sound, and 3D / VR / AR Spatial controls.

| You are | Use | Why this path |
|---|---|---|
| Anyone with an AI coding agent | [Agent prompt](https://framework.solo.engineer/cozy-ui/docs/installation/#agent-prompt) | Paste one prompt; the agent picks the right path and installs it. |
| React app, web game or simulation | [npm package](https://framework.solo.engineer/cozy-ui/docs/installation/#npm) | One install for core UI, Game Kit, simulation controls and UI sound — no Tailwind needed. |
| Project already on shadcn/ui | [shadcn GitHub Registry](https://framework.solo.engineer/cozy-ui/docs/installation/#shadcn) | Zero-config copy-in source for core, Game Kit, simulation, sound and 3D/VR/AR spatial. |
| 3D, VR or AR scene (R3F + WebXR) | [Cozy Spatial](https://framework.solo.engineer/cozy-ui/docs/installation/#spatial) | 3D controls mounted on objects via @0xtrou/cozy-ui/spatial with shared versioning. |
| Game HUDs, telemetry & tactile audio | [GameShell, controls & sound](https://framework.solo.engineer/cozy-ui/docs/installation/#games-and-sound) | LIFO Escape layers, shared selectedId sync and zero-asset Web Audio cues. |
| Any other stack (Vue, Svelte, plain HTML) | [CSS only](https://framework.solo.engineer/cozy-ui/docs/installation/#css) | Plain CSS classes in one file; no React required. |
| Team using an AI coding assistant | [MCP server](https://framework.solo.engineer/cozy-ui/docs/installation/#ai) | Reads live component docs, props and install commands directly. |
| Game team on Unity | [Unity guide](https://framework.solo.engineer/cozy-ui/docs/installation/#unity) | Same tokens and class names mapped to USS. |
| Designer | [Tokens](https://framework.solo.engineer/cozy-ui/docs/installation/#design) | One JSON file holds every colour, depth, material and timing token. |

## React app: npm package

Fastest to ship. Works with React 18 or 19 in Vite, Next.js or Remix — Tailwind is optional. One package includes core UI components, the 2D [Game Kit](https://framework.solo.engineer/cozy-ui/docs/game-ui/) (including `GameShell`), simulation controls (`Knob`, `Gauge`, `StatusIndicator`, `TimeSeriesChart`, `SelectionProvider`), procedural [UI Sound](https://framework.solo.engineer/cozy-ui/docs/sound/) (`CozySoundProvider`), and the optional [Cozy Spatial (3D / VR / AR)](https://framework.solo.engineer/cozy-ui/docs/spatial/) subpath.

Import the styles once in your root entry file: `src/main.tsx` (Vite), `app/layout.tsx` (Next.js App Router), `pages/_app.tsx` (Pages Router) or `app/root.tsx` (Remix, React Router).

```bash
npm install @0xtrou/cozy-ui
```

app.tsx:

```tsx
import "@0xtrou/cozy-ui/fonts.css";
import "@0xtrou/cozy-ui/styles.css";
import { Button, CozySoundProvider, Toaster, TooltipProvider, toast } from "@0xtrou/cozy-ui";

export default function App() {
  return (
    <CozySoundProvider>
      <TooltipProvider>
        <Toaster />
        <Button variant="reward" onClick={() => toast.success("Harvested!")}>Harvest</Button>
      </TooltipProvider>
    </CozySoundProvider>
  );
}
```

- On Tailwind CSS v4: import `@0xtrou/cozy-ui/cozy.css` instead of `styles.css`.
- Tree-shakable: each component is its own ES module, and root 2D imports pull zero Three.js or WebXR code. Import a single control directly if you like: `@0xtrou/cozy-ui/button`, `@0xtrou/cozy-ui/game-shell`, `@0xtrou/cozy-ui/knob`.

## shadcn/ui project: own the code (GitHub Registry)

Best when you want to customise every component. Cozy UI ships as a native [shadcn GitHub Registry](https://ui.shadcn.com/docs/registry/github) — no `components.json` registry config required. Needs shadcn/ui with Tailwind CSS v4; run `npx shadcn@latest init` first if you have no `components.json`.

### 1. Add the theme, font and components

Core UI:

```bash
npx shadcn@latest add Cozy-UI-Framework/cozy-ui/cozy-theme Cozy-UI-Framework/cozy-ui/button Cozy-UI-Framework/cozy-ui/card
npm install @fontsource/nunito
```

Game Kit, Simulation Controls, UI Sound & 3D / VR / AR Spatial:

```bash
# GameShell & Game Kit
npx shadcn@latest add Cozy-UI-Framework/cozy-ui/game-shell Cozy-UI-Framework/cozy-ui/inventory Cozy-UI-Framework/cozy-ui/item-info Cozy-UI-Framework/cozy-ui/game-map

# Simulation controls & synced selection
npx shadcn@latest add Cozy-UI-Framework/cozy-ui/selection-core Cozy-UI-Framework/cozy-ui/knob Cozy-UI-Framework/cozy-ui/gauge Cozy-UI-Framework/cozy-ui/status-indicator Cozy-UI-Framework/cozy-ui/time-series-chart

# Procedural Web Audio UI sound
npx shadcn@latest add Cozy-UI-Framework/cozy-ui/sound

# Cozy Spatial (3D / VR / AR on React Three Fiber + WebXR)
npx shadcn@latest add Cozy-UI-Framework/cozy-ui/spatial-button Cozy-UI-Framework/cozy-ui/spatial-gauge Cozy-UI-Framework/cozy-ui/spatial-label Cozy-UI-Framework/cozy-ui/spatial-panel
```

Browse what is available with `npx shadcn@latest list Cozy-UI-Framework/cozy-ui` and `npx shadcn@latest search Cozy-UI-Framework/cozy-ui -q knob`. To pin a release, add the tag to the item, for example `Cozy-UI-Framework/cozy-ui/button#v0.7.2`. A pin applies to that item only: the Cozy items it depends on are read from the default branch. When every part must come from one version, install the [npm package](https://framework.solo.engineer/cozy-ui/docs/installation/#npm) instead.

### 2. Import the styles

In your global CSS file, after the shadcn variables, so the cozy palette wins. `cozy-theme` writes `styles/cozy.css`; use the relative path to it:

app/globals.css:

```css
@import "@fontsource/nunito/400.css";
@import "@fontsource/nunito/200.css";
@import "./styles/cozy.css";

body {
  background: var(--cz-page);
  color: var(--cz-text);
  font-family: var(--cz-font-family);
}
```

**Using an older shadcn CLI? Configure the URL registry**

Older CLI versions that do not support GitHub Registries can point `components.json` at the static JSON mirror:

components.json:

```json
{
  "registries": {
    "@cozy": "https://framework.solo.engineer/cozy-ui/r/{name}.json"
  }
}
```

**No CLI? Copy cozy.css by hand**

Then copy component files from each page's **Manual** tab. They need `radix-ui`, `class-variance-authority`, `clsx`, `tailwind-merge` (and `sonner` for toasts).

## 3D, VR & AR: Cozy Spatial

Cozy Spatial ships inside `@0xtrou/cozy-ui` under the `@0xtrou/cozy-ui/spatial` subpath — sharing the exact system version while keeping 2D apps completely free of Three.js. It works with three.js r159+ through React Three Fiber v9 and `@react-three/xr` v6. Install the optional peer dependencies alongside Cozy UI (or copy the source via the GitHub Registry command above):

Terminal:

```bash
npm install @0xtrou/cozy-ui three @react-three/fiber @react-three/xr
# or copy source directly via shadcn GitHub Registry
npx shadcn@latest add Cozy-UI-Framework/cozy-ui/spatial-button Cozy-UI-Framework/cozy-ui/spatial-gauge Cozy-UI-Framework/cozy-ui/spatial-label Cozy-UI-Framework/cozy-ui/spatial-panel
```

SpatialScene.tsx:

```tsx
import { Canvas } from "@react-three/fiber";
import { CozySoundProvider } from "@0xtrou/cozy-ui";
import {
  SpatialProvider,
  SpatialA11yMirror,
  SpatialButton,
  SpatialGauge,
  SpatialOrbitControls,
} from "@0xtrou/cozy-ui/spatial";

export function SpatialScene({ pressure, testing, onTest }: Props) {
  return (
    <CozySoundProvider>
      <SpatialProvider>
        <Canvas shadows camera={{ position: [0, 1.3, 3], fov: 42 }}>
          <SpatialGauge label="PRESSURE" value={pressure} min={0} max={10} unit="bar" position={[-0.22, 0.75, 0.48]} />
          <SpatialButton label="Test" variant="reward" pending={testing} position={[0.22, 0.78, 0.47]} onPress={onTest} />
          <SpatialOrbitControls />
        </Canvas>
        <SpatialA11yMirror />
      </SpatialProvider>
    </CozySoundProvider>
  );
}
```

See [Cozy Spatial (3D / VR / AR)](https://framework.solo.engineer/cozy-ui/docs/spatial/) for Desktop 3D, VR controller ray, AR tabletop placement and occlusion rules, or try the live [Pump Station (3D / VR / AR)](https://framework.solo.engineer/cozy-ui/demos/pump-station/) playground.

## Games, simulations & UI sound

Everything below is included in `@0xtrou/cozy-ui` (and individually installable from the GitHub Registry):

- **Viewport & layer stack:** wrap playable 2D/3D stages in [GameShell](https://framework.solo.engineer/cozy-ui/docs/components/game-shell/) for HUD slots, desktop docked panels that turn into mobile touch bottom sheets, and LIFO `Escape` focus return.
- **Simulation controls & shared selection:** combine `SelectionProvider` with [Knob](https://framework.solo.engineer/cozy-ui/docs/components/knob/), [Gauge](https://framework.solo.engineer/cozy-ui/docs/components/gauge/), [StatusIndicator](https://framework.solo.engineer/cozy-ui/docs/components/status-indicator/) and [TimeSeriesChart](https://framework.solo.engineer/cozy-ui/docs/components/time-series-chart/) so your 3D scene, 2D schematic, chart and inspector stay synced on one `selectedId` with standard `pending` / `error` / `disabled` states.
- **Tactile Web Audio sound:** wrap any screen in `CozySoundProvider` for zero-asset procedural press, panel, tick, drag/drop, success and error cues with mute, volume and per-cue overrides. See [UI Sound & Theme Packs](https://framework.solo.engineer/cozy-ui/docs/sound/).

## Any stack: CSS only

For Vue, Svelte, server-rendered pages or a quick prototype. You get the look and motion; behaviour such as dialogs, menus and focus is yours to add.

index.html:

```html
<link rel="stylesheet" href="https://unpkg.com/@0xtrou/cozy-ui/dist/fonts.css" />
<link rel="stylesheet" href="https://unpkg.com/@0xtrou/cozy-ui/dist/cozy.css" />

<button class="cz-button cz-button--reward">Harvest</button>
<div class="cz-card"><div class="cz-card__title">Rice field</div></div>
```

## AI assistant: MCP server

Your assistant looks up components, props and install commands from the real docs, so it writes working code the first time.

```bash
claude mcp add cozy-ui -- npx -y @0xtrou/cozy-ui-mcp
```

Cursor, VS Code, mcpfs and other clients: see [MCP server](https://framework.solo.engineer/cozy-ui/docs/mcp/).

## Game team: Unity UI Toolkit

Keep one visual language between your web pages and your game. Tokens become USS variables and class names stay the same: [Unity guide](https://framework.solo.engineer/cozy-ui/docs/unity/).

## Designer: tokens

`@0xtrou/cozy-ui/tokens.json` holds radius, depth, shadows, spacing, type, motion and the five palettes. See [Tokens](https://framework.solo.engineer/cozy-ui/docs/tokens/) and [Palettes](https://framework.solo.engineer/cozy-ui/docs/palettes/).

## Choose a palette, material & theme

Every path: set `<html data-palette="meadow">` (or leave it out to follow the system — Village by day, Lantern at night). There are three materials, set with `data-material` on the page or on one section: Plastic is the default (no attribute), `data-material="glass"` is Liquid Glass and `data-material="paper"` is Paper (see [Materials](https://framework.solo.engineer/cozy-ui/docs/materials/)). `cozy.css` already includes Paper; with `styles.css` also import `@0xtrou/cozy-ui/paper.css`. Use `data-theme="cozy"` for custom theme pack extensions.

Docs: https://framework.solo.engineer/cozy-ui/docs/installation/
