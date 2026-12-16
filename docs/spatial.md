# Goozz Spatial (3D / VR / AR)

@goozz-ui/ui/spatial three.js r159+ · React Three Fiber v9 · WebXR Plastic & Liquid Glass

3D UI controls mounted directly on objects inside your WebGL, VR and AR scenes — shipped inside `@goozz-ui/ui/spatial` with shared system versioning, automatic [Liquid Glass](https://www.goozz.io/docs/materials/#spatial-glass) support (`data-material="glass"`), and zero Three.js footprint for 2D apps. Mouse, touch, VR controller rays and AR taps share one press/release/cancel rule set and a synchronized keyboard/screen-reader DOM mirror.

**Works with three.js.** Goozz Spatial is compatible with three.js r159 and newer through React Three Fiber v9 and `@react-three/xr` v6. The controls are real meshes in your scene: they share its camera, lights and depth, so you can add them to an existing R3F project without changing how it renders.

Interactive Pump Station Playground

Try the 3D Test button mounted on the pump body, watch the 3D gauge needle and 2D time-series chart update together, orbit behind the pump for real occlusion, and switch between Desktop 3D, VR and AR placement.

[Open Pump Station →](https://www.goozz.io/demos/pump-station/)

## Spatial components

### Components

**SpatialButton** 3D / XR

3D plastic button mesh + dedicated hit area that depresses physically along its local -Z axis on press, with hover/focus rim, pending 3D spinner, disabled state and optional GoozzSound click.

`label`, `variant`, `position`, `rotation`, `travel`, `pending`, `disabled`, `onPress`

**SpatialLabel** 3D / XR

High-DPI 3D anchor pill that either faces the camera (billboard) or keeps a fixed angle, with occlusion rules (depth, hide or fade) when scene geometry blocks the view.

`text`, `subtitle`, `position`, `facing`, `occlusion`, `selected`, `tone`

**SpatialPanel** 3D / XR

Sculpted 3D board with title, metrics, embedded SpatialButton CTAs and close button — mounted flush on a machine or floating beside the selected object, with real depth occlusion.

`title`, `subtitle`, `metrics`, `size`, `anchor`, `facing`, `open`, `onClose`, `interactive`, `onPress`

**SpatialGauge** 3D / XR

3D beveled circular dial with high-contrast scale ticks, threshold colour zones, oblique-readable numeric readout and a spring-driven 3D needle.

`label`, `value`, `min`, `max`, `unit`, `zones`, `position`, `radius`

### Forms

**SpatialCheckbox** 3D / XR

The kit's checkbox with real depth: a well that turns into a raised success block carrying the check mark, with the kit's jelly and stamp animations.

`label`, `checked`, `defaultChecked`, `onCheckedChange`, `disabled`, `size`

**SpatialSwitch** 3D / XR

The kit's switch with real depth: a jewel thumb sliding across its well, with pending, error and disabled states.

`label`, `checked`, `onCheckedChange`, `pending`, `error`, `disabled`, `size`

**SpatialRadioGroup** 3D / XR

Round wells in a row or a column, the chosen one holding the success jewel. One keyboard tab stop with arrow keys.

`label`, `value`, `onValueChange`, `orientation`, `gap`, `disabled`

**SpatialToggleGroup** 3D / XR

A sunken tray of keys that stay pressed in while chosen: one choice or several, laid out from their labels.

`label`, `type`, `value`, `onValueChange`, `gap`, `disabled`

**SpatialSlider** 3D / XR

A sunken track with a reward-coloured run and a jewel thumb to drag, click or step with the keyboard.

`label`, `value`, `min`, `max`, `step`, `onValueChange`, `pending`, `error`, `disabled`, `width`

**SpatialInput** 3D / XR

A field of one line to type in: press in it, drag to select, double click for a word.

`label`, `value`, `defaultValue`, `onValueChange`, `placeholder`, `masked`, `invalid`, `disabled`, `width`

**SpatialTextarea** 3D / XR

A field of several lines: the text wraps, Up and Down move by lines, a wheel scrolls it when it is full.

`label`, `value`, `defaultValue`, `onValueChange`, `placeholder`, `invalid`, `disabled`, `width`, `height`

**SpatialCalendar** 3D / XR

The kit's calendar in depth: a board whose days lift, sink and stand chosen on their own walls.

`mode`, `selected`, `month`, `marked`, `disabled`, `weekStartsOn`

**SpatialSelect** 3D / XR

The kit's select in depth: a trigger pressed in on the well while its board of menu rows stands under it, a check stamped into the chosen row.

`label`, `children`, `value`, `multiple`, `placeholder`

### Simulation & controls

**SpatialKnob** 3D / XR

The kit's rotary dial with real depth: a cap that turns from -135° to 135° over the arc it paints.

`label`, `value`, `min`, `max`, `step`, `ticks`, `size`, `tone`, `pending`, `error`, `disabled`

**SpatialTimeSeriesChart** 3D / XR

A card telemetry board with the 2D chart's plot painted in it: grid, thresholds, series lines and areas, scrubber and tooltip.

`series`, `thresholds`, `title`, `unit`, `min`, `max`, `height`, `selectedId`, `onSelectSeries`, `pending`, `error`, `emptyText`

**SpatialStatusIndicator** 3D / XR

The kit's status lamp with real depth: a glowing jewel in the shape its kind draws, on the pill of the kit.

`status`, `label`, `variant`, `pulse`, `selected`

### Layout

**SpatialAccordion** 3D / XR

The kit's accordion with real depth: rows that open alone (or each on its own), the open one's content unfolding while the rows below follow the fold, and the chevron turning down to up.

`items`, `type`, `collapsible`, `value`

**SpatialSeparator** 3D / XR

The kit's groove with real depth: 2px of --gz-outline-soft and the light line its rule throws beside it.

`orientation`, `length`

### Overlays

**SpatialDialog** 3D / XR

The kit's dialog in depth: a framed board centred in the view, bouncing in over the scene it dims.

`trigger`, `title`, `description`, `open`

**SpatialSheet** 3D / XR

The kit's sheet in depth: a board along an edge of the view, sliding in on gz-slide-r, -l, -t or -b.

`trigger`, `side`, `title`, `description`, `open`

**SpatialPopover** 3D / XR

The kit's popover in depth: a framed board that pops in under its control, with an arrow to it.

`trigger`, `label`, `side`, `align`, `open`, `width`

**SpatialTooltip** 3D / XR

The kit's tooltip in depth: a wooden tag with a real pointer, standing off what it explains.

`content`, `side`, `open`, `delay`

**SpatialDropdownMenu** 3D / XR

The kit's menu in depth: a search that stands outside the window, rows that scroll under it, a highlight that lifts.

`label`, `children`, `open`, `width`

### Feedback

**SpatialAlert** 3D / XR

The kit's notice board with real depth: four variants on their own tints, a glyph of the kit at the words' left, the title on a 1.35 line and the muted line under it.

`title`, `description`, `glyph`, `variant`

**SpatialProgress** 3D / XR

The kit's progress with real depth: a fill that springs along a sunken tube, stripes rolling across it.

`label`, `value`, `max`, `tone`, `size`, `pending`, `error`

**SpatialSkeleton** 3D / XR

The kit's placeholder with real depth: a sunken well and the sheen of its rule sliding across it.

`width`, `height`, `radius`

**SpatialToaster** 3D / XR

The kit's toast in depth: pale boards on a 6px drop, hung at the top of the view, a gap apart, each closing itself.

`toast()`, `toast.dismiss()`, `material`

### Data display

**SpatialTable** 3D / XR

The kit's table with real depth: the board of the rule, grey sentence-case heads, and the rows scrolling under the header while the window mounts only what it shows.

`label`, `columns`, `rows`, `width`

**SpatialDataTable** 3D / XR

The full list screen with real depth: sortable heads, search and facets, row selection with bulk actions, paging, and honest loading, empty and error states.

`label`, `columns`, `data`, `facets`, `bulkActions`

**SpatialBadge** 3D / XR

The kit's chip with real depth: nine variants on their faces (reward and default share one), a drop of outline under each, and a bob that draws the eye.

`label`, `variant`, `bounce`

**SpatialAvatar** 3D / XR

The kit's disc with real depth: a picture fitted to the circle, a fallback painted as the rule paints it, and the tilt of :hover.

`src`, `fallback`, `size`

### Navigation

**SpatialBreadcrumb** 3D / XR

The trail of links behind the current page, the kit's chevron between neighbours, wrapped as the 2D trail wraps.

`crumbs`, `page`, `label`

**SpatialPagination** 3D / XR

The pages around the current one as the kit's own square buttons, a step back and forth, the dots where pages hide.

`page`, `pageCount`, `onPageChange`

**SpatialTabs** 3D / XR

A sunken tray of triggers, the rule's one indicator sliding beneath the active one, the panel rising in as a tab takes its turn.

`label`, `value`, `onValueChange`

### Motion & video

**SpatialDisplayText** 3D / XR

Big outlined lettering for titles, callouts and game moments, with the kit's face, outline and wall drawn in depth.

`children`, `size`, `tone`

**SpatialGoozzFrame** 3D / XR

A clock for a scene: the pieces below it draw at the time you give, one frame at a time, as a GoozzFrame does in 2D.

`time`, `children`

### Game kit

**SpatialGameMap** 3D / XR

The kit's map in depth: regions, routes, clouds, pins and bubbles, the player, a waypoint, and the sheet a chosen place opens.

`mapWidth`, `mapHeight`, `regions`, `paths`, `markers`, `kinds`, `player`, `waypoint`, `selectedId`

**SpatialItemInfo** 3D / XR

The kit's item card in depth: three variants, five rarities, the +/- of a compare item, and the actions of the foot.

`item`, `compareTo`, `variant`, `rarities`, `width`

**SpatialCharacterInfo** 3D / XR

The kit's character sheet in depth: full and compact, the bars of the kit's own progress, the chips of the kit's own badges, and the slots of .gz-slot.

`character`, `variant`, `rarities`, `slotSize`, `selectedEquipment`, `onEquipmentSelect`, `actions`

**SpatialPerkPicker** 3D / XR

The level-up choice in depth: perk cards with rarity edges, one chosen and confirmed.

`perks`, `value`, `onValueChange`, `onConfirm`, `rerolls`, `onReroll`, `onSkip`, `variant`, `labels`

**SpatialSkillTree** 3D / XR

A talent tree in depth: learn ranks of nodes that need others, pan and zoom the stage, and read what each node does.

`nodes`, `branches`, `ranks`, `onRanksChange`, `points`, `level`, `allowRefund`, `onSelect`

**SpatialBuffBar** 3D / XR

The kit's buff bar in depth: round chips on a 3px drop with a ring that runs down, a time pill, a count and a tag.

`buffs`, `onExpire`, `onSelect`, `max`, `size`, `orientation`, `sort`, `emptyText`, `labels`

**SpatialInventory** 3D / XR

The kit's bag in depth: the head and the tools over the grid of .gz-slot tiles, items that drag and merge, and each item's own card beside its tile.

`items`, `onItemsChange`, `movable`, `stacking`, `canMove`, `title`, `categories`, `search`, `sorts`, `tooltip`, `selected`, `onSelect`

**SpatialItemCard** 3D / XR

The kit's collectible card in depth: two faces on one mesh, the flip and the tilt of the rule, the foil painted into the face, one width scaling the whole.

`card`, `size`, `flipped`, `flipOnClick`, `tilt`, `owned`, `selected`, `onSelect`, `elements`, `rarities`

**SpatialGallery** 3D / XR

The kit's collection book in depth: the shared board, the found/total bar, the bag's tools over the grid of cards, and the dialog viewer that steps through what opens.

`entries`, `groups`, `search`, `showProgress`, `cardSize`, `cardHeight`, `artScale`, `lockedName`, `openLocked`, `openId`, `onOpenChange`

**SpatialQuestLog** 3D / XR

The kit's quest journal in depth: two tabs, a list of quests with how far each has got, and the details of the one picked.

`quests`, `selectedId`, `onSelect`, `filter`, `onClaim`, `onTrack`, `onAbandon`, `labels`

**SpatialAchievements** 3D / XR

The kit's achievements board in depth: a grid of badges, the unlocked and the locked ones with their progress, and the details of the one picked.

`achievements`, `selectedId`, `onSelect`, `filter`, `onFilterChange`, `hideHeader`, `labels`

**SpatialDailyReward** 3D / XR

The kit's login calendar in depth: its days as tiles, today's reward ready to claim, the streak, and the countdown to the next one.

`days`, `claimedDays`, `currentDay`, `streak`, `canClaim`, `nextClaimAt`, `onClaim`

**SpatialPlotGrid** 3D / XR

The farm plots in depth: tiles in their states, crops at their stages, items dropped on a plot and strokes painted across them.

`tiles`, `columns`, `tool`, `onTileAction`, `onTilesAction`, `onDropItem`, `onTileReady`

**SpatialGrowthTimer** 3D / XR

The kit's countdown in depth: a ring that runs round as the time passes, a bar, or a chip, each with its time and a speed-up at a price.

`startedAt`, `endsAt`, `variant`, `size`, `paused`, `label`, `icon`, `format`, `onComplete`, `speedUp`, `onSpeedUp`, `wallet`, `currencies`

**SpatialDayClock** 3D / XR

The kit's in-game time HUD in depth: a sky dial drawn from the 2D component's own svg, the time in big figures, and the season and weather tags.

`minutes`, `day`, `weekday`, `season`, `weather`, `year`, `variant`, `use24h`, `size`, `labels`

**SpatialSeasonCalendar** 3D / XR

The kit's season calendar in depth: a grid of the season's days, the marks of its events, and a list of the selected day's events.

`day`, `season`, `year`, `daysInSeason`, `weekdays`, `startWeekday`, `events`, `selectedDay`, `defaultSelectedDay`, `onSelectDay`, `title`, `showList`, `labels`

**SpatialGameShell** 3D / XR

The game's frame in depth: a stage with a HUD over it, side panels that slide in from an edge, and an overlay that bounces in.

`panels`, `overlay`, `hud`, `onLayersChange`, `onStageFocus`, `mobileBreakpoint`

**SpatialDialogueBox** 3D / XR

The NPC conversation box in depth: a typed line, a speaker's plate and portrait, and numbered choices.

`line`, `speed`, `onAdvance`, `onChoose`, `onSkip`, `size`, `keys`

**SpatialRewardReveal** 3D / XR

The kit's celebration in depth: a hero, the rewards popping in with a rarity, and the Claim button.

`open`, `title`, `rewards`, `variant`, `onClaim`

**SpatialGameMenu** 3D / XR

The pause menu in depth: a board of big buttons over the dimmed game, and a settings view built from data.

`open`, `items`, `settings`, `values`, `onAction`, `onValueChange`, `settingsLayout`, `escapeToOpen`

**SpatialGameMoments** 3D / XR

One clock for a whole game moment: cut-ins, a skill charge, a flash, a combo and a victory banner, drawn at one time.

`time`, `children`, `distance`, `scale`

**SpatialCutIn** 3D / XR

A diagonal banner for a game moment: a tilted band with streaks, an outline and a wall, a big title and badges, sliding in and out from its clock.

`title`, `badges`, `portrait`, `tone`, `side`, `y`, `at`, `hold`, `slideIn`, `slideOut`

**SpatialSkillCharge** 3D / XR

A special-move panel: an iris over a reward wash with speed lines, the move's name, and a power bar that fills to 100% while the panel shakes.

`name`, `portrait`, `to`, `from`, `until`, `nameAt`, `label`

**SpatialVictoryBanner** 3D / XR

A victory callout: display letters that rise and bob in turn over an outlined confetti burst, with a slot under them for a result.

`text`, `at`, `stagger`, `confetti`, `scale`, `children`

**SpatialComboCounter** 3D / XR

A combo badge that swells from 40% to full size on each rise of the count, in the font the rule gives it.

`count`, `changedAt`, `label`, `tone`, `showZero`

**SpatialScoreboard** 3D / XR

A score card for a game: two names in capitals and two scores between a separator, each score bumping when it changes.

`home`, `away`, `separator`, `live`

**SpatialCharacterPortrait** 3D / XR

The kit's character face in depth: a round head with cheeks and eyes, a mood, a topper, and a framed badge.

`mood`, `topper`, `skin`, `hair`, `topperColor`, `framed`, `size`, `label`

**SpatialSpeedLines** 3D / XR

Action lines for a game moment: rays from the centre of the view or streaks across it, in the surface colour at 55%.

`kind`, `count`, `speed`, `color`, `at`

**SpatialScreenFlash** 3D / XR

An impact flash over the whole view, peaking at the times you name, in the surface or the reward colour.

`at`, `width`, `peak`, `tone`

**SpatialCurrencyBar** 3D / XR

The kit's wallet in depth: sunken pill chips on a 3px drop, the amount counting up while a delta pill rises off the chip.

`wallet`, `currencies`, `caps`, `onAdd`, `onCurrencySelect`, `highlight`, `compact`, `size`, `orientation`, `maxWidth`

**SpatialShop** 3D / XR

The kit's shop in depth: tabs for the categories, a grid of cards to buy, and a price that goes red when the wallet cannot cover it.

`items`, `wallet`, `currencies`, `categories`, `category`, `onBuy`, `onSelect`, `title`, `cardSize`, `columns`, `lowStock`, `sort`, `labels`

**SpatialPurchaseDialog** 3D / XR

The kit's purchase dialog in depth: the item, a stepper that a held press repeats, the total as price tags, the balances, and Buy.

`item`, `wallet`, `maxQuantity`, `onConfirm`, `onGetMore`, `status`

**SpatialCrafting** 3D / XR

The workbench in depth: pick a recipe, see what it takes and what the player has, craft, and collect the job when its timer runs out.

`recipes`, `have`, `queue`, `onCraft`, `onCollect`, `onSelectedChange`, `categories`

**SpatialOrderBoard** 3D / XR

The kit's order board in depth: tilted paper notes on pins, each with a countdown, the items it needs as have over need, its reward, and a Deliver button.

`orders`, `have`, `onDeliver`, `onDiscard`, `refreshAt`, `onRefresh`, `urgentBelow`, `title`, `cardSize`, `labels`

**SpatialLeaderboard** 3D / XR

The kit's ranking in depth: a podium for the first three, rows with each place's rank change and score, and tabs for the period.

`entries`, `currentPlayerId`, `periods`, `period`, `onPeriodChange`, `formatScore`, `loading`, `hasMore`, `onLoadMore`, `onSelect`, `podium`, `title`

### Props & camera

**SpatialTree** 3D / XR

A round, snug tree for the background of a scene, in three palette greens, with an optional breeze.

`tone`, `sway`, `scale`, `position`, `t`

**SpatialCameraPath** 3D / XR

A keyframed camera: shots eased between, a portrait pull-back and shake impulses, all functions of time.

`keys`, `t`, `shakes`, `portrait`, `loop`, `enabled`

**SpatialWorld** 3D / XR

A miniature world with a desktop orbit and optional VR or AR entry.

`preset`, `material`, `camera`, `mood`, `weather`, `quality`, `time`

**SpatialParallax** 3D / XR

Layers standing at real distances, moved by the same camera path, cuts, drift and kicks as the 2D ParallaxScene.

`camera`, `path`, `t`, `handheld`, `shakes`, `tilt`, `size`, `distance`, `position`

**SpatialPaperTear** 3D / XR

A sheet of paper that rips away along the 2D tear's ragged edge, with its torn rim and shadow.

`at`, `duration`, `progress`, `t`, `direction`, `seed`, `size`, `position`

## Three modes, one callback

| Mode | Input & Spatial behavior | Accessibility |
|---|---|---|
| **Desktop 3D** | Mouse & touch pointer events + Three.js `OrbitControls` (automatically pauses orbit while pressing a 3D control). | `SpatialA11yMirror` mirrors every 3D button, gauge and panel into keyboard-focusable DOM controls. |
| **VR** | WebXR immersive-vr session via `@react-three/xr` controller rays driving the exact same `useSpatialControl` state machine. | Generous hit colliders, oblique-readable high-DPI textures and shared callbacks. |
| **AR** | `SpatialArPlacementRig` preview reticle → tap to place UI cluster in space → reposition anytime, with desktop tabletop preview fallback. | Live region announces placement and telemetry updates. |

## Usage

For npm and shadcn GitHub Registry setup steps, see the unified [Installation guide](https://www.goozz.io/docs/installation/#spatial). Once installed, mount spatial controls directly inside your React Three Fiber `<Canvas>`:

PumpControls.tsx:

```tsx
import { Canvas } from "@react-three/fiber"
import { GoozzSoundProvider } from "@goozz-ui/ui"
import {
  SpatialProvider,
  SpatialA11yMirror,
  SpatialButton,
  SpatialGauge,
  SpatialLabel,
  SpatialPanel,
  SpatialOrbitControls,
} from "@goozz-ui/ui/spatial"

export function PumpControls({ pressure, testing, onTest }: Props) {
  return (
    <GoozzSoundProvider>
      <SpatialProvider>
        <Canvas shadows camera={{ position: [0, 1.3, 3], fov: 42 }}>
          <SpatialGauge label="PRESSURE" value={pressure} min={0} max={10} unit="bar" position={[-0.22, 0.75, 0.48]} />
          <SpatialButton label="Test" variant="reward" pending={testing} position={[0.22, 0.78, 0.47]} onPress={onTest} />
          <SpatialLabel text="V-102" position={[0.95, 0.96, 0.04]} facing="camera" occlusion="hide" />
          <SpatialOrbitControls />
        </Canvas>
        <SpatialA11yMirror />
      </SpatialProvider>
    </GoozzSoundProvider>
  )
}
```

Docs: https://www.goozz.io/docs/spatial/
