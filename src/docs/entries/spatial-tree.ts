import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-tree",
  title: "Spatial Tree",
  file: "spatial-tree",
  section: "Props & camera",
  order: 20,
  short: "3D Goozz tree: a round green crown on a short trunk in three greens from the palette, with an optional breeze.",
  card: {
    what: "A round, snug tree for the background of a scene, in three palette greens, with an optional breeze.",
    props: "tone, sway, scale, position, t",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "A snug tree as a kit piece: a short trunk under a round crown, with a smaller lobe on one side. The leaves mix the palette's success and bright success, so the tree reads in every palette and in Lantern; the trunk is the soft outline colour. With sway above 0 the crown rocks gently as a function of t, so in a video the same frame draws the same breeze; with sway 0 the tree is still and reads no clock.",
  examples: [
    {
      id: "spatial-tree-demo",
      description: "A grove of trees in the three greens; switch Breeze to rock the crowns.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialTree } from "@0xtrou/goozz-ui/spatial"

<Canvas shadows camera={{ position: [0, 3, 8], fov: 38 }}>
  <ambientLight intensity={0.6} />
  <directionalLight position={[-6, 10, 8]} intensity={1.6} castShadow />
  <SpatialTree position={[-1.5, 0, 0]} tone={0} />
  <SpatialTree position={[1.5, 0, 0]} tone={2} scale={1.2} sway={0.03} />
</Canvas>`,
  props: [
    { name: "t", type: "number", default: "", description: "Time in seconds for the sway. Left out, it is the nearest SpatialClock, else the live clock. It is not read when sway is 0." },
    { name: "position", type: "[number, number, number]", default: "[0, 0, 0]", description: "The spot the tree stands on, in scene units." },
    { name: "scale", type: "number", default: "1", description: "Multiplies the whole tree. A tree is 2.9 units tall at scale 1." },
    { name: "tone", type: "number", default: "0", description: "Which of the three greens: 0, 1 or 2. Any integer works and it wraps, so tone 3 is tone 0." },
    { name: "sway", type: "number", default: "0", description: "How far the crown rocks, in radians: 0.03 is a breeze. 0 is a still tree." },
    { name: "shadow", type: "boolean", default: "true", description: "The soft contact shadow on the ground under the tree." },
  ],
  notes: [
    "The three tones wrap: tone 3 is tone 0, and -1 is tone 2. Each tone is a different share of the palette's success and bright success.",
    "With sway 0 the tree needs no clock and nothing re-renders. Only a tree with sway above 0 reads time.",
    "Inside a video, pass t or wrap the scene in SpatialClock: a GoozzFrame's time does not cross a Canvas.",
    "Under prefers-reduced-motion a swaying tree without t stands still.",
    "Plastic only: Liquid Glass changes nothing on a tree. It is decorative and is not on the SpatialA11yMirror.",
  ],
};
