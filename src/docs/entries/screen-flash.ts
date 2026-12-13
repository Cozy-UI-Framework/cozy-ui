import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "screen-flash", title: "Screen Flash", file: "screen-flash", extraFiles: ["moment-core"], dependencies: [],
  description: "A full-frame impact flash for a game moment, such as a hit, a critical or a reward. It peaks at one or more times and fades either side. It fills the nearest positioned parent and draws nothing between its peaks.",
  examples: [
    { id: "screen-flash-demo", description: "Replay restarts the moment: a PERFECT! title with a flash at 0.4 s and again at 1.1 s." },
    { id: "screen-flash-scrub", title: "Scrub with a GoozzFrame", description: "Drag the slider across the two peaks. Each position draws the same picture every time." },
  ],
  usage: `import { ScreenFlash } from "@/components/ui/screen-flash"\n\n<div className="relative aspect-video overflow-hidden">\n  <ScreenFlash at={0.4} />\n</div>\n\n<ScreenFlash at={[0.4, 1.1]} tone="reward" peak={0.6} width={0.15} />`,
  props: [
    { name: "at", type: "number | number[]", default: "0", description: "Clock time in seconds at which the flash peaks. Pass several times for several peaks." },
    { name: "width", type: "number", default: "0.1", description: "Seconds the flash takes to fade in and out either side of each peak." },
    { name: "peak", type: "number", default: "0.85", description: "Peak opacity, 0 to 1." },
    { name: "tone", type: '"surface" | "reward"', default: '"surface"', description: "A surface-coloured wash, or a reward-coloured one." },
    { name: "className / style", type: "string / CSSProperties", default: "", description: "Added to the flash element. Any other div attribute is passed through." },
  ],
  notes: [
    "`at` is the clock time in seconds a moment starts. Outside a GoozzFrame the clock starts when the component mounts, so the default `at={0}` means now.",
    "Inside a GoozzFrame the same time always draws the same picture.",
    "Under `prefers-reduced-motion` a live ScreenFlash draws nothing and SpeedLines holds still; a GoozzFrame ignores the setting so renders stay identical.",
    "Both fill the nearest positioned ancestor.",
  ],
};
