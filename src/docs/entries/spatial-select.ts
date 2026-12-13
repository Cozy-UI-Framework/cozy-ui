import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-select",
  title: "Spatial Select",
  file: "spatial-select",
  section: "Forms",
  order: 71,
  short: "3D Goozz select: a trigger that presses in while its menu board of options stands under it — single or multiple choice, grouped, chosen by pointer or keyboard.",
  card: {
    what: "The kit's select in depth: a trigger pressed in on the well while its board of menu rows stands under it, a check stamped into the chosen row.",
    props: "label, children, value, multiple, placeholder",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Goozz select, the `.gz-select` of the kit: a raised block on a 4px wall and the 3px outline band, its 18px chevron turned down at rest and up while open; it lifts 1px on hover and stands pressed in while its board is open. The board is the menu's, popping in under the trigger; a `SpatialSelectOption` is a menu checkbox row marked while its value is chosen. A single select closes when an option is chosen; a multiple one stays open. Under Liquid Glass the trigger is a clear capsule without a border.",
  examples: [
    {
      id: "spatial-select-demo",
      description: "A crop to plant, grouped like the 2D demo and open from the start, and a multiple one that stays open while toppings are marked. Press a trigger, step with the arrows, or type to reach a row.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialSelect, SpatialSelectOption, SpatialMenuLabel, SpatialMenuSeparator } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas shadows camera={{ position: [0.3, 0.6, 2.6], fov: 38 }}>
    <SpatialSelect label="Crop" placeholder="Pick a crop…" position={[0, 0.6, 0]}>
      <SpatialMenuLabel label="Fields" />
      <SpatialSelectOption value="rice" label="Rice" />
      <SpatialSelectOption value="corn" label="Corn" />
    </SpatialSelect>
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>`,
  props: [
    { name: "label", type: "string", default: "required", description: "The accessible name of the trigger and of the board standing under it. The mirror reads the trigger as role=\"combobox\" with aria-expanded, the board as a listbox (role=\"listbox\") and each option as one of its options (role=\"option\") that is chosen or not (aria-selected), as the 2D select reads them." },
    { name: "children", type: "ReactNode", default: "required", description: "The options — SpatialSelectOption — and the groups of the 2D content: a SpatialMenuLabel naming each group and a SpatialMenuSeparator between them, as SelectGroup, SelectLabel and SelectSeparator stand in the 2D one." },
    { name: "value / defaultValue / onValueChange", type: "string | readonly string[]", default: "uncontrolled", description: "The chosen value, or the marked set of a multiple one; leave them out and the select keeps its own." },
    { name: "multiple", type: "boolean", default: "false", description: "Mark more than one option: the board stays open while rows are marked and unmarked, and the trigger says the labels joined with \", \", in the order they were marked. The 2D kit's select is single only — this is the 3D one's own extension, on the menu's checkbox rows." },
    { name: "placeholder", type: "string", default: "\"\"", description: "What the trigger says while nothing is chosen (.gz-select[data-placeholder], in --gz-text-muted, its chevron with it)." },
    { name: "open / defaultOpen / onOpenChange", type: "boolean, (open: boolean) => void", default: "uncontrolled", description: "Opens and closes the board yourself; leave it out and the trigger, the options and the keyboard do. Escape and a press outside close it either way." },
    { name: "disabled", type: "boolean", default: "false", description: ".gz-select:disabled: the resting block at 0.55 of its strength, its border dashed, nothing to press." },
    { name: "box / lift", type: "SpatialBox, number", default: "", description: "Where the trigger stands on a board (useSpatialFrame), in design px, and how far off the face it is. `width`, `height` and `position` are then not read." },
    { name: "width / height / position", type: "number, [number, number, number]", default: "0.42, 0.18, [0, 0, 0]", description: "The trigger's size, in metres — the height of --gz-size-control-md by default — and where it stands. The board is as wide as it and never narrower than 180px." },
    { name: "material", type: '"plastic" | "glass"', default: "inherits data-material", description: "Tactile plastic: the block on its wall, pressed in on the well while open. Liquid Glass: a clear capsule of the surface at --gz-glass-board on the sheen, --gz-radius-full and no border (glass.css); open, it sinks to its 1px wall and the rule's well is painted." },
    { name: "SpatialSelectOption props", type: "value, label, disabled, material", default: "", description: "What the option stands for, what it says, whether it can be chosen. Drawn by the menu package's own row: the check stamps into the chosen one, the highlight lifts it, and a disabled one keeps half its strength." },
  ],
  notes: [
    "The board is the kit's floating layer (`SpatialLayer`, kind `menu`, for `.gz-menu--select` is `.gz-menu`): its look, its place under the trigger, its pop in and its fade out are decided there from the rule, once, with the side offset the 2D content asks (SelectContent's `sideOffset` 6). It is as wide as this trigger and never narrower than the 180px of the rule — the 2D board takes `--radix-select-trigger-width` with the same floor. It scrolls when the rows go past it, with the scrollbar at the window's inner edge, outside the rule's padding.",
    "The options are the menu package's rows, and the component writes no row of its own: a `SpatialSelectOption` is a `SpatialMenuCheckboxItem` marked while its value is chosen, laid out by the menu's own board (`MenuBoard`) as a `SpatialList` in the board's window. The groups of the 2D content are the menu's label and separator rows; the board reads as one list, and the arrows pass over what cannot be chosen.",
    "The mirror reads the trigger, the board and its options as the 2D select reads them: the trigger role=\"combobox\" with `aria-expanded` both ways (Radix Select's trigger writes no `aria-haspopup`: a combobox opens a listbox by its name), the board role=\"listbox\", and each option role=\"option\" with `aria-selected` while it is the chosen one. Radix writes `aria-selected` on the chosen option only while that one is highlighted; here every chosen option says it.",
    "The typeahead is the menu's, on the mirror: a printable key moves the highlight to the next row whose name starts with what has been typed, forgotten a second after the last key. The 2D select's typeahead chooses the matched option at once; here it only moves the highlight, and Enter on the row chooses it.",
    "A value too wide for the trigger shrinks in both directions alike, keeping its letterforms, where the 2D value span clips itself with an ellipsis (`.gz-select > span`). The 2D `SelectValue` can hold any node the app renders; this trigger says the option's label, and the labels joined with \", \" of a multiple set.",
    "Under Liquid Glass the open trigger keeps the rule's own `[data-state=\"open\"]` box-shadow, as the cascade leaves it (glass.css rewrites only the resting capsule): the slab sinks to its 1px wall and the well is painted on the face. The 3px outline ring of the open shadow is carried in plastic by the outline band at the foot; under glass the band is the surface's frosted collar, so the ring is not outline there. The glass slab also glides on `--gz-motion-base`, where the rule writes `--gz-motion-fast` for the trigger's translate — the surface's own glass timing.",
    "The board opens from the trigger by pointer and by the mirror's activation (Enter, Space, ArrowDown, or ArrowUp on the trigger, as Radix's select opens it). Each label of the board opens a group on the mirror: a `role=\"group\"` named by the label, holding the options after it, as the 2D SelectGroup does. The options count in the set of the whole board (aria-posinset, aria-setsize), not the labels and separators. Not carried from the 2D component: Radix's value rendering (`SelectValue` with app-rendered content).",
    "In detail: 3D Goozz select, the `.gz-select` of the kit with real depth: a raised block on a 4px wall of `--gz-surface-wall` and the 3px outline band, with the kit's 18px chevron at the right turned down at rest and up while open (the rule's own `rotate` transition on `--gz-motion-base`). It lifts 1px on hover, and while its board is open it stands pressed in — the well in place of the rim, on a 1px wall — exactly what `[data-state=\"open\"]` writes. The board is the menu's (`.gz-menu--select` is `.gz-menu`): it pops in under the trigger with the 2D content's own side offset, as wide as the trigger and never narrower than the rule's 180px, and its rows are the menu package's, laid out by the menu's own board — a `SpatialSelectOption` is a menu checkbox row marked while its value is chosen (the 2D `SelectItem` is `.gz-menu__item` with the check in its `.gz-menu__indicator`), so the check stamps in (`gz-stamp`) as an option is chosen and the highlight lifts the row. The groups of the 2D content are its `SpatialMenuLabel` and `SpatialMenuSeparator` between the options. A single select closes when an option is chosen, as the 2D one does; a multiple one stays open while options are marked and unmarked."
  ],
};
