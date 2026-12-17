<p align="center">
  <a href="https://www.goozz.io/">
    <img src="public/logo-badge.svg" alt="Goozz UI" height="88" />
  </a>
</p>

<p align="center"><b>Playful 2D, 3D, VR &amp; AR components for React and shadcn/ui.</b><br />
Chunky, toy-like React components you can press: a plastic face, a solid wall and a soft shadow,<br />
procedural Web Audio UI sound, five palettes, four materials (Plastic, Liquid Glass, Paper, Business), a built-in Game Kit &amp; simulation controls,<br />
and <b>Goozz Spatial</b> (<code>@goozz-ui/ui/spatial</code>) for WebGL, VR and AR scenes.<br />
Built on Radix UI, React Three Fiber and WebXR. Works with or without Tailwind CSS.</p>

<p align="center">
  <a href="https://www.goozz.io/"><img alt="Docs" src="https://img.shields.io/badge/docs-goozz.io-C65A3A?style=flat-square" /></a>
  <a href="https://github.com/goozz-ui/goozz-ui/actions/workflows/pages.yml"><img alt="Deploy" src="https://img.shields.io/github/actions/workflow/status/goozz-ui/goozz-ui/pages.yml?branch=main&style=flat-square&label=deploy" /></a>
  <a href="https://www.npmjs.com/package/@goozz-ui/ui"><img alt="npm" src="https://img.shields.io/npm/v/@goozz-ui/ui?style=flat-square&color=C65A3A&label=npm" /></a>
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-4F7330?style=flat-square" /></a>
  <a href="https://github.com/goozz-ui/goozz-ui/stargazers"><img alt="GitHub stars" src="https://img.shields.io/github/stars/goozz-ui/goozz-ui?style=flat-square&color=E2A93A" /></a>
  <a href="https://ui.shadcn.com/docs/registry/github"><img alt="shadcn GitHub registry" src="https://img.shields.io/badge/shadcn-GitHub_Registry-3B2618?style=flat-square" /></a>
  <a href="https://www.goozz.io/docs/spatial/"><img alt="3D VR AR Spatial" src="https://img.shields.io/badge/Spatial-3D_%C2%B7_VR_%C2%B7_AR-4F7330?style=flat-square" /></a>
  <a href="https://github.com/goozz-ui/awesome-goozz-ui"><img alt="Awesome Goozz UI" src="https://img.shields.io/badge/awesome-goozz--ui-E2A93A?style=flat-square" /></a>
  <img alt="React 18 and 19" src="https://img.shields.io/badge/React-18_%7C_19-2D6A92?style=flat-square" />
  <img alt="Tailwind CSS optional" src="https://img.shields.io/badge/Tailwind_CSS-optional-2D6A92?style=flat-square" />
  <a href="https://www.goozz.io/play/"><img alt="Goozz Play store" src="https://img.shields.io/badge/Goozz_Play-games_%C2%B7_apps_%C2%B7_films-C65A3A?style=flat-square" /></a>
</p>

<p align="center">
  <a href="https://www.producthunt.com/posts/goozz-ui?embed=true&utm_source=badge-featured&utm_medium=badge&utm_campaign=badge-goozz-ui" target="_blank"><img src="https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=1345855&theme=light" alt="Goozz UI on Product Hunt" width="250" height="54" /></a>
</p>

<p align="center">
  <a href="https://www.goozz.io/"><img src=".github/readme/hero-2d-3d-vr-ar.jpg" alt="Goozz UI in Paper: a character screen in 2D, a world map in 3D, a panel in VR with Quest controllers and perk cards placed in AR" width="820" /></a>
</p>

## Why Goozz UI

Game and simulation teams spend months on UI that players touch every second. Goozz UI ships it ready: screens that feel good to press, look hand-made, sound right, and run everywhere your product does.

