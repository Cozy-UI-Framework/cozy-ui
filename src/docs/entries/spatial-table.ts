import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-table",
  title: "Spatial Table",
  file: "spatial-table",
  section: "Data display",
  order: 5,
  short: "3D Goozz table: the plain table on its board, the rows a list in a window that scrolls under the sticky header, the sort buttons of the rule on the columns that sort.",
  card: {
    what: "The kit's table with real depth: the board of the rule, grey sentence-case heads, and the rows scrolling under the header while the window mounts only what it shows.",
    props: "label, columns, rows, width",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Goozz table, the `.gz-table` of the kit with real depth: the board of `.gz-table-wrap` with a head strip 44px tall on the 2px outline rule, and the rows a window scrolls (`SpatialScroller`) while a `SpatialList` mounts only the ones it shows. A column that sorts carries the 2D sort button, cycling ascending → descending → off with its arrow swinging, shown on the active column only. The hovered and chosen tints of the rule lie over the board; a footer strip and a caption close it; a row that opens is a control of the mirror.",
  examples: [
    {
      id: "spatial-table-demo",
      description: "The village's fields: sortable Plot and Yield, one row chosen, a footer total and a caption, and a body that scrolls under the header. Press a head to sort, a row to open it.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialTable } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0.1, 1.3, 2.3], fov: 38 }}>
    <SpatialTable
      label="Today's fields"
      caption="Today's fields."
      width={640}
      height={250}
      columns={[
        { title: "Plot", sortable: true },
        { title: "Crop" },
        { title: "Yield", align: "end", sortable: true },
      ]}
      rows={[
        { id: "plot-1", cells: ["Plot 1", "Rice", "120 coins"] },
        { id: "plot-2", cells: ["Plot 2", "Bananas", "380 coins"] },
      ]}
      onRowPress={(row) => open(row.id)}
    />
  </Canvas>
</SpatialProvider>`,
  props: [
    { name: "label", type: "string", default: "required", description: "The accessible name of the table; the whole table reads as one set under it, its rows stepping by the list's arrows." },
    { name: "columns", type: "SpatialTableColumn[]", default: "required", description: "One per column: `title`, `width` (design px, or \"fill\" to share what the scrollbar leaves), `align: \"end\"` for numbers and dates (.is-num), `sortable`." },
    { name: "rows", type: "SpatialTableRow[]", default: "required", description: "Plain rows: an `id` and one cell per column — the words the cell shows, with an ink of the kit where one reads in a status colour." },
    { name: "sort / onSortChange", type: "SpatialTableSort | null", default: "null", description: "The column that sorts and the way it runs. Controlled with `sort`, kept by the table with `defaultSort`. Pressing a sortable head cycles ascending → descending → off." },
    { name: "selectedIds", type: "readonly string[]", default: "[]", description: "The rows whose data-state is \"selected\" — the chosen tint of the rule (--gz-reward 26%) behind them." },
    { name: "onRowPress", type: "(row: SpatialTableRow) => void", default: "", description: "Opens the row: the rows become controls that take their place on the mirror, named by their cells, with the kit's ring inside the row when the keyboard is there." },
    { name: "footer / caption", type: "SpatialTableFooterCell[] / string", default: "", description: "The footer strip (.gz-table__footer: the sunken face with the rule's light line) and the caption (.gz-table__caption, under the body)." },
    { name: "width / height", type: "number", default: "height: 560", description: "The board and its scrolling body, in design px. The height is the 2D data table's own default for the body; the scrollbar stands at the window's inner edge when the rows run past it." },
    { name: "material / position / rotation / scale", type: "", default: "", description: "As every Spatial control takes them." },
  ],
  notes: [
    "Built from the same numbers as the 2D `.gz-table__*`: heads 44px tall in --gz-text-muted at size-xs on the 2px outline rule, cells at --gz-space-3, sort buttons padded 4px 6px and swung -6px over the head's own padding (an is-num head swings the other way) with the 14px arrow, the plain row one line of the table's small text tall on the 2px sunken rule, the data variant's cells 52px.",
    "The rows are a SpatialList in a SpatialScroller from the first row, whatever the length: the window mounts only the rows it shows, the scrollbar stands at the window's inner edge, and the header stands at the window's top — where the 2D sticky header (position: sticky inside .gz-dt__scroll) stands.",
    "The sort button is a control of the mirror under the 2D data table's own names (\"Sort by Yield, descending\"); its arrow turns 180° for descending and is gone entirely at rest (.gz-table__sort[data-dir=\"none\"] svg: display none), and swings on the rule's rotate transition (var(--gz-motion-base) var(--gz-motion-ease-bounce)).",
    "The rule's transition of the row background (var(--gz-motion-fast) ease-out) is not carried: the hovered and chosen tints switch at once, where the 2D row fades them in. A paint is a canvas snapshot, and no pose carries it.",
    "Cells show one line each and never wrap (the data variant's white-space: nowrap); the plain table's wrapped cells are not carried. font-variant-numeric: tabular-nums of .is-num is not carried either — the cells right-align, not the figures.",
    "The flow margin of .gz-table-wrap (margin-bottom: calc(--gz-depth-lift-sm + 4px)) is a 2D page-flow margin: a 3D board stands where the app puts it.",
    "For sorting, searching, selection with checkboxes, filters and paging use the Spatial Data Table.",
  ],
};
