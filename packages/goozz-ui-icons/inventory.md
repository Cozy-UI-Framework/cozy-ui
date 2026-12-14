# Goozz Icons: inventory and checks (phase 0)

Read from `main` at `77511594` on 2026-12-14. Every icon Goozz UI draws today, where, and what shape; then the checks
against lucide-react and shadcn/ui, with source and date. Phase 2 moved them onto `@goozz-ui/icons`: see section 5 for what moved
and what stays art.

Lucide names below are the target names checked against `lucide@1.91.0` (an alias in brackets where Lucide renamed
the icon). "Extra" means Lucide has no such icon and Goozz draws its own.

## 1. The 18 glyphs (`src/components/ui/glyphs.tsx`)

The kit's named glyphs: viewBox 24, `fill="none"`, `currentColor`, round caps and joins, `aria-hidden`, stroke 3.2
unless the row says otherwise. Exported from `src/index.ts`, registry item `glyphs` (more than 15 items depend on it).
"Used in" counts the files under `src/` that name the glyph, `glyphs.tsx` itself left out.

| Line | Glyph | Shape | Stroke | Used in | Target |
|---|---|---|---|---|---|
| 15 | `CloseGlyph` | two diagonals, 6.5 to 17.4 | 3.2 | 9 (dialog, sheet, sonner, game-shell, reward-reveal, data-table, Header, alert demo, paint.ts) | `x` |
| 18 | `CheckGlyph` | tick, polyline of 3 points | 3.2 | 8 (checkbox, select, dropdown-menu, quest-log, daily-reward, growth-timer, …) | `check` |
| 21 | `PlusGlyph` | two centred strokes, 13 long | 3.2 | 2 | `plus` |
| 24 | `ChevronGlyph` | chevron pointing right (rotated by components) | 3.2 | 8 (accordion, select, calendar, breadcrumb, pagination, data-table, …) | `chevron-right` (and `-down`, `-left`, `-up`) |
| 27 | `SearchGlyph` | circle r 5.5 at (10.5, 10.5) and a handle | 3.2 | 6 (dropdown-menu, data-table, Header, CommandMenu, …) | `search` |
| 31 | `RainGlyph` | cloud and three rain strokes: the kit's warning (calm, never red) | 2.6 | 5 (sonner, alert demo, toast demo, …) | `cloud-rain` |
| 38 | `RiceGlyph` | rice ear: a curved stem and three grains | 2.4 | 7 (sonner: success, data-table demo, content.ts, …) | extra `rice` |
| 44 | `InfoGlyph` | circle r 8.5 (stroke 2.6), stem and dot | 3.2 | 4 | `info` |
| 47 | `SpinnerGlyph` | three-quarter ring, turned by an inline `gz-spin` animation | 3.2 | 3 (sonner, spatial-toaster, paint.ts) | `loader-circle` (alias `loader-2`); the spin moves to a class so `prefers-reduced-motion` stops it |
| 52 | `ArrowUpGlyph` | arrow up: stem and head | 3.2 | 3 (table, data-table) | `arrow-up` |
| 55 | `DotsGlyph` | three dots | 4 | 3 (pagination, …) | `ellipsis` (alias `more-horizontal`) |
| 59 | `OpenGlyph` | arrow up-right: diagonal and corner | 3.2 | 3 | `arrow-up-right` |
| 62 | `RefreshGlyph` | one open arc and a corner arrow | 2.8 | 2 (data-table) | `rotate-cw` |
| 65 | `ChevronsGlyph` | two chevrons pointing right | 3.2 | 3 (growth-timer, data-table) | `chevrons-right` |
| 68 | `FilterGlyph` | funnel | 2.6 | 2 (data-table) | `funnel` (alias `filter`) |
| 71 | `ColumnsGlyph` | rounded rect 16 × 14 and two dividers | 2.6 | 2 (data-table) | `columns-3` (alias `columns`) |
| 74 | `DropGlyph` | water drop | 2.6 | 3 | `droplet` |
| 77 | `TrashGlyph` | lid line, handle, bin without inner lines | 2.6 | 2 | `trash` |

## 2. Inline icon `<svg>` in `src/components/ui`

Icons only. The art (rings, charts, portraits, map layers, the reward chest) stays art and is listed after.

