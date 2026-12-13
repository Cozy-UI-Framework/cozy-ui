import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-paper-tear",
  title: "Spatial Paper Tear",
  file: "spatial-paper-tear",
  section: "Props & camera",
  order: 50,
  short: "3D paper tear: a sheet that rips away along a ragged edge to reveal the scene behind it.",
  card: {
    what: "A sheet of paper that rips away along the 2D tear's ragged edge, with its torn rim and shadow.",
    props: "at, duration, progress, t, direction, seed, size, position",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "The 2D PaperTear as a scene transition in depth. A sheet of paper stands in front of what it covers and rips away along a ragged edge that travels across it, with the pale torn rim, the dashed fibre line and the shadow of the 2D rule. The edge is the 2D one, so the same seed tears the same way. Put it in front of a scene, give it a time, and the scene behind is revealed.",
  examples: [
    { id: "spatial-paper-tear-demo", description: "A sheet in front of the village rips away between 0.6 s and 1.2 s. Press Tear, or scrub the time; pick the direction the tear travels." },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialClock, SpatialPaperTear } from "@goozz-ui/ui/spatial"

<Canvas>
  <SpatialClock time={t}>
    <NextScene />
    <SpatialPaperTear at={1} duration={0.6} direction="down" position={[0, 0, 0.7]} size={[1.6, 0.9]} />
  </SpatialClock>
</Canvas>`,
  props: [
    { name: "at", type: "number", default: "0", description: "Seconds at which the tear starts." },
    { name: "duration", type: "number", default: "0.6", description: "Seconds the tear takes to cross the sheet." },
    { name: "progress", type: "number", default: "", description: "Drive the tear yourself, 0 (whole) to 1 (gone). It replaces the clock." },
    { name: "t", type: "number", default: "", description: "Time in seconds. Left out, it is the nearest SpatialClock, else the live clock." },
    { name: "direction", type: '"right" | "left" | "down" | "up"', default: '"right"', description: "The way the tear travels." },
    { name: "seed", type: "number", default: "5", description: "Another seed is another ragged line." },
    { name: "size", type: "[number, number]", default: "[1.6, 0.9]", description: "The sheet in metres, width then height." },
    { name: "position", type: "[number, number, number]", default: "", description: "Where the centre of the sheet stands. Put it in front of what it covers." },
    { name: "material", type: '"plastic" | "glass"', default: "inherited", description: "Override the surface material." },
    { name: "id", type: "string", default: "", description: "The name of the group in the scene." },
  ],
  notes: [
    "The sheet is one painted plane, repainted as the edge travels; once the tear is over it renders nothing.",
    "The colours are the 2D rule's: the sheet is --gz-surface, the rim --gz-surface-top, the fibre and the shadow mixes of --gz-text and --gz-outline, so it follows the palette (Lantern tears a dark sheet).",
    "Under prefers-reduced-motion without a time the sheet is already gone: the next scene shows at once.",
    "The ragged edge is tearEdge, pure and seeded; the sheet's state at a time is tearSheet.",
  ],
};
