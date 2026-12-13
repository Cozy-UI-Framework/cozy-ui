import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-dropdown-menu",
  title: "Spatial Dropdown Menu",
  file: "spatial-dropdown-menu",
  section: "Overlays",
  order: 41,
  short: "3D Goozz dropdown menu: a board of rows that pops in under its trigger, chosen by pointer or keyboard, searched and with sub-menus of its own.",
  card: {
    what: "The kit's menu in depth: a search that stands outside the window, rows that scroll under it, a highlight that lifts.",
    props: "label, children, open, width",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Goozz dropdown menu, the `.gz-menu` of the kit with real depth: a board on a 3px outline that pops in under the control that names it, and fades out when a row is chosen, on Escape or Tab, or on a press outside. A search at its head stands outside the board's window, and the rows scroll under it, keeping only those that hold every word of the query: items 40px tall, with labels, separators and shortcuts, and a highlight that lifts the row 2px on a 3px drop. The row parts are exported for the select.",
  examples: [
    {
      id: "spatial-dropdown-menu-demo",
      description: "A village menu, open from the start: a search row at its head, actions with shortcuts and keywords, a marked checkbox, a radio set, a destructive row and a sub-menu. Type to search (\"furn\" finds Decorate), rest the pointer on a row, or step with the arrows.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialButton, SpatialDropdownMenu, SpatialMenuItem } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas shadows camera={{ position: [0.3, 0.6, 2.6], fov: 38 }}>
    <SpatialDropdownMenu label="Game menu" defaultOpen>
      <SpatialButton label="Menu" variant="primary" position={[0, 1.15, 0]} />
      <SpatialMenuItem label="Visit a friend" shortcut="V" onSelect={() => {}} />
      <SpatialMenuItem label="Decorate" shortcut="D" onSelect={() => {}} />
    </SpatialDropdownMenu>
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>`,
  props: [
    { name: "label", type: "string", default: "required", description: "The accessible name of the menu. The mirror reads the board as role=\"menu\" under it, the trigger as aria-haspopup=\"menu\" with aria-expanded while the board is open, and each row as what it is: a menuitem, or a menuitemcheckbox or menuitemradio with aria-checked. The row that opens a sub-menu is a menuitem with aria-haspopup=\"menu\" and aria-expanded while its board is open." },
    { name: "children", type: "ReactNode", default: "required", description: "The rows — SpatialMenuItem, SpatialMenuCheckboxItem, SpatialMenuRadioItem under a SpatialMenuRadioGroup, SpatialMenuLabel, SpatialMenuSeparator, SpatialMenuSub — a SpatialMenuSearch at their head, and, among them, the one control of the app that opens the board. Without a trigger the board stands in the middle of the view." },
    { name: "open", type: "boolean", default: "uncontrolled", description: "Opens and closes the board yourself; leave it out and the trigger, the rows and the keyboard do." },
    { name: "defaultOpen", type: "boolean", default: "false", description: "Whether the board is open when it first appears." },
    { name: "onOpenChange", type: "(open: boolean) => void", default: "", description: "Called when the board opens or closes by itself." },
    { name: "width", type: "number", default: "200", description: "The board's width, in design px — the min-width of .gz-menu. The rows fill it, and the scrollbar stands at the window's inner edge when the rows go past it." },
    { name: "material", type: '"plastic" | "glass"', default: "inherits data-material", description: "Tactile plastic: a board on a 3px outline, highlighted rows of secondary under the satin dome. Liquid Glass: a clear board, and a highlighted row a clear capsule with the glass rim (glass.css)." },
    { name: "SpatialMenuSearch props", type: "placeholder, emptyText, label, value, defaultValue, onValueChange, material", default: "\"Search…\", \"Nothing found\"", description: "The search row, declared first among the children. It stands outside the board's window (the 2D wrap is sticky), on the field of the kit (.gz-menu__search): a well on a thin border, the search glyph before the writing, a primary rim with the focus. Every word of the query must stand in a row's label or keywords, case and accents folded away (\"Café\" matches \"cafe\", đ a d), as the 2D search matches; the labels and the separators go while a query is typed, and a board left with nothing says emptyText." },
  ],
  notes: [
    "The board is the kit's floating layer (`SpatialLayer`, kind `menu`): its look, its place under the trigger, its pop in and its fade out are decided there from the rule, once. It scrolls when the rows go past it, as `.gz-menu` does (`overflow-y: auto`), with the scrollbar at the window's inner edge, outside the rule's padding.",
    "The rows are a `SpatialList` from the first row, whatever their number: only the rows the window shows are mounted, and the keyboard steps through them row by row (the arrows, Home and End, Enter and Escape on the mirror).",
    "The search row stands outside the board's window, over what it shows: the 2D wrap is sticky (`position: sticky`), so the rows scroll under it and its background is the board's own (`background: inherit`), painted with the slice of the board's gradient that stands behind it. The rows start below it, as they do in 2D, where the wrap is in the flow at the top of the scroll; the scrollbar runs the window's whole height, beside the search too.",
    "The highlight is the focus indicator: `.gz-menu__item` has `outline: none`, so a row the keyboard is on lifts 2px on a 3px drop, exactly where the pointer puts it. The typeahead of the 2D menu (Radix's own) is on the mirror: a printable key moves to the next row whose name starts with what has been typed, forgotten a second after the last key.",
    "A sub-menu (`SpatialMenuSub`) is a board of the same parts standing beside its row, out of the board's own window as the 2D content stands out of its own. It opens when the row is chosen, and closes with Escape or a press outside, or when its row scrolls out of the board. Radix also opens it with ArrowRight from the row and closes it with ArrowLeft; the mirror does not carry those two keys yet.",
    "Every row closes the board after its own act, as the 2D one does — the checkbox row marks itself and closes too (Radix's DropdownMenu closes on a checkbox item; the Select is the one that stays open). A query filters the sub-boards' rows as it filters the board's.",
    "The board opens from the trigger by pointer and by the mirror's activation (Enter or Space on the trigger), as the 2D trigger's click opens it; the trigger's node on the mirror says what it opens and whether it is open.",
    "The trigger opens its board on ArrowDown, Enter and Space, with the focus on the first row, and a sub-menu opens on ArrowRight (Enter and Space too), with ArrowLeft closing it back to its row, as Radix's menu does (a menu's trigger has no ArrowUp). The rows' aria-posinset and aria-setsize count the options and items only, not the labels and separators. Not carried from the 2D search yet: the field takes no focus when the board opens (the 2D one focuses it right away, so people can type at once — Tab reaches it here), and ArrowDown and Enter in it do not step into the rows yet. Not carried from the 2D component: the `DropdownMenuGroup` wrapper (the mirror reads the radio set as marked rows of the board, not under a role=\"group\" node, so that the arrows step the whole board once).",
  ],
};