- **One kit for 2D, 3D, VR and AR.** The same components render in a React page, on 3D boards in React Three Fiber, and in WebXR headsets with controller rays and AR placement. Design once, ship on every surface.
- **Works with three.js.** Drop Goozz controls into any three.js (r159+) scene built with React Three Fiber v9 and `@react-three/xr` v6. They are real meshes that share your camera, lights and depth.
- **A look players remember.** Four materials switch with one attribute: **Paper** (hand-drawn in coloured pencil), **Plastic** (chunky toys you can press) **Liquid Glass** and **Business** (compact 2D forms and tables). Five palettes, every text pair WCAG AA. Set in Goozz Sans by default (Plastic, Glass); Goozz Paper in the Paper material.
- **The game screens are done.** Inventory, shop, skill tree, quests, maps, crafting, rewards, game moments (cut-ins, combo counters, victory banners) and more take plain data and emit events. You keep your game logic, store and checkout.
- **Icons that match.** Goozz Icons (`@goozz-ui/icons`) are <!-- icons:count:start -->160<!-- icons:count:end --> cozy line icons with lucide-react names and props, so moving over is one import. Goozz Icons draw a soft tint under the line by default; pass `tint={false}` (or set `--gz-icon-tint: 0`) for a plain line icon like Lucide. The tint uses four colour roles that follow your palette or your own colours; small details drop out below 20 px, and the same paths draw the markers in Goozz Spatial. [Browse the icons](https://www.goozz.io/docs/icons/)
- **Lotus Drops** is the default [UI sound pack](https://www.goozz.io/docs/sound/). Web Audio synthesises soft button pops, wooden drops and rising reward tones on demand. Use `preset="material"` for the previous material-aware sound.
- **Fast to adopt.** Free and MIT. npm, the shadcn registry or plain CSS; an AI agent installs it in one prompt; an MCP server (`@goozz-ui/mcp`) gives Claude, Cursor and Copilot the real docs.

**Who it is for:** casual and life-sim game studios, simulation and digital-twin teams, VR and AR product teams, and web apps that want a warmer, more playful brand.

<p align="center">
  <a href="https://www.goozz.io/demos/pump-station/"><b>Try the 3D / VR / AR demo</b></a> ·
  <a href="https://www.goozz.io/play/"><b>Open the Goozz Play store</b></a> ·
  <a href="https://www.goozz.io/playground/"><b>Playground</b></a> ·
  <a href="https://www.goozz.io/showcase/"><b>Library showcase</b></a> ·
  <a href="https://www.goozz.io/"><b>Read the docs</b></a>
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

Prefer doing it by hand? Pick one path (all in [Installation](https://www.goozz.io/docs/installation/)):

| Path | How |
|---|---|
| npm | `npm install @goozz-ui/ui`, then import `@goozz-ui/ui/fonts.css` and `@goozz-ui/ui/styles.css` once (on Tailwind CSS v4, import `@goozz-ui/ui/goozz.css` instead of `styles.css`) |
| shadcn registry | `npx shadcn@latest add goozz-ui/goozz-ui/goozz-theme`, then add components such as `goozz-ui/goozz-ui/button` (shadcn with Tailwind CSS v4) |
| CSS only | `goozz.css` from the package, for any stack (Vue, Svelte, plain HTML) |
| Goozz Icons | `npm install @goozz-ui/icons` |
| MCP server | `claude mcp add goozz-ui -- npx -y @goozz-ui/mcp` |
| One prompt | the agent prompt above |

Needs React 18 or 19. Tailwind CSS is not required. Goozz Spatial adds the optional peers `three` (r159+), `@react-three/fiber` v9 and `@react-three/xr` v6.

## See it in action

| [Tiny Farm](https://www.goozz.io/demos/tiny-farm/) | [Memory Match](https://www.goozz.io/demos/memory-match/) |
|---|---|
| [<img src=".github/readme/tiny-farm.jpg" alt="Tiny Farm mid-game: ripe rice, young corn and the coin count, under the words Grow a tiny farm" width="400" />](https://www.goozz.io/demos/tiny-farm/) | [<img src=".github/readme/memory-match.jpg" alt="Memory Match mid-game: two pairs found and one card turned up, under the words Flip and match" width="400" />](https://www.goozz.io/demos/memory-match/) |
| Plant, wait, harvest, buy upgrades in a sheet, pick a reward when you level up. | Flip cards to find pairs; a dialog scores you with stars. |
| [**Bop the Mole**](https://www.goozz.io/demos/bop-the-mole/) | [**Village HUD** (block)](https://www.goozz.io/blocks/village-hud/) |
| [<img src=".github/readme/bop-the-mole.jpg" alt="Bop the Mole mid-round on Hard: moles up, the score and the timer bar, under the words Bop the mole" width="400" />](https://www.goozz.io/demos/bop-the-mole/) | [<img src=".github/readme/village-hud.jpg" alt="Village HUD: coins and level over the village, a Harvest button and three level-up cards, under the words A HUD for your village" width="400" />](https://www.goozz.io/blocks/village-hud/) |
| 30-second rounds, three difficulties, a timer bar and a score dialog. | Resource chips, a floating harvest button and a level-up sheet. |

### [Mochi Moon](https://www.goozz.io/play/mochi-moon/)

[![Mochi Moon musical toy](public/play/art/mochi-moon.webp)](https://www.goozz.io/play/mochi-moon/play/)

Press dimples into eight 3D sweets, stretch the springy moon rabbit and follow a musical trail across six flavours. Switch freely between Moon Rabbit, Jelly Cat, Carrot Patch, Toast Tunes, Choco Snap and Lily Pond with the tray or keys 1–6. The [shared example](src/docs/examples/demo-mochi-moon.tsx) supports touch and keyboard input and saves unlocks on the device.

### [Goozz Grand Prix · Honeyhill Village](https://www.goozz.io/play/honeyhill/)

[![Goozz Grand Prix on Goozz Play](public/play/art/honeyhill.webp)](https://www.goozz.io/play/honeyhill/play/)

Choose a driver and paint colour, then race seven rivals over three laps in Grand Prix, run a one-lap Quick Race or chase your best solo Time Trial. Race times stay on your device. The 3D view needs WebGL 2. A circuit map takes over when it is unavailable.

Karts accelerate automatically. Steer with A/D, brake with S and hold Shift through a turn. Release to spend your drift charge. Use E for the stored item and P to pause. On a phone, rotate to landscape and hold a direction and Drift together.

The [shared demo](src/docs/examples/demo-honeyhill.tsx) uses GameShell and Goozz Spatial. See the [circuit and simulation](src/docs/honeyhill/) and [kart racing guide](.claude/skills/kart-racing/SKILL.md).

### [Bloomguard · Lantern Vale](https://www.goozz.io/play/bloomguard/)

[![Bloomguard on Goozz Play](public/play/art/bloomguard.webp)](https://www.goozz.io/play/bloomguard/play/)

Pick Kiko, Moss or Luma, then choose Top, Mid or Bot. Four allied bots face five enemy heroes. Ping the minimap to rally allies, use brush to hide and defeat the Lotus King for a team buff. Escort your wave past a tower to expose the enemy core. This 3D match runs locally in your browser.

Move with WASD, cast with Q/F/E/R, switch lanes with 1/2/3 and shop with B. On a phone, turn to landscape and use the stick and spell buttons. See the [game source](src/docs/bloomguard/) and [MOBA guide](.claude/skills/moba-game/SKILL.md).

### [The Last Vesper](https://www.goozz.io/play/last-vesper/)

[![The Last Vesper on Goozz Play](public/play/art/last-vesper.webp)](https://www.goozz.io/play/last-vesper/play/)

At dusk the abbey bell takes one memory from every house. Choose one of six witnesses, face the other five in single-player duels and uncover a different ending for each fighter. Ending seals stay on this device.

Move with A/D, dash with I, strike with J, cast with K and hold L to guard. Guard just before impact to parry. At 100% ink, press U for your rite. P pauses. On a phone, rotate to landscape and drag the left pad while using the action buttons.

The [example](src/docs/examples/demo-last-vesper.tsx) combines Paper, GameShell and ParallaxScene. A six-layer paper theatre follows both fighters, keeping their feet on the same stage as the camera closes in. Reduced motion fixes the camera and skips page tears. See the [simulation and stage](src/docs/vesper/) and [paper duel guide](.claude/skills/paper-duel/SKILL.md).

### [Duck Siege · Lotus Bend](https://www.goozz.io/play/duck-siege/)

[![Duck Siege on Goozz Play](public/play/art/duck-siege.webp)](https://www.goozz.io/play/duck-siege/play/)

Build seven types of machines on twelve sites along a winding road. Each wave brings more enemies. Pick a blessing, collect gear and track your best run. [Play now](https://www.goozz.io/play/duck-siege/play/) · [Game source](src/docs/examples/demo-duck-siege.tsx) · [Game skill](.claude/skills/game-skill/SKILL.md)

Duck Siege uses the same [Lotus Drops voices](src/lib/lotus-drops.ts) as the UI. For a custom game mix, call `createLotusDrops(audioContext)` after a user gesture. Set channel percentages with `configure({ buttons: 65, combat: 65, rewards: 80 })`. Call `finish(true, "rare", false)` when the reward screen opens and `claimSound()` to end the phrase on collection. See the [game audio adapter](src/docs/duck-siege/audio.ts) for context cleanup and background music.

More in the [Playground](https://www.goozz.io/playground/), including the [Pump Station](https://www.goozz.io/demos/pump-station/) simulation in 3D, VR and AR, and community games in [awesome-goozz-ui](https://github.com/goozz-ui/awesome-goozz-ui). The complete games, apps and films are in the [Goozz Play store](https://www.goozz.io/play/), where you play them in the browser; the parts they are made from are in the [library showcase](https://www.goozz.io/showcase/).

Use **Inspect** in any Docs or Playground example to adjust the stage size, palette, material, paper motion and UI sound. **Code** opens beside the running preview on desktop and in a sheet on phones. For a hosted preview, wrap a game in `<GameShellViewport width={390}>` to give GameShell and `useGameShellMobile` the same logical width. Set width to zero to follow the browser. This sizes the stage and switches shell layouts without emulating browser media queries.

### Matcha Morning · Artwork and video

[![A kitten in a teacup drawn with the creative kit](.github/screenshots/creative/matcha.jpg)](docs/creative.md)

[Open the frame demo](https://www.goozz.io/docs/components/goozz-frame/) to scrub a ten-second scene and export an SVG, PNG or WebP. The [creative kit guide](docs/creative.md) covers composition, offline encoding, bilingual recipes, validation and repair.

### Films made with Goozz UI

- [Goozz UI launch video](https://youtu.be/eufvzhyC2jE) (37 s, rendered frame by frame from the kit's real CSS; also on its [store page](https://www.goozz.io/play/launch-film/))
- [Goozz Paper video](https://www.goozz.io/play/paper-film/) (40 s tour of the Paper material, served from the docs site)
- [Aegon conquest Westeros - created with Goozz UI](https://www.youtube.com/watch?v=aN1HLmfZhbU), a short animated story by [Solo Engineer](https://www.youtube.com/@solo_engineer_bruh) ([store page](https://www.goozz.io/play/aegon-film/))

## What is inside

<!-- spatial:count:start -->154<!-- spatial:count:end --> React components, each with live previews, code, props and accessibility notes on [the docs](https://www.goozz.io/).

<details>
<summary><b>Every component, by group</b></summary>

| Group | Components |
|---|---|
| Forms | [Button](https://www.goozz.io/docs/components/button/) · [Input](https://www.goozz.io/docs/components/input/) · [Textarea](https://www.goozz.io/docs/components/textarea/) · [Label](https://www.goozz.io/docs/components/label/) · [Checkbox](https://www.goozz.io/docs/components/checkbox/) · [Radio Group](https://www.goozz.io/docs/components/radio-group/) · [Switch](https://www.goozz.io/docs/components/switch/) · [Slider](https://www.goozz.io/docs/components/slider/) · [Select](https://www.goozz.io/docs/components/select/) · [Toggle Group](https://www.goozz.io/docs/components/toggle-group/) · [Calendar](https://www.goozz.io/docs/components/calendar/) |
| Simulation & controls | [Knob](https://www.goozz.io/docs/components/knob/) · [Gauge](https://www.goozz.io/docs/components/gauge/) · [Status Indicator](https://www.goozz.io/docs/components/status-indicator/) · [Time Series Chart](https://www.goozz.io/docs/components/time-series-chart/) |
| App kit | [App Shell](https://www.goozz.io/docs/components/app-shell/) · [Dashboard](https://www.goozz.io/docs/components/dashboard/) · [Command Palette](https://www.goozz.io/docs/components/command-palette/) |
| Layout | [Card](https://www.goozz.io/docs/components/card/) · [Tabs](https://www.goozz.io/docs/components/tabs/) · [Accordion](https://www.goozz.io/docs/components/accordion/) · [Separator](https://www.goozz.io/docs/components/separator/) |
| Overlays | [Dialog](https://www.goozz.io/docs/components/dialog/) · [Sheet](https://www.goozz.io/docs/components/sheet/) · [Popover](https://www.goozz.io/docs/components/popover/) · [Dropdown Menu](https://www.goozz.io/docs/components/dropdown-menu/) · [Tooltip](https://www.goozz.io/docs/components/tooltip/) |
| Feedback | [Alert](https://www.goozz.io/docs/components/alert/) · [Toast](https://www.goozz.io/docs/components/toast/) · [Progress](https://www.goozz.io/docs/components/progress/) · [Skeleton](https://www.goozz.io/docs/components/skeleton/) |
| Data display | [Table](https://www.goozz.io/docs/components/table/) · [Data Table](https://www.goozz.io/docs/components/data-table/) · [Badge](https://www.goozz.io/docs/components/badge/) · [Avatar](https://www.goozz.io/docs/components/avatar/) |
| Game Kit | [Game Shell](https://www.goozz.io/docs/components/game-shell/) · [Inventory](https://www.goozz.io/docs/components/inventory/) · [Item Info](https://www.goozz.io/docs/components/item-info/) · [Item Card](https://www.goozz.io/docs/components/item-card/) · [Gallery](https://www.goozz.io/docs/components/gallery/) · [Character Info](https://www.goozz.io/docs/components/character-info/) · [Perk Picker](https://www.goozz.io/docs/components/perk-picker/) · [Skill Tree](https://www.goozz.io/docs/components/skill-tree/) · [Buff Bar](https://www.goozz.io/docs/components/buff-bar/) · [Quest Log](https://www.goozz.io/docs/components/quest-log/) · [Achievements](https://www.goozz.io/docs/components/achievements/) · [Daily Reward](https://www.goozz.io/docs/components/daily-reward/) · [Game Map](https://www.goozz.io/docs/components/game-map/) · [Plot Grid](https://www.goozz.io/docs/components/plot-grid/) · [Growth Timer](https://www.goozz.io/docs/components/growth-timer/) · [Day Clock](https://www.goozz.io/docs/components/day-clock/) · [Dialogue Box](https://www.goozz.io/docs/components/dialogue-box/) · [Reward Reveal](https://www.goozz.io/docs/components/reward-reveal/) · [Game Menu](https://www.goozz.io/docs/components/game-menu/) · [Currency Bar](https://www.goozz.io/docs/components/currency-bar/) · [Shop](https://www.goozz.io/docs/components/shop/) · [Purchase Dialog](https://www.goozz.io/docs/components/purchase-dialog/) · [Crafting](https://www.goozz.io/docs/components/crafting/) · [Order Board](https://www.goozz.io/docs/components/order-board/) · [Leaderboard](https://www.goozz.io/docs/components/leaderboard/) · [Game Moments](https://www.goozz.io/docs/components/game-moments/) · [Cut-in](https://www.goozz.io/docs/components/cut-in/) · [Skill Charge](https://www.goozz.io/docs/components/skill-charge/) · [Victory Banner](https://www.goozz.io/docs/components/victory-banner/) · [Combo Counter](https://www.goozz.io/docs/components/combo-counter/) · [Scoreboard](https://www.goozz.io/docs/components/scoreboard/) · [Character Portrait](https://www.goozz.io/docs/components/character-portrait/) · [Speed Lines](https://www.goozz.io/docs/components/speed-lines/) · [Screen Flash](https://www.goozz.io/docs/components/screen-flash/) |
| Spatial (3D / VR / AR) | <!-- spatial:links:start -->[Goozz Spatial](https://www.goozz.io/docs/spatial/) · [Spatial Button](https://www.goozz.io/docs/components/spatial-button/) · [Spatial Label](https://www.goozz.io/docs/components/spatial-label/) · [Spatial Panel](https://www.goozz.io/docs/components/spatial-panel/) · [Spatial Gauge](https://www.goozz.io/docs/components/spatial-gauge/) · [Spatial Checkbox](https://www.goozz.io/docs/components/spatial-checkbox/) · [Spatial Switch](https://www.goozz.io/docs/components/spatial-switch/) · [Spatial Radio Group](https://www.goozz.io/docs/components/spatial-radio-group/) · [Spatial Toggle Group](https://www.goozz.io/docs/components/spatial-toggle-group/) · [68 more](https://www.goozz.io/docs/spatial/)<!-- spatial:links:end --> |
| Motion & video | [Display Text](https://www.goozz.io/docs/components/display-text/) · [Goozz Frame](https://www.goozz.io/docs/components/goozz-frame/) · [Scene](https://www.goozz.io/docs/components/scene/) · [Scene Effects](https://www.goozz.io/docs/components/scene-effects/) · [Parallax Scene](https://www.goozz.io/docs/components/parallax-scene/) · [Parallax Layer](https://www.goozz.io/docs/components/parallax-layer/) · [Paper Tear](https://www.goozz.io/docs/components/paper-tear/) |
| Navigation & Audio | [Breadcrumb](https://www.goozz.io/docs/components/breadcrumb/) · [Pagination](https://www.goozz.io/docs/components/pagination/) · [UI Sound](https://www.goozz.io/docs/sound/) (`GoozzSoundProvider`) |

</details>

<details>
<summary><b>The Game Kit: ready-made game screens</b></summary>

They take plain data, emit events and keep no game rules, so they fit React state, a store, a server or an ECS. [Game Kit guide](https://www.goozz.io/docs/game-ui/)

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

</details>

<details>
<summary><b>Goozz Spatial: the kit in 3D, VR and AR</b></summary>

`@goozz-ui/ui/spatial` mounts Goozz controls on objects in React Three Fiber scenes and WebXR sessions, with the same tokens as 2D; 2D apps stay free of Three.js. Compatible with three.js r159+ through React Three Fiber v9 and `@react-three/xr` v6 (all optional peer dependencies). One input model: mouse and touch orbit, VR controller rays, AR placement, and a keyboard and screen-reader mirror. [Goozz Spatial docs](https://www.goozz.io/docs/spatial/)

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
| Props & camera | `SpatialTree` · `SpatialCameraPath` · `SpatialWorld` · `SpatialParallax` · `SpatialPaperTear` |

<!-- spatial:components:end -->

</details>

## AI agents and MCP

`@goozz-ui/mcp` is an [MCP](https://modelcontextprotocol.io) server that answers from the same docs as the site, offline and matched to the published version. See the [tool reference](packages/goozz-ui-mcp/README.md) for compact component lookups, scene recipes and validation. Check `tools/list` for availability in your installed version. It serves the overview, install steps, palettes, tokens, every guide and every component as resources. Add it with `claude mcp add goozz-ui -- npx -y @goozz-ui/mcp` (other clients: `{ "command": "npx", "args": ["-y", "@goozz-ui/mcp"] }`). Agents can also read [llms.txt](https://www.goozz.io/llms.txt), and every docs page has a Markdown twin.

## Work with us

Need Goozz UI in your own colours, type and material, or components your product needs? DM [@_solo_engineer on X](https://x.com/_solo_engineer).

Bug reports, ideas and pull requests are welcome: [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE). The fonts, Goozz Sans (made by Goozz from Inter) and Goozz Paper, are under the SIL Open Font License 1.1, see [Third-party notices](THIRD_PARTY_NOTICES.md).
