# @0xtrou/cozy-ui

**Cozy 2D, 3D, VR & AR components for React.** Chunky, toy-like controls you can press: a plastic face, a solid wall and a soft shadow, springy motion, procedural Web Audio UI sound, five palettes and three materials (Plastic, Liquid Glass, Paper). <!-- spatial:count:start -->143<!-- spatial:count:end --> React components — core UI on Radix UI, a full Data Table, simulation controls (Knob, Gauge, StatusIndicator, TimeSeriesChart, SelectionProvider), a built-in Game Kit (GameShell, Inventory, Item Info, Character Info, Gallery, Item Card, Game Map, Shop, Currency Bar, Purchase Dialog, Perk Picker, Skill Tree, Buff Bar, Quest Log, Achievements, Daily Reward, Plot Grid, Growth Timer, Day Clock, Dialogue Box, Reward Reveal, Game Menu, Crafting, Order Board, Leaderboard), and **Cozy Spatial** (`@0xtrou/cozy-ui/spatial`: <!-- spatial:names:start -->SpatialButton, SpatialLabel, SpatialPanel, SpatialGauge, SpatialCheckbox, SpatialSwitch, SpatialRadioGroup, SpatialToggleGroup and 65 more<!-- spatial:names:end -->) for 3D, VR and AR scenes on React Three Fiber and WebXR. Works with or without Tailwind.

<p align="center">
  <a href="https://www.producthunt.com/posts/cozy-ui?embed=true&utm_source=badge-featured&utm_medium=badge&utm_campaign=badge-cozy-ui" target="_blank"><img src="https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=1345855&theme=light" alt="Cozy UI on Product Hunt" width="250" height="54" /></a>
</p>


## Install with an AI agent

Paste this prompt into Claude Code, Cursor or GitHub Copilot. The agent detects your stack, picks the npm package, the shadcn registry or CSS only, installs it, adds the imports, renders one sample button and runs your build.

