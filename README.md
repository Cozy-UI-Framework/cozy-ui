<p align="center">
  <a href="https://framework.solo.engineer/cozy-ui/">
    <img src="public/logo-badge.svg" alt="Cozy UI" height="88" />
  </a>
</p>

<p align="center"><b>Cozy 2D, 3D, VR &amp; AR components for React and shadcn/ui.</b><br />
Chunky, toy-like React components you can press: a plastic face, a solid wall and a soft shadow,<br />
procedural Web Audio UI sound, five palettes, three materials (Plastic, Liquid Glass, Paper), a built-in Game Kit &amp; simulation controls,<br />
and <b>Cozy Spatial</b> (<code>@0xtrou/cozy-ui/spatial</code>) for WebGL, VR and AR scenes.<br />
Built on Radix UI, Tailwind CSS v4, React Three Fiber and WebXR.</p>

<p align="center">
  <a href="https://framework.solo.engineer/cozy-ui/"><img alt="Docs" src="https://img.shields.io/badge/docs-framework.solo.engineer%2Fcozy--ui-C65A3A?style=flat-square" /></a>
  <a href="https://github.com/Cozy-UI-Framework/cozy-ui/actions/workflows/pages.yml"><img alt="Deploy" src="https://img.shields.io/github/actions/workflow/status/Cozy-UI-Framework/cozy-ui/pages.yml?branch=main&style=flat-square&label=deploy" /></a>
  <a href="https://www.npmjs.com/package/@0xtrou/cozy-ui"><img alt="npm" src="https://img.shields.io/npm/v/@0xtrou/cozy-ui?style=flat-square&color=C65A3A&label=npm" /></a>
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-4F7330?style=flat-square" /></a>
  <a href="https://github.com/Cozy-UI-Framework/cozy-ui/stargazers"><img alt="GitHub stars" src="https://img.shields.io/github/stars/Cozy-UI-Framework/cozy-ui?style=flat-square&color=E2A93A" /></a>
  <a href="https://ui.shadcn.com/docs/registry/github"><img alt="shadcn GitHub registry" src="https://img.shields.io/badge/shadcn-GitHub_Registry-3B2618?style=flat-square" /></a>
  <a href="https://framework.solo.engineer/cozy-ui/docs/spatial/"><img alt="3D VR AR Spatial" src="https://img.shields.io/badge/Spatial-3D_%C2%B7_VR_%C2%B7_AR-4F7330?style=flat-square" /></a>
  <a href="https://github.com/Cozy-UI-Framework/awesome-cozy-ui"><img alt="Awesome Cozy UI" src="https://img.shields.io/badge/awesome-cozy--ui-E2A93A?style=flat-square" /></a>
  <img alt="React 19" src="https://img.shields.io/badge/React-19-2D6A92?style=flat-square" />
  <img alt="Tailwind CSS v4" src="https://img.shields.io/badge/Tailwind_CSS-v4-2D6A92?style=flat-square" />
</p>

<p align="center">
  <a href="https://www.producthunt.com/posts/cozy-ui?embed=true&utm_source=badge-featured&utm_medium=badge&utm_campaign=badge-cozy-ui" target="_blank"><img src="https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=1345855&theme=light" alt="Cozy UI on Product Hunt" width="250" height="54" /></a>
</p>


<!-- Trendshift: once the repo is listed on https://trendshift.io, replace REPO_ID and uncomment.
<p align="center">
  <a href="https://trendshift.io/repositories/REPO_ID" target="_blank"><img src="https://trendshift.io/api/badge/repositories/REPO_ID" alt="0xtrou/cozy-ui | Trendshift" width="250" height="55" /></a>
</p>
-->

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

<p align="center">
  <a href="https://framework.solo.engineer/cozy-ui/"><img src="public/og.png" alt="Cozy UI buttons, switch, badges, progress bar and a card" width="820" /></a>
</p>

