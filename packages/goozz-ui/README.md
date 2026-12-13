# @0xtrou/goozz-ui

**Playful 2D, 3D, VR & AR components for React.** Chunky, toy-like controls you can press: a plastic face, a solid wall and a soft shadow, springy motion, procedural Web Audio UI sound, five palettes and three materials (Plastic, Liquid Glass, Paper). <!-- spatial:count:start -->143<!-- spatial:count:end --> React components — core UI on Radix UI, a full Data Table, simulation controls (Knob, Gauge, StatusIndicator, TimeSeriesChart, SelectionProvider), a built-in Game Kit (GameShell, Inventory, Item Info, Character Info, Gallery, Item Card, Game Map, Shop, Currency Bar, Purchase Dialog, Perk Picker, Skill Tree, Buff Bar, Quest Log, Achievements, Daily Reward, Plot Grid, Growth Timer, Day Clock, Dialogue Box, Reward Reveal, Game Menu, Crafting, Order Board, Leaderboard), and **Goozz Spatial** (`@0xtrou/goozz-ui/spatial`: <!-- spatial:names:start -->SpatialButton, SpatialLabel, SpatialPanel, SpatialGauge, SpatialCheckbox, SpatialSwitch, SpatialRadioGroup, SpatialToggleGroup and 65 more<!-- spatial:names:end -->) for 3D, VR and AR scenes on React Three Fiber and WebXR. Works with or without Tailwind.

<p align="center">
  <a href="https://www.producthunt.com/posts/cozy-ui?embed=true&utm_source=badge-featured&utm_medium=badge&utm_campaign=badge-cozy-ui" target="_blank"><img src="https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=1345855&theme=light" alt="Goozz UI on Product Hunt" width="250" height="54" /></a>
</p>


## Install with an AI agent

Paste this prompt into Claude Code, Cursor or GitHub Copilot. The agent detects your stack, picks the npm package, the shadcn registry or CSS only, installs it, adds the imports, renders one sample button and runs your build.

<!-- agent-prompt:start -->
```text
Install Goozz UI in this project, then start working with it. Read https://framework.solo.engineer/goozz-ui/llms.txt first: it has the install procedure, the components, the materials and the palettes.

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
Goozz UI is the UI layer only: app state, game logic and art direction stay outside the kit. Do not invent props: use documented components, tokens and APIs.
```
<!-- agent-prompt:end -->

Docs and live demos: **https://framework.solo.engineer/goozz-ui/**

