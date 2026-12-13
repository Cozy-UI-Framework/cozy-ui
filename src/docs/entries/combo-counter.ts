import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "combo-counter", title: "Combo counter", file: "combo-counter", extraFiles: ["moment-core"], dependencies: [],
  description: "A badge that pops each time a combo count rises: it swells, then settles at normal size. It shows COMBO ×3 in the primary colour from 3 up, and nothing at 0. Use it for a hit streak, a chain or a multiplier.",
  examples: [
    { id: "combo-counter-demo", description: "Press Hit to raise the count. Each increase pops the badge." },
    { id: "combo-counter-scrub", title: "Scrub with a GoozzFrame", description: "Drag the slider: the count rises at 0.6 s, 1.4 s and 2.2 s, and each rise pops." },
  ],
  usage: `import { ComboCounter } from "@/components/ui/combo-counter"\n\n<ComboCounter count={combo} live />\n\n// In a GoozzFrame, pass the time the count last changed\n<ComboCounter count={3} changedAt={2.2} />`,
  props: [
    { name: "count", type: "number", default: "", description: "The combo count." },
    { name: "changedAt", type: "number", default: "", description: "Clock time in seconds the count last changed. Pass it in a GoozzFrame." },
    { name: "label", type: "string", default: '"COMBO"', description: "The word before the count." },
    { name: "tone", type: "BadgeVariant | (count: number) => BadgeVariant", default: "(n) => (n >= 3 ? \"primary\" : \"secondary\")", description: "The badge colour, or a function of the count." },
    { name: "showZero", type: "boolean", default: "false", description: "Show the badge at 0. Off renders nothing at 0." },
    { name: "live", type: "boolean", default: "false", description: "Announce each change as a polite live region, so a screen reader hears it. Leave it off in video." },
    { name: "className / style", type: "string / CSSProperties", default: "", description: "Added to the root. Any other div attribute is passed through." },
  ],
  notes: [
    "In a GoozzFrame pass `changedAt`: the clock time in seconds the value last changed; the component draws a pure function of the frame time.",
    "Live, the change is noticed when `count` changes, so you do not need to pass `changedAt`.",
    "`live` makes a polite live region, so a screen reader hears each change; leave it off in video.",
    "Under `prefers-reduced-motion` the pop is skipped and the badge sits at full size.",
  ],
};
