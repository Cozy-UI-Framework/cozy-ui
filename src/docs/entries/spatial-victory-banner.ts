import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-victory-banner",
  title: "Spatial Victory Banner",
  file: "spatial-victory-banner",
  section: "Game kit",
  order: 83,
  short: "3D Goozz victory banner: big letters that rise, pop and bob in one by one, a confetti burst behind them, and a slot for a card under them.",
  card: {
    what: "A victory callout: display letters that rise and bob in turn over an outlined confetti burst, with a slot under them for a result.",
    props: "text, at, stagger, confetti, scale, children",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Goozz victory banner, the .gz-banner of the kit: each letter of the text is display text, popping in one after another from `at` (0.06 s apart by default), rising, tilting and bobbing as the letter motion says, alternating the surface and reward faces. Behind them a burst of 90 outlined paper bits (the kit's confetti) launches from the bottom corners, flies up and falls off the view. Its children sit in a slot under the letters, popping in 0.45 s after `at`. It is drawn on a moment layer in front of the camera, and under a SpatialClock it is a pure function of the clock.",
  examples: [
    {
      id: "spatial-victory-banner-demo",
      description: "The banner scrubbed with a time slider: the letters rise in turn, the confetti falls, and the badge pops in. Orbit with the pointer.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialClock, SpatialProvider, SpatialVictoryBanner } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0, 0.3, 1.9], fov: 38 }}>
    <SpatialClock time={t}>
      <SpatialVictoryBanner text="LEVEL UP!" scale={0.55} />
    </SpatialClock>
  </Canvas>
</SpatialProvider>`,
  props: [
    { name: "text", type: "string", default: '"WIN!"', description: "The word or phrase, one letter at a time. Spaces keep their place but do not bounce." },
    { name: "at", type: "number", default: "0", description: "Clock time in seconds the letters start." },
    { name: "stagger", type: "number", default: "0.06", description: "Seconds between one letter starting and the next." },
    { name: "confetti", type: "boolean | number", default: "true", description: "true bursts 90 bits; a number sets the count; false shows no confetti." },
    { name: "children", type: "ReactNode", default: "", description: "A slot under the letters, usually a card. It pops in 0.45 s after `at`." },
    { name: "scale", type: "number", default: "1", description: "Multiplies the size unit u: about 0.55 for a longer phrase such as LEVEL UP!." },
    { name: "material", type: '"plastic" | "glass"', default: "inherits data-material", description: "Override surface material. The banner is the same under both." },
    { name: "id", type: "string", default: "", description: "The name of the piece in the scene." },
  ],
  notes: [
    "Carried from `.gz-banner*`: the letters at 19u of font with 0.5u between them, a space 6u wide, the letters' rise (0.9 em), bob (0.04 em), scale and rotation of letterState, alternating the surface and reward faces, and the slot's pop at 0.45 s.",
    "The confetti is the 2D burst: 90 bits from the bottom corners (or the count you give), each the 2D bit's size, outline (1px or 0.15u) and corner radius, in the six palette colours, falling by the 2D launch values. The confetti is one canvas, repainted 30 times a second with the time rounded to that step (a full-view texture is made again on each change). Its unit is 1cqw at least, as the 2D's max(scale, 1).",
    "The slot is centred 3u under the letters: its size is its own, so a child taller than its own height can touch the letters. Give such a child its own position, and the letters are not moved up to make room for it.",
    "A live banner is a status on the mirror, with its text as the note, as the 2D one is a status region while it is not drawn in a GoozzFrame. Under reduced motion the letters show settled and the confetti at rest.",
  ],
};
