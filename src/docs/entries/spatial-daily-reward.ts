import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-daily-reward",
  title: "Spatial Daily Reward",
  file: "spatial-daily-reward",
  section: "Game kit",
  order: 52,
  short: "3D Goozz daily reward calendar: a row of days, each claimed, today, missed or upcoming, with a streak and a countdown to the next reward.",
  card: {
    what: "The kit's login calendar in depth: its days as tiles, today's reward ready to claim, the streak, and the countdown to the next one.",
    props: "days, claimedDays, currentDay, streak, canClaim, nextClaimAt, onClaim",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Goozz daily reward calendar, the .gz-daily of the kit with real depth: a row of days, each a tile showing its reward (a currency as a chip, an item as its icon) and its state: claimed with a check, today raised and ready to claim with a Claim button, missed, or upcoming. The header has the streak; under the calendar, the status or a live countdown to the next reward. The game owns the clock and the claim rules: onClaim is told the day, and you mark it claimed.",
  examples: [
    {
      id: "spatial-daily-reward-demo",
      description: "Seven days with two claimed. Claim today's reward, and the day turns claimed while the countdown starts.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialA11yMirror, SpatialDailyReward, SpatialProvider } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0, 0.4, 2], fov: 38 }}>
    <SpatialDailyReward
      days={days}
      claimedDays={claimed}
      streak={streak}
      canClaim={canClaim}
      nextClaimAt={nextClaimAt}
      onClaim={(day) => grant(day)}
    />
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>`,
  props: [
    { name: "days", type: "DailyRewardDay<T>[]", default: "required", description: "The calendar, in order: { day, reward, label?, big?, data? }. The reward is a currency or item, an array of them, or a node." },
    { name: "claimedDays", type: "number[]", default: "[]", description: "Day numbers already claimed." },
    { name: "currentDay", type: "number", default: "the first unclaimed day", description: "Today's day. Earlier unclaimed days show as missed." },
    { name: "streak", type: "number", default: "", description: "Current login streak, shown in the header." },
    { name: "canClaim", type: "boolean", default: "true", description: "Today's reward can be taken. Claimable only while today is not claimed." },
    { name: "nextClaimAt", type: "number", default: "", description: "When the next reward unlocks, epoch ms. A live countdown while canClaim is false." },
    { name: "onClaim", type: "(day) => void", default: "", description: "Today's reward was claimed (the Claim button, or the day's tile). Mark the day claimed and grant the reward." },
    { name: "onCountdownEnd", type: "() => void", default: "", description: "The countdown reached 0. Update canClaim, currentDay and nextClaimAt. Called once per nextClaimAt." },
    { name: "currencies", type: "Record<string, Currency>", default: "{}", description: "Names and icons of your currencies, for the reward chips." },
    { name: "columns", type: "number", default: "4 on narrow boxes, one row on wide ones", description: "A fixed number of columns." },
    { name: "bare", type: "boolean", default: "false", description: "No heading and no panel, for use inside a dialog." },
    { name: "labels", type: "Partial<DailyRewardLabels>", default: "the 2D strings", description: "Overrides any built-in string, for translation." },
    { name: "id", type: "string", default: "auto", description: "Stable id for SpatialA11yMirror: the calendar is a list named \"Reward calendar\"; each day a listitem, or a control while it can be claimed." },
    { name: "material", type: '"plastic" | "glass"', default: "inherits data-material", description: "Tactile plastic, or Liquid Glass." },
    { name: "box / lift", type: "SpatialBox / number", default: "", description: "Where the calendar stands in the frame around it, in design px; how far it stands off the face. Default: the whole frame." },
    { name: "position / rotation / scale", type: "[x, y, z] / [x, y, z] / number", default: "[0, 0, 0] / [0, 0, 0] / 1", description: "Where the calendar's centre stands, in metres, how it is turned, and its scale." },
  ],
  notes: [
    "Built from the numbers of the 2D `.gz-daily`: the panel's padding and gap, the grid's gap and the tile's minimum height (108 px, 132 px in a wide calendar, the container query's one row), the day, title, streak, status and pill sizes, all held in `daily-reward-state.ts` and the stylesheet by the test.",
    "The grid places its days as CSS grid auto-placement does: a big day spans two columns, and a span that does not fit the row starts the next one. A wide calendar is one row of every slot; a narrow one is four columns.",
    "The reward of a day is the kit's reward chip (layout \"stack\"); a node the app gives is drawn as an icon at 36 px, or 52 px on a big day.",
    "Not carried yet: the flame of the streak (the 2D flame is a drawn icon the kit does not yet carry), the dashed border of a missed day, the bounce of today's tile (the kit's animation is not played on the tile), and the day's tint of the glass tile: a day is a flat tone of the kit (reward for today, sunken for claimed and missed, surface for the rest).",
    "Not a `SpatialList`: the calendar is seven to thirty days that never scroll, so it is laid out in one board, with the mirror's list around it.",
  ],
};
