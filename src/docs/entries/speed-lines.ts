import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "speed-lines", title: "Speed Lines", file: "speed-lines", extraFiles: ["moment-core"], dependencies: [],
  description: "Action lines for a game moment: radial lines that fan out from the centre, or horizontal streaks that run across. They fill the nearest positioned parent and are drawn from a clock, so a GoozzFrame can render any moment exactly.",
  examples: [
    { id: "speed-lines-demo", description: "Radial lines over a glowing gradient, and streaks over a flat colour. Both animate live." },
    { id: "speed-lines-scrub", title: "Scrub with a GoozzFrame", description: "Drag the slider to choose the time. Each position draws the same picture every time." },
  ],
  usage: `import { SpeedLines } from "@/components/ui/speed-lines"\n\n<div className="relative aspect-square overflow-hidden">\n  <div className="absolute inset-0 bg-[var(--gz-primary)]" />\n  <SpeedLines kind="radial" />\n</div>\n\n<SpeedLines kind="streak" count={30} color="var(--gz-reward)" at={1.2} />`,
  props: [
    { name: "kind", type: '"radial" | "streak"', default: '"radial"', description: "Lines fanning out from the centre, or horizontal streaks moving right to left." },
    { name: "count", type: "number", default: "64 radial, 26 streak", description: "How many lines." },
    { name: "speed", type: "number", default: "1", description: "Speed multiplier for how fast the lines move." },
    { name: "color", type: "string", default: "", description: "Line colour, any CSS colour. Without it the stylesheet colour is used." },
    { name: "at", type: "number", default: "0", description: "Clock time in seconds at which the lines start." },
    { name: "className / style", type: "string / CSSProperties", default: "", description: "Added to the SVG. Any other SVG attribute is passed through." },
  ],
  notes: [
    "`at` is the clock time in seconds a moment starts. Outside a GoozzFrame the clock starts when the component mounts, so the default `at={0}` means now.",
    "Inside a GoozzFrame the same time always draws the same picture.",
    "Under `prefers-reduced-motion` a live ScreenFlash draws nothing and SpeedLines holds still; a GoozzFrame ignores the setting so renders stay identical.",
    "Both fill the nearest positioned ancestor.",
  ],
};