**Contents:** [Cozy Spatial (3D / VR / AR)](#cozy-spatial-3d-vr--ar) · [Game Kit](#built-in-game-kit) · [Install](#install) · [Guide](#guide) · [Playground](#playground-games-simulations--blocks) · [Components](#components) · [Awesome Cozy UI](https://github.com/Cozy-UI-Framework/awesome-cozy-ui) · [Contributing](#contributing) · [License](#license)

## Cozy Spatial (3D, VR & AR)

Mount tactile Cozy controls directly onto objects inside your WebGL, VR and AR scenes with **`@0xtrou/cozy-ui/spatial`** (React Three Fiber + WebXR) — sharing the exact same system version and design tokens while keeping 2D apps completely free of Three.js.

- **Components:** `SpatialButton` (physical local `-Z` press), `SpatialGauge` (beveled 3D dial with spring needle & threshold zones), `SpatialLabel` (high-DPI camera/fixed anchor with real depth occlusion), `SpatialPanel` (sculpted 3D board with embedded buttons), and the rest of the kit with real depth: <!-- spatial:components:start -->Forms: `SpatialCheckbox`, `SpatialSwitch`, `SpatialRadioGroup`, `SpatialToggleGroup`, `SpatialSlider`, `SpatialInput`, `SpatialTextarea`, `SpatialCalendar`, `SpatialSelect` · Simulation & controls: `SpatialKnob`, `SpatialTimeSeriesChart`, `SpatialStatusIndicator` · Layout: `SpatialAccordion`, `SpatialSeparator` · Overlays: `SpatialDialog`, `SpatialSheet`, `SpatialPopover`, `SpatialTooltip`, `SpatialDropdownMenu` · Feedback: `SpatialAlert`, `SpatialProgress`, `SpatialSkeleton`, `SpatialToaster` · Data display: `SpatialTable`, `SpatialDataTable`, `SpatialBadge`, `SpatialAvatar` · Navigation: `SpatialBreadcrumb`, `SpatialPagination`, `SpatialTabs` · Motion & video: `SpatialDisplayText`, `SpatialCozyFrame` · Game kit: `SpatialGameMap`, `SpatialItemInfo`, `SpatialCharacterInfo`, `SpatialPerkPicker`, `SpatialSkillTree`, `SpatialBuffBar`, `SpatialInventory`, `SpatialItemCard`, `SpatialGallery`, `SpatialQuestLog`, `SpatialAchievements`, `SpatialDailyReward`, `SpatialPlotGrid`, `SpatialGrowthTimer`, `SpatialDayClock`, `SpatialSeasonCalendar`, `SpatialGameShell`, `SpatialDialogueBox`, `SpatialRewardReveal`, `SpatialGameMenu`, `SpatialGameMoments`, `SpatialCutIn`, `SpatialSkillCharge`, `SpatialVictoryBanner`, `SpatialComboCounter`, `SpatialScoreboard`, `SpatialCharacterPortrait`, `SpatialSpeedLines`, `SpatialScreenFlash`, `SpatialCurrencyBar`, `SpatialShop`, `SpatialPurchaseDialog`, `SpatialCrafting`, `SpatialOrderBoard`, `SpatialLeaderboard` · Props & camera: `SpatialTree`, `SpatialCameraPath`<!-- spatial:components:end -->.
- **One input model across 3D, VR & AR:** mouse/touch `OrbitControls`, WebXR VR controller rays, AR placement reticle (`SpatialArPlacementRig`), and a synchronized keyboard/screen-reader DOM mirror (`SpatialA11yMirror`).
- **Live Playground:** [Pump Station (3D / VR / AR)](https://framework.solo.engineer/cozy-ui/demos/pump-station/) · [Cozy Spatial docs](https://framework.solo.engineer/cozy-ui/docs/spatial/)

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

One unified install flow for Core UI, the Game Kit, simulation controls, procedural Web Audio UI sound, and Cozy Spatial (3D / VR / AR). Full guide: [Installation](https://framework.solo.engineer/cozy-ui/docs/installation/).

**npm package**: React 18 or 19, no Tailwind needed.

```bash
npm install @0xtrou/cozy-ui
# Optional — only if you use @0xtrou/cozy-ui/spatial (3D / VR / AR):
npm install three @react-three/fiber @react-three/xr
```

Import the styles once, in your root entry file (Vite: `src/main.tsx`; Next.js App Router: `app/layout.tsx`; Pages Router: `pages/_app.tsx`; Remix / React Router: `app/root.tsx`):

```tsx
import "@0xtrou/cozy-ui/fonts.css";  // Nunito
import "@0xtrou/cozy-ui/styles.css"; // tokens, palettes, components, motion
// Already on Tailwind CSS v4? Import "@0xtrou/cozy-ui/cozy.css" instead of styles.css.

import { Button, CozySoundProvider, GameShell, Knob } from "@0xtrou/cozy-ui";
import { SpatialButton, SpatialGauge } from "@0xtrou/cozy-ui/spatial"; // optional 3D / VR / AR
```

Using `toast`? Mount `<Toaster />` once at the root. Using `Tooltip`? Wrap the app in `<TooltipProvider>`. Want tactile UI sound? Wrap with `<CozySoundProvider>`. All come from `@0xtrou/cozy-ui`.

**shadcn GitHub Registry** (zero config — no `components.json` registries entry needed): copies source into your repo so you own and edit every file. Needs shadcn/ui with Tailwind CSS v4.

```bash
# Core UI + font
npx shadcn@latest add Cozy-UI-Framework/cozy-ui/cozy-theme Cozy-UI-Framework/cozy-ui/button Cozy-UI-Framework/cozy-ui/card
npm install @fontsource/nunito

# Game Kit, simulation controls, UI sound & Cozy Spatial (3D / VR / AR)
npx shadcn@latest add Cozy-UI-Framework/cozy-ui/game-shell Cozy-UI-Framework/cozy-ui/knob Cozy-UI-Framework/cozy-ui/gauge Cozy-UI-Framework/cozy-ui/sound
npx shadcn@latest add Cozy-UI-Framework/cozy-ui/spatial-button Cozy-UI-Framework/cozy-ui/spatial-gauge Cozy-UI-Framework/cozy-ui/spatial-label Cozy-UI-Framework/cozy-ui/spatial-panel
```

In your global CSS file (for example `app/globals.css`), after the shadcn variables (`cozy-theme` writes `styles/cozy.css`):

```css
@import "@fontsource/nunito/400.css";
@import "@fontsource/nunito/200.css";
@import "./styles/cozy.css";
```

**CSS only**: Vue, Svelte or plain HTML. You get the look and motion; behaviour is yours.

```html
<link rel="stylesheet" href="https://unpkg.com/@0xtrou/cozy-ui/dist/fonts.css" />
<link rel="stylesheet" href="https://unpkg.com/@0xtrou/cozy-ui/dist/cozy.css" />
<button class="cz-button cz-button--reward">Harvest</button>
```

Every path: give the page the kit's background and type with `body { background: var(--cz-page); color: var(--cz-text); font-family: var(--cz-font-family); }`.

Full steps for each: [Installation](https://framework.solo.engineer/cozy-ui/docs/installation/). Each docs page also has a Markdown version for agents: add `.md` to the path, for example [`docs/components/button.md`](https://framework.solo.engineer/cozy-ui/docs/components/button.md).

## Guide

**Match your brand with a palette.** Five palettes share one set of colour roles; every text pair passes WCAG AA. Set it on the page or any section:

```html
<html data-palette="meadow">   <!-- village · meadow · lotus · river · lantern (dark) -->
```

No attribute: Village by day, Lantern at night (follows the system). [Palettes](https://framework.solo.engineer/cozy-ui/docs/palettes/)

**Build 2D, 3D, VR & AR game and simulation UI.** Pair 2D HUD screens (`GameShell`, `Inventory`, `ItemCard`, `GameMap`, `Shop`, `SkillTree`), simulation controls (`Knob`, `Gauge`, `StatusIndicator`, `TimeSeriesChart`, `SelectionProvider`) and procedural Web Audio sound (`CozySoundProvider`) with in-world 3D controls from [`@0xtrou/cozy-ui/spatial`](https://framework.solo.engineer/cozy-ui/docs/spatial/). Start with the [Game Kit guide](https://framework.solo.engineer/cozy-ui/docs/game-ui/), [UI Sound](https://framework.solo.engineer/cozy-ui/docs/sound/) and the [Pump Station (3D / VR / AR) Playground](https://framework.solo.engineer/cozy-ui/demos/pump-station/).

**Paper, the coloured-pencil look.** Add `data-material="paper"` to the page or a section for a pencil sketch in CSS alone. For the drawn-on effect, paint it with the opt-in painter from `@0xtrou/cozy-ui/paper`. Motion is off by default (everything is drawn at once); opt in with `initPaperPencil(document, { motion: "draw" | "cartoon" })`, or per area with `data-pp-motion`. [Materials](https://framework.solo.engineer/cozy-ui/docs/materials/)

```tsx
import "@0xtrou/cozy-ui/paper.css";   // with styles.css; cozy.css already includes Paper
import { usePaperPencil } from "@0xtrou/cozy-ui/paper";

function App() {
  usePaperPencil();   // paints every component under data-material="paper"
  return <main data-material="paper">…</main>;
}
```

**Go Liquid Glass.** Add `data-material="glass"` to the page or a section. Following Apple's guidance, the layer that floats over content (buttons, tabs, toggles, menus, dialogs, sheets) turns into clear glass capsules and boards, while cards and inputs keep the cozy plastic. Text passes WCAG AA in every palette, and glass turns solid under `prefers-reduced-transparency`. [Materials](https://framework.solo.engineer/cozy-ui/docs/materials/)

**Keep bundles small.** Each component is its own ES module, so you ship only what you import. A Button-only app adds about 11 KB gzip. Import one directly if you like: `import { Button } from "@0xtrou/cozy-ui/button"`.

**Already on Tailwind CSS v4?** Import `@0xtrou/cozy-ui/cozy.css` instead of `styles.css` so utilities are not shipped twice.

**Respect motion settings.** Presses squash, sheets slide, rewards bounce (80–360 ms), all off under `prefers-reduced-motion`. Add motion to your own elements with `cz-motion-*` classes. [Motion](https://framework.solo.engineer/cozy-ui/docs/motion/)

**Hand off to design.** `@0xtrou/cozy-ui/tokens.json` holds radius, depth, shadows, spacing, type, motion and palettes; CSS variables are `--cz-*`. [Tokens](https://framework.solo.engineer/cozy-ui/docs/tokens/)

**Let your AI assistant write it right.** The MCP server gives Claude, Cursor or VS Code the real docs, props and install commands:

```bash
claude mcp add cozy-ui -- npx -y @0xtrou/cozy-ui-mcp
```

Other clients (Cursor, VS Code, Claude Desktop): `"cozy-ui": { "command": "npx", "args": ["-y", "@0xtrou/cozy-ui-mcp"] }` under `mcpServers`. Also works with [mcpfs](https://github.com/openai/mcpfs). Plain text: [`llms.txt`](https://framework.solo.engineer/cozy-ui/llms.txt) and [`llms-full.txt`](https://framework.solo.engineer/cozy-ui/llms-full.txt). [MCP server](https://framework.solo.engineer/cozy-ui/docs/mcp/)

[![0xtrou/cozy-ui MCP server](https://glama.ai/mcp/servers/0xtrou/cozy-ui/badges/score.svg)](https://glama.ai/mcp/servers/0xtrou/cozy-ui)

Try it before installing: the [Glama listing](https://glama.ai/mcp/servers/0xtrou/cozy-ui) shows the server's tools and quality score, and you can call them online with the [MCP Inspector](https://glama.ai/mcp/inspector).

**Use the same look in a Unity game.** Tokens become USS variables; class names stay. [Unity UI Toolkit](https://framework.solo.engineer/cozy-ui/docs/unity/)

## Examples

**A reward button with a toast**

```tsx
import { Button, Toaster, toast } from "@0xtrou/cozy-ui";

export function Harvest() {
  return (
    <>
      <Toaster />
      <Button variant="reward" onClick={() => toast.success("Harvested!", { description: "+14 coins" })}>Harvest</Button>
    </>
  );
}
```

**A card with progress**

```tsx
import { Card, CardHeader, CardTitle, CardDescription, CardContent, Progress } from "@0xtrou/cozy-ui";

export function Field() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Rice field</CardTitle>
        <CardDescription>Ready in 2 minutes</CardDescription>
      </CardHeader>
      <CardContent><Progress value={70} tone="success" aria-label="Growth" /></CardContent>
    </Card>
  );
}
```

**A confirm dialog**

```tsx
import { Button, Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@0xtrou/cozy-ui";

export function RemoveCoop() {
  return (
    <Dialog>
      <DialogTrigger asChild><Button variant="destructive">Remove coop</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Remove the chicken coop?</DialogTitle>
          <DialogDescription>The plot becomes empty again.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild><Button variant="secondary">Keep it</Button></DialogClose>
          <DialogClose asChild><Button variant="destructive">Remove</Button></DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
```

**A data table** with sort, search, filters, selection and paging: [Data Table](https://framework.solo.engineer/cozy-ui/docs/components/data-table/).

### Playground: games, simulations & blocks

Play them in the browser — including fullscreen mode and live source — in the [Cozy UI Playground](https://framework.solo.engineer/cozy-ui/playground/), or explore community open-source games in [awesome-cozy-ui](https://github.com/Cozy-UI-Framework/awesome-cozy-ui).

- **[Pump Station (3D / VR / AR)](https://framework.solo.engineer/cozy-ui/demos/pump-station/)** — Interactive 3D simulation with `SpatialButton`, `SpatialGauge`, `SpatialLabel`, `SpatialPanel`, synced 2D/3D selection, `TimeSeriesChart`, `CozySoundProvider`, real occlusion, and Desktop 3D / VR / AR modes.

| [Tiny Farm](https://framework.solo.engineer/cozy-ui/demos/tiny-farm/) | [Memory Match](https://framework.solo.engineer/cozy-ui/demos/memory-match/) |
|---|---|
| [<img src=".github/readme/tiny-farm.png" alt="Tiny Farm: plots of rice ready to harvest" width="400" />](https://framework.solo.engineer/cozy-ui/demos/tiny-farm/) | [<img src=".github/readme/memory-match.png" alt="Memory Match: a grid of cards to flip" width="400" />](https://framework.solo.engineer/cozy-ui/demos/memory-match/) |
| Plant, wait, harvest, buy upgrades in a sheet, pick a reward when you level up. | Flip cards to find pairs; a dialog scores you with stars. |
| [**Bop the Mole**](https://framework.solo.engineer/cozy-ui/demos/bop-the-mole/) | [**Village HUD** (block)](https://framework.solo.engineer/cozy-ui/blocks/village-hud/) |
| [<img src=".github/readme/bop-the-mole.png" alt="Bop the Mole: holes with a timer bar" width="400" />](https://framework.solo.engineer/cozy-ui/demos/bop-the-mole/) | [<img src=".github/readme/village-hud.png" alt="Village HUD: resource chips over a village scene" width="400" />](https://framework.solo.engineer/cozy-ui/blocks/village-hud/) |
| 30-second rounds, three difficulties, a timer bar and a score dialog. | Resource chips, a floating harvest button and a level-up sheet. |

## Components

<!-- spatial:count:start -->143<!-- spatial:count:end --> React components across 2D core UI, Game Kit, simulation controls, and Cozy Spatial (3D / VR / AR on React Three Fiber + WebXR), plus procedural Web Audio UI sound. Each page has live previews, code, props and source.

| Group | Components |
|---|---|
| Forms | [Button](https://framework.solo.engineer/cozy-ui/docs/components/button/) · [Input](https://framework.solo.engineer/cozy-ui/docs/components/input/) · [Textarea](https://framework.solo.engineer/cozy-ui/docs/components/textarea/) · [Label](https://framework.solo.engineer/cozy-ui/docs/components/label/) · [Checkbox](https://framework.solo.engineer/cozy-ui/docs/components/checkbox/) · [Radio Group](https://framework.solo.engineer/cozy-ui/docs/components/radio-group/) · [Switch](https://framework.solo.engineer/cozy-ui/docs/components/switch/) · [Slider](https://framework.solo.engineer/cozy-ui/docs/components/slider/) · [Select](https://framework.solo.engineer/cozy-ui/docs/components/select/) · [Toggle Group](https://framework.solo.engineer/cozy-ui/docs/components/toggle-group/) · [Calendar](https://framework.solo.engineer/cozy-ui/docs/components/calendar/) |
| Simulation & controls | [Knob](https://framework.solo.engineer/cozy-ui/docs/components/knob/) · [Gauge](https://framework.solo.engineer/cozy-ui/docs/components/gauge/) · [Status Indicator](https://framework.solo.engineer/cozy-ui/docs/components/status-indicator/) · [Time Series Chart](https://framework.solo.engineer/cozy-ui/docs/components/time-series-chart/) |
| Layout | [Card](https://framework.solo.engineer/cozy-ui/docs/components/card/) · [Tabs](https://framework.solo.engineer/cozy-ui/docs/components/tabs/) · [Accordion](https://framework.solo.engineer/cozy-ui/docs/components/accordion/) · [Separator](https://framework.solo.engineer/cozy-ui/docs/components/separator/) |
| Overlays | [Dialog](https://framework.solo.engineer/cozy-ui/docs/components/dialog/) · [Sheet](https://framework.solo.engineer/cozy-ui/docs/components/sheet/) · [Popover](https://framework.solo.engineer/cozy-ui/docs/components/popover/) · [Dropdown Menu](https://framework.solo.engineer/cozy-ui/docs/components/dropdown-menu/) · [Tooltip](https://framework.solo.engineer/cozy-ui/docs/components/tooltip/) |
| Feedback | [Alert](https://framework.solo.engineer/cozy-ui/docs/components/alert/) · [Toast](https://framework.solo.engineer/cozy-ui/docs/components/toast/) · [Progress](https://framework.solo.engineer/cozy-ui/docs/components/progress/) · [Skeleton](https://framework.solo.engineer/cozy-ui/docs/components/skeleton/) |
| Data display | [Table](https://framework.solo.engineer/cozy-ui/docs/components/table/) · [Data Table](https://framework.solo.engineer/cozy-ui/docs/components/data-table/) · [Badge](https://framework.solo.engineer/cozy-ui/docs/components/badge/) · [Avatar](https://framework.solo.engineer/cozy-ui/docs/components/avatar/) |
| Game Kit | [Game Shell](https://framework.solo.engineer/cozy-ui/docs/components/game-shell/) · [Inventory](https://framework.solo.engineer/cozy-ui/docs/components/inventory/) · [Item Info](https://framework.solo.engineer/cozy-ui/docs/components/item-info/) · [Item Card](https://framework.solo.engineer/cozy-ui/docs/components/item-card/) · [Gallery](https://framework.solo.engineer/cozy-ui/docs/components/gallery/) · [Character Info](https://framework.solo.engineer/cozy-ui/docs/components/character-info/) · [Perk Picker](https://framework.solo.engineer/cozy-ui/docs/components/perk-picker/) · [Skill Tree](https://framework.solo.engineer/cozy-ui/docs/components/skill-tree/) · [Buff Bar](https://framework.solo.engineer/cozy-ui/docs/components/buff-bar/) · [Quest Log](https://framework.solo.engineer/cozy-ui/docs/components/quest-log/) · [Achievements](https://framework.solo.engineer/cozy-ui/docs/components/achievements/) · [Daily Reward](https://framework.solo.engineer/cozy-ui/docs/components/daily-reward/) · [Game Map](https://framework.solo.engineer/cozy-ui/docs/components/game-map/) · [Plot Grid](https://framework.solo.engineer/cozy-ui/docs/components/plot-grid/) · [Growth Timer](https://framework.solo.engineer/cozy-ui/docs/components/growth-timer/) · [Day Clock](https://framework.solo.engineer/cozy-ui/docs/components/day-clock/) · [Dialogue Box](https://framework.solo.engineer/cozy-ui/docs/components/dialogue-box/) · [Reward Reveal](https://framework.solo.engineer/cozy-ui/docs/components/reward-reveal/) · [Game Menu](https://framework.solo.engineer/cozy-ui/docs/components/game-menu/) · [Currency Bar](https://framework.solo.engineer/cozy-ui/docs/components/currency-bar/) · [Shop](https://framework.solo.engineer/cozy-ui/docs/components/shop/) · [Purchase Dialog](https://framework.solo.engineer/cozy-ui/docs/components/purchase-dialog/) · [Crafting](https://framework.solo.engineer/cozy-ui/docs/components/crafting/) · [Order Board](https://framework.solo.engineer/cozy-ui/docs/components/order-board/) · [Leaderboard](https://framework.solo.engineer/cozy-ui/docs/components/leaderboard/) |
| Spatial (3D / VR / AR) | <!-- spatial:links:start -->[Cozy Spatial](https://framework.solo.engineer/cozy-ui/docs/spatial/) · [Spatial Button](https://framework.solo.engineer/cozy-ui/docs/components/spatial-button/) · [Spatial Label](https://framework.solo.engineer/cozy-ui/docs/components/spatial-label/) · [Spatial Panel](https://framework.solo.engineer/cozy-ui/docs/components/spatial-panel/) · [Spatial Gauge](https://framework.solo.engineer/cozy-ui/docs/components/spatial-gauge/) · [Spatial Checkbox](https://framework.solo.engineer/cozy-ui/docs/components/spatial-checkbox/) · [Spatial Switch](https://framework.solo.engineer/cozy-ui/docs/components/spatial-switch/) · [Spatial Radio Group](https://framework.solo.engineer/cozy-ui/docs/components/spatial-radio-group/) · [Spatial Toggle Group](https://framework.solo.engineer/cozy-ui/docs/components/spatial-toggle-group/) · [65 more](https://framework.solo.engineer/cozy-ui/docs/spatial/)<!-- spatial:links:end --> |
| Navigation & Audio | [Breadcrumb](https://framework.solo.engineer/cozy-ui/docs/components/breadcrumb/) · [Pagination](https://framework.solo.engineer/cozy-ui/docs/components/pagination/) · [UI Sound](https://framework.solo.engineer/cozy-ui/docs/sound/) (`CozySoundProvider`) |

## Customize it for your brand

Need Cozy UI in your own colours, type and material, or components your product needs? DM [@_solo_engineer on X](https://x.com/_solo_engineer).

## Contributing

Bug reports, component ideas and pull requests are welcome. Setup, project layout, component rules and releases: [CONTRIBUTING.md](CONTRIBUTING.md).

The docs site is built by `.github/workflows/pages.yml` and published to GitHub Pages (`gh-pages` branch, https://cozy-ui-framework.github.io/cozy-ui/). It is served at https://framework.solo.engineer/cozy-ui/ through a Vercel rewrite in the `solo-framework` project (github.com/0xtrou/solo.engineer). Nothing deploys on push: after merging to `main`, deploy by hand with `npm run deploy` (or `gh api -X POST repos/Cozy-UI-Framework/cozy-ui/actions/workflows/pages.yml/dispatches -f ref=main`) and verify with `npm run deploy:check`. Everything is declared in `deploy/production.json`.

The docs have a public stats API at `/cozy-ui/api/` (one business metric per endpoint; the homepage Community Quest reads `/cozy-ui/api/stats`), a Cloudflare Worker (`workers/site-stats`, cached 10 minutes at the edge) that queries PostHog with a read-only key. It deploys separately with `npx wrangler deploy -c workers/site-stats/wrangler.toml`; see [workers/site-stats/README.md](workers/site-stats/README.md). Without it the page shows the snapshot taken at build.

## License

[MIT](LICENSE). Nunito is under the SIL Open Font License 1.1, see [Third-party notices](THIRD_PARTY_NOTICES.md).
