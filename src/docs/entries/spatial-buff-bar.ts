import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-buff-bar",
  title: "Spatial Buff Bar",
  file: "spatial-buff-bar",
  section: "Game kit",
  order: 33,
  short: "3D Goozz buff bar: round chips for the effects on the player, each with its icon, a countdown ring, the time left, a count, and a tag that opens when the pointer rests on it.",
  card: {
    what: "The kit's buff bar in depth: round chips on a 3px drop with a ring that runs down, a time pill, a count and a tag.",
    props: "buffs, onExpire, onSelect, max, size, orientation, sort, emptyText, labels",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Goozz buff bar, the .gz-buffs of the kit with real depth: a round chip for each effect on the player, with its icon (or the first letter of its name), a ring that runs down as the effect runs out, the time left on a pill under it, a count for a stack and a minus for a debuff. An effect with under ten seconds left blinks; a permanent one has a dashed ring. Rest the pointer on a chip, or reach it by keyboard, and a tag opens with its name, what it does, where it is from and the time left. Debuffs come first, then the soonest to end; chips past `max` fold into a +3 chip. On the mirror the bar is a list, each chip an item with a button (when you give onSelect) or a picture.",
  examples: [{ id: "spatial-buff-bar-demo", description: "Four effects run down: one blinks near its end and wears off. Rest the pointer on a chip for its tag, press one, add a tea break, refresh all, and fold the bar after two chips." }],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialBuffBar } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0, 0.5, 2.2], fov: 38 }}>
    <SpatialBuffBar buffs={buffs} onExpire={(b) => remove(b.id)} onSelect={(b) => inspect(b.id)} />
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>`,
  props: [
    { name: "buffs", type: "SpatialBuff[]", default: "required", description: "The active effects: id, name, icon (a node that renders one <svg>, or an image URL), kind (\"buff\" or \"debuff\"), stacks, endsAt (epoch ms; missing means permanent), duration, description, source. Remove expired ones in onExpire." },
    { name: "onExpire", type: "(buff) => void", default: "", description: "Called once when a buff's timer reaches 0; until you remove it the buff is hidden." },
    { name: "onSelect", type: "(buff) => void", default: "", description: "Makes the chips buttons." },
    { name: "max", type: "number", default: "all", description: "Most chips shown; the rest go into a +3 chip with a tag that lists them." },
    { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "Chip diameter 40, 52 or 64px (--buff)." },
    { name: "orientation", type: '"horizontal" | "vertical"', default: '"horizontal"', description: "A row or a column." },
    { name: "sort", type: '"time" | "none"', default: '"time"', description: "Debuffs first, then the soonest to end, permanent last; or the order given." },
    { name: "emptyText", type: "string", default: "", description: "Shown when there are no effects. Default: nothing." },
    { name: "labels", type: "Partial<BuffBarLabels>", default: "the 2D strings", description: "Overrides any built-in string: bar, timeLeft, permanent, debuff, source, more." },
    { name: "id / material", type: "string / \"plastic\" | \"glass\"", default: "auto / inherits", description: "Stable id for SpatialA11yMirror; plastic or Liquid Glass." },
    { name: "position / rotation / scale / box / lift", type: "", default: "", description: "Placement, as every Spatial piece: in metres, or centred on a box of a board in design px." },
  ],
  notes: [
    "Every length is the rule's: the chip is --buff (40, 52, 64px) on a 3px drop that rises to 5px when hovered and sinks to 1px when pressed; the ring is the 2D svg's circle (r 17 of 40, stroke 4.5) painted by `ring-paint.ts`; the pills, the mark and the tag are the rule's rem and px, held to the stylesheet by the test.",
    "The tag is `SpatialTooltip` given rows: a head (name in 700, the count, DEBUFF at 0.72rem and 85%), the description, `From <source>`, the time left; it opens 150 ms after the pointer rests, at once for the keyboard, and is at most 280px wide.",
    "Not carried yet: a tap that pins the tag open on a touch device (the 2D one does); the glass border tint of a chip (`--tone` at 45%); the debuff's glass face (22% danger). Under glass the chip is the kit's glass slab and the ring is drawn as in plastic.",
    "On the SpatialA11yMirror the bar is a `list` named \"Active effects\"; each chip is a `listitem` that holds a button (with `onSelect`) or a picture (`img`) named as the 2D chip is: \"Well fed, ×2, Debuff, 1m 59s left\". A non-selectable chip is a picture on the mirror and takes no keyboard focus; the 2D one is focusable (tabIndex 0).",
    "Under `prefers-reduced-motion` the blink does not run.",
    "Not a `SpatialList` in a `SpatialScroller`: the bar is a row of the player's effects that wraps to its box and never scrolls, as the 2D bar wraps. A player holds a handful of effects at once; `max` folds the rest into a \"+N\" chip whose tag lists them. With `max` unset the bar grows with the effects it is given.",
  ],
};
