import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-combo-counter",
  title: "Spatial Combo Counter",
  file: "spatial-combo-counter",
  section: "Game kit",
  order: 84,
  short: "3D Goozz combo counter: a raised badge reading COMBO ×n that pops to full size each time the count rises.",
  card: {
    what: "A combo badge that swells from 40% to full size on each rise of the count, in the font the rule gives it.",
    props: "count, changedAt, label, tone, showZero",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Goozz combo counter, the .gz-combo of the kit: a raised badge that reads the label and the count (COMBO ×3), at 1.1em of the root size, in primary from three hits up and secondary below. Each time the count rises it pops from 40% to full size over a third of a second, as counterScale says from its clock. It draws nothing at zero unless you ask for it. It is a world piece: place it with position, or in a box of a surface.",
  examples: [
    {
      id: "spatial-combo-counter-demo",
      description: "The combo scrubbed with a time slider: each hit pops the badge, and the count follows the clock. Orbit with the pointer.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialClock, SpatialComboCounter, SpatialProvider } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0, 0.3, 1.9], fov: 38 }}>
    <SpatialClock time={t}>
      <SpatialComboCounter count={3} changedAt={2.4} position={[0, 0.2, 0]} />
    </SpatialClock>
  </Canvas>
</SpatialProvider>`,
  props: [
    { name: "count", type: "number", default: "", description: "The combo count." },
    { name: "changedAt", type: "number", default: "", description: "Clock time in seconds the count last changed. Given, the pop is the picture's; not given, it is noticed live." },
    { name: "label", type: "string", default: '"COMBO"', description: "The word before the count." },
    { name: "tone", type: "BadgeVariant | (count) => BadgeVariant", default: "primary from 3, else secondary", description: "Badge colour: a variant, or a function of the count." },
    { name: "showZero", type: "boolean", default: "false", description: "Whether to show the badge at 0. By default it draws nothing." },
    { name: "live", type: "boolean", default: "false", description: "Announce each change to the mirror as a status. Live use only." },
    { name: "box / lift", type: "SpatialBox / number", default: "", description: "Where the badge stands in the frame around it (design px), and how far it stands off the face under it." },
    { name: "position / rotation / scale", type: "[number, number, number] / number", default: "[0, 0, 0] / 1", description: "3D transform in scene units (meters). Scale multiplies the badge about its centre, on top of the rule's font size." },
    { name: "material", type: '"plastic" | "glass"', default: "inherits data-material", description: "Override surface material." },
    { name: "id", type: "string", default: "", description: "The name of the piece in the scene." },
  ],
  notes: [
    "The badge is the kit's SpatialBadge, drawn at the size of `.gz-combo__badge`: its font is 1.1em of the root size (16px), so the badge is scaled from its own 14px font by 1.1 × 16 / 14. Its pop is counterScale of the clock: 0.4 at the change, springing to full over 0.35 s.",
    "Not carried: the 2D badge's own padding (0.15em 0.8em) and font weight 900. The 3D badge keeps its own padding, and its label is the kit's badge weight.",
    "The mirror: a status while `live` and not in a GoozzFrame, otherwise text. Nothing takes focus.",
  ],
};
