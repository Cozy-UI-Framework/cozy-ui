import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "paper-tear", title: "Paper Tear", file: "paper-tear", extraFiles: ["lib/camera", "moment-core"], dependencies: [],
  description: "A scene change that rips the paper. The outgoing scene is clipped along a ragged edge that travels across the screen, with a torn rim and a shadow along it, and the next scene shows through behind. It is a function of the clock (or of a progress you pass), so a GoozzFrame draws it exactly. Under reduced motion it becomes a fade.",
  examples: [
    { id: "paper-tear-demo", description: "Tear from the wide view to the castle. The button runs the progress on the live clock with usePaperTear." },
    { id: "paper-tear-scrub", title: "Scrub with a GoozzFrame", description: "The tear starts at 1 s and takes 0.6 s. Drag the slider: each time draws the same ragged edge." },
  ],
  usage: `import { PaperTear, usePaperTear } from "@/components/ui/paper-tear"\n\n// On a clock (a GoozzFrame, a video): starts at 1 s, takes 0.6 s\n<PaperTear at={1} duration={0.6} from={<SceneA />} to={<SceneB />} />\n\n// Or started by a button\nconst tear = usePaperTear(0.8)\n<PaperTear progress={tear.progress} direction="down" seed={3} from={<SceneA />} to={<SceneB />} />\n<Button onClick={tear.play}>Next scene</Button>`,
  props: [
    { name: "from", type: "ReactNode", default: "required", description: "The scene that is torn away." },
    { name: "to", type: "ReactNode", default: "required", description: "The scene underneath, revealed as the paper rips. It stays mounted, so its own state is kept." },
    { name: "at", type: "number", default: "0", description: "Clock time in seconds at which the tear starts. Outside a GoozzFrame the clock starts when the component mounts." },
    { name: "duration", type: "number", default: "0.6", description: "Seconds the tear takes to cross the scene." },
    { name: "progress", type: "number", default: "", description: "Drive the tear yourself, 0 (nothing torn) to 1 (all torn). It replaces the clock: at and duration are not used." },
    { name: "direction", type: '"right" | "left" | "down" | "up"', default: '"right"', description: "The way the tear travels. right rips from the left edge to the right." },
    { name: "seed", type: "number", default: "5", description: "Another seed is another ragged line. The same seed draws the same edge." },
    { name: "className / style", type: "string / CSSProperties", default: "", description: "Added to the box, 16:9 by default; size it like any block. Any other div attribute is passed through." },
    { name: "usePaperTear(duration)", type: "() => { progress, playing, play, reset }", default: "0.6", description: "A tear you start yourself: play() runs progress from 0 to 1 on the live clock and leaves it at 1 until reset()." },
  ],
  notes: [
    "The edge is drawn in `--gz-surface-top` with a fibre line and a shadow from `--gz-outline`, so it follows the palette and the material (it reads as a pale torn rim in light palettes and a dim one in Lantern).",
    "Under `prefers-reduced-motion` a live tear becomes a fade of the outgoing scene, over the same time. A GoozzFrame ignores the setting so renders stay identical.",
    "While the paper is whole the incoming scene is hidden from assistive technology; once torn the outgoing scene is removed.",
    "The ragged edge is `tearEdge` and `tearClipPath`: pure, seeded and exported, for a canvas, a video or a test.",
  ],
};
