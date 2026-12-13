import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-skill-charge",
  title: "Spatial Skill Charge",
  file: "spatial-skill-charge",
  section: "Game kit",
  order: 82,
  short: "3D Goozz skill charge: a full-panel special move, an iris opening over a radial wash, a name, and a power bar that fills while the panel shakes.",
  card: {
    what: "A special-move panel: an iris over a reward wash with speed lines, the move's name, and a power bar that fills to 100% while the panel shakes.",
    props: "name, portrait, to, from, until, nameAt, label",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Goozz skill charge, the .gz-charge of the kit: a full panel for a special move. An iris opens over the rule's radial wash (reward at the centre, primary at the rim), with radial speed lines; the portrait, the name in display text and a power bar with its labels fill in the stage. The bar fills from `from` to `to`, the panel shakes harder as it nears full, and the name pops in at `nameAt`. It is drawn on a moment layer in front of the camera, and under a SpatialClock it is a pure function of the clock.",
  examples: [
    {
      id: "spatial-skill-charge-demo",
      description: "The charge scrubbed with a time slider: the bar fills, the panel shakes, and the iris closes. Orbit with the pointer.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialClock, SpatialProvider, SpatialSkillCharge } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0, 0.3, 1.9], fov: 38 }}>
    <SpatialClock time={t}>
      <SpatialSkillCharge name={["Petal Storm", "Ultimate"]} to={2} until={2.6} />
    </SpatialClock>
  </Canvas>
</SpatialProvider>`,
  props: [
    { name: "name", type: "string | string[]", default: "", description: "One line, or several: the first in primary display text, the rest in reward." },
    { name: "portrait", type: "ReactNode", default: "", description: "The portrait, drawn in the 24u slot above the name, scaled as the 2D portrait is." },
    { name: "at", type: "number", default: "0", description: "Clock time in seconds the iris starts opening." },
    { name: "from", type: "number", default: "at + 0.25", description: "Clock time the power bar starts filling." },
    { name: "to", type: "number", default: "", description: "Clock time the power bar reaches 100%." },
    { name: "until", type: "number", default: "Infinity", description: "Clock time the panel starts closing (0.17 s of iris-out). Infinity holds at 100%." },
    { name: "nameAt", type: "number", default: "at + 0.3", description: "Clock time the name pops in." },
    { name: "label", type: "string", default: '"POWER"', description: "Label of the power bar." },
    { name: "scale", type: "number", default: "1", description: "Multiplies the size unit u." },
    { name: "material", type: '"plastic" | "glass"', default: "inherits data-material", description: "Override surface material. The charge is the same under both: the rule has no glass version." },
    { name: "id", type: "string", default: "", description: "The name of the piece in the scene." },
  ],
  notes: [
    "Carried from `.gz-charge*`: the radial wash (`radial-gradient(circle at 50% 48%, …)` of reward and primary, read through the theme and painted inside the iris), the speed lines, the stage's gaps, the portrait's 24u, the name's 7.5u display lines and their 0.3u gap, the power row of 70u with its 2.4u labels, the bar's 22px height and the percent's 3.4em minimum.",
    "The iris is the 2D clip-path circle, painted: its radius is open * 120% of the panel's diagonal over root two, and it clips the wash. The speed lines and the stage are not clipped by it, and the close fades the wash only (the stage holds full opacity until the panel is gone): a 3D panel has no opacity of its own to fade the stage with.",
    "The shake is the 2D one: the stage moves by the shake offset times 1.2u, not the wash or the speed lines, as in the page. Under reduced motion the panel shows the charged state with no shake.",
    "Approximations: the power row's height is the badge's line (1.4 of its 2.4u font) or the 22px bar, whichever is taller; the badges size themselves from their own font and are scaled to 2.4u, so their widths are measured text plus their padding. The name's rotation is -4deg in the sheet, drawn as the counter-clockwise tilt of the scene.",
    "The panel's group role is not on the mirror: the bar is (as a progressbar) and the badges show as the 2D ones do. Nothing on the panel takes focus.",
  ],
};
