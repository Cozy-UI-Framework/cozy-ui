import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-cut-in",
  title: "Spatial Cut In",
  file: "spatial-cut-in",
  section: "Game kit",
  order: 81,
  short: "3D Goozz cut-in: a tilted manga banner that slides in across the view, holds, and slides out, with a title, badges and a portrait slot.",
  card: {
    what: "A diagonal banner for a game moment: a tilted band with streaks, an outline and a wall, a big title and badges, sliding in and out from its clock.",
    props: "title, badges, portrait, tone, side, y, at, hold, slideIn, slideOut",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Goozz cut-in, the .gz-cutin of the kit: a banner band across the view, tilted six degrees, in the tone's colour with its wall under it, outlined top and bottom and streaked inside. It slides in from one side, holds, and slides out, as cutInState says from its clock; its title is the display text of the kit, and its badges and portrait sit at the band's end. It is drawn on a moment layer in front of the camera, and under a SpatialClock it is a pure function of the clock time.",
  examples: [
    {
      id: "spatial-cut-in-demo",
      description: "A cut-in scrubbed with a time slider: it slides in, holds, and slides out as the time moves. Orbit with the pointer.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialClock, SpatialCutIn, SpatialProvider } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0, 0.3, 1.9], fov: 38 }}>
    <SpatialClock time={t}>
      <SpatialCutIn title="PETAL BURST!" tone="reward" />
    </SpatialClock>
  </Canvas>
</SpatialProvider>`,
  props: [
    { name: "title", type: "string", default: "", description: "The big lettering, a short title such as \"PETAL BURST!\". It does not wrap." },
    { name: "badges", type: "ReactNode", default: "", description: "A row of SpatialBadge above the title." },
    { name: "portrait", type: "ReactNode", default: "", description: "The portrait, drawn in the 19u slot at the end of the band; its tilt is the 2D portrait tilt." },
    { name: "tone", type: '"primary" | "secondary" | "success" | "info" | "reward" | "danger"', default: '"primary"', description: "The band's colour and its wall, the rule's own by tone." },
    { name: "side", type: '"left" | "right"', default: '"left"', description: "The edge the band slides in from." },
    { name: "y", type: "number", default: "76", description: "Centre of the band, in % from the top of the view." },
    { name: "at", type: "number", default: "0", description: "Clock time in seconds at which the cut-in starts." },
    { name: "hold", type: "number", default: "1.05", description: "Seconds from `at` until the cut-in starts to leave." },
    { name: "slideIn", type: "number", default: "0.22", description: "Seconds the band takes to slide in." },
    { name: "slideOut", type: "number", default: "0.25", description: "Seconds the band takes to slide out." },
    { name: "scale", type: "number", default: "1", description: "Multiplies the size unit u for the heights and the text; the band's width stays the view's." },
    { name: "material", type: '"plastic" | "glass"', default: "inherits data-material", description: "Override surface material. The cut-in is the same under both: the rule has no glass version." },
    { name: "id", type: "string", default: "", description: "The name of the piece in the scene." },
  ],
  notes: [
    "Carried from `.gz-cutin*`: the band (120cqw wide, 26u tall, tilted 6 degrees from the left and the reverse from the right), the outline of 1.1u above and below it, the wall of 1.4u under it, the streaks in its fill (35% of the surface top), the tone's fill and wall, the title at 9u in the display text, the portrait slot at 19u and the gaps of the text column.",
    "The motion is `cutInState` of the moment module, the 2D function copied and held to it: the band slides across by the offset, the title by its own shift, the portrait tilts, and the cut-in is gone once it has left.",
    "A 3D band is rotated about its centre rather than skewed: the same angle, so the band's ends stand square to the band. The title, the badges and the portrait are not tilted: the 2D content cancels the skew, so they read upright.",
    "Approximations: a badge row is as tall as its font size (2.6u) and is centred over the title, since a badge sizes itself; the badges keep their own size, not the 2.6u of the 2D. The portrait is whatever node is given, drawn at its own size in the 19u slot.",
    "A live cut-in is a status on the mirror (its title as the note), as the 2D one is a status region while it is not drawn in a GoozzFrame.",
  ],
};
