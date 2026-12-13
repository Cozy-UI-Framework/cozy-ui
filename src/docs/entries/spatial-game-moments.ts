import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-game-moments",
  title: "Spatial Game Moments",
  file: "spatial-game-moments",
  section: "Game kit",
  order: 80,
  short: "3D Goozz game moments: the moment pieces of a game on one clock and one layer, drawn at the time you give.",
  card: {
    what: "One clock for a whole game moment: cut-ins, a skill charge, a flash, a combo and a victory banner, drawn at one time.",
    props: "time, children, distance, scale",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Goozz game moments, the overview of the moment pieces on one timeline: a moment layer in front of the camera inside one clock. Its children (the cut-in, the skill charge, the screen flash, the victory banner, the combo counter, the scoreboard) draw at the `time` it is given, so a combo is scrubbed, played, or rendered frame by frame from one number.",
  examples: [
    {
      id: "spatial-game-moments-demo",
      description: "The 2D combo, 7.5 s long: two cut-ins, a counter that climbs, a charge, a flash and a banner. Scrub it with the slider, or press Play.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialCutIn, SpatialGameMoments, SpatialProvider, SpatialScreenFlash } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0, 0.3, 1.9], fov: 38 }}>
    <SpatialGameMoments time={t}>
      <SpatialCutIn at={0.6} title="PETAL BURST!" />
      <SpatialScreenFlash at={[5.7, 6]} />
    </SpatialGameMoments>
  </Canvas>
</SpatialProvider>`,
  props: [
    { name: "time", type: "number", default: "", description: "The time in seconds every piece in the layer draws at." },
    { name: "children", type: "ReactNode", default: "", description: "The moment pieces: SpatialCutIn, SpatialSkillCharge, SpatialScreenFlash, SpatialVictoryBanner, SpatialComboCounter, SpatialScoreboard, SpatialSpeedLines." },
    { name: "distance", type: "number", default: "1.2", description: "How far in front of the camera the layer stands, in metres." },
    { name: "scale", type: "number", default: "1", description: "Multiplies the layer's size." },
    { name: "material", type: '"plastic" | "glass"', default: "inherits data-material", description: "Override surface material." },
  ],
  notes: [
    "The clock and the layer are the kit's own: a SpatialClock at `time`, and a SpatialMomentLayer inside it. A piece inside the layer draws in it, and a piece with its own `t` keeps it.",
    "The overview is the 2D combo's timeline (0.6 s, 2.0 s, 3.4 s, 5.7 s, 6.0 s), so the 3D page and the 2D page draw the same moments at the same times.",
    "Not carried: the 2D page's sky and ground gradient, which is the page's backdrop (the scene is the backdrop in 3D), and the card under the banner, which the demo replaces by a badge.",
  ],
};
