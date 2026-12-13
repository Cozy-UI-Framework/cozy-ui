<p align="center">
  <a href="https://framework.solo.engineer/goozz-ui/">
    <img src="public/logo-badge.svg" alt="Goozz UI" height="88" />
  </a>
</p>

<p align="center"><b>Playful 2D, 3D, VR &amp; AR components for React and shadcn/ui.</b><br />
Chunky, toy-like React components you can press: a plastic face, a solid wall and a soft shadow,<br />
procedural Web Audio UI sound, five palettes, three materials (Plastic, Liquid Glass, Paper), a built-in Game Kit &amp; simulation controls,<br />
and <b>Goozz Spatial</b> (<code>@0xtrou/goozz-ui/spatial</code>) for WebGL, VR and AR scenes.<br />
Built on Radix UI, Tailwind CSS v4, React Three Fiber and WebXR.</p>

<p align="center">
  <a href="https://framework.solo.engineer/goozz-ui/"><img alt="Docs" src="https://img.shields.io/badge/docs-framework.solo.engineer%2Fgoozz--ui-C65A3A?style=flat-square" /></a>
  <a href="https://github.com/goozz-ui/goozz-ui/actions/workflows/pages.yml"><img alt="Deploy" src="https://img.shields.io/github/actions/workflow/status/goozz-ui/goozz-ui/pages.yml?branch=main&style=flat-square&label=deploy" /></a>
  <a href="https://www.npmjs.com/package/@0xtrou/goozz-ui"><img alt="npm" src="https://img.shields.io/npm/v/@0xtrou/goozz-ui?style=flat-square&color=C65A3A&label=npm" /></a>
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-4F7330?style=flat-square" /></a>
  <a href="https://github.com/goozz-ui/goozz-ui/stargazers"><img alt="GitHub stars" src="https://img.shields.io/github/stars/goozz-ui/goozz-ui?style=flat-square&color=E2A93A" /></a>
  <a href="https://ui.shadcn.com/docs/registry/github"><img alt="shadcn GitHub registry" src="https://img.shields.io/badge/shadcn-GitHub_Registry-3B2618?style=flat-square" /></a>
  <a href="https://framework.solo.engineer/goozz-ui/docs/spatial/"><img alt="3D VR AR Spatial" src="https://img.shields.io/badge/Spatial-3D_%C2%B7_VR_%C2%B7_AR-4F7330?style=flat-square" /></a>
  <a href="https://github.com/goozz-ui/awesome-goozz-ui"><img alt="Awesome Goozz UI" src="https://img.shields.io/badge/awesome-goozz--ui-E2A93A?style=flat-square" /></a>
  <img alt="React 19" src="https://img.shields.io/badge/React-19-2D6A92?style=flat-square" />
  <img alt="Tailwind CSS v4" src="https://img.shields.io/badge/Tailwind_CSS-v4-2D6A92?style=flat-square" />
</p>

<p align="center">
  <a href="https://www.producthunt.com/posts/cozy-ui?embed=true&utm_source=badge-featured&utm_medium=badge&utm_campaign=badge-cozy-ui" target="_blank"><img src="https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=1345855&theme=light" alt="Goozz UI on Product Hunt" width="250" height="54" /></a>
</p>

<p align="center">
  <a href="https://framework.solo.engineer/goozz-ui/"><img src=".github/readme/hero-2d-3d-vr-ar.jpg" alt="Goozz UI in Paper: a character screen in 2D, a world map in 3D, a panel in VR with Quest controllers and level-up cards placed in AR" width="820" /></a>
</p>

## Why Goozz UI

Game and simulation teams spend months on UI that players touch every second. Goozz UI ships it ready: screens that feel good to press, look hand-made, sound right, and run everywhere your product does.

- **One kit for 2D, 3D, VR and AR.** The same components render in a React page, on 3D boards in React Three Fiber, and in WebXR headsets with controller rays and AR placement. Design once, ship on every surface.
- **Works with three.js.** Drop Goozz controls into any three.js (r159+) scene built with React Three Fiber v9 and `@react-three/xr` v6. They are real meshes that share your camera, lights and depth.
- **A look players remember.** Three materials switch with one attribute: **Paper** (hand-drawn in coloured pencil), **Plastic** (chunky toys you can press) and **Liquid Glass**. Five palettes, every text pair WCAG AA.
- **The game screens are done.** Inventory, shop, skill tree, quests, maps, crafting, rewards and 20+ more take plain data and emit events. You keep your game logic, store and checkout.
- **It sounds like it looks.** Lofi UI sound synthesised in code for every material: no audio files to license or ship.
- **Fast to adopt.** Free and MIT. npm, the shadcn registry or plain CSS; an AI agent installs it in one prompt; an MCP server gives Claude, Cursor and Copilot the real docs.

