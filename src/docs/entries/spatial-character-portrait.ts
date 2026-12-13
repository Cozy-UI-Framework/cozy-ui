import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-character-portrait",
  title: "Spatial Character Portrait",
  file: "spatial-character-portrait",
  section: "Game kit",
  order: 86,
  short: "3D Goozz character portrait: the toy face of a character, with four moods and five toppers, bare or in a round plastic badge.",
  card: {
    what: "The kit's character face in depth: a round head with cheeks and eyes, a mood, a topper, and a framed badge.",
    props: "mood, topper, skin, hair, topperColor, framed, size, label",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Goozz character portrait, the face of a character as the character sheet shows it: a big round head with cheeks and simple eyes, one of four moods, one of five toppers (ears, a sprout, a beanie, a cap), and its colours from the palette or your own. Framed, it sits in a round plastic badge. It is static art: it does not press and it does not move.",
  examples: [{ id: "spatial-character-portrait-demo", description: "Four faces: the moods and toppers, one of them framed, and a labelled one that reads on the mirror." }],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialCharacterPortrait } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0, 0.5, 2.2], fov: 38 }}>
    <SpatialCharacterPortrait mood="happy" topper="sprout" framed label="Ada, happy" />
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>`,
  props: [
    { name: "mood", type: '"neutral" | "focus" | "happy" | "surprised"', default: '"neutral"', description: "The expression of the face." },
    { name: "topper", type: '"none" | "ears" | "sprout" | "beanie" | "cap"', default: '"none"', description: "Something worn or grown on the head." },
    { name: "skin / hair / topperColor", type: "string", default: "the palette", description: "Any CSS colour for the skin, the hair, and the topper." },
    { name: "framed", type: "boolean", default: "false", description: "Sit the face in a round plastic badge with the rule's padding and border." },
    { name: "size", type: "number", default: "96", description: "Width and height in design px." },
    { name: "label", type: "string", default: "", description: "Accessible name. Without it the portrait is decorative and not on the mirror." },
    { name: "id / material", type: "string / \"plastic\" | \"glass\"", default: "auto / inherits", description: "Stable id for the mirror; plastic or Liquid Glass." },
    { name: "position / rotation / scale / box / lift", type: "", default: "", description: "Placement, as every Spatial piece: in metres, or centred on a box of a board in design px." },
  ],
  notes: [
    "The face is the 2D component's own svg (200 by 200), drawn through SpatialIcon, so the moods, the toppers and the colours are the 2D art. The badge is the rule's: padding 6% of the side, a border of 1.5 times the thick border, a round face in the surface colour.",
    "Not carried: a string size (only design px), and the badge's glass float beyond the kit's own rim.",
    "On the SpatialA11yMirror a labelled portrait is an `img` named by its label; an unlabelled one is not on the mirror.",
  ],
};
