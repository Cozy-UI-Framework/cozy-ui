import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-character-info",
  title: "Spatial Character Info",
  file: "spatial-character-info",
  section: "Game kit",
  order: 30,
  short: "3D Goozz character sheet: the portrait on its rarity stage, the level chip, the bars, the status chips, the attributes and their +/-, the equipment slots.",
  card: {
    what: "The kit's character sheet in depth: full and compact, the bars of the kit's own progress, the chips of the kit's own badges, and the slots of .gz-slot.",
    props: "character, variant, rarities, slotSize, selectedEquipment, onEquipmentSelect, actions",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Goozz character sheet, the `.gz-character` of the kit with real depth: the shared game board with the portrait on its radial stage, the level chip, the name and title with the rarity chip, the xp bar, the stat bars, the status chips, the description, the grid of attribute tiles with the +/- of the gear, the grid of equipment slots, each the `.gz-slot` tile, and the app's actions under the sheet, each the kit's own small button. `full` is the 460px sheet; `compact` the 300px one of portrait, name, title, xp and bars. Under Liquid Glass it is the glass board the rule makes of it.",
  examples: [
    {
      id: "spatial-character-info-demo",
      description:
        "The sheet of the 2D demo — Mai, the rice farmer: her portrait, her level chip, the xp and the three bars (health, energy, mood with its own words), her three status chips, her four attributes with the gear's +/-, three equipment slots — the straw hat and the iron hoe in theirs, the back slot locked — and the demo's two actions under it, Visit farm and Send gift. Press a slot to choose it, an action to press it; beside her stands Bình's compact sheet, the one of the HUD. Switch Liquid Glass on to see the sheets lie flat and the tiles lie at half their tone.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialCharacterInfo } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0.15, 0.85, 3.4], fov: 38 }}>
    <SpatialCharacterInfo
      character={{
        name: "Mai",
        portrait: <CatFaceIcon />,
        rarity: "rare",
        title: "Rice farmer",
        level: 12,
        xp: { value: 640, max: 1000 },
        bars: [{ id: "hp", label: "Health", value: 82, max: 100, tone: "success" }],
        status: [{ id: "fed", label: "Well fed", tone: "success" }],
        attributes: [{ id: "str", label: "Strength", value: "12", bonus: 2 }],
        equipment: [{ id: "head", label: "Head", item: { name: "Straw hat", icon: <StrawHatIcon />, rarity: "uncommon" } }],
      }}
      selectedEquipment="head"
      onEquipmentSelect={(slot) => open(slot)}
      actions={[{ id: "visit", label: "Visit farm", variant: "reward", onPress: visit }]}
    />
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>`,
  props: [
    { name: "character", type: "SpatialCharacter", default: "required", description: "The sheet's content, as the 2D component reads it off its Character: name, portrait (one <svg>) or portraitImage (a URL, at 84% of the stage), rarity, title, level, xp, bars, status, description, attributes and equipment. The React nodes of the 2D Character are DOM, so labels, values and titles are strings here; a stat's icon, a bar's icon and a portrait are one <svg> or a URL." },
    { name: "variant", type: '"full" | "compact"', default: '"full"', description: "full is the 460px sheet; compact the 300px one of portrait, name, title, xp and bars (--gz-space-3 of padding, --gz-space-2 of gap, a 64px portrait) — no status, description, attributes or equipment, as the 2D compact renders none." },
    { name: "rarities", type: "Record<string, RarityConfig>", default: "game-core's five", description: "What each rarity is called and what colour it is; --rarity and --edge are set to it, and the portrait's ring, the chips and the slots read their rules through them." },
    { name: "slotSize", type: "number", default: "56", description: "The equipment tile size in px (--slot), as the 2D slotSize is. The tiles share the grid's columns, never smaller than --slot + 8px." },
    { name: "selectedEquipment", type: "string | null", default: "null", description: "The slot whose tile wears .gz-slot[data-selected]'s ring — 3px of --gz-reward at 55% round the outside of the border." },
    { name: "onEquipmentSelect", type: "(slot) => void", default: "", description: "Pressing a slot — pointer, touch, controller ray or the mirror — hands the slot back, as the 2D onEquipmentSelect does." },
    { name: "actions", type: "SpatialCharacterAction[]", default: "[]", description: "The app's actions under the sheet, as the 2D component's actions: each the kit's own small button (.gz-button--sm) by the words of its label and the Button variant it asks for — default is the primary, and ghost falls back to the outline — laid out in .gz-character__actions' row, which wraps as the 2D one does." },
    { name: "width", type: "number", default: "the variant's own", description: "Width in design px: 460 for full, 300 for compact — the max-widths their rules lay out with. The height is always the content's own." },
    { name: "material", type: '"plastic" | "glass"', default: "inherits data-material", description: "Tactile plastic, or Liquid Glass: the glass board the rule makes of it, the portrait's ring pulled to white over the rim and the float, the slots over the clear fill, the attribute tiles at half their sunken tone." },
    { name: "position / rotation / scale", type: "[number, number, number] / number", default: "[0, 0, 0] / 1", description: "3D transform in scene units (meters)." },
  ],
  notes: [
    "The board is the shared game board's rule composed once (components.css, the rule `.gz-inventory, .gz-character, .gz-gallery` shares): the surface fading top → 40% → bottom painted from the rule's own words, the `inset 0 3px 0` light the first entry of its box-shadow, `--gz-space-4` of padding and `--gz-space-3` of gap (space-3 and space-2 on compact), a --gz-border-thick outline in --gz-radius-lg; the drop is the wall the raised block stands on at --gz-depth-lift, in the board's own --gz-surface-wall, on the outline band. The rule's blurred contact shadow is the shadow the scene's directional light casts for real, as on every raised piece.",
    "The bars are the kit's own progress bars (SpatialProgress at its sm size — the 14px, thin-bordered, full-rounded sunken track its own rule writes, which `.gz-statbar__track` stands at too), with `.gz-statbar`'s head laid around them: the 18px icon, a 6px gap, the label in --gz-text at the left, the value in --gz-text-muted at the right, 4px of gap to the track, `--gz-space-2` between the bars. The fill's tones are the ones spatialAccent names — success, info, reward, primary, danger — which is `ProgressTone`'s own set now that info has joined it. Not carried: a tone given as a CSS colour of the app's own, and the gloss layer of `.gz-statbar__fill` (a fill of `.gz-progress` wears its own rule's stripes when full or pending), and the width transition of the 2D fill (the 3D fill slides on its transform).",
    "The status chips are the kit's own badges (SpatialBadge) on the board, sized by badge-state's own arithmetic so the row the layout makes is the row the badges draw; the tone of a chip is the badge variant of the same name. The rarity chip in the title line is `.gz-rarity`, kept to its rule as the item card's is.",
    "An equipment slot is the 2D `.gz-slot` tile composed: the radial wash of the rarity over the sunken face (or the rule's stripes on a locked tile), the well of --gz-shadow-well inside the rarity-tinted edge (pulled to white over the clear fill under glass, at calc(--gz-radius-md + 4px)), the icon at 72% of the tile, the stack count in white over the rule's own stroke at right 4px bottom 2px, the corner chip in the outline, the meter strip filled to --meter in --gz-success, and on a chosen tile the 3px ring of --gz-reward at 55%. Each slot is a button on the mirror named as the 2D aria-label is (\"Head: Straw hat\"), and presses hand the slot back, as the 2D onClick does.",
    "The level chip stands right -10px bottom -10px of the portrait, as the 2D absolute places it — it may lie over what comes below, as the 2D chip does. It is the dome of the kit over --gz-reward (the rule's `var(--gz-shadow-plastic), var(--gz-reward)`) in a thin outline, its level in --gz-reward-text, 2px of outline under it.",
    "On the mirror the sheet is a named board (kind \"panel\", the character's name), each bar a progressbar with its value and range (the 2D track's role=\"meter\"), and each equipment slot a button.",
    "Not carried yet: the `ItemTooltip` on the equipment (the compact item card a hover opens beside a slot — it comes with the item card's own tooltip piece); the `actions` row (the 2D one is a React node of the app's own buttons, which a WebGL face cannot draw from nodes); `renderPortrait` and `children` (React nodes); the `placeholder` of an empty slot (the 2D one draws the app's icon at opacity 0.3, which a 3D tile has no way to fade — the locked tile keeps the rule's stripes and its muted ink); the lock's own `<svg>` of the 2D ItemSlot (the kit has no glyph of it; a locked tile paints the rule's stripes in the muted ink); `hideSingleQuantity` (the count shows from two up, as the 2D default does); a bar tone given as a CSS colour of the app's own; the gloss layer and the width transition of `.gz-statbar__fill`; `font-variant-numeric: tabular-nums` (a canvas cannot set it); the 2D board's `max-width` shrinking with a narrow container (the width is the sheet's own); the blurred contact shadow of the board's box-shadow; the hover lift and scale of `.gz-slot` (the 3D tile presses in place, as a button of the kit does).",
    "In detail: 3D Goozz character sheet, the `.gz-character` of the kit with real depth: the shared game board — the surface fading from top through 40% to the bottom inside its 3px outline, the 3px light along its top edge, the block standing on its own wall and outline ring — with the portrait on the radial stage of `--gz-surface-top` and `--gz-page-sky` behind the rarity-tinted ring, the level chip of `--gz-reward` standing out of the portrait's corner, the name on the rule's own 1.15 line, the title line with the rarity chip, the xp bar, the bars of the sheet — the kit's own progress bars in the tones `.gz-statbar`'s `--fill` names, the head of label and value around them — the status chips, which are the kit's own badges, the description, the grid of attribute tiles with the +/- of the gear after each value, and the grid of equipment slots, each the `.gz-slot` tile — the radial wash of the rarity over the sunken face, the well, the rarity-tinted edge, the stack count over its stroke, the corner mark, the meter strip — a button on the mirror, chosen in the 3px ring of `--gz-reward`. full is the 460px sheet; compact is the 300px sheet of portrait, name, title, xp and bars. Under Liquid Glass it is the glass board the rule makes of it, the tiles lying at half their sunken tone over the glass."
  ],
};
