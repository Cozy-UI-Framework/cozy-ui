# Goozz Game Kit

Game Kit25 2D components · 3 full screens · 3D / VR / AR Spatial ready

Ready-made screens and HUD widgets for 2D web games, simulations, and 3D / VR / AR worlds — separate from the core UI primitives. Start with [Game Shell](https://framework.solo.engineer/goozz-ui/docs/components/game-shell/) for desktop and mobile layers, drop in inventory, character sheet, cards, world map, shop, quests, farming, crafting, dialogue and more, or mount matching 3D controls directly in WebGL, VR and AR scenes with [Goozz Spatial](https://framework.solo.engineer/goozz-ui/docs/spatial/). Plain data in, events out, so they fit React state, a store, a server or an ECS.

## Browse the kit

### Items

- Inventory: A bag of item slots with drag and drop (mouse, pen and touch), keyboard moving, stack merging, locked slots, category tabs, search, sort and item tooltips. Controlled or uncontrolled.

- Item Info: The details of an item: rarity, type, description, stats with +/- against the equipped one, value and action buttons. As a card, a compact tooltip or a panel.

- Item Card: Ready-made collectible cards for games: an original frame with a rarity edge, an element tint, big art, abilities, flavour text and a set footer. Cards tilt toward the pointer with a foil shine, flip to a custom back, and scale every part from one width. CardHand fans them like a hand; CardGrid lays out a binder.

- Gallery: A collection book for anything: items, characters, fish, recipes. Locked entries are silhouettes, a progress bar counts what is found, and opening an entry shows a big view with previous and next.

### Characters and progression

- Character Info: A character sheet: portrait with level, name and title, XP, bars for health, energy or mood, status chips, attributes with gear bonuses and equipment slots. A compact variant fits a HUD or party list.

- Perk Picker: A "Level up! Pick one" screen: a few perk cards pop in, the player chooses one and confirms. Rarity colours the card edge, upgrades show "Lv 2 → 3" or "New", and the game can offer rerolls and a skip. Cards are a row on wide containers and a vertical list on narrow ones. Controlled or uncontrolled, with radiogroup keyboard support.

- Skill Tree: A talent tree: skills on a grid, lines for prerequisites, points to spend. Nodes show their state at a glance (locked with a padlock, available with a soft glow, learned in the branch colour, maxed with a gold ring), multi-rank nodes show "2/3", and picking a node opens its details in a side panel (a bottom sheet on phones). Your game owns the ranks and the point balance; the tree tells you what changed. Big trees scale to the box and can be dragged and zoomed.

- Buff Bar: Active effects on the HUD. Each buff or debuff is a round icon with a countdown ring, a short time label ("4:32", "2h"), a stacks badge and a tooltip with the name, description, source and time left. Debuffs use the danger colour, and under 10 seconds an icon gently blinks. Timers use absolute end times.

### Quests and goals

- Quest LogNew: A quest journal. A list with Active and Completed tabs (with counts) next to a details panel: objectives with progress, rewards (currencies and items), time left and who gave the quest. Buttons to claim finished quests, track them for the HUD and abandon active ones (with a confirm). On a phone the details replace the list with a back button. `QuestTracker` is the compact HUD companion that lists the tracked quests and their objectives. The game owns every quest and its status.

- AchievementsNew: A grid of achievement badges. Unlocked badges are bright with a rarity ring; locked ones are dimmed with a progress bar; hidden ones show "???" until unlocked. The header counts unlocked badges and points and has an All / Unlocked / Locked filter. Selecting a badge shows its details. `achievementToast` celebrates an unlock with a toast and a popping badge.

- Daily RewardNew: A login calendar of N days (7 by default in the examples). Each tile is claimed, today (claimable, gently bouncing), missed or upcoming, and the last day is a bigger tile. A streak chip and a live countdown to the next reward. Use it as an inline board or inside a Dialog. The game owns the clock and the rules; the component reports the claim.

### World

- Game Map: A world map and a HUD minimap that share one set of data, laid out like a maps app: small pins whose labels make room for each other, numbered clusters when zoomed out, a place panel (side panel on wide maps, bottom sheet on phones), filter chips, search, "find me", zoom and a scale bar. Regions can sit under clouds until discovered. Everything is in your game's own units, so markers come straight from game state.

### Farm and time

- Plot GridNew: A field of tiles for farming and building games: locked, empty, tilled, planted, growing, ready and withered plots. Growing plots show the current stage icon and a small progress ring, watered soil turns dark and wet, ripe crops bounce and harvesting pops. The game passes the active tool; a click calls `onTileAction`, dragging across plots paints, and items dragged from an Inventory land on a plot with `onDropItem`. Arrow keys move between plots.

- Growth TimerNew: A countdown for anything that takes time: crops, crafting, cooking, building. It shows progress between `startedAt` and `endsAt` as a ring, a bar or a chip, updates live, says "Ready!" with a small pop when done and can offer a paid speed-up. Times are absolute epoch ms, like BuffBar.

- Day ClockNew: In-game time HUD. The game passes the time of day in minutes, the day, season and weather; the dial draws a sky that shifts colour from dawn to night, with the sun and moon crossing an arc, stars, clouds, rain, snow and lightning, over hills tinted by season. A chip variant fits a busy HUD. SeasonCalendar is the matching month grid for festivals and birthdays. Nothing here advances time: your game owns it.

### Story and screens

- Game ShellNew: Desktop and mobile shell for games and simulations: a full-bleed stage, floating HUD slots that let clicks pass through, side panels that turn into touch bottom sheets on phones, and stacked overlays with LIFO Escape dismissal and focus restoration.

- Dialogue BoxNew: An NPC conversation box. The game owns the script and passes one `line` at a time; the box types it out, shows a name plate and portrait, then waits. The first click, Enter or Space finishes the line, the next one calls `onAdvance`. Choices appear after the text and are picked by click, tap or the number keys 1 to 9.

- Reward RevealNew: A celebration modal for chests, level-ups and quest rewards. A hero animation sits on top (a chest that pops open, a level badge, or sparkles), then the rewards pop in one by one with a rarity glow. Claim is the primary button, with an optional second one such as "Claim ×2".

- Game MenuNew: The pause menu: big buttons for Resume, Settings, Save and Quit over a dimmed, blurred game, and a settings screen built from plain data (sliders, switches, selects and segmented choices). Sections become tabs on wide screens and a single list on phones. Destructive items can ask first.

### Moments

- Game MomentsNew: Short, loud pieces of a game or a video: a cut-in banner, a combo counter, a skill charge, a victory banner with confetti. Each is a pure function of a clock: inside a GoozzFrame the same time always draws the same picture, and outside one they run live.

- Cut-inNew: A diagonal manga-style banner for a game moment: a tilted band with a wall under it, a portrait in a ring at one end, a row of badges and a big title. It slides in from one side, holds, and slides out. Use it for a combo, a skill name or a level-up call-out.

- Skill chargeNew: A full-panel special-move moment: an iris opens over a palette-coloured radial gradient with speed lines, a framed portrait, the move's name and a power bar that fills to 100%. The panel shakes more as the bar nears full. Use it for a special move, a super attack or a charged skill.

- Victory bannerNew: A victory banner: big letters that rise, pop and bob in one after another, alternating cream and gold faces, with a confetti burst behind them and a slot under them for a result card. Confetti is also exported on its own: a burst of outlined paper bits that flies up and falls off the box. Use them for a level up, a round clear or a win screen.

- Combo counterNew: A badge that pops each time a combo count rises: it swells, then settles at normal size. It shows COMBO ×3 in the primary colour from 3 up, and nothing at 0. Use it for a hit streak, a chain or a multiplier.

- ScoreboardNew: A compact HUD score card: two names and two scores. Each score bumps, swelling by about 30% and returning, when it changes. Use it for a round score, a race lap or a points tally.

- Character PortraitNew: A toy-style SVG face for a character: a big round head, cheeks and simple eyes, with four moods and five toppers (ears, sprout, beanie, cap). Optionally sit it in a round plastic badge. Use it for cut-ins, charge panels and result cards.

- Speed LinesNew: Action lines for a game moment: radial lines that fan out from the centre, or horizontal streaks that run across. They fill the nearest positioned parent and are drawn from a clock, so a GoozzFrame can render any moment exactly.

- Screen FlashNew: A full-frame impact flash for a game moment, such as a hit, a critical or a reward. It peaks at one or more times and fades either side. It fills the nearest positioned parent and draws nothing between its peaks.

### Economy

- Currency Bar: The HUD wallet: one chip per currency with its icon and amount. When an amount changes it counts up or down and a small "+120" or "−60" floats off the chip. Chips can show a cap with a fill bar (energy), a "+" button, a clickable state, and a shake with a red face for "not enough coins". Screen readers hear one polite message per change, not every frame. The game owns the wallet; this only draws it.

- Shop: An in-game store grid: category tabs, a featured deal row with countdowns, discounts, low stock, sold-out and owned states, a wallet check that greys out what the player cannot afford, and currency packs for real money. It only draws the shop. Your game keeps the wallet and the stock, and charges the player from the `onBuy` event.

- Purchase Dialog: The confirm step of any purchase. It shows the item, a quantity stepper for bundles, the total, and "Balance 1,250 → 1,130" for each in-game currency. If the wallet falls short, Buy is disabled and the dialog says "Need 70 more Coins" with an optional Get more button. onConfirm can return a Promise: the button spins, then a success view pops up (or the error appears with a retry). Free items say Claim; real-money prices are shown as given.

- CraftingNew: A recipe book with a workbench. The list has category tabs and search and marks what can be made now; the selected recipe shows its ingredients as slots with have / need (missing in red), the output, the time, a quantity stepper capped at the most the player can make, and a Craft button. An optional queue lists running jobs with progress bars and a Collect button. Stacks into one column on phones.

- Order BoardNew: A board of delivery orders pinned like paper notes. Each note shows who asked, the items they need with have / need (missing in red), the reward in currencies and items, and the time left (it turns urgent and blinks under a threshold). Deliver is enabled only when everything is in stock. Delivered orders get a stamp. An optional header counts down to the next batch of orders.

### Social

- LeaderboardNew: A ranking with a podium for the top three, rows for the rest, rank changes, and the current player highlighted. When the player's row is out of view (or not in the list at all) it is pinned to the bottom. Period tabs, skeleton rows while loading and a load more button are built in.

### Full-screen blocks

- Village Shop: An in-game store from Goozz UI parts: a wallet with animated amounts, shelves with tabs, deals, stock and gem packs, and a purchase dialog with quantity, balances and "get more" when the player is short.

- Character Screen: A full game character screen from Goozz UI parts: character sheet with equipment, a drag-and-drop backpack, item details with equip and sell, and a collection tab.

- Village HUD: A game HUD over a little village scene built only from Goozz UI parts: resource chips, a minimap that opens the village map, a floating harvest button and a pick-one-of-three level-up sheet. Tap Harvest, then pick a card.

## Quick reference

| Component | What it does | Wire it with |
|---|---|---|
| [Game Shell](https://framework.solo.engineer/goozz-ui/docs/components/game-shell/) | Desktop and mobile shell with stage, floating HUD, side panels / touch bottom sheets and stacked overlays with LIFO Escape focus return. | `open``onOpenChange``onStageFocus` |
| [Inventory](https://framework.solo.engineer/goozz-ui/docs/components/inventory/) | Bag, chest or hotbar: drag and drop with mouse, touch and keyboard, stacking and merging, locked slots, tabs, search and sort. | `items``onItemsChange(next``change)` |
| [Item Info](https://framework.solo.engineer/goozz-ui/docs/components/item-info/) | Item details and tooltips: rarity, stats, compare against what is equipped (+/- in colour), action buttons. | `item``compareTo``actions` |
| [Character Info](https://framework.solo.engineer/goozz-ui/docs/components/character-info/) | Character sheet: portrait, level and XP, health and energy bars, attributes with bonuses, status chips, equipment slots. | `character``onEquipmentSelect` |
| [Gallery](https://framework.solo.engineer/goozz-ui/docs/components/gallery/) | Collection book for items, creatures or friends: silhouettes until found, progress, filters, a big view with next and previous. | `entries``onOpenChange` |
| [Item Card](https://framework.solo.engineer/goozz-ui/docs/components/item-card/) | Collectible cards with rarity frames, elements, abilities, foil, 3D tilt and flip. CardHand fans a hand; CardGrid is a binder. | `card``onSelect``owned` |
| [Currency Bar](https://framework.solo.engineer/goozz-ui/docs/components/currency-bar/) | HUD wallet: animated amounts, floating +/- deltas, caps like 35 / 60, a get-more button and a "not enough" shake. | `wallet``onAdd``highlight` |
| [Shop](https://framework.solo.engineer/goozz-ui/docs/components/shop/) | In-game store: category tabs, featured deals with countdowns, discounts, stock, owned items and real-money currency packs. | `items``wallet``onBuy` |
| [Purchase Dialog](https://framework.solo.engineer/goozz-ui/docs/components/purchase-dialog/) | The confirm step: quantity, total, balance before and after, get more, then busy, success or error. Your game charges. | `item``wallet``onConfirm` |
| [Perk Picker](https://framework.solo.engineer/goozz-ui/docs/components/perk-picker/) | Pick one of a few perks on level-up, with rarity, reroll, skip and confirm. | `perks``onConfirm``onReroll` |
| [Skill Tree](https://framework.solo.engineer/goozz-ui/docs/components/skill-tree/) | Talent tree: prerequisites, ranks, points, learn and refund, pan and zoom, a details panel. | `nodes``ranks``onRanksChange``points` |
| [Buff Bar](https://framework.solo.engineer/goozz-ui/docs/components/buff-bar/) | Active buffs and debuffs with countdown rings, stacks and tooltips. | `buffs``onExpire` |
| [Crafting](https://framework.solo.engineer/goozz-ui/docs/components/crafting/) | Recipe book and workbench: category tabs, search, ingredients with have / need, a quantity stepper and a craft queue. | `recipes``have``onCraft` |
| [Order Board](https://framework.solo.engineer/goozz-ui/docs/components/order-board/) | Delivery orders pinned like notes: items have / need, rewards, countdowns, a stamp when delivered. | `orders``have``onDeliver` |
| [Leaderboard](https://framework.solo.engineer/goozz-ui/docs/components/leaderboard/) | Ranking with a podium, rows, rank changes, period tabs and the current player pinned. | `entries``currentPlayerId``onSelect` |
| [Dialogue Box](https://framework.solo.engineer/goozz-ui/docs/components/dialogue-box/) | NPC conversation: typewriter text, speaker plate and portrait, numbered choices. | `line``onAdvance``onChoose` |
| [Reward Reveal](https://framework.solo.engineer/goozz-ui/docs/components/reward-reveal/) | Celebration modal: chest or level-up hero, rewards that pop in with a rarity glow, claim and claim x2. | `rewards``onClaim` |
| [Game Menu](https://framework.solo.engineer/goozz-ui/docs/components/game-menu/) | Pause menu with a settings screen built from data: sliders, switches, selects, segmented. | `items``settings``values``onAction` |
| [Plot Grid](https://framework.solo.engineer/goozz-ui/docs/components/plot-grid/) | Farm plots: tools, paint by dragging, growth stages with progress rings, drops from the inventory, keyboard. | `tiles``tool``onTileAction` |
| [Growth Timer](https://framework.solo.engineer/goozz-ui/docs/components/growth-timer/) | Countdown as a ring, bar or chip for crops and crafting, with a done pop and a paid speed-up. | `startedAt``endsAt``onComplete` |
| [Day Clock](https://framework.solo.engineer/goozz-ui/docs/components/day-clock/) | Time HUD: a sky dial with sun and moon, season and weather, a chip variant and a season calendar. | `minutes``day``season``weather` |
| [Quest Log](https://framework.solo.engineer/goozz-ui/docs/components/quest-log/) | Quest journal: Active and Completed tabs, objectives with progress, rewards, time left, claim, track and abandon. Plus a HUD QuestTracker. | `quests``onClaim``onTrack` |
| [Achievements](https://framework.solo.engineer/goozz-ui/docs/components/achievements/) | Badge grid: locked with progress, hidden as ???, unlocked with rarity, points, a filter and an unlock toast. | `achievements``onSelect` |
| [Daily Reward](https://framework.solo.engineer/goozz-ui/docs/components/daily-reward/) | Login calendar with claimed, today, missed and upcoming days, a streak and a countdown to the next reward. Inline or in a dialog. | `days``claimedDays``onClaim` |
| [Game Map and MiniMap](https://framework.solo.engineer/goozz-ui/docs/components/game-map/) | World map like a maps app (pins, clusters, place panel, search, filter chips, waypoints, clouds over unexplored land) and a HUD minimap with edge arrows. | `markers``regions``player``onMarkerSelect` |

## Install

With npm, the entire Game Kit, simulation controls and UI sound ship in one package (see the full [Installation guide](https://framework.solo.engineer/goozz-ui/docs/installation/) for 3D / VR / AR Spatial setup, styles and palettes):

Terminal:

```bash
npm install @0xtrou/goozz-ui
```

main.tsx:

```tsx
import "@0xtrou/goozz-ui/fonts.css"
import "@0xtrou/goozz-ui/styles.css"
import { GameShell, Inventory, ItemCard, GameMap, MiniMap } from "@0xtrou/goozz-ui"
```

Or copy the source directly from the shadcn GitHub Registry and customise anything:

Terminal:

```bash
npx shadcn@latest add goozz-ui/goozz-ui/goozz-theme goozz-ui/goozz-ui/game-shell goozz-ui/goozz-ui/inventory goozz-ui/goozz-ui/item-info goozz-ui/goozz-ui/character-info goozz-ui/goozz-ui/gallery goozz-ui/goozz-ui/item-card goozz-ui/goozz-ui/game-map goozz-ui/goozz-ui/currency-bar goozz-ui/goozz-ui/shop goozz-ui/goozz-ui/purchase-dialog goozz-ui/goozz-ui/perk-picker goozz-ui/goozz-ui/skill-tree goozz-ui/goozz-ui/buff-bar goozz-ui/goozz-ui/crafting goozz-ui/goozz-ui/order-board goozz-ui/goozz-ui/leaderboard goozz-ui/goozz-ui/dialogue-box goozz-ui/goozz-ui/reward-reveal goozz-ui/goozz-ui/game-menu goozz-ui/goozz-ui/plot-grid goozz-ui/goozz-ui/growth-timer goozz-ui/goozz-ui/day-clock goozz-ui/goozz-ui/quest-log goozz-ui/goozz-ui/achievements goozz-ui/goozz-ui/daily-reward
```

## Data in, events out

Every game component takes plain objects and calls you back. Keep the real state where your game keeps it and hand the components a view of it. Each item, card, entry and marker has a `data` field typed by you, so your own object comes back in every event.

Backpack.tsx:

```tsx
import { Inventory, ItemInfo, type GameItem, type InventorySlots } from "@0xtrou/goozz-ui"

// Your game state: a store, a server snapshot or ECS components.
const bag: InventorySlots = useGame((s) => s.bag)
const [selected, setSelected] = useState<number | null>(null)

<Inventory
  items={bag}
  slots={24}
  lockedFrom={18}                         // bag upgrades unlock the rest
  onItemsChange={(next, change) => {
    // change: { type: "move" | "merge" | "sort", from, to }
    game.send({ type: "bag/update", next, change })
  }}
  selected={selected}
  onSelect={(_, index) => setSelected(index)}
  onActivate={(item) => game.send({ type: "use", id: item.id })}   // double-click or Enter
/>
{selected != null && bag[selected] && <ItemInfo item={bag[selected]!} compareTo={equippedHat} />}
```

## Cards from your items

A card is one object. Art can be a React node (SVG, sprite, canvas) or an image URL; elements and rarities are your own sets.

Deck.tsx:

```tsx
import { ItemCard, CardHand, type CardData } from "@0xtrou/goozz-ui"

const toCard = (c: MyCard): CardData<MyCard> => ({
  id: c.id, name: c.name, art: c.imageUrl, rarity: c.rarity, element: c.element,
  stat: { label: "HP", value: c.hp }, type: c.typeLine,
  abilities: c.moves.map((m) => ({ name: m.name, cost: m.cost, value: m.damage, text: m.text })),
  footer: { number: `${c.no}/120`, set: "Village Set" }, data: c,
})

<CardHand cards={hand.map(toCard)} selectedId={picked} onSelect={(card) => play(card.data!)} />
<ItemCard card={toCard(reward)} size="lg" flipOnClick />
```

## Map and minimap from one world

Use your game's own coordinates. Both components take the same object, so the minimap and the full map never disagree. Mark a region `discovered: false` to keep it under clouds until the player gets there.

WorldMap.tsx:

```tsx
import { GameMap, MiniMap, useRegionChange } from "@0xtrou/goozz-ui"

const world = {
  mapWidth: 1200, mapHeight: 800, background: "/maps/village.png",
  kinds: { shop: { label: "Shops", icon: <CoinIcon />, color: "#7FC4E0" } },
  markers: places.map((p) => ({ id: p.id, x: p.x, y: p.y, label: p.name, kind: p.kind, tracked: p.quest })),
  regions, player: { x: me.x, y: me.y, heading: me.facing }, waypoint,
}

useRegionChange(world.regions, world.player, (r) => r && toast(`Entering ${r.name}`))

<MiniMap {...world} onOpen={() => setMapOpen(true)} />
<GameMap {...world} search scale={{ perUnit: 0.5, unit: "m" }}
  onWaypointChange={setWaypoint}
  markerActions={(m) => <Button onClick={() => travel(m.id)}>Travel</Button>} />
```

## Shop and payments

Goozz UI draws the store; it never charges anyone. In-game prices use your currencies (`{ currency: "coin", amount: 120 }`); real-money prices are strings your store SDK already formatted (`{ real: "$4.99" }`). Call the App Store or Google Play in-app purchase API (required for digital goods in mobile apps) or Stripe on the web from `onConfirm`, and return its Promise: the dialog shows busy, then success or the error with a retry.

Store.tsx:

```tsx
import { CurrencyBar, Shop, PurchaseDialog, spend } from "@0xtrou/goozz-ui"

<Shop items={stock} wallet={wallet} categories={tabs} onBuy={setPicked} onSelect={setPicked}
  headerEnd={<CurrencyBar wallet={wallet} onAdd={() => setTab("gems")} highlight={short} />} />

<PurchaseDialog
  open={!!picked} onOpenChange={(o) => !o && setPicked(null)}
  item={picked} wallet={wallet} maxQuantity={10}
  realMoneyNote="Charged by the App Store"
  onGetMore={(currency) => { setPicked(null); setTab("gems"); setShort(currency) }}
  onConfirm={(item, qty) => item.data.iap
    ? store.purchase(item.data.sku)                    // your IAP / Stripe call, returns a Promise
    : game.buy(item.id, qty)}                          // or spend(wallet, price) for in-game coins
/>
```

## Perks, skills and buffs

The game keeps the rules: which perks are offered, how many points the player has, when a buff ends. The components show them and report choices. Skill points are yours to count; `spentPoints(ranks, nodes)` and `canLearn(...)` help on the server too.

LevelUp.tsx:

```tsx
import { PerkPicker, SkillTree, BuffBar, spentPoints } from "@0xtrou/goozz-ui"

<PerkPicker perks={offer} rerolls={rerolls} onReroll={reroll} onConfirm={(perk) => game.takePerk(perk.id)} />

<SkillTree nodes={tree} ranks={ranks} onRanksChange={(next, change) => game.learn(change.id, change.to)}
  points={level * 2 - spentPoints(ranks, tree)} level={level} allowRefund />

<BuffBar buffs={effects.map((e) => ({ id: e.id, name: e.name, icon: e.icon, endsAt: e.endsAt }))}
  onExpire={(b) => game.removeEffect(b.id)} />
```

## Rarities, elements and look

- Rarity colours come from the palette (`--gz-rarity-common` … `--gz-rarity-legendary`). Pass `rarities` to use your own names and colours.
- Card elements come from `DEFAULT_ELEMENTS`; pass `elements` with your own set.
- Every `render*` prop (renderCard, renderDetail, renderArt, renderMarker, renderDetails…) swaps one part and keeps the rest.
- All five [palettes](https://framework.solo.engineer/goozz-ui/docs/palettes/) and the [glass material](https://framework.solo.engineer/goozz-ui/docs/materials/) apply to the game components too.

## Input and accessibility

- Mouse, touch and keyboard everywhere: drag items or press Space to pick up and arrow keys to move; arrow keys and +/− on the map; Enter on cards.
- Changes are announced to screen readers, and every control has a name.
- Tilt, foil, map glide and other motion turn off for people who ask for reduced motion.

## 2D, 3D, VR, AR & game engines

For 2D web games (React, Phaser or PixiJS with a React overlay) mount Game Kit components inside [GameShell](https://framework.solo.engineer/goozz-ui/docs/components/game-shell/) over your canvas. For 3D, VR and AR worlds (Three.js, React Three Fiber and WebXR), pair your 2D HUD with in-world 3D controls from [Goozz Spatial](https://framework.solo.engineer/goozz-ui/docs/spatial/) (`@0xtrou/goozz-ui/spatial`) — see them running together in the [Pump Station (3D / VR / AR)](https://framework.solo.engineer/goozz-ui/demos/pump-station/) playground. For Unity, the same tokens and class names map to UI Toolkit: see the [Unity guide](https://framework.solo.engineer/goozz-ui/docs/unity/).

Docs: https://framework.solo.engineer/goozz-ui/docs/game-ui/
