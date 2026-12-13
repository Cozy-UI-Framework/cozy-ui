import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-season-calendar",
  title: "Spatial Season Calendar",
  file: "spatial-season-calendar",
  section: "Game kit",
  order: 63,
  short: "3D Goozz season calendar: the month grid of a season, with today, the past days, the festivals and birthdays marked, and the events of the day in a list.",
  card: {
    what: "The kit's season calendar in depth: a grid of the season's days, the marks of its events, and a list of the selected day's events.",
    props: "day, season, year, daysInSeason, weekdays, startWeekday, events, selectedDay, defaultSelectedDay, onSelectDay, title, showList, labels",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Goozz season calendar, the kit's month grid for a season: four weeks of days by default, with today highlighted and the earlier days dimmed, the festivals, birthdays and markets marked on their days, the season's glyph and title above, and the events of the selected day in a list under the grid. Press a day to select it; the list follows.",
  examples: [{ id: "spatial-season-calendar-demo", description: "Spring, day 12 is today. Press a day to see what is on it: the status line names the day and its events." }],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialSeasonCalendar } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0, 0.5, 2.2], fov: 38 }}>
    <SpatialSeasonCalendar day={12} season="spring" year={2} events={events} onSelectDay={(d, list) => show(d, list)} />
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>`,
  props: [
    { name: "day", type: "number", default: "required", description: "Today, 1 to daysInSeason. Earlier days are dimmed." },
    { name: "season", type: '"spring" | "summer" | "autumn" | "winter"', default: "", description: "The season: its glyph and, with the year, the default title." },
    { name: "year", type: "number", default: "", description: "Shown in the default title, as \"Spring, Year 2\"." },
    { name: "daysInSeason", type: "number", default: "28", description: "Days in the season: four weeks by default." },
    { name: "weekdays", type: "string[]", default: "Mon to Sun", description: "The seven column headings." },
    { name: "startWeekday", type: "number", default: "0", description: "Which column day 1 falls in, 0 to 6." },
    { name: "events", type: "SpatialCalendarEvent[]", default: "[]", description: "{ day, label, icon, kind, data }. The icon is a node or an image URL; kind \"festival\", \"birthday\" or \"market\" picks the colour, any other is other." },
    { name: "selectedDay", type: "number | null", default: "", description: "Controlled selected day." },
    { name: "defaultSelectedDay", type: "number | null", default: "today", description: "The selected day when uncontrolled." },
    { name: "onSelectDay", type: "(day, events) => void", default: "", description: "Called when a day is pressed." },
    { name: "title", type: "ReactNode", default: "the season and year", description: "The heading above the grid." },
    { name: "showList", type: "boolean", default: "true", description: "Show the list of the selected day's events under the grid." },
    { name: "labels", type: "Partial<SeasonCalendarLabels>", default: "the 2D strings", description: "calendar, day, today, empty, events." },
    { name: "id / material", type: "string / \"plastic\" | \"glass\"", default: "auto / inherits", description: "Stable id for SpatialA11yMirror; plastic or Liquid Glass." },
    { name: "position / rotation / scale / box / lift", type: "", default: "", description: "Placement, as every Spatial piece: in metres, or centred on a box of a board in design px." },
  ],
  notes: [
    "The board is 440 px wide, the rule's max-width; its padding is 12 and its gaps 10 and 4, as .gz-cal writes them. A day is a square-ish cell of its column (the 1 to 1.05 aspect, at least 48 px).",
    "Not carried: the arrow keys between days (the mirror's Tab and Enter move through them), the dashed look of a past day (it is dimmed, not dashed), and the selection ring (a selected day is drawn in the info tone, a flat face).",
    "On the SpatialA11yMirror the grid is a `grid` named \"Season calendar\" of day buttons, each named as the 2D cell is (\"Day 12, Today, Lantern festival\"); the list is a `region` named \"Events on day 12\" of listitems.",
  ],
};