<!-- agent-prompt:start -->
```text
Install Cozy UI in this project. Cozy UI is an MIT React UI kit for 2D apps, web games, simulations, and 3D / VR / AR scenes (Cozy Spatial), with shadcn/ui component APIs, built on Radix UI. Docs: https://framework.solo.engineer/cozy-ui/ (plain text: https://framework.solo.engineer/cozy-ui/llms.txt). Do the steps in order. Use the project's package manager (from the lock file: pnpm, yarn, bun or npm) for every install. Do not change unrelated code.
Cozy UI is the UI layer only: app state, game logic and art direction stay outside the kit (data in, events out). Do not invent component props; use documented components, tokens and APIs, and look them up in the docs or the MCP server (step 8).
Target: a web app. Use the core components (Button, Card, Dialog, Input, …).
This is an EXISTING project: keep the app's own design system, and do not change its body, global styles or fonts.

1. Detect the stack and take a baseline, before you change anything.
   - Read package.json, the lock file and the config files, then tell me: the React version ("react" in package.json) or "no React"; the framework or bundler (Next.js App Router or Pages Router, Vite, Remix / React Router, Astro, other); Tailwind CSS v4 (yes if "tailwindcss" is version 4 or later, or a CSS file has @import "tailwindcss"); shadcn/ui (yes if components.json exists).
   - Monorepo (pnpm-workspace.yaml, "workspaces" in package.json, turbo.json or nx.json): find the workspace package that owns the app. Run every command and install there, with the workspace's package manager, not at the root.
   - Baseline: run the "build" and "test" scripts, and the "typecheck" script, but only those that exist in package.json. If there is no typecheck script but tsconfig.json exists, run npx tsc --noEmit; with no tsconfig.json skip the type check (do not add TypeScript). Never invent a script. Run each once, non-interactively (no watch mode). Write down what passes and what already fails.

2. Pick exactly one path and tell me which and why:
   - A. shadcn registry: components.json exists AND Tailwind CSS v4 is used. The source is copied into the repo.
   - B. npm package: React 18 or 19, every other React case (no Tailwind, Tailwind v3, or no components.json).
   - C. CSS only: no React (Vue, Svelte, plain HTML, server templates).
   If React is older than 18, stop and tell me.

3. Install. Never overwrite a file that differs from the registry or package version: do not pass --overwrite or answer yes to an overwrite prompt. On a conflict, stop and ask me.
   - A. Run: npx shadcn@latest add Cozy-UI-Framework/cozy-ui/cozy-theme Cozy-UI-Framework/cozy-ui/button
     (Cozy UI is a shadcn GitHub Registry: no components.json registries config needed.)
     Then install @fontsource/nunito.
     Only if the project has 3D / VR / AR scenes: also add Cozy-UI-Framework/cozy-ui/spatial-button (and spatial-gauge, spatial-label, spatial-panel as needed).
   - B. Install @0xtrou/cozy-ui.
     Only if the project has 3D / VR / AR scenes: also install the optional peers of @0xtrou/cozy-ui/spatial: three, @react-three/fiber and @react-three/xr.
   - C. Nothing to install.

4. Add the styles once, next to the app's other global imports. Do NOT change body, html, global styles or fonts, and do not remove the app's own CSS.
   - A. In the global CSS file that imports Tailwind (for example app/globals.css or src/index.css), put these @import lines with the file's other @imports, at the top (CSS needs @import first, so the app's own :root variables come later and keep their values; cozy.css also defines shadcn-style variables such as --background and --primary):
       @import "@fontsource/nunito/400.css";
       @import "@fontsource/nunito/200.css";
       @import "<relative path to the cozy.css the CLI wrote, usually styles/cozy.css>";
   - B. In the root entry file (Next.js App Router: app/layout.tsx; Pages Router: pages/_app.tsx; Vite: src/main.tsx; Remix / React Router: app/root.tsx):
       import "@0xtrou/cozy-ui/fonts.css";
       import "@0xtrou/cozy-ui/styles.css";
     If Tailwind CSS v4 is used, import "@0xtrou/cozy-ui/cozy.css" instead of "@0xtrou/cozy-ui/styles.css", so utilities are not shipped twice.
     styles.css also sets a zero-specificity baseline on body (margin, background, colour, font); the app's own body rules win, but check that the page does not shift. cozy.css sets nothing on body.
   - C. In the <head> of the main HTML template:
       <link rel="stylesheet" href="https://unpkg.com/@0xtrou/cozy-ui/dist/fonts.css" />
       <link rel="stylesheet" href="https://unpkg.com/@0xtrou/cozy-ui/dist/cozy.css" />
   Do not set a global body background, colour or font-family. Scope the kit instead: render Cozy UI inside one wrapper element (the section, panel or screen that uses it), and put the look of step 5 on that wrapper.

5. Material and palette (only if I asked for one). Set the attributes on the wrapper from step 4 (or on <html> only if I want the whole page to change).
   - Material, with data-material: plastic is the default (no attribute); data-material="glass" is Liquid Glass; data-material="paper" is Paper, a coloured-pencil look.
   - Palette, with data-palette: village, meadow, lotus, river or lantern (dark). With no attribute the page follows the system: Village in light mode, Lantern in dark mode.
   Glass is clear, so put it over a colourful background: add class cz-glass-backdrop to the section if there is none.
   Paper is a CSS skin, included in cozy.css (paths A and C). On path B with styles.css, also import "@0xtrou/cozy-ui/paper.css". The drawn-on painter (usePaperPencil from "@0xtrou/cozy-ui/paper", npm package only) is optional: skip it unless I ask.
   On a wrapper these attributes change only what is inside it. On <html> they apply page-wide: ask me before doing that.

6. Verify with one sample. Add one button to an existing page, inside the wrapper:
   - A. import { Button } from "@/components/ui/button" (use the "ui" alias from components.json), then <Button variant="reward">Harvest</Button>
   - B. import { Button } from "@0xtrou/cozy-ui", then <Button variant="reward">Harvest</Button>
   - C. <button class="cz-button cz-button--reward">Harvest</button>
   If the app uses toast: mount <Toaster /> once at the root (B: import { Toaster, toast } from "@0xtrou/cozy-ui"; A: run npx shadcn@latest add Cozy-UI-Framework/cozy-ui/sonner, then import { Toaster } from "@/components/ui/sonner" and toast from "sonner").
   If the app uses Tooltip: wrap the root in <TooltipProvider> (B: from "@0xtrou/cozy-ui"; A: from "@/components/ui/tooltip").
   Server components (Next.js App Router only; skip this on every other framework): check before you add any "use client". B: open node_modules/@0xtrou/cozy-ui/dist/components/ui/button.js; if it starts with "use client", importing from the package in a server file works. A: check the top of the copied components/ui/button.tsx; if it has no "use client", import the copied components, the providers (Toaster, TooltipProvider, CozySoundProvider) and anything with state or handlers only from a file that starts with "use client". Name the files you marked.

7. Run the same "build", "test" and type check scripts as in the baseline (step 1), only those that exist. Compare with the baseline: report a failure as caused by this install only if it is new; list failures that were already there as pre-existing, and do not fix them. Fix any new error you caused.

8. Report the path you chose, every file you changed, the baseline versus after results of each script, and anything you skipped. Then suggest the Cozy UI MCP server, so you can look up components and props from the real docs:
   Claude Code: claude mcp add cozy-ui -- npx -y @0xtrou/cozy-ui-mcp
   Cursor, VS Code, Claude Desktop (mcpServers config): "cozy-ui": { "command": "npx", "args": ["-y", "@0xtrou/cozy-ui-mcp"] }
```
<!-- agent-prompt:end -->