| You are | Start here |
|---|---|
| A React team | `npm install @0xtrou/goozz-ui` (below) |
| Building a 3D, VR or AR scene | [Goozz Spatial](https://framework.solo.engineer/goozz-ui/docs/installation/#spatial): `@0xtrou/goozz-ui/spatial` + `three`, `@react-three/fiber`, `@react-three/xr` |
| On shadcn/ui and want to own the code | [shadcn GitHub Registry](https://framework.solo.engineer/goozz-ui/docs/installation/#shadcn) (zero config) |
| On Vue, Svelte or plain HTML | [CSS only](https://framework.solo.engineer/goozz-ui/docs/installation/#css): `goozz.css` from this package |
| Using an AI coding assistant | [The agent prompt](#install-with-an-ai-agent) and [`@0xtrou/goozz-ui-mcp`](https://www.npmjs.com/package/@0xtrou/goozz-ui-mcp) |
| A designer | `@0xtrou/goozz-ui/tokens.json` |

**Liquid glass:** add `data-material="glass"` to the page or a section. [Materials](https://framework.solo.engineer/goozz-ui/docs/materials/)

**Paper, the coloured-pencil look:** add `data-material="paper"` for a pencil sketch in CSS alone. For the drawn-on effect, paint it with `@0xtrou/goozz-ui/paper` (motion is off by default; opt in with `{ motion: "draw" | "cartoon" }`, or per area with `data-pp-motion`).

```tsx
import "@0xtrou/goozz-ui/paper.css";   // with styles.css; goozz.css already includes Paper
import { usePaperPencil } from "@0xtrou/goozz-ui/paper";

function App() {
  usePaperPencil();   // paints every component under data-material="paper"
  return <main data-material="paper">…</main>;
}
```

## Goozz Spatial (3D, VR & AR)

Mount tactile Goozz controls directly onto 3D objects inside React Three Fiber + WebXR scenes via `@0xtrou/goozz-ui/spatial` — sharing this package's version and palettes with zero Three.js code bundled into 2D apps: `SpatialButton`, `SpatialGauge`, `SpatialLabel`, `SpatialPanel`, `SpatialProvider`, `SpatialA11yMirror`, `SpatialOrbitControls` and `SpatialArPlacementRig`. Compatible with three.js r159+ through React Three Fiber v9 and `@react-three/xr` v6, so the controls drop into an existing R3F scene and share its camera, lights and depth. See [Goozz Spatial](https://framework.solo.engineer/goozz-ui/docs/spatial/) and the [Pump Station (3D / VR / AR) Playground](https://framework.solo.engineer/goozz-ui/demos/pump-station/).

## Built-in game kit

Goozz UI ships ready-made game screens and simulation widgets, not just buttons. They take plain data, emit events and keep no game rules, so they fit React state, a store, a server or an ECS. Read the [Game Kit guide](https://framework.solo.engineer/goozz-ui/docs/game-ui/).

| Component | What it gives you |
| --- | --- |
| [Game Shell](https://framework.solo.engineer/goozz-ui/docs/components/game-shell/) | Stage + HUD + desktop docked panels / mobile touch bottom sheets + overlays with LIFO Escape focus return |
| [Inventory](https://framework.solo.engineer/goozz-ui/docs/components/inventory/) | Bag, chest or hotbar with drag and drop (mouse, touch, keyboard), stacking and merging, locked slots, tabs, search and sort |
| [Item Info](https://framework.solo.engineer/goozz-ui/docs/components/item-info/) | Item details and tooltips with rarity, stats, compare against equipped gear and action buttons |
| [Character Info](https://framework.solo.engineer/goozz-ui/docs/components/character-info/) | Character sheet: portrait, level and XP, bars, attributes with bonuses, status and equipment slots |
| [Gallery](https://framework.solo.engineer/goozz-ui/docs/components/gallery/) | Collection book with silhouettes until found, progress, filters and a big view |
| [Item Card](https://framework.solo.engineer/goozz-ui/docs/components/item-card/) | Collectible cards with rarity frames, elements, abilities, foil, 3D tilt and flip, plus `CardHand` and `CardGrid` |
| [Currency Bar](https://framework.solo.engineer/goozz-ui/docs/components/currency-bar/) | HUD wallet with animated amounts, floating deltas, caps, a get-more button and a "not enough" shake |
| [Shop](https://framework.solo.engineer/goozz-ui/docs/components/shop/) | In-game store with tabs, deals and countdowns, discounts, stock, owned items and real-money currency packs |
| [Purchase Dialog](https://framework.solo.engineer/goozz-ui/docs/components/purchase-dialog/) | The confirm step: quantity, total, balance before and after, get more, busy, success and error (your game charges) |
| [Perk Picker](https://framework.solo.engineer/goozz-ui/docs/components/perk-picker/) | Pick one perk on level-up, with rarity, reroll, skip and confirm |
| [Skill Tree](https://framework.solo.engineer/goozz-ui/docs/components/skill-tree/) | Talent tree with prerequisites, ranks, points, learn and refund, pan and zoom |
| [Buff Bar](https://framework.solo.engineer/goozz-ui/docs/components/buff-bar/) | Buffs and debuffs with countdown rings, stacks and tooltips |
| [Crafting](https://framework.solo.engineer/goozz-ui/docs/components/crafting/) | Recipe book and workbench with tabs, search, have / need ingredients, a quantity stepper and a craft queue |
| [Order Board](https://framework.solo.engineer/goozz-ui/docs/components/order-board/) | Delivery orders pinned like notes, with have / need items, rewards, countdowns and a delivered stamp |
| [Leaderboard](https://framework.solo.engineer/goozz-ui/docs/components/leaderboard/) | Ranking with a podium, rank changes, period tabs and the current player pinned |
| [Dialogue Box](https://framework.solo.engineer/goozz-ui/docs/components/dialogue-box/) | NPC conversation with typewriter text, speaker plate, portraits and numbered choices |
| [Reward Reveal](https://framework.solo.engineer/goozz-ui/docs/components/reward-reveal/) | Celebration modal with a chest or level-up hero and rewards that pop in with a rarity glow |
| [Game Menu](https://framework.solo.engineer/goozz-ui/docs/components/game-menu/) | Pause menu with a settings screen built from data (sliders, switches, selects, segmented) |
| [Plot Grid](https://framework.solo.engineer/goozz-ui/docs/components/plot-grid/) | Farm plots with tools, paint by dragging, growth stages, progress rings and drops from the inventory |
| [Growth Timer](https://framework.solo.engineer/goozz-ui/docs/components/growth-timer/) | Countdown ring, bar or chip for crops and crafting, with a paid speed-up |
| [Day Clock](https://framework.solo.engineer/goozz-ui/docs/components/day-clock/) | Time HUD with a sky dial, sun and moon, season and weather, plus a season calendar |
| [Quest Log](https://framework.solo.engineer/goozz-ui/docs/components/quest-log/) | Quest journal with tabs, objectives, rewards, time left, claim, track and abandon, plus a HUD QuestTracker |
| [Achievements](https://framework.solo.engineer/goozz-ui/docs/components/achievements/) | Badge grid with locked, hidden and unlocked states, progress, points, filter and an unlock toast |
| [Daily Reward](https://framework.solo.engineer/goozz-ui/docs/components/daily-reward/) | Login calendar with claimed, today, missed and upcoming days, streak and countdown; inline or in a dialog |
| [Game Map and MiniMap](https://framework.solo.engineer/goozz-ui/docs/components/game-map/) | A world map that works like a maps app (pins, clusters, place panel, search, filter chips, waypoints, clouds over unexplored land) and a HUD minimap with edge arrows |

```tsx
import { Inventory, ItemCard, GameMap, MiniMap, Shop } from "@0xtrou/goozz-ui"

<Inventory items={bag} onItemsChange={(next) => setBag(next)} slots={24} />
<Shop items={stock} wallet={wallet} onBuy={(item) => setPicked(item)} />
<ItemCard card={{ id: "carp", name: "River Carp", art: "/cards/carp.png", rarity: "rare", element: "water" }} />
<MiniMap {...world} onOpen={() => setMapOpen(true)} />
<GameMap {...world} search onMarkerSelect={(place) => travel(place)} />
```

See them together in the [Character Screen](https://framework.solo.engineer/goozz-ui/blocks/character-screen/), [Village HUD](https://framework.solo.engineer/goozz-ui/blocks/village-hud/) and [Village Shop](https://framework.solo.engineer/goozz-ui/blocks/village-shop/) blocks.

## Install

```bash
npm install @0xtrou/goozz-ui
# Optional — only if you use @0xtrou/goozz-ui/spatial (3D / VR / AR):
npm install three @react-three/fiber @react-three/xr
```

```tsx
// once, in your root entry file (src/main.tsx, app/layout.tsx, pages/_app.tsx or app/root.tsx)
import "@0xtrou/goozz-ui/fonts.css";  // Goozz Paper (optional)
import "@0xtrou/goozz-ui/styles.css"; // tokens, palettes, components, motion

import { Button, Card, CardTitle, GoozzSoundProvider, Toaster, TooltipProvider, toast } from "@0xtrou/goozz-ui";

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

**Using Tailwind CSS v4 already?** Import `@0xtrou/goozz-ui/goozz.css` instead of `styles.css` (it leaves out the precompiled utilities) and let Tailwind scan the package: `@source "../node_modules/@0xtrou/goozz-ui/dist";`.

**Prefer to own the code?** Copy the components directly from the zero-config shadcn GitHub Registry (`goozz-ui/goozz-ui/<item>`) instead: see [Installation](https://framework.solo.engineer/goozz-ui/docs/installation/).

## Palettes

```html
<html data-palette="village">  <!-- village · meadow · lotus · river · lantern (dark) -->
```

With no attribute the page follows the system: Village in light mode, Lantern in dark mode. Put `data-palette` on any element to theme just that part. Three materials, set with `data-material` on the page or a section: Plastic is the default (no attribute), `data-material="glass"` is Liquid Glass and `data-material="paper"` is Paper.

## What's inside

Accordion, Alert, Avatar, Badge, Breadcrumb, Button, Calendar, Card, Checkbox, Data Table, Dialog, Dropdown Menu (with `DropdownMenuSearch`), Gauge, Input, Knob, Label, Pagination, Popover, Progress, Radio Group, Select, SelectionProvider, Separator, Sheet, Skeleton, Slider, StatusIndicator, Switch, Table, Tabs, Textarea, TimeSeriesChart, Toast (sonner), Toggle Group, Tooltip, GoozzSoundProvider, the full Game Kit (starting with `GameShell`), and `@0xtrou/goozz-ui/spatial` for 3D / VR / AR (`SpatialButton`, `SpatialGauge`, `SpatialLabel`, `SpatialPanel`), plus `cn`, `toast` and a set of glyphs. Design tokens: `@0xtrou/goozz-ui/tokens.json`.

Tree-shakable: each component is its own module, and 2D root imports pull zero Three.js or WebXR code. You can also import one directly: `import { Button } from "@0xtrou/goozz-ui/button"`.

Components are client components (`"use client"`), so they work in the Next.js App Router.

## License

MIT. Goozz Paper is under the SIL Open Font License 1.1.