**Who it is for:** casual and life-sim game studios, simulation and digital-twin teams, VR and AR product teams, and web apps that want a warmer, more playful brand.

<p align="center">
  <a href="https://framework.solo.engineer/goozz-ui/demos/pump-station/"><b>Try the 3D / VR / AR demo</b></a> ·
  <a href="https://framework.solo.engineer/goozz-ui/playground/"><b>Play the games</b></a> ·
  <a href="https://framework.solo.engineer/goozz-ui/"><b>Read the docs</b></a>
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

Prefer doing it by hand? `npm install @0xtrou/goozz-ui`, then import `@0xtrou/goozz-ui/fonts.css` and `@0xtrou/goozz-ui/styles.css` once. The shadcn registry and CSS-only paths: [Installation](https://framework.solo.engineer/goozz-ui/docs/installation/).

## See it in action

| [Tiny Farm](https://framework.solo.engineer/goozz-ui/demos/tiny-farm/) | [Memory Match](https://framework.solo.engineer/goozz-ui/demos/memory-match/) |
|---|---|
| [<img src=".github/readme/tiny-farm.png" alt="Tiny Farm: plots of rice ready to harvest" width="400" />](https://framework.solo.engineer/goozz-ui/demos/tiny-farm/) | [<img src=".github/readme/memory-match.png" alt="Memory Match: a grid of cards to flip" width="400" />](https://framework.solo.engineer/goozz-ui/demos/memory-match/) |
| Plant, wait, harvest, buy upgrades in a sheet, pick a reward when you level up. | Flip cards to find pairs; a dialog scores you with stars. |
| [**Bop the Mole**](https://framework.solo.engineer/goozz-ui/demos/bop-the-mole/) | [**Village HUD** (block)](https://framework.solo.engineer/goozz-ui/blocks/village-hud/) |
| [<img src=".github/readme/bop-the-mole.png" alt="Bop the Mole: holes with a timer bar" width="400" />](https://framework.solo.engineer/goozz-ui/demos/bop-the-mole/) | [<img src=".github/readme/village-hud.png" alt="Village HUD: resource chips over a village scene" width="400" />](https://framework.solo.engineer/goozz-ui/blocks/village-hud/) |
| 30-second rounds, three difficulties, a timer bar and a score dialog. | Resource chips, a floating harvest button and a level-up sheet. |

More in the [Playground](https://framework.solo.engineer/goozz-ui/playground/), including the [Pump Station](https://framework.solo.engineer/goozz-ui/demos/pump-station/) simulation in 3D, VR and AR, and community games in [awesome-goozz-ui](https://github.com/goozz-ui/awesome-goozz-ui).

## What is inside

<!-- spatial:count:start -->143<!-- spatial:count:end --> React components, each with live previews, code, props and accessibility notes on [the docs](https://framework.solo.engineer/goozz-ui/).

<details>
<summary><b>Every component, by group</b></summary>

| Group | Components |
|---|---|
| Forms | [Button](https://framework.solo.engineer/goozz-ui/docs/components/button/) · [Input](https://framework.solo.engineer/goozz-ui/docs/components/input/) · [Textarea](https://framework.solo.engineer/goozz-ui/docs/components/textarea/) · [Label](https://framework.solo.engineer/goozz-ui/docs/components/label/) · [Checkbox](https://framework.solo.engineer/goozz-ui/docs/components/checkbox/) · [Radio Group](https://framework.solo.engineer/goozz-ui/docs/components/radio-group/) · [Switch](https://framework.solo.engineer/goozz-ui/docs/components/switch/) · [Slider](https://framework.solo.engineer/goozz-ui/docs/components/slider/) · [Select](https://framework.solo.engineer/goozz-ui/docs/components/select/) · [Toggle Group](https://framework.solo.engineer/goozz-ui/docs/components/toggle-group/) · [Calendar](https://framework.solo.engineer/goozz-ui/docs/components/calendar/) |
| Simulation & controls | [Knob](https://framework.solo.engineer/goozz-ui/docs/components/knob/) · [Gauge](https://framework.solo.engineer/goozz-ui/docs/components/gauge/) · [Status Indicator](https://framework.solo.engineer/goozz-ui/docs/components/status-indicator/) · [Time Series Chart](https://framework.solo.engineer/goozz-ui/docs/components/time-series-chart/) |
| Layout | [Card](https://framework.solo.engineer/goozz-ui/docs/components/card/) · [Tabs](https://framework.solo.engineer/goozz-ui/docs/components/tabs/) · [Accordion](https://framework.solo.engineer/goozz-ui/docs/components/accordion/) · [Separator](https://framework.solo.engineer/goozz-ui/docs/components/separator/) |
| Overlays | [Dialog](https://framework.solo.engineer/goozz-ui/docs/components/dialog/) · [Sheet](https://framework.solo.engineer/goozz-ui/docs/components/sheet/) · [Popover](https://framework.solo.engineer/goozz-ui/docs/components/popover/) · [Dropdown Menu](https://framework.solo.engineer/goozz-ui/docs/components/dropdown-menu/) · [Tooltip](https://framework.solo.engineer/goozz-ui/docs/components/tooltip/) |
| Feedback | [Alert](https://framework.solo.engineer/goozz-ui/docs/components/alert/) · [Toast](https://framework.solo.engineer/goozz-ui/docs/components/toast/) · [Progress](https://framework.solo.engineer/goozz-ui/docs/components/progress/) · [Skeleton](https://framework.solo.engineer/goozz-ui/docs/components/skeleton/) |
| Data display | [Table](https://framework.solo.engineer/goozz-ui/docs/components/table/) · [Data Table](https://framework.solo.engineer/goozz-ui/docs/components/data-table/) · [Badge](https://framework.solo.engineer/goozz-ui/docs/components/badge/) · [Avatar](https://framework.solo.engineer/goozz-ui/docs/components/avatar/) |
| Game Kit | [Game Shell](https://framework.solo.engineer/goozz-ui/docs/components/game-shell/) · [Inventory](https://framework.solo.engineer/goozz-ui/docs/components/inventory/) · [Item Info](https://framework.solo.engineer/goozz-ui/docs/components/item-info/) · [Item Card](https://framework.solo.engineer/goozz-ui/docs/components/item-card/) · [Gallery](https://framework.solo.engineer/goozz-ui/docs/components/gallery/) · [Character Info](https://framework.solo.engineer/goozz-ui/docs/components/character-info/) · [Perk Picker](https://framework.solo.engineer/goozz-ui/docs/components/perk-picker/) · [Skill Tree](https://framework.solo.engineer/goozz-ui/docs/components/skill-tree/) · [Buff Bar](https://framework.solo.engineer/goozz-ui/docs/components/buff-bar/) · [Quest Log](https://framework.solo.engineer/goozz-ui/docs/components/quest-log/) · [Achievements](https://framework.solo.engineer/goozz-ui/docs/components/achievements/) · [Daily Reward](https://framework.solo.engineer/goozz-ui/docs/components/daily-reward/) · [Game Map](https://framework.solo.engineer/goozz-ui/docs/components/game-map/) · [Plot Grid](https://framework.solo.engineer/goozz-ui/docs/components/plot-grid/) · [Growth Timer](https://framework.solo.engineer/goozz-ui/docs/components/growth-timer/) · [Day Clock](https://framework.solo.engineer/goozz-ui/docs/components/day-clock/) · [Dialogue Box](https://framework.solo.engineer/goozz-ui/docs/components/dialogue-box/) · [Reward Reveal](https://framework.solo.engineer/goozz-ui/docs/components/reward-reveal/) · [Game Menu](https://framework.solo.engineer/goozz-ui/docs/components/game-menu/) · [Currency Bar](https://framework.solo.engineer/goozz-ui/docs/components/currency-bar/) · [Shop](https://framework.solo.engineer/goozz-ui/docs/components/shop/) · [Purchase Dialog](https://framework.solo.engineer/goozz-ui/docs/components/purchase-dialog/) · [Crafting](https://framework.solo.engineer/goozz-ui/docs/components/crafting/) · [Order Board](https://framework.solo.engineer/goozz-ui/docs/components/order-board/) · [Leaderboard](https://framework.solo.engineer/goozz-ui/docs/components/leaderboard/) |
| Spatial (3D / VR / AR) | <!-- spatial:links:start -->[Goozz Spatial](https://framework.solo.engineer/goozz-ui/docs/spatial/) · [Spatial Button](https://framework.solo.engineer/goozz-ui/docs/components/spatial-button/) · [Spatial Label](https://framework.solo.engineer/goozz-ui/docs/components/spatial-label/) · [Spatial Panel](https://framework.solo.engineer/goozz-ui/docs/components/spatial-panel/) · [Spatial Gauge](https://framework.solo.engineer/goozz-ui/docs/components/spatial-gauge/) · [Spatial Checkbox](https://framework.solo.engineer/goozz-ui/docs/components/spatial-checkbox/) · [Spatial Switch](https://framework.solo.engineer/goozz-ui/docs/components/spatial-switch/) · [Spatial Radio Group](https://framework.solo.engineer/goozz-ui/docs/components/spatial-radio-group/) · [Spatial Toggle Group](https://framework.solo.engineer/goozz-ui/docs/components/spatial-toggle-group/) · [65 more](https://framework.solo.engineer/goozz-ui/docs/spatial/)<!-- spatial:links:end --> |
| Navigation & Audio | [Breadcrumb](https://framework.solo.engineer/goozz-ui/docs/components/breadcrumb/) · [Pagination](https://framework.solo.engineer/goozz-ui/docs/components/pagination/) · [UI Sound](https://framework.solo.engineer/goozz-ui/docs/sound/) (`GoozzSoundProvider`) |

</details>

<details>
<summary><b>The Game Kit: ready-made game screens</b></summary>

They take plain data, emit events and keep no game rules, so they fit React state, a store, a server or an ECS. [Game Kit guide](https://framework.solo.engineer/goozz-ui/docs/game-ui/)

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

</details>

<details>
<summary><b>Goozz Spatial: the kit in 3D, VR and AR</b></summary>

`@0xtrou/goozz-ui/spatial` mounts Goozz controls on objects in React Three Fiber scenes and WebXR sessions, with the same tokens as 2D; 2D apps stay free of Three.js. Compatible with three.js r159+ through React Three Fiber v9 and `@react-three/xr` v6 (all optional peer dependencies). One input model: mouse and touch orbit, VR controller rays, AR placement, and a keyboard and screen-reader mirror. [Goozz Spatial docs](https://framework.solo.engineer/goozz-ui/docs/spatial/)

<!-- spatial:components:start -->

| Group | Components |
| --- | --- |
| Core | `SpatialButton` · `SpatialLabel` · `SpatialPanel` · `SpatialGauge` |
| Forms | `SpatialCheckbox` · `SpatialSwitch` · `SpatialRadioGroup` · `SpatialToggleGroup` · `SpatialSlider` · `SpatialInput` · `SpatialTextarea` · `SpatialCalendar` · `SpatialSelect` |
| Simulation & controls | `SpatialKnob` · `SpatialTimeSeriesChart` · `SpatialStatusIndicator` |
| Layout | `SpatialAccordion` · `SpatialSeparator` |
| Overlays | `SpatialDialog` · `SpatialSheet` · `SpatialPopover` · `SpatialTooltip` · `SpatialDropdownMenu` |
| Feedback | `SpatialAlert` · `SpatialProgress` · `SpatialSkeleton` · `SpatialToaster` |
| Data display | `SpatialTable` · `SpatialDataTable` · `SpatialBadge` · `SpatialAvatar` |
| Navigation | `SpatialBreadcrumb` · `SpatialPagination` · `SpatialTabs` |
| Motion & video | `SpatialDisplayText` · `SpatialGoozzFrame` |
| Game kit | `SpatialGameMap` · `SpatialItemInfo` · `SpatialCharacterInfo` · `SpatialPerkPicker` · `SpatialSkillTree` · `SpatialBuffBar` · `SpatialInventory` · `SpatialItemCard` · `SpatialGallery` · `SpatialQuestLog` · `SpatialAchievements` · `SpatialDailyReward` · `SpatialPlotGrid` · `SpatialGrowthTimer` · `SpatialDayClock` · `SpatialSeasonCalendar` · `SpatialGameShell` · `SpatialDialogueBox` · `SpatialRewardReveal` · `SpatialGameMenu` · `SpatialGameMoments` · `SpatialCutIn` · `SpatialSkillCharge` · `SpatialVictoryBanner` · `SpatialComboCounter` · `SpatialScoreboard` · `SpatialCharacterPortrait` · `SpatialSpeedLines` · `SpatialScreenFlash` · `SpatialCurrencyBar` · `SpatialShop` · `SpatialPurchaseDialog` · `SpatialCrafting` · `SpatialOrderBoard` · `SpatialLeaderboard` |
| Props & camera | `SpatialTree` · `SpatialCameraPath` |

<!-- spatial:components:end -->

</details>

## Work with us

Need Goozz UI in your own colours, type and material, or components your product needs? DM [@_solo_engineer on X](https://x.com/_solo_engineer).

Bug reports, ideas and pull requests are welcome: [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE). Goozz Paper is under the SIL Open Font License 1.1, see [Third-party notices](THIRD_PARTY_NOTICES.md).
