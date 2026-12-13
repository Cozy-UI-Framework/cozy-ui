import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-scoreboard",
  title: "Spatial Scoreboard",
  file: "spatial-scoreboard",
  section: "Game kit",
  order: 85,
  short: "3D Goozz scoreboard: a compact card with two names and two scores, the scores bumping as they change.",
  card: {
    what: "A score card for a game: two names in capitals and two scores between a separator, each score bumping when it changes.",
    props: "home, away, separator, live",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Goozz scoreboard, the .gz-scoreboard of the kit: a raised card with two names in capitals (home in primary, away in info) and two scores between a separator, the scores at 1.5em of the root size. Each score swells when it changes, as bumpScale says from its change time. The card is a raised card face, and the texts sit on it at their measured places. A world piece: place it with position, or in a box of a surface.",
  examples: [
    {
      id: "spatial-scoreboard-demo",
      description: "A 1–1 score, the two goals a second apart. Scrub the time to see each side score and bump. Orbit with the pointer.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialClock, SpatialProvider, SpatialScoreboard } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0, 0.3, 1.9], fov: 38 }}>
    <SpatialClock time={t}>
      <SpatialScoreboard home={{ name: "Rabbits", score: 1, changedAt: 1 }} away={{ name: "Foxes", score: 1, changedAt: 2.4 }} />
    </SpatialClock>
  </Canvas>
</SpatialProvider>`,
  props: [
    { name: "home / away", type: "{ name, score, changedAt?, tone? }", default: "", description: "The two sides: the name (shown in capitals), the score, the time the score last changed, and the name's tone (primary for home, info for away by default)." },
    { name: "separator", type: "string", default: '"–"', description: "Text between the two scores." },
    { name: "live", type: "boolean", default: "false", description: "Announce each change to the mirror as a status. Live use only." },
    { name: "box / lift", type: "SpatialBox / number", default: "", description: "Where the card stands in the frame around it (design px), and how far it stands off the face under it. The card is as big as its content." },
    { name: "position / rotation / scale", type: "[number, number, number] / number", default: "[0, 0, 0] / 1", description: "3D transform in scene units (meters)." },
    { name: "material", type: '"plastic" | "glass"', default: "inherits data-material", description: "Override surface material." },
    { name: "id", type: "string", default: "", description: "The name of the piece in the scene." },
  ],
  notes: [
    "Carried from `.gz-scoreboard`: the names in capitals at 1.1em and the scores at 1.5em of the root size, weight 900, the score block of at least 3.2em with 0.15em between its parts, the row's gap of --gz-space-3, the padding of --gz-space-2 by --gz-space-4, and the border of --gz-border-thick. The bump is bumpScale of each score's own change time.",
    "The card is the kit's raised card face (`finish=\"card\"`) with the rule's radius (--gz-radius-lg), not the scoreboard rule's own box-shadow stack: the stack's insets and drops are the card's. The face's gradient is the card's.",
    "Not carried: the screen-reader line of the 2D (its sr-only text is the mirror's note instead). Names use the kit's accent inks, which keep 4.5:1 contrast on the face, where the 2D uses the colour itself.",
  ],
};