| File:line | Shape | Grid, stroke | Target |
|---|---|---|---|
| `skill-tree.tsx:267` | `Glyph`: one path handed in (zoom in `M12 5v14M5 12h14`, out `M5 12h14`, fit four corners, lines 802 to 804) | 24, stroke 3 | `plus`, `minus`, `scan` (fit) |
| `skill-tree.tsx:273` | `LockIcon`: padlock, filled | 24, fill | `lock` |
| `skill-tree.tsx:276` | `StarIcon`: five-point star, filled and stroked 1.5 | 24 | `star` |
| `shop.tsx:174` | `ClockIcon`: circle r 6 and two hands | 16, stroke 2 | `clock` |
| `shop.tsx:339` | tick (owned) | 16, stroke 2.6 | `check` |
| `crafting.tsx:246` | padlock: filled body, stroked shackle | 24, stroke 2.6 | `lock` |
| `plot-grid.tsx:104` | `Lock`: padlock, as crafting | 24, stroke 2.6 | `lock` |
| `game-core.tsx:129` | slot lock: padlock, as crafting | 24, stroke 2.6 | `lock` |
| `perk-picker.tsx:118` | `CheckMark`: tick | 24, stroke 3.6 | `check` |
| `game-map.tsx:823` | search: circle r 6.5 and handle | 24, stroke 2.6 | `search` |
| `game-map.tsx:915` | locate: ring, centre dot, four ticks | 24, stroke 2.4 | `locate-fixed` |
| `dialogue-box.tsx:245` | "more" marker: filled triangle pointing down | 24 | `triangle` (filled; or a chevron) |
| `game-menu.tsx:254` | back: chevron left | 24, stroke 3.2 | `chevron-left` |
| `quest-log.tsx:270` | back: chevron left | 24, stroke 3 | `chevron-left` |
| `quest-log.tsx:134` | `Pin`: map pin, filled, with a hole | 24, stroke 2 | `map-pin` |
| `order-board.tsx:181` | remove: x | 24, stroke 3 | `x` |
| `purchase-dialog.tsx:311` | minus | 16, stroke 3 | `minus` |
| `purchase-dialog.tsx:315` | plus | 16, stroke 3 | `plus` |
| `currency-bar.tsx:193` | plus (top up) | 16, stroke 3 | `plus` |
| `reward-reveal.tsx:70` | `Star`: filled star, outlined | 24 | `star` |
| `reward-reveal.tsx:81` | `LevelUp`: filled up arrow | 24 | `arrow-big-up` |
| `economy-core.tsx:30` | coin: gold disc, inner ring, shine | 32, colour art | extra `coin` |
| `economy-core.tsx:37` | gem: cut diamond, colour art | 32 | `gem` |
| `daily-reward.tsx:88` | `Flame`: streak flame, colour art | 24 | `flame` |
| `plot-grid.tsx:107` | `Seed`: seed mound, colour art | 24 | extra `seed` |
| `plot-grid.tsx:110` | `Drops`: four water drops, colour art | 24 | `droplets` |
| `plot-grid.tsx:115` | `Spark`: four-point sparkle, colour art | 24 | `sparkle` |
| `game-map.tsx:251` | `PlayerArrow`: navigation arrow, filled | 32 | `navigation-vertical` (alias `navigation-2`) |
| `game-map.tsx:259` | `Flag`: pole and pennant, filled | 32 × 40 | `flag` |

Art, stays as it is: `time-series-chart.tsx:218` (chart), `knob.tsx:215` (ring and ticks), `gauge.tsx:173` (dial),
`growth-timer.tsx:69`, `buff-bar.tsx:127` and `plot-grid.tsx:120` (progress rings), `reward-reveal.tsx:49` (open
chest, 140 × 120), `day-clock.tsx:47` and `:73` (weather and season art, 48 grid, colour), `day-clock.tsx:205` (sky),
`paper-tear.tsx:62`, `speed-lines.tsx:27`, `skill-tree.tsx:748` (edges), `game-map.tsx:293` (map layer),
`character-portrait.tsx:62` (portrait).

The colour art icons (coin, gem, flame, seed, drops, spark) are drawn with fixed fills and a thin outline. They map to
cozy Goozz Icons only if the founder wants them redrawn to the line standard; otherwise they stay art.

## 3. `src/spatial`

| File:line | What | Shape |
|---|---|---|
| `paint.ts:377` to `:426` | `GLYPH_TABLE`: the second copy of the 18 glyphs, for `paintGlyph` | the same `d` strings as section 1, entry lines 379 `close`, 381 `check`, 383 `plus`, 385 `chevron`, 387 `search` (a circle and a path), 389 `rain`, 397 `rice`, 405 `info` (circle at 2.6), 407 `spinner`, 409 `arrow-up`, 411 `dots` (4), 413 `open`, 415 `refresh` (2.8), 417 `chevrons`, 419 `filter` (2.6), 421 `columns` (a rounded rect and a path), 423 `drop` (2.6), 425 `trash` (2.6) |
| `skill-tree-state.ts:137` | `SKILL_TREE_ZOOM_GLYPHS` | zoom in, zoom out, fit: the paths of `skill-tree.tsx` 802 to 804 |
| `components/spatial-skill-tree.tsx:411` | the zoom buttons' `<svg>` | 24, stroke 3, one path from the table above |
| `map-path.ts:88` | `MAP_SHAPES` | player arrow (4 points, 32 grid) and flag (pole and pennant, 32 × 40), drawn on canvas |
| `components/spatial-day-clock.tsx:129` | sky gradient | art |

