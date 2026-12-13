import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-panel",
  title: "Spatial Panel",
  file: "spatial-panel",
  section: "Components",
  order: 30,
  short: "3D Goozz rounded panel for machine-mounted or beside-object inspection with metrics, embedded SpatialButton CTAs, close callback and real depth occlusion.",
  card: {
    what: "Sculpted 3D Goozz board with title, metrics, embedded SpatialButton CTAs and close button — mounted flush on a machine or floating beside the selected object, with real depth occlusion.",
    props: "title, subtitle, metrics, size, anchor, facing, open, onClose, interactive, onPress",
  },
  dependencies: ["three", "@react-three/fiber", "@react-three/xr"],
  description:
    "Sculpted 3D Goozz board for machine-mounted or beside-object telemetry and controls in WebGL, VR and AR scenes. Displays title, subtitle, tone-coded metrics, an optional close SpatialButton, child 3D controls mounted flush on its face, real depth occlusion and DOM accessibility mirroring.",
  examples: [
    {
      id: "spatial-panel-demo",
      description:
        "Press Run test on the embedded 3D SpatialButton, close the panel with the corner × button (or reopen it), and switch between Fixed and Follow camera facing.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import {
  SpatialProvider,
  SpatialA11yMirror,
  SpatialPanel,
  SpatialButton,
  SpatialOrbitControls,
} from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas shadows camera={{ position: [0.3, 0.7, 2.2], fov: 38 }}>
    <SpatialPanel
      title="Valve V-102"
      subtitle="Main manifold"
      metrics={[
        { label: "Pressure", value: "5.6 bar", tone: "success" },
        { label: "Flow rate", value: "134 L/m" },
      ]}
      position={[0, 0.55, 0]}
      size={[1.08, 1.04]}
      open={open}
      onClose={() => setOpen(false)}
    >
      <SpatialButton label="Run test" variant="reward" width={0.42} height={0.14} position={[0, -0.355, 0.01]} onPress={runTest} />
    </SpatialPanel>
    <SpatialOrbitControls />
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>`,
  props: [
    { name: "title / subtitle", type: "string", default: "", description: "Header title and optional subtitle shown above the divider." },
    { name: "metrics", type: "SpatialPanelMetric[]", default: "", description: "Up to four { label, value, tone? } rows (`normal | success | warning | danger`)." },
    { name: "material", type: '"plastic" | "glass"', default: "inherits data-material", description: "Surface material: solid Goozz board or glossy frosted Liquid Glass slab (embedded SpatialButton children inherit it automatically)." },
    { name: "position / rotation", type: "[number, number, number]", default: "[0, 0, 0]", description: "3D position and fixed-mode rotation." },
    { name: "size", type: "[number, number]", default: "[0.92, 0.72]", description: "Physical [width, height] of the sculpted board in scene units." },
    { name: "anchor", type: '"surface" | "beside"', default: '"surface"', description: "Metadata tag indicating whether the board is flush on a machine or floating beside an object." },
    { name: "facing", type: '"fixed" | "camera"', default: '"fixed"', description: "Keep fixed rotation or rotate smoothly around Y to face the camera." },
    { name: "open", type: "boolean", default: "true", description: "Controls visibility and SpatialA11yMirror registration." },
    { name: "onClose", type: "() => void", default: "", description: "When provided, mounts a 3D × SpatialButton in the top-right corner and a Close button in SpatialA11yMirror." },
    { name: "children", type: "ReactNode", default: "", description: "Child 3D controls (such as SpatialButton or SpatialGauge) mounted flush on the panel face, in metres from its centre. A footer one control-md tall is kept free for them above the bottom padding: a control sits in its middle at y = -height / 2 + 0.075 + 0.09." },
    { name: "id", type: "string", default: "auto", description: "Stable id for the 3D group and SpatialA11yMirror region." },
    { name: "interactive", type: "boolean", default: "false", description: "The card is a button: a press on it, or Enter on its node of the mirror, calls onPress. It rises under the pointer and sinks when pressed, as .gz-card--interactive does." },
    { name: "onPress", type: "() => void", default: "", description: "Called when an interactive card is pressed." },
    { name: "label", type: "string", default: "the title", description: "The card's name on the mirror when it is interactive." },
  ],
  notes: [
    "An interactive card (`interactive`, `onPress`) is a button on the mirror, named by `label` (or the title). Its depth and height follow its phase: at rest, under the pointer (it rises 4 px and its shadow goes 2 px deeper), and pressed (it sinks 3 px). The numbers are in `panel-interactive-state.ts`, held by a test to the stylesheet.",
    "The board mesh uses solid geometry with `depthTest: true`, so physical machines or walls cleanly occlude it when orbiting behind.",
    "Embedded `SpatialButton` children automatically share `SpatialProvider` and `GoozzSoundProvider`.",
    "The board is laid out like a 2D card at the kit's own sizes: 20px padding, 16px between the header, the separator and one sunken block of rows, the type of `.gz-card`, `.gz-card__description` and `.gz-iteminfo__stats`. When the board is too short for that, the type and the vertical spacing shrink together and the content keeps the full width; when it is taller, the rows share out the spare height above and below them.",
    "Text is the kit's font and is never squeezed: a title, a description or a label wider than the room left to it shrinks in both directions alike, keeping clear of the close control and of its value.",
  ],
};
