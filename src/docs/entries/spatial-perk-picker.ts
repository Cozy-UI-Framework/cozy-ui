import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-perk-picker",
  title: "Spatial Perk Picker",
  file: "spatial-perk-picker",
  section: "Game kit",
  order: 31,
  short: "3D Goozz perk picker: a row of rarity-edged perk cards, one chosen and raised, with Skip, Reroll and Take it under them.",
  card: {
    what: "The level-up choice in depth: perk cards with rarity edges, one chosen and confirmed.",
    props: "perks, value, onValueChange, onConfirm, rerolls, onReroll, onSkip, variant, labels",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "The 2D perk picker drawn in depth: a title, a row of perk cards (a column when the board is narrow) with their rarity edges, level lines and bodies, and a foot of Skip, Reroll and Take it. A card is chosen by a press and raised under a reward ring; a press on the chosen card, or Enter on it, confirms it. On the DOM mirror the cards are one radiogroup of radios, and the arrow keys choose the next card.",
  examples: [
    {
      id: "spatial-perk-picker-demo",
      description: "Three offers on a 3D board: a rare one, an upgrade at level two, and a locked one. Choose, reroll, skip or take the chosen perk; the status line names each.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialPerkPicker } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0, 0.5, 1.6], fov: 38 }}>
    <SpatialPerkPicker
      perks={offers}
      value={chosen}
      onValueChange={(id) => setChosen(id)}
      onConfirm={(perk) => take(perk)}
      rerolls={rerolls}
      onReroll={reroll}
      onSkip={skip}
    />
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>`,
  props: [
    { name: "perks", type: "SpatialPerk<T>[]", default: "required", description: "The offers: id, name, label, icon (one svg), description, rarity, tags, level, maxLevel, stats, locked and your own data. A new array with different ids replays the reveal (use it after a reroll)." },
    { name: "value / defaultValue", type: "string | null", default: "null", description: "The chosen perk's id: controlled with value, or initially chosen with defaultValue." },
    { name: "onValueChange", type: "(id, perk) => void", default: "", description: "Called when the choice changes, with the id (null when it is cleared)." },
    { name: "onConfirm", type: "(perk) => void", default: "", description: "Confirms the chosen perk: the Take it button, a second press of the chosen card (a double press chooses and confirms), or Enter on it. Setting it shows the button." },
    { name: "confirmLabel", type: "string", default: '"Take it"', description: "The Take it button's text." },
    { name: "title", type: "string", default: '"Pick a perk"', description: "The heading. It names the group of cards when no label is given." },
    { name: "subtitle", type: "string", default: "", description: "A line under the heading." },
    { name: "rerolls", type: "number", default: "", description: 'Rerolls left: shows "Reroll (2)", and the button is disabled at 0.' },
    { name: "onReroll", type: "() => void", default: "", description: "Called by the Reroll button. The game should pass a new perks array. Setting it shows the button." },
    { name: "onSkip", type: "() => void", default: "", description: "Called by the Skip button (take coins instead, for example). Setting it shows the button." },
    { name: "skipLabel", type: "string", default: '"Skip"', description: 'The Skip button\'s text, e.g. "Skip, +50 coins".' },
    { name: "variant", type: '"cards" | "list"', default: "by width", description: "cards forces a row of tall cards, list a column. By default a row when the board is at least 560px wide." },
    { name: "rarities", type: "Record<string, { label, color }>", default: "", description: "What each rarity is called and the colour of its card edge." },
    { name: "renderPerk", type: "(perk, state) => ReactNode", default: "", description: "Replaces the inside of a card: drawn on the card's own face, with its frame. The frame, the selection and the keyboard stay." },
    { name: "labels", type: "Partial<PerkPickerLabels>", default: "English", description: "Overrides the built-in text: title, new, upgrade, max, confirm, reroll, skip, chosen, locked, empty." },
    { name: "label", type: "string", default: "the title", description: "The accessible name of the group of cards on the mirror." },
    { name: "material", type: '"plastic" | "glass"', default: "inherits data-material", description: "Tactile plastic, or Liquid Glass: the rule's glass cards." },
    { name: "position / rotation / scale", type: "[number, number, number] / number", default: "[0, 0, 0] / 1", description: "3D transform in scene units (meters)." },
    { name: "box", type: "SpatialBox", default: "", description: "Where the picker stands in the frame around it, in design px. Its width is the box's." },
    { name: "width", type: "number", default: "560", description: "Width in design px when no box places it: the width at which the rule lays its cards in a row." },
    { name: "lift", type: "number", default: "0", description: "How far the picker stands off the face it is on, in design px, when `box` places it." },
    { name: "id", type: "string", default: "auto", description: "Stable id for SpatialA11yMirror." },
  ],
  notes: [
    "Carried from `.gz-perks`: the head and its gap, the padded row of cards with its 12px gap (16px in the wide row), the card's padding, its minimum height, its 4px rule and 3px border edge, its rarity edge, the 4px reward ring of the chosen card, its travel (6px up when chosen, 3px up when hovered, 2px down when pressed), the foot's 10px gap and the three buttons. Every number is held to the stylesheet by tests/spatial-perk-picker.test.mjs.",
    "The rarity badge chip is carried as the first line of a card's text (\"Rare · New\"), not as a chip; the level line sits in that line. The stats and tags are lines of text, in the order the 2D card lists them.",
    "A press chooses an unchosen card. A press on the chosen card confirms it, so a double press chooses and confirms as a double click does in 2D; Enter on the chosen card confirms it. The 2D click on the chosen card does nothing: that is the one departure, and it is how the keyboard confirms without a second key.",
    "The 2D foot reorders its buttons in a narrow container (Take it first); the 3D foot keeps one order: Skip, Reroll, Take it.",
    "Not carried yet: the 2D reveal's stagger and pop (`gz-perk-pop`) are not played; the cards are set in place. A card's icon is one svg as the 2D card takes it; an image URL is not drawn. The wide row's four-card wrap (two by two between 560 and 720px) is computed, not measured by a container query.",
    "Not a `SpatialList` in a `SpatialScroller`: the picker is the few perks offered at one choice (a fixed set of three cards in the 2D demo), laid in rows of the rule's width and never scrolled. A choice of a handful of perks is a fixed set, not a list.",
  ],
};
