import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-speed-lines",
  title: "Spatial Speed Lines",
  file: "spatial-speed-lines",
  section: "Game kit",
  order: 87,
  short: "3D Goozz speed lines: radial rays fanning from the view's centre, or streaks running across it, drawn on a moment layer in front of the camera.",
  card: {
    what: "Action lines for a game moment: rays from the centre of the view or streaks across it, in the surface colour at 55%.",
    props: "kind, count, speed, color, at",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Goozz speed lines, the .gz-speed-lines of the kit: lines fanning out from the centre of the view (radial, 64 by default) or streaks running across it (streak, 26 by default), in the surface top colour at 55%. They are one painted plane on a moment layer in front of the camera, sized to the view, drawn from a clock so a moment replays and scrubs the same way every time. Under reduced motion they hold still.",
  examples: [
    {
      id: "spatial-speed-lines-demo",
      description: "Radial lines and streaks, switched with a toggle. Orbit with the pointer; the lines stay in front of the camera.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialSpeedLines } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0, 0.3, 1.9], fov: 38 }}>
    <SpatialSpeedLines kind="radial" at={0.2} />
  </Canvas>
</SpatialProvider>`,
  props: [
    { name: "kind", type: '"radial" | "streak"', default: '"radial"', description: "Lines fanning out from the centre of the view, or horizontal streaks moving across it." },
    { name: "count", type: "number", default: "64 radial, 26 streak", description: "How many lines." },
    { name: "speed", type: "number", default: "1", description: "Speed multiplier of the lines." },
    { name: "color", type: "string", default: "the stylesheet's colour", description: "Line colour, any CSS colour the kit reads (a var() of the palette, or a literal)." },
    { name: "at", type: "number", default: "0", description: "Clock time in seconds at which the lines start. Their time is the clock minus `at`." },
    { name: "material", type: '"plastic" | "glass"', default: "inherits data-material", description: "Override surface material. Speed lines are the same under both: the rule has no glass version." },
    { name: "id", type: "string", default: "", description: "The name of the piece in the scene." },
  ],
  notes: [
    "Carried from `.gz-speed-lines`: the colour `color-mix(in srgb, var(--gz-surface-top) 55%, transparent)`, the fill of the lines, and the 2D geometry: 64 radial rays (thin triangles from the rim to a point 28% to 40% of the way in) or 26 streaks (rounded bars with the 2D lengths and thicknesses), drawn from the same hash of each line's index, so the same time gives the same lines.",
    "The 2D lines are stretched over their parent box (a 100 by 100 viewBox, preserveAspectRatio none). In 3D the plane is the view at the moment layer's distance, so the rays are as wide as the view and as tall as it: the same stretch as the page.",
    "Clock: `at` starts the lines, and the time is the clock minus `at`. The lines are repainted 30 times a second and the time is rounded down to that step, since a full-frame texture is made again on each change. Under reduced motion with no clock the lines hold still.",
    "Not carried: the edge fade of the moment's lines in the design brief (the 2D rule has none). Used alone the piece stands its own moment layer; inside a SpatialMomentLayer it draws into that one.",
    "No mirror role: the 2D lines are `aria-hidden`, so the mirror has no node for them.",
  ],
};
