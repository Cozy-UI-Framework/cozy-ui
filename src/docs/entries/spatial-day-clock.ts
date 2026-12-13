import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-day-clock",
  title: "Spatial Day Clock",
  file: "spatial-day-clock",
  section: "Game kit",
  order: 62,
  short: "3D Goozz day clock: the game's time of day as a sky with the sun and the moon crossing it, the day, the season and the weather.",
  card: {
    what: "The kit's in-game time HUD in depth: a sky dial drawn from the 2D component's own svg, the time in big figures, and the season and weather tags.",
    props: "minutes, day, weekday, season, weather, year, variant, use24h, size, labels",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Goozz day clock, the in-game time HUD of the kit: a sky dial, 5 by 3, with the sun and the moon crossing it as the game's minutes pass, the sky coloured by the hour and the weather, the time in large figures, the day and the year, and tags for the season and the weather. The chip variant is one row for a corner of the screen. The game owns the time: pass `minutes` and the clock draws it; nothing here advances it.",
  examples: [{ id: "spatial-day-clock-demo", description: "The clock at dawn, with buttons that move the time forward, change the weather and the season, and a chip beside the dial." }],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialDayClock } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0, 0.5, 2.2], fov: 38 }}>
    <SpatialDayClock minutes={minutes} day={12} weekday="Mon" season="spring" weather="sunny" />
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>`,
  props: [
    { name: "minutes", type: "number", default: "required", description: "Game time of day in minutes, 0 to 1439 (450 is 7:30). Values outside wrap around." },
    { name: "day", type: "number", default: "required", description: "Day number in the season, e.g. 12." },
    { name: "weekday", type: "string", default: "", description: "Day name, e.g. \"Mon\". Plain text, translate it yourself." },
    { name: "season", type: '"spring" | "summer" | "autumn" | "winter"', default: "required", description: "The season: its name and its glyph." },
    { name: "weather", type: '"sunny" | "cloudy" | "rain" | "storm" | "snow"', default: '"sunny"', description: "The weather: the sky's tint, its glyph, the clouds of the sky." },
    { name: "year", type: "number", default: "", description: "Shown as \"Year 2\" when set." },
    { name: "variant", type: '"dial" | "chip"', default: '"dial"', description: "A sky dial, or one row." },
    { name: "use24h", type: "boolean", default: "false", description: "24 hour time (07:30) instead of 7:30 AM." },
    { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "Dial width 180, 240 or 320 px; the time text 1.5, 1.9 or 2.4rem." },
    { name: "labels", type: "Partial<DayClockLabels>", default: "the 2D strings", description: "Overrides any built-in string: clock, day, year, am, pm, the season and weather names." },
    { name: "id / material", type: "string / \"plastic\" | \"glass\"", default: "auto / inherits", description: "Stable id for SpatialA11yMirror; plastic or Liquid Glass." },
    { name: "position / rotation / scale / box / lift", type: "", default: "", description: "Placement, as every Spatial piece: in metres, or centred on a box of a board in design px." },
  ],
  notes: [
    "The sky is the 2D component's own `<svg viewBox=\"0 0 200 120\">`, drawn through SpatialIcon with its height (the 5 by 3 box of the rule): the sun and moon, the clouds, the hills and the dimming are the 2D drawing, as it is for the icon of any other svg.",
    "Not carried: the animations of the sky (the stars' twinkle, the clouds' drift, the rain, the snow and the storm's lightning). The sky is a still picture, redrawn when `minutes` or the weather changes. Under `prefers-reduced-motion` the 2D sky does not move either.",
    "The readout is the rule's: the time at 1.9rem (1.5 and 2.4 on sm and lg) at weight 800, the line at --gz-font-size-sm, and the tags as pills 30px high with a 22px glyph. The year is on the same line as the day, not in its muted colour.",
    "On the SpatialA11yMirror the clock is one `group` named \"Game clock: Mon, Day 12, Spring, 7:30 AM, Sunny\" (the 2D group's name). It is not a control and takes no keyboard focus.",
  ],
};
