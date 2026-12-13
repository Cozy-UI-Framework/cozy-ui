import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-item-info",
  title: "Spatial Item Info",
  file: "spatial-item-info",
  section: "Game kit",
  order: 20,
  short: "3D Goozz item card: the rarity wash and its band, the icon in its sunken tile, the stats and their deltas, the value and the actions.",
  card: {
    what: "The kit's item card in depth: three variants, five rarities, the +/- of a compare item, and the actions of the foot.",
    props: "item, compareTo, variant, rarities, width",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Goozz item card, the `.gz-iteminfo` of the kit: the rarity wash fading into the surface under a 4px band of rarity, the icon in its sunken tile, the name with the ×n of a stack, the rarity chip and meta line, the sunken block of stats with the +/- the compare item gives them, and in the foot the value and the item's actions. `card` grows with its content, `compact` is the 260px card a tooltip shows, `panel` fills its container. Under Liquid Glass every variant is the glass board the rule makes of it.",
  examples: [
    {
      id: "spatial-item-info-demo",
      description:
        "The card of the 2D demo — the lotus hat against the straw hat, its +3 and +2 in the ink of a bad deal and its Equip, Sell and Drop — the compact moon gem, and the panel of this season's rice seeds against last season's, a minute sooner (the good way, lower), its Plant locked. Press an action and the toolbar says which; switch Liquid Glass on to see every card lie flat.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialItemInfo } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0.1, 0.9, 2.9], fov: 38 }}>
    <SpatialItemInfo
      item={{
        name: "Lotus hat",
        icon: <StrawHatIcon />,
        rarity: "rare",
        type: "Head",
        level: 8,
        description: "Woven by the best hands in the village.",
        stats: [
          { label: "Heat resist", value: "+7", amount: 7 },
          { label: "Charm", value: "+3", amount: 3 },
        ],
        value: 180,
        actions: [{ id: "equip", label: "Equip", variant: "reward", onPress: equip }],
      }}
      compareTo={{ stats: [{ label: "Heat resist", amount: 4 }] }}
    />
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>`,
  props: [
    { name: "item", type: "SpatialItemInfoItem", default: "required", description: "The item the card shows, as the 2D component reads it off its GameItem: name, icon (one <svg>) or iconImage (a URL, contain in the tile), quantity, rarity, type, level, description, stats, value and actions. React nodes of the 2D item (a type line, an icon of several nodes) are DOM, so a stat's label and value, the type and the value line are strings here." },
    { name: "compareTo", type: "{ stats?: { label?, amount? }[] } | null", default: "null", description: "Show +/- deltas against these stats, as the 2D compareTo is: nothing without a numeric amount, nothing when they are as much, good when it moves the way better says is better — in --gz-danger-ink, or in --gz-success when it moved the better way." },
    { name: "variant", type: '"card" | "compact" | "panel"', default: '"card"', description: "card is the 340px card (it grows with its content, as the 2D one does), compact the 260px card a tooltip shows (--gz-space-3 of padding, --gz-space-2 of gap, a 44px tile), panel fills its container — the face it is mounted on, or `width`." },
    { name: "rarities", type: "Record<string, RarityConfig>", default: "game-core's five", description: "What each rarity is called and what colour it is; --rarity is set to it, and the wash, the band, the tile's border and the chip read the rule through it. A rarity neither table knows shows no chip." },
    { name: "width", type: "number", default: "the variant's own", description: "Width in design px: 340 for card and panel on nothing, 260 for compact. The height is always the content's own." },
    { name: "material", type: '"plastic" | "glass"', default: "inherits data-material", description: "Tactile plastic, or Liquid Glass: the glass board the rule makes of it, flat, with the sheen, the rim and the rule's soft drops; compact keeps the 4px band of rarity." },
    { name: "position / rotation / scale", type: "[number, number, number] / number", default: "[0, 0, 0] / 1", description: "3D transform in scene units (meters)." },
  ],
  notes: [
    "The board is the rule composed once: the wash `linear-gradient(180deg, color-mix(in srgb, var(--rarity, var(--gz-surface-top)) 18%, var(--gz-surface-top)) 0, var(--gz-surface) 46px)` and the box-shadow's `inset 0 4px 0 color-mix(in srgb, var(--rarity, …) 70%, transparent)` painted from the rule's own words with `paintBackground` and the inset painter, the `0 4px 0 var(--gz-outline)` the wall the raised block stands on, everything laid from the padding edge as the 2D background is. Every length is the rule's or a token's: --gz-space-4 of padding, --gz-space-3 of gap (space-3 and space-2 on compact), --gz-radius-lg, a --gz-border-thick outline.",
    "The icon tile, the stats block and the rarity chip are the rule's own, too: the tile is `var(--gz-surface-sunken)` with the well of `var(--gz-shadow-well)` inside a --gz-border-thin border of the rarity pulled toward the outline, the icon filling the rule's 76% of it (56px, 44px on compact); the stats block is the sunken surface with the rows' 4px gaps and `var(--gz-space-2) var(--gz-space-3)` of padding; the chip is `.gz-rarity` at its 22px and `0 8px`, its wash and border read through --rarity.",
    "A delta is the 2D component's own arithmetic, kept pure in `item-info-state.ts` and tested against the delta() source line for line: looked up by the stat's label against the compare item, nothing when they are as much, `+3` or `-1`, good when it moves the way `better` says is better. The ink is the rule's: `var(--gz-danger-ink)`, or `var(--gz-success-text-on-surface, var(--gz-success))` for one that moved the better way.",
    "Under Liquid Glass every variant loses its border and takes the glass board — `var(--gz-glass-sheen)` over the surface at `--gz-glass-board`, the kit's sheen and rim — with the shadow the cascade leaves: the shared board's for card and panel (glass.css sets it on `.gz-iteminfo:not([data-variant=\"compact\"])`, over the `.gz-iteminfo` rule that keeps the band of rarity), the compact's own, band included. The rule's `backdrop-filter` has nothing to blur in a 3D scene and is not carried.",
    "On the SpatialA11yMirror the card is a named board (kind \"panel\", the item's name), and each action is the kit's own button on it: the variant the 2D action asks for — default is the primary, and ghost falls back to the outline, which the 3D kit has no button of. Actions are disabled with the item, as the 2D ones are.",
    "Not carried yet: the `ItemTooltip` wrapper (the compact card a hover or a focus opens beside a slot — it comes with the character sheet, whose equipment wears it); the `renderStats` and `formatValue` callbacks (they return React nodes — the value line takes `valueText`, a string); the `children` slot under the stats; the `margin-bottom: 4px` the 2D rule stacks its cards with (a 3D board stands where it is placed); the wrapping of the meta line and of the foot (each keeps its one row, so a meta line of many chips or a value and actions that together run wider than the board run past it, where the 2D foot wraps); the `kbd` chip of a shortcut on an action (`.gz-iteminfo__kbd` — SpatialButton shows one label) and its `aria-keyshortcuts`; the `font-variant-numeric: tabular-nums` of the value and the stats (a canvas cannot set it, the digits draw in the kit's own face); a `level` given as a React node, and an icon of several nodes (one `<svg>` or an image URL).",
  ],
};