`tests/spatial-glyph.test.mjs` holds `GLYPH_TABLE` to `glyphs.tsx` stroke for stroke. `SpatialIcon`
(`icon.tsx`) rasterises any `<svg>` asynchronously; `icon-source.ts` drops the root's `class` and `style`, which is why
the tint colours are set on each path (`style` of the path, with the natural colour as the `fill` attribute) and not on
the root. Every other `<svg>` match under `src/spatial` is in a comment or a doc string.

## 4. Checks against current sources (2026-12-14)

### lucide-react

Source: the published package `lucide-react@1.91.0` (npm, read on 2026-12-14): `dist/esm/Icon.mjs`,
`createLucideIcon.mjs`, `shared/src/build/buildLucideIconNode.mjs`, `defaultAttributes.mjs`, `utils/hasA11yProp.mjs`.

- **Defaults** (`defaultAttributes`): `width` 24, `height` 24, `viewBox` `0 0 24 24`, `fill` `none`, `stroke`
  `currentColor`, `stroke-width` 2, `stroke-linecap` `round`, `stroke-linejoin` `round`. The plan's memory was right.
- **Props:** `size`, `color`, `strokeWidth`, `absoluteStrokeWidth` (default false), plus `width`, `height`,
  `className` and, new since the plan was written, `nonScalingStroke` (sets `vector-effect`) and a `LucideProvider`
  context that sets defaults for a subtree. Goozz Icons take `size`, `color`, `strokeWidth`, `absoluteStrokeWidth` and
  `className`, and pass `width` and `height` through as SVG props; the provider and `nonScalingStroke` are left for
  phase 3 (a founder call: they add weight to every icon).
- **absoluteStrokeWidth:** `strokeWidth * 24 / size`. Goozz Icons use the same formula.
- **Class names:** `lucide lucide-<name> lucide-<alias>`; Goozz Icons use `gz-icon gz-icon-<name>`.
- **a11y:** `aria-hidden="true"` unless a prop named `aria-*`, `role` or `title` is set (`hasA11yProp`). lucide-react
  then adds nothing: no `role`, no `<title>` element (a `title` prop becomes an attribute), no `focusable`. Goozz Icons
  go further, as the plan says: labelled icons get `role="img"` and a `<title>`, and every icon is `focusable="false"`;
  `aria-hidden` on its own does not count as a label.
- **Exports:** each icon under its PascalCase name, `<Name>Icon`, `Lucide<Name>`, and its aliases (`Home`,
  `HomeIcon`). Goozz Icons export `<Name>` and `<Name>Icon` and the aliases; not `Lucide<Name>`, so outward names
  stay Goozz.
- **Packaging:** ESM, one module per icon, `sideEffects: false`, licence ISC; `Icon.mjs` is marked `"use client"`
  (it reads the context). Goozz Icons have no context and no hook, so they need no `"use client"`.

### shadcn/ui icon sizing

Source: the published registry `https://ui.shadcn.com/r/styles/new-york-v4/<item>.json` (fetched 2026-12-14,
`last-modified: Sun, 13 Dec 2026 08:36:21 GMT`): `button`, `dropdown-menu`, `select`, `badge`, `dialog`, `checkbox`,
`command`.

- Components size child icons from the parent, not the icon: Button, DropdownMenu and Select carry
  `[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4` (16 px); Button's `xs` and
  `icon-xs` sizes use `size-3` (12 px); Badge uses `[&>svg]:size-3`. An icon with its own `size-*` class keeps it.
  DropdownMenu and Select also colour icons with `[&_svg:not([class*='text-'])]:text-muted-foreground`.
- So the icons must render well at 12 and 16 px, and they must not set a class that matches `size-` or `text-` (Goozz
  Icons set `gz-icon gz-icon-<name>` only). The plan's memory was right.
- shadcn components import `XIcon`, `CheckIcon`, `ChevronDownIcon`, `ChevronUpIcon` and `SearchIcon` from lucide-react,
  hence the `<Name>Icon` exports.

## 5. Phase 2: what moved (2026-12-14)

