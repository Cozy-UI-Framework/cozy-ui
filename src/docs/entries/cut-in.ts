import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "cut-in", title: "Cut-in", file: "cut-in", extraFiles: ["moment-core", "speed-lines", "character-portrait"], dependencies: [],
  description: "A diagonal manga-style banner for a game moment: a tilted band with a wall under it, a portrait in a ring at one end, a row of badges and a big title. It slides in from one side, holds, and slides out. Use it for a combo, a skill name or a level-up call-out.",
  examples: [
    { id: "cut-in-demo", description: "Two cut-ins: PETAL BURST! from the left, then MOON DASH from the right with mirrored content. Replay runs both." },
    { id: "cut-in-scrub", title: "Scrub with a GoozzFrame", description: "Drag the slider to choose the time. Each position draws the same picture every time." },
  ],
  usage: `import { CutIn } from "@/components/ui/cut-in"\nimport { CharacterPortrait } from "@/components/ui/character-portrait"\nimport { Badge } from "@/components/ui/badge"\n\n<div className="relative aspect-video overflow-hidden">\n  <CutIn\n    at={0.3}\n    title="PETAL BURST!"\n    badges={<Badge variant="secondary">COMBO ×1</Badge>}\n    portrait={<CharacterPortrait framed size="100%" mood="focus" topper="sprout" label="Hero with a sprout" />}\n  />\n</div>\n\n<CutIn at={1.8} side="right" tone="info" title="MOON DASH" />`,
  props: [
    { name: "title", type: "ReactNode", default: "", description: "The big lettering, a DisplayText. It does not wrap, so keep it short." },
    { name: "badges", type: "ReactNode", default: "", description: "A row of Badge elements above the title." },
    { name: "portrait", type: "ReactNode", default: "", description: "Usually a CharacterPortrait with framed and size=\"100%\"." },
    { name: "tone", type: '"primary" | "secondary" | "success" | "info" | "reward" | "danger"', default: '"primary"', description: "The colour of the band and its wall." },
    { name: "side", type: '"left" | "right"', default: '"left"', description: "The edge the band slides in from. The right side mirrors the content." },
    { name: "y", type: "number", default: "76", description: "Centre of the band, in percent from the top of the parent." },
    { name: "at", type: "number", default: "0", description: "Clock time in seconds at which the cut-in starts." },
    { name: "hold", type: "number", default: "1.05", description: "Seconds from `at` until the cut-in starts to leave." },
    { name: "slideIn", type: "number", default: "0.22", description: "Seconds the band takes to slide in." },
    { name: "slideOut", type: "number", default: "0.25", description: "Seconds the band takes to slide out." },
    { name: "scale", type: "number", default: "1", description: "Multiplies the size. A phone-width stage fits at 1; use about 0.6 for a 1920 px wide video and 0.9 for a tall 1080 px wide video." },
    { name: "className / style", type: "string / CSSProperties", default: "", description: "Added to the root. Any other div attribute is passed through." },
  ],
  notes: [
    "`at` is the clock time in seconds the cut-in starts; it slides in over `slideIn`, holds, and leaves at `at + hold`.",
    "Inside a GoozzFrame it is drawn from the frame time. Live, it runs from mount and removes itself after leaving.",
    "Under `prefers-reduced-motion` a live cut-in stays on screen, held. A GoozzFrame ignores the setting so renders stay identical.",
    "It fills the nearest positioned parent and sizes itself in container units, so the parent must be `position: relative` (a GoozzFrame is).",
    "Titles do not wrap: keep them short.",
  ],
};
