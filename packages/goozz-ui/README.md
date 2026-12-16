# @goozz-ui/ui

**Playful 2D, 3D, VR & AR components for React.** Chunky, toy-like controls you can press: a plastic face, a solid wall and a soft shadow, springy motion, procedural Web Audio UI sound, five palettes and four materials (Plastic, Liquid Glass, Paper, Business). <!-- spatial:count:start -->154<!-- spatial:count:end --> React components — core UI on Radix UI, a full Data Table, simulation controls (Knob, Gauge, StatusIndicator, TimeSeriesChart, SelectionProvider), a built-in Game Kit (GameShell, Inventory, Item Info, Character Info, Gallery, Item Card, Game Map, Shop, Currency Bar, Purchase Dialog, Perk Picker, Skill Tree, Buff Bar, Quest Log, Achievements, Daily Reward, Plot Grid, Growth Timer, Day Clock, Dialogue Box, Reward Reveal, Game Menu, Crafting, Order Board, Leaderboard), and **Goozz Spatial** (`@goozz-ui/ui/spatial`: <!-- spatial:names:start -->SpatialButton, SpatialLabel, SpatialPanel, SpatialGauge, SpatialCheckbox, SpatialSwitch, SpatialRadioGroup, SpatialToggleGroup and 68 more<!-- spatial:names:end -->) for 3D, VR and AR scenes on React Three Fiber and WebXR. Works with or without Tailwind.

<p align="center">
  <a href="https://www.producthunt.com/posts/goozz-ui?embed=true&utm_source=badge-featured&utm_medium=badge&utm_campaign=badge-goozz-ui" target="_blank"><img src="https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=1345855&theme=light" alt="Goozz UI on Product Hunt" width="250" height="54" /></a>
</p>


## Install with an AI agent

Paste this prompt into Claude Code, Cursor or GitHub Copilot. The agent detects your stack, picks the npm package, the shadcn registry or CSS only, installs it, adds the imports, renders one sample button and runs your build.

<!-- agent-prompt:start -->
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
<!-- agent-prompt:end -->

Docs and live demos: **https://www.goozz.io/**

