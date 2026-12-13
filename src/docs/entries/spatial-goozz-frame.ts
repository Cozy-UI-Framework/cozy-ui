import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-goozz-frame",
  title: "Spatial Goozz Frame",
  file: "spatial-goozz-frame",
  section: "Motion & video",
  order: 20,
  short: "3D Goozz frame: sets the time for every moment and piece beneath it, so a video render draws the same picture at the same time.",
  card: {
    what: "A clock for a scene: the pieces below it draw at the time you give, one frame at a time, as a GoozzFrame does in 2D.",
    props: "time, children",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Goozz frame, the GoozzFrame of the kit in depth: it sets the clock time of every moment and time-driven piece beneath it, so a scene is drawn at one time, the same at every render. Give it a time from a slider, from a video frame, or from your own timeline. Its children are the moment pieces (the cut-in, the skill charge, the victory banner, the scoreboard's bump, the combo's pop), and any piece with its own `t` keeps it.",
  examples: [
    {
      id: "spatial-goozz-frame-demo",
      description: "A cut-in drawn at the time a slider gives. Scrub the slider and the cut-in moves; the status line is the time. Orbit with the pointer.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialGoozzFrame, SpatialCutIn, SpatialProvider } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0, 0.3, 1.9], fov: 38 }}>
    <SpatialGoozzFrame time={t}>
      <SpatialCutIn title="PETAL BURST!" tone="reward" />
    </SpatialGoozzFrame>
  </Canvas>
</SpatialProvider>`,
  props: [
    { name: "time", type: "number", default: "", description: "The time in seconds the pieces beneath draw at. A piece with its own `t` keeps it." },
    { name: "children", type: "ReactNode", default: "", description: "The pieces drawn at this time." },
  ],
  notes: [
    "A GoozzFrame outside the canvas cannot drive a piece inside it: React context does not cross an R3F `<Canvas>`. So the frame is put inside the canvas, around the pieces, as this page does; a GoozzFrame of the 2D page wrapped round a canvas does not reach them.",
    "Under `prefers-reduced-motion` a piece with no time of its own shows its settled state, but a frame draws the time it is given: the render is the same picture on every machine, as the 2D GoozzFrame is.",
    "The frame is the kit's SpatialClock (the same component, under the name the 2D page uses), so a piece sees one time whether it is wrapped in a frame or a clock.",
  ],
};
