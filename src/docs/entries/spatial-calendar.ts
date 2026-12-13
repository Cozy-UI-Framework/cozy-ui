import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-calendar",
  title: "Spatial Calendar",
  file: "spatial-calendar",
  section: "Forms",
  order: 70,
  short: "3D Goozz calendar: a board of date tiles with real depth — pick a day or a range, marked days get a dot, and the weeks scroll as a list.",
  card: {
    what: "The kit's calendar in depth: a board whose days lift, sink and stand chosen on their own walls.",
    props: "mode, selected, month, marked, disabled, weekStartsOn",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Goozz calendar, the `.gz-calendar` of the kit with real depth: a board with a head of two nav buttons and the month, over a grid of six weeks. Every day is a control: hovered it wears the satin dome on a 3px drop, chosen it is the dome over `--gz-reward`, today wears a ring and a marked day a dot of `--gz-success`. A range lays its band of `--gz-reward` between its two ends and previews its second end under the pointer. The weeks are a list in a `SpatialScroller`, from the first row whatever the length.",
  examples: [
    {
      id: "spatial-calendar-demo",
      description: "One board in single and range mode, with marked days and Sundays out of reach. Tap a day, or step the weeks with the arrows and choose with Enter.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialCalendar } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas shadows camera={{ position: [0.12, 1.45, 2.75], fov: 38 }}>
    <SpatialCalendar mode="range" marked={[today]} disabled={(day) => day.getDay() === 0} />
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>`,
  props: [
    { name: "mode", type: '"single" | "range"', default: '"single"', description: "Single picks one day and picking it again clears it. Range sets the start with the first tap and the end with the second (the start again clears the range, and an end before its start turns the two over)." },
    { name: "selected", type: "Date | { from?: Date; to?: Date }", default: "controlled", description: "The selection. Leave it out and the calendar reports through onSelect while the app owns none — as the 2D component is, the selection is always the app's." },
    { name: "onSelect", type: "(selection) => void", default: "", description: "Called with the day (single) or the range (range) a tap chooses." },
    { name: "month, defaultMonth, onMonthChange", type: "Date, Date, (month: Date) => void", default: "uncontrolled", description: "The month shown. The nav buttons and a day chosen outside the month move it; it always stands on the 1st." },
    { name: "marked", type: "Date[]", default: "", description: "Dates with a 6px dot of --gz-success under the number, on a ring of the face it sits on (--gz-reward where the day is chosen)." },
    { name: "disabled", type: "(day: Date) => boolean", default: "", description: "Return true to disable a day: its number is the muted ink dimmed to the rule's 55% share, and it can be neither pressed nor chosen." },
    { name: "weekStartsOn", type: "0 | 1", default: "1", description: "0 = Sunday, 1 = Monday, as the 2D component is." },
    { name: "locale", type: "string", default: "the browser's", description: "BCP 47 locale for the month and weekday names." },
    { name: "aria-label", type: "string", default: "the month title", description: "The accessible name of the grid." },
    { name: "material", type: '"plastic" | "glass"', default: "inherits data-material", description: "Tactile plastic: the board on a thick outline with its top light, days that lift on their walls. Liquid Glass: a clear slab of the surface at --gz-glass-board, navs and chosen days as clear drops with the rule's soft shadows cast under them, the band at 22% (glass.css)." },
    { name: "position, rotation, scale", type: "[x, y, z], [x, y, z], number", default: "[0, 0, 0]", description: "Where the board stands, turned and sized. It is as big as the rule lays it out: 312 × 399 design px." },
  ],
  notes: [
    "The weeks are a SpatialList of week rows in a SpatialScroller on the board, from the first row, whatever the length. The grid never scrolls — a month is always six weeks and every one of them is shown — so the window is told not to move, as a window that only cuts what it shows is.",
    "To assistive technology the board is a grid (useSpatialGroup) whose days are its buttons, each read with its weekday, date, month and a `, marked` where it is one. Enter or Space chooses; the arrows step the weeks as a list's rows, Home and End the first and the last. The 2D grid moves the focus a day at a time by every arrow, Home and End inside the week, PageUp and PageDown the month (a year with Shift) and keeps the roving tab stop inside the month; the mirror carries only the row stepping, and every day is a tab stop of its own. The whole map of the 2D grid is `calendarFocusStep` in calendar-state.ts, held there against the 2D component, for whoever wires the rest of it.",
    "The 2D gridcell's `aria-selected` has no place on the mirror's buttons yet: a chosen day is said by its label and its group, not by a state attribute. The title's `aria-live=\"polite\"` is not carried either: a month change rewrites the grid's name, and is not announced by itself. The 2D row of weekday headers is a row of `role=\"columnheader\"` cells named by their long weekday; on the mirror the headers are only the board's text, and the grid is read as its day buttons in order.",
    "A day outside the month is the muted ink dimmed to the rule's 70% share, and a disabled one to its 55%; a disabled day is not struck through (`text-decoration: line-through`), and the tabular figures of `font-variant-numeric` are not carried: canvas text draws with the font's own figures.",
    "The `@media (max-width: 380px)` layout of the rule (36px columns, 34px days) has no counterpart: a 3D board has no viewport to ask. The board is always laid out at the rule's own size.",
    "Under Liquid Glass the board is a clear slab of the surface and casts no outer shadow of its own, as the kit's other 3D glass boards do not; the soft shadows under a nav button and under a chosen day are cast (SpatialCast), read whole from glass.css. A day or a nav held down under glass keeps its clear fill, a day squashes by the rule's own 1.04 by 0.94, and neither takes the plastic well shadows the `:active` rules write.",
  ],
};