| You are | Start here |
|---|---|
| A React team | `npm install @goozz-ui/ui` (below) |
| Building a 3D, VR or AR scene | [Goozz Spatial](https://www.goozz.io/docs/installation/#spatial): `@goozz-ui/ui/spatial` + `three`, `@react-three/fiber`, `@react-three/xr` |
| On shadcn/ui and want to own the code | [shadcn GitHub Registry](https://www.goozz.io/docs/installation/#shadcn) (zero config) |
| On Vue, Svelte or plain HTML | [CSS only](https://www.goozz.io/docs/installation/#css): `goozz.css` from this package |
| Using an AI coding assistant | [The agent prompt](#install-with-an-ai-agent) and [`@goozz-ui/mcp`](https://www.npmjs.com/package/@goozz-ui/mcp) |
| A designer | `@goozz-ui/ui/tokens.json` |

**Liquid glass:** add `data-material="glass"` to the page or a section. [Materials](https://www.goozz.io/docs/materials/)

**Paper, the coloured-pencil look:** add `data-material="paper"` for a pencil sketch in CSS alone; it is set in Goozz Paper (the other materials in Goozz Sans; `data-font="sans|paper"` picks one). For the drawn-on effect, paint it with `@goozz-ui/ui/paper` (motion is off by default; opt in with `{ motion: "draw" | "cartoon" }`, or per area with `data-pp-motion`).

```tsx
import "@goozz-ui/ui/paper.css";   // with styles.css; goozz.css already includes Paper
import { usePaperPencil } from "@goozz-ui/ui/paper";

function App() {
  usePaperPencil();   // paints every component under data-material="paper"
  return <main data-material="paper">…</main>;
}
```

## Creative kit

Use [the creative guide](https://github.com/goozz-ui/goozz-ui/blob/main/docs/creative.md) for artboards, frame-based video, bilingual recipe lookup and scene validation. The optional `@goozz-ui/ui/creative/spatial` adapter renders spatial, VR and AR documents.

```tsx
import { Artboard, Composition, Pattern, TypographyLockup } from "@goozz-ui/ui/creative"

export function Print({ frame = 0 }) {
  return (
    <Composition frame={frame} fps={30}>
      <Artboard format="square" material="paper" label="Morning tea">
        <Pattern />
        <TypographyLockup title="Morning tea" />
      </Artboard>
    </Composition>
  )
}
```

## Scene kit

Use [Scene](https://www.goozz.io/docs/components/scene/) to frame layered artwork. The camera moves the world and leaves the HUD in place. [Scene Effects](https://www.goozz.io/docs/components/scene-effects/) share the frame clock. For live playback remove the outer GoozzFrame.

```tsx
import { GoozzFrame, Scene, DepthLayer, SceneWeather } from "@goozz-ui/ui"

export function Winter({ frame, fps = 30 }: { frame: number, fps?: number }) {
  return (
    <GoozzFrame time={frame / fps}>
      <Scene shot="pan" light="morning" duration={8} loop>
        <DepthLayer depth={0.3} overscan={8}><img src="/sky.webp" alt="" /></DepthLayer>
        <DepthLayer depth={1} overscan={12}><img src="/village.webp" alt="Village" /></DepthLayer>
        <SceneWeather kind="snow" seed={12} quality="low" />
      </Scene>
    </GoozzFrame>
  )
}
```

Supply your own images. For a renderer outside React, sample `sceneCamera(seconds, options)` and `sceneParticles(seconds, options)` on a 1000 × 1000 stage. These helpers and the DOM light overlays require no Three or XR runtime.

## App kit

Use [App Shell](https://www.goozz.io/docs/components/app-shell/) for an embedded workspace. Its navigation folds and the editor stacks with the available width. [Dashboard](https://www.goozz.io/docs/components/dashboard/) adds metrics, a bar chart, notifications and onboarding. [Command Palette](https://www.goozz.io/docs/components/command-palette/) searches local actions by label and keyword. Import the kit stylesheet once as shown in Install.

```tsx
import { AppShell, SplitPane, Inspector, Dashboard, MetricCard } from "@goozz-ui/ui"

export function Harvest() {
  return (
    <AppShell toolbar="Harvest ledger">
      <SplitPane storageKey="harvest.width" secondary={<Inspector>Next delivery on Friday</Inspector>}>
        <Dashboard>
          <MetricCard label="Corn" value="46 kg" />
          <MetricCard label="Rice" value="32 kg" />
        </Dashboard>
      </SplitPane>
    </AppShell>
  )
}
```

## Goozz Spatial (3D, VR & AR)

Mount tactile Goozz controls directly onto 3D objects inside React Three Fiber + WebXR scenes via `@goozz-ui/ui/spatial` — sharing this package's version and palettes with zero Three.js code bundled into 2D apps: spatial twins of the 2D components (`SpatialButton`, `SpatialGauge`, `SpatialLabel`, `SpatialPanel`, and the many more listed above) plus the foundation, `SpatialProvider`, `SpatialA11yMirror`, `SpatialOrbitControls` and `SpatialArPlacementRig`. Compatible with three.js r159+ through React Three Fiber v9 and `@react-three/xr` v6, so the controls drop into an existing R3F scene and share its camera, lights and depth. See [Goozz Spatial](https://www.goozz.io/docs/spatial/) and the [Pump Station (3D / VR / AR) Playground](https://www.goozz.io/demos/pump-station/).

### [Spatial World](https://www.goozz.io/docs/components/spatial-world/)

```tsx
import { SpatialStage, SpatialDiorama } from "@goozz-ui/ui/spatial"

export function Workshop() {
  return (
    <SpatialStage mode="auto" teleport>
      <SpatialDiorama preset="toy-workshop" mood="golden-hour" weather="leaves" />
    </SpatialStage>
  )
}
```

Use `mode="desktop"` for orbit only, `mode="vr"` for VR entry or `mode="ar"` for tabletop placement. Auto offers both supported modes. Start XR from a user gesture on a secure origin. Test placement, scale and interaction on the target device.

Inside an existing R3F canvas use SpatialWorld directly. Pass `camera={false}` if you own the camera. Use `time={frame / fps}` for repeatable weather and slow-orbit shots. SpatialGlow draws a local halo or contact shadow, SpatialTrail samples a path in seconds and SpatialLOD switches two detail levels by distance. SpatialGrab supplies horizontal dragging and snapping. Provide an equivalent keyboard action for controlled items.

## Built-in game kit

Goozz UI ships ready-made game screens and simulation widgets, not just buttons. They take plain data, emit events and keep no game rules, so they fit React state, a store, a server or an ECS. Read the [Game Kit guide](https://www.goozz.io/docs/game-ui/).

| Component | What it gives you |
| --- | --- |
| [Game Shell](https://www.goozz.io/docs/components/game-shell/) | Stage + HUD + desktop docked panels / mobile touch bottom sheets + overlays with LIFO Escape focus return |
| [Inventory](https://www.goozz.io/docs/components/inventory/) | Bag, chest or hotbar with drag and drop (mouse, touch, keyboard), stacking and merging, locked slots, tabs, search and sort |
| [Item Info](https://www.goozz.io/docs/components/item-info/) | Item details and tooltips with rarity, stats, compare against equipped gear and action buttons |
| [Character Info](https://www.goozz.io/docs/components/character-info/) | Character sheet: portrait, level and XP, bars, attributes with bonuses, status and equipment slots |
| [Gallery](https://www.goozz.io/docs/components/gallery/) | Collection book with silhouettes until found, progress, filters and a big view |
| [Item Card](https://www.goozz.io/docs/components/item-card/) | Collectible cards with rarity frames, elements, abilities, foil, 3D tilt and flip, plus `CardHand` and `CardGrid` |
| [Currency Bar](https://www.goozz.io/docs/components/currency-bar/) | HUD wallet with animated amounts, floating deltas, caps, a get-more button and a "not enough" shake |
| [Shop](https://www.goozz.io/docs/components/shop/) | In-game store with tabs, deals and countdowns, discounts, stock, owned items and real-money currency packs |
| [Purchase Dialog](https://www.goozz.io/docs/components/purchase-dialog/) | The confirm step: quantity, total, balance before and after, get more, busy, success and error (your game charges) |
| [Perk Picker](https://www.goozz.io/docs/components/perk-picker/) | Pick one perk on level-up, with rarity, reroll, skip and confirm |
| [Skill Tree](https://www.goozz.io/docs/components/skill-tree/) | Talent tree with prerequisites, ranks, points, learn and refund, pan and zoom |
| [Buff Bar](https://www.goozz.io/docs/components/buff-bar/) | Buffs and debuffs with countdown rings, stacks and tooltips |
| [Crafting](https://www.goozz.io/docs/components/crafting/) | Recipe book and workbench with tabs, search, have / need ingredients, a quantity stepper and a craft queue |
| [Order Board](https://www.goozz.io/docs/components/order-board/) | Delivery orders pinned like notes, with have / need items, rewards, countdowns and a delivered stamp |
| [Leaderboard](https://www.goozz.io/docs/components/leaderboard/) | Ranking with a podium, rank changes, period tabs and the current player pinned |
| [Dialogue Box](https://www.goozz.io/docs/components/dialogue-box/) | NPC conversation with typewriter text, speaker plate, portraits and numbered choices |
| [Reward Reveal](https://www.goozz.io/docs/components/reward-reveal/) | Celebration modal with a chest or level-up hero and rewards that pop in with a rarity glow |
| [Game Menu](https://www.goozz.io/docs/components/game-menu/) | Pause menu with a settings screen built from data (sliders, switches, selects, segmented) |
| [Plot Grid](https://www.goozz.io/docs/components/plot-grid/) | Farm plots with tools, paint by dragging, growth stages, progress rings and drops from the inventory |
| [Growth Timer](https://www.goozz.io/docs/components/growth-timer/) | Countdown ring, bar or chip for crops and crafting, with a paid speed-up |
| [Day Clock](https://www.goozz.io/docs/components/day-clock/) | Time HUD with a sky dial, sun and moon, season and weather, plus a season calendar |
| [Quest Log](https://www.goozz.io/docs/components/quest-log/) | Quest journal with tabs, objectives, rewards, time left, claim, track and abandon, plus a HUD QuestTracker |
| [Achievements](https://www.goozz.io/docs/components/achievements/) | Badge grid with locked, hidden and unlocked states, progress, points, filter and an unlock toast |
| [Daily Reward](https://www.goozz.io/docs/components/daily-reward/) | Login calendar with claimed, today, missed and upcoming days, streak and countdown; inline or in a dialog |
| [Game Map and MiniMap](https://www.goozz.io/docs/components/game-map/) | A world map that works like a maps app (pins, clusters, place panel, search, filter chips, waypoints, clouds over unexplored land) and a HUD minimap with edge arrows |
| [Game Moments](https://www.goozz.io/docs/components/game-moments/) | Full-screen beats for game feel: a cut-in, skill charge, victory banner, combo counter, scoreboard, character portrait, speed lines and screen flash, or all together with `GameMoments` |

```tsx
import { Inventory, ItemCard, GameMap, MiniMap, Shop } from "@goozz-ui/ui"

<Inventory items={bag} onItemsChange={(next) => setBag(next)} slots={24} />
<Shop items={stock} wallet={wallet} onBuy={(item) => setPicked(item)} />
<ItemCard card={{ id: "carp", name: "River Carp", art: "/cards/carp.png", rarity: "rare", element: "water" }} />
<MiniMap {...world} onOpen={() => setMapOpen(true)} />
<GameMap {...world} search onMarkerSelect={(place) => travel(place)} />
```

Play finished games, apps and films made with it in the [Goozz Play store](https://www.goozz.io/play/). See the parts together in the [Character Screen](https://www.goozz.io/blocks/character-screen/), [Village HUD](https://www.goozz.io/blocks/village-hud/) and [Village Shop](https://www.goozz.io/blocks/village-shop/) blocks.

## Install

```bash
npm install @goozz-ui/ui
# Optional — only if you use @goozz-ui/ui/spatial (3D / VR / AR):
npm install three @react-three/fiber @react-three/xr
```

```tsx
// once, in your root entry file (src/main.tsx, app/layout.tsx, pages/_app.tsx or app/root.tsx)
import "@goozz-ui/ui/fonts.css";  // fonts (optional): Goozz Sans by default (Plastic, Glass); Goozz Paper in the Paper material
import "@goozz-ui/ui/styles.css"; // tokens, palettes, components, motion

import { Button, Card, CardTitle, GoozzSoundProvider, Toaster, TooltipProvider, toast } from "@goozz-ui/ui";

export default function App() {
  return (
    <GoozzSoundProvider>
      <TooltipProvider>
        <Toaster />
        <Card>
          <CardTitle>Rice paddy</CardTitle>
          <Button variant="reward" onClick={() => toast.success("Harvested!")}>Harvest</Button>
        </Card>
      </TooltipProvider>
    </GoozzSoundProvider>
  );
}
```

Give the page the kit's background and type:

```css
body { background: var(--gz-page); color: var(--gz-text); font-family: var(--gz-font-family); }
```

**Using Tailwind CSS v4 already?** Import `@goozz-ui/ui/goozz.css` instead of `styles.css` (it leaves out the precompiled utilities) and let Tailwind scan the package: `@source "../node_modules/@goozz-ui/ui/dist";`.

**Prefer to own the code?** Copy the components directly from the zero-config shadcn GitHub Registry (`goozz-ui/goozz-ui/<item>`) instead: see [Installation](https://www.goozz.io/docs/installation/).

## Palettes

```html
<html data-palette="village">  <!-- village · meadow · lotus · river · lantern (dark) -->
```

With no attribute the page follows the system: Village in light mode, Lantern in dark mode. Put `data-palette` on any element to theme just that part. Four materials, set with `data-material` on the page or a section: Plastic is the default (no attribute), `data-material="glass"` is Liquid Glass and `data-material="paper"` is Paper. Use `data-material="business"` for compact 2D forms and tables.

## What's inside

Accordion, Alert, Avatar, Badge, Breadcrumb, Button, Calendar, Card, Checkbox, Data Table, Dialog, Dropdown Menu (with `DropdownMenuSearch`), Gauge, Input, Knob, Label, Pagination, Popover, Progress, Radio Group, Select, SelectionProvider, Separator, Sheet, Skeleton, Slider, StatusIndicator, Switch, Table, Tabs, Textarea, TimeSeriesChart, Toast (sonner), Toggle Group, Tooltip, GoozzSoundProvider, the full Game Kit (starting with `GameShell`), and `@goozz-ui/ui/spatial` for 3D / VR / AR (`SpatialButton`, `SpatialPanel`, `SpatialGauge` and more), plus `cn`, `toast` and a set of glyphs. Design tokens: `@goozz-ui/ui/tokens.json`.

Tree-shakable: each component is its own module, and 2D root imports pull zero Three.js or WebXR code. You can also import one directly: `import { Button } from "@goozz-ui/ui/button"`.

Components are client components (`"use client"`), so they work in the Next.js App Router.

## License

MIT. The fonts, Goozz Sans (made by Goozz from Inter) and Goozz Paper, are under the SIL Open Font License 1.1 (`dist/fonts/OFL-GoozzSans.txt`, `dist/fonts/OFL.txt`).