Docs and live demos: **https://framework.solo.engineer/cozy-ui/**

| You are | Start here |
|---|---|
| A React team | `npm install @0xtrou/cozy-ui` (below) |
| Building a 3D, VR or AR scene | [Cozy Spatial](https://framework.solo.engineer/cozy-ui/docs/installation/#spatial): `@0xtrou/cozy-ui/spatial` + `three`, `@react-three/fiber`, `@react-three/xr` |
| On shadcn/ui and want to own the code | [shadcn GitHub Registry](https://framework.solo.engineer/cozy-ui/docs/installation/#shadcn) (zero config) |
| On Vue, Svelte or plain HTML | [CSS only](https://framework.solo.engineer/cozy-ui/docs/installation/#css): `cozy.css` from this package |
| Using an AI coding assistant | [The agent prompt](#install-with-an-ai-agent) and [`@0xtrou/cozy-ui-mcp`](https://www.npmjs.com/package/@0xtrou/cozy-ui-mcp) |
| A designer | `@0xtrou/cozy-ui/tokens.json` |

**Liquid glass:** add `data-material="glass"` to the page or a section. [Materials](https://framework.solo.engineer/cozy-ui/docs/materials/)

**Paper, the coloured-pencil look:** add `data-material="paper"` for a pencil sketch in CSS alone. For the drawn-on effect, paint it with `@0xtrou/cozy-ui/paper` (motion is off by default; opt in with `{ motion: "draw" | "cartoon" }`, or per area with `data-pp-motion`).

```tsx
import "@0xtrou/cozy-ui/paper.css";   // with styles.css; cozy.css already includes Paper
import { usePaperPencil } from "@0xtrou/cozy-ui/paper";

function App() {
  usePaperPencil();   // paints every component under data-material="paper"
  return <main data-material="paper">…</main>;
}
```

## Cozy Spatial (3D, VR & AR)

Mount tactile Cozy controls directly onto 3D objects inside React Three Fiber + WebXR scenes via `@0xtrou/cozy-ui/spatial` — sharing this package's version and palettes with zero Three.js code bundled into 2D apps: `SpatialButton`, `SpatialGauge`, `SpatialLabel`, `SpatialPanel`, `SpatialProvider`, `SpatialA11yMirror`, `SpatialOrbitControls` and `SpatialArPlacementRig`. See [Cozy Spatial](https://framework.solo.engineer/cozy-ui/docs/spatial/) and the [Pump Station (3D / VR / AR) Playground](https://framework.solo.engineer/cozy-ui/demos/pump-station/).

## Built-in game kit

Cozy UI ships ready-made game screens and simulation widgets, not just buttons. They take plain data, emit events and keep no game rules, so they fit React state, a store, a server or an ECS. Read the [Game Kit guide](https://framework.solo.engineer/cozy-ui/docs/game-ui/).

| Component | What it gives you |
| --- | --- |
| [Game Shell](https://framework.solo.engineer/cozy-ui/docs/components/game-shell/) | Stage + HUD + desktop docked panels / mobile touch bottom sheets + overlays with LIFO Escape focus return |
| [Inventory](https://framework.solo.engineer/cozy-ui/docs/components/inventory/) | Bag, chest or hotbar with drag and drop (mouse, touch, keyboard), stacking and merging, locked slots, tabs, search and sort |
| [Item Info](https://framework.solo.engineer/cozy-ui/docs/components/item-info/) | Item details and tooltips with rarity, stats, compare against equipped gear and action buttons |
| [Character Info](https://framework.solo.engineer/cozy-ui/docs/components/character-info/) | Character sheet: portrait, level and XP, bars, attributes with bonuses, status and equipment slots |
| [Gallery](https://framework.solo.engineer/cozy-ui/docs/components/gallery/) | Collection book with silhouettes until found, progress, filters and a big view |
| [Item Card](https://framework.solo.engineer/cozy-ui/docs/components/item-card/) | Collectible cards with rarity frames, elements, abilities, foil, 3D tilt and flip, plus `CardHand` and `CardGrid` |
| [Currency Bar](https://framework.solo.engineer/cozy-ui/docs/components/currency-bar/) | HUD wallet with animated amounts, floating deltas, caps, a get-more button and a "not enough" shake |
| [Shop](https://framework.solo.engineer/cozy-ui/docs/components/shop/) | In-game store with tabs, deals and countdowns, discounts, stock, owned items and real-money currency packs |
| [Purchase Dialog](https://framework.solo.engineer/cozy-ui/docs/components/purchase-dialog/) | The confirm step: quantity, total, balance before and after, get more, busy, success and error (your game charges) |
| [Perk Picker](https://framework.solo.engineer/cozy-ui/docs/components/perk-picker/) | Pick one perk on level-up, with rarity, reroll, skip and confirm |
| [Skill Tree](https://framework.solo.engineer/cozy-ui/docs/components/skill-tree/) | Talent tree with prerequisites, ranks, points, learn and refund, pan and zoom |
| [Buff Bar](https://framework.solo.engineer/cozy-ui/docs/components/buff-bar/) | Buffs and debuffs with countdown rings, stacks and tooltips |
| [Crafting](https://framework.solo.engineer/cozy-ui/docs/components/crafting/) | Recipe book and workbench with tabs, search, have / need ingredients, a quantity stepper and a craft queue |
| [Order Board](https://framework.solo.engineer/cozy-ui/docs/components/order-board/) | Delivery orders pinned like notes, with have / need items, rewards, countdowns and a delivered stamp |
| [Leaderboard](https://framework.solo.engineer/cozy-ui/docs/components/leaderboard/) | Ranking with a podium, rank changes, period tabs and the current player pinned |
| [Dialogue Box](https://framework.solo.engineer/cozy-ui/docs/components/dialogue-box/) | NPC conversation with typewriter text, speaker plate, portraits and numbered choices |
| [Reward Reveal](https://framework.solo.engineer/cozy-ui/docs/components/reward-reveal/) | Celebration modal with a chest or level-up hero and rewards that pop in with a rarity glow |
| [Game Menu](https://framework.solo.engineer/cozy-ui/docs/components/game-menu/) | Pause menu with a settings screen built from data (sliders, switches, selects, segmented) |
| [Plot Grid](https://framework.solo.engineer/cozy-ui/docs/components/plot-grid/) | Farm plots with tools, paint by dragging, growth stages, progress rings and drops from the inventory |
| [Growth Timer](https://framework.solo.engineer/cozy-ui/docs/components/growth-timer/) | Countdown ring, bar or chip for crops and crafting, with a paid speed-up |
| [Day Clock](https://framework.solo.engineer/cozy-ui/docs/components/day-clock/) | Time HUD with a sky dial, sun and moon, season and weather, plus a season calendar |
| [Quest Log](https://framework.solo.engineer/cozy-ui/docs/components/quest-log/) | Quest journal with tabs, objectives, rewards, time left, claim, track and abandon, plus a HUD QuestTracker |
| [Achievements](https://framework.solo.engineer/cozy-ui/docs/components/achievements/) | Badge grid with locked, hidden and unlocked states, progress, points, filter and an unlock toast |
| [Daily Reward](https://framework.solo.engineer/cozy-ui/docs/components/daily-reward/) | Login calendar with claimed, today, missed and upcoming days, streak and countdown; inline or in a dialog |
| [Game Map and MiniMap](https://framework.solo.engineer/cozy-ui/docs/components/game-map/) | A world map that works like a maps app (pins, clusters, place panel, search, filter chips, waypoints, clouds over unexplored land) and a HUD minimap with edge arrows |

```tsx
import { Inventory, ItemCard, GameMap, MiniMap, Shop } from "@0xtrou/cozy-ui"

<Inventory items={bag} onItemsChange={(next) => setBag(next)} slots={24} />
<Shop items={stock} wallet={wallet} onBuy={(item) => setPicked(item)} />
<ItemCard card={{ id: "carp", name: "River Carp", art: "/cards/carp.png", rarity: "rare", element: "water" }} />
<MiniMap {...world} onOpen={() => setMapOpen(true)} />
<GameMap {...world} search onMarkerSelect={(place) => travel(place)} />
```

See them together in the [Character Screen](https://framework.solo.engineer/cozy-ui/blocks/character-screen/), [Village HUD](https://framework.solo.engineer/cozy-ui/blocks/village-hud/) and [Village Shop](https://framework.solo.engineer/cozy-ui/blocks/village-shop/) blocks.

## Install

```bash
npm install @0xtrou/cozy-ui
# Optional — only if you use @0xtrou/cozy-ui/spatial (3D / VR / AR):
npm install three @react-three/fiber @react-three/xr
```

```tsx
// once, in your root entry file (src/main.tsx, app/layout.tsx, pages/_app.tsx or app/root.tsx)
import "@0xtrou/cozy-ui/fonts.css";  // Nunito (optional)
import "@0xtrou/cozy-ui/styles.css"; // tokens, palettes, components, motion

import { Button, Card, CardTitle, CozySoundProvider, Toaster, TooltipProvider, toast } from "@0xtrou/cozy-ui";

export default function App() {
  return (
    <CozySoundProvider>
      <TooltipProvider>
        <Toaster />
        <Card>
          <CardTitle>Rice paddy</CardTitle>
          <Button variant="reward" onClick={() => toast.success("Harvested!")}>Harvest</Button>
        </Card>
      </TooltipProvider>
    </CozySoundProvider>
  );
}
```

Give the page the kit's background and type:

```css
body { background: var(--cz-page); color: var(--cz-text); font-family: var(--cz-font-family); }
```

**Using Tailwind CSS v4 already?** Import `@0xtrou/cozy-ui/cozy.css` instead of `styles.css` (it leaves out the precompiled utilities) and let Tailwind scan the package: `@source "../node_modules/@0xtrou/cozy-ui/dist";`.

**Prefer to own the code?** Copy the components directly from the zero-config shadcn GitHub Registry (`Cozy-UI-Framework/cozy-ui/<item>`) instead: see [Installation](https://framework.solo.engineer/cozy-ui/docs/installation/).

## Palettes

```html
<html data-palette="village">  <!-- village · meadow · lotus · river · lantern (dark) -->
```

With no attribute the page follows the system: Village in light mode, Lantern in dark mode. Put `data-palette` on any element to theme just that part. Three materials, set with `data-material` on the page or a section: Plastic is the default (no attribute), `data-material="glass"` is Liquid Glass and `data-material="paper"` is Paper.

## What's inside

Accordion, Alert, Avatar, Badge, Breadcrumb, Button, Calendar, Card, Checkbox, Data Table, Dialog, Dropdown Menu (with `DropdownMenuSearch`), Gauge, Input, Knob, Label, Pagination, Popover, Progress, Radio Group, Select, SelectionProvider, Separator, Sheet, Skeleton, Slider, StatusIndicator, Switch, Table, Tabs, Textarea, TimeSeriesChart, Toast (sonner), Toggle Group, Tooltip, CozySoundProvider, the full Game Kit (starting with `GameShell`), and `@0xtrou/cozy-ui/spatial` for 3D / VR / AR (`SpatialButton`, `SpatialGauge`, `SpatialLabel`, `SpatialPanel`), plus `cn`, `toast` and a set of glyphs. Design tokens: `@0xtrou/cozy-ui/tokens.json`.

Tree-shakable: each component is its own module, and 2D root imports pull zero Three.js or WebXR code. You can also import one directly: `import { Button } from "@0xtrou/cozy-ui/button"`.

Components are client components (`"use client"`), so they work in the Next.js App Router.

## License

MIT. Nunito is under the SIL Open Font License 1.1.