- **The 18 glyphs** (`glyphs.tsx`) are deprecated aliases of their icons (the targets of section 1; `RiceGlyph` is the
  `rice` ear), each at the stroke the kit drew it with. Functional glyphs are plain (`tint={false}`): close, check,
  plus, chevron, chevrons, search, arrow up, open, dots, refresh, filter, columns, trash and the spinner, because a
  tint inside a control (a checkbox tick, a select chevron, a table action) competes with the control's own face.
  The story glyphs of toasts and alerts keep the tint: rain, rice, info and drop. `SpinnerGlyph` turns by the class
  `gz-icon-spin`, which `prefers-reduced-motion` holds still.
- **Goozz Spatial** paints the same paths: `src/spatial/glyph-table.ts` is generated from the package's data by
  `scripts/build-spatial-glyphs.mjs` (`pnpm icons:generate`), and `paintGlyph` leaves out details below their minSize.
- **Inline icons swapped:** skill-tree zoom keys (plus, minus, scan; and its Spatial twin), lock badge and default
  star; shop clock and owned tick; the padlocks of crafting, plot-grid and game-core; perk-picker tick; game-map
  search and locate; game-menu and quest-log back chevrons; order-board remove; purchase-dialog minus and plus;
  currency-bar plus.
- **Left as art, on purpose:** the colour art icons (economy coin and gem, daily-reward flame, plot-grid seed, drops
  and spark), reward-reveal's star and level-up arrow, the map's player arrow and flag, quest-log's filled pin and
  dialogue-box's bouncing "more" triangle: filled, coloured game markers that are part of their component's look, not
  line icons. Redrawing them to the line standard is a founder call. *Done in section 6.*

## 6. Phase 4: the game markers in the line hand (2026-12-14)

The founder asked for the markers of section 5 in the approved cozy line hand. Each is now a Goozz Icon: the line in
`var(--gz-outline)`, the tint a strong game colour through the `colors` prop (never a solid fill), so a marker keeps
its look on a light palette and on Lantern alike. Every one keeps its component's box and placement.

| Marker | Was | Now | Tint |
| --- | --- | --- | --- |
| Economy coin (`DEFAULT_CURRENCIES.coin`) | 32-grid gold disc | `coin` | secondary `#F2C14E` |
| Economy gem (`DEFAULT_CURRENCIES.gem`) | 32-grid blue gem | `gem` | soft `#7FC4E0` |
| DailyReward streak flame (`DailyStreakFlame`, 20 px) | filled flame | `flame` (inner flame from 20 px) | secondary `#F2A33A`, accent `#FFE08A` |
| PlotGrid seed | brown mound and seed | `seed` | primary `#E2A93A` |
| PlotGrid drops (watered) | four filled drops | four `droplet`s at the old places and size | soft `#8CC8EE` |
| PlotGrid spark (fertilized, 22 px) | filled green star | `sparkle` | secondary `#9BD25C` |
| RewardReveal star (badge 132, big 110, sparks 22/16/14 px) | filled star | `reward-star` (**new**; its shine from 20 px) | secondary `var(--gz-reward)` |
| RewardReveal level-up arrow (44 px) | solid outline arrow | `arrow-big-up` | secondary `#FFF6DA` |
| GameMap player arrow (34 px) | filled arrow | `navigation-vertical`, line 2.4 | secondary `var(--gz-reward)` |
| GameMap waypoint flag (32 x 40) | pole and filled pennant | `flag`, framed `viewBox="0.5 -0.6 18 22.5"` so the pole's foot stays the anchor | accent `var(--gz-danger)` |
| QuestLog tracked pin (20 px) / Track button pin (18 px) | filled pin with a hole | `map-pin` (its heart from 20 px) | accent `currentColor` (primary) / the palette's accent in the button |
| DialogueBox "more" triangle (28 px) | solid triangle | `dialogue-next` (**new**) | the palette's secondary |

- **New icons (160 in all):** `reward-star` (a fat five-point star with a shine, no face, so it can carry a level
  number) and `dialogue-next` (a soft triangle pointing down). Both in the `goozz` group.
- **Goozz Spatial:** the player arrow and the flag are painted from the icons' own line and tint, generated into
  `MARKER_TABLE` of `src/spatial/glyph-table.ts` with the glyphs (`pnpm icons:generate`); `MAP_SHAPES` holds each
  mark's icon, frame and line width. The streak pill of `SpatialDailyReward` now draws its flame (it kept the room
  for one but drew none), rasterised from the 2D `DailyStreakFlame`. The currencies were already rasterised from
  `currency.icon`, so they follow the 2D coin and gem. Spatial's dialogue "next" is a labelled button and has no triangle.
- **Still art:** the reward chest of RewardReveal (an illustration, not a marker) and the docs' example art
  (map places, crops, items), which are app content, not kit icons.
