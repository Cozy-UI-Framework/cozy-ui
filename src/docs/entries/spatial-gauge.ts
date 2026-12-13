import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-gauge",
  title: "Spatial Gauge",
  file: "spatial-gauge",
  section: "Components",
  order: 40,
  short: "3D Goozz beveled circular dial with oblique-readable scale ticks, threshold zones, unit readout and spring-driven 3D needle.",
  card: {
    what: "3D beveled circular dial with high-contrast scale ticks, threshold colour zones, oblique-readable numeric readout and a spring-driven 3D needle.",
    props: "label, value, min, max, unit, zones, position, radius",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Goozz beveled circular dial mounted in WebGL, VR and AR scenes. Features a cylindrical Goozz housing, high-contrast scale ticks, threshold colour zones, oblique-readable numeric readout, spring-driven 3D needle and accessible meter DOM mirror.",
  examples: [
    {
      id: "spatial-gauge-demo",
      description:
        "Drag the slider or tap preset pressures to watch the 3D needle sweep smoothly across safe, warning and danger threshold zones. Orbit to inspect the oblique-readable dial.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import type { GaugeZone } from "@0xtrou/goozz-ui"
import { SpatialProvider, SpatialA11yMirror, SpatialGauge, SpatialOrbitControls } from "@0xtrou/goozz-ui/spatial"

const zones: GaugeZone[] = [
  { from: 0, to: 6, tone: "success" },
  { from: 6, to: 8.5, tone: "warning" },
  { from: 8.5, to: 10, tone: "danger" },
]

<SpatialProvider>
  <Canvas shadows camera={{ position: [0.4, 0.6, 1.85], fov: 38 }}>
    <SpatialGauge
      label="PRESSURE"
      value={pressure}
      min={0}
      max={10}
      unit="bar"
      zones={zones}
      position={[0, 0.46, 0]}
      radius={0.34}
    />
    <SpatialOrbitControls />
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>`,
  props: [
    { name: "label", type: "string", default: "", description: "Caption shown beneath the numeric readout and used as the meter's aria-label." },
    { name: "value", type: "number", default: "", description: "Current reading (clamped between min and max)." },
    { name: "min / max", type: "number", default: "0 / 10", description: "Scale range mapped across the 270° dial sweep." },
    { name: "unit", type: "string", default: '"bar"', description: "Unit suffix displayed next to the label and announced in aria-valuetext." },
    { name: "zones", type: "GaugeZone[]", default: "", description: "{ from, to, tone } threshold colour arcs (`primary | success | warning | danger | info`)." },
    { name: "material", type: '"plastic" | "glass"', default: "inherits data-material", description: "Surface material: solid Goozz housing or Liquid Glass crystal bezel with glossy cover lens over the 3D needle." },
    { name: "position / rotation", type: "[number, number, number]", default: "[0, 0, 0]", description: "3D position and Euler rotation of the dial housing." },
    { name: "radius", type: "number", default: "0.24", description: "Outer dial radius in scene units (meters)." },
    { name: "id", type: "string", default: "auto", description: "Stable id registered with SpatialA11yMirror as a `role=\"meter\"` element." },
  ],
  notes: [
    "Shares the `GaugeZone` type with the 2D `Gauge` component so your 2D HUD and 3D machine dials use one threshold configuration.",
    "Under `prefers-reduced-motion`, the 3D needle snaps directly to the target value without spring damping.",
    "The dial is the 2D gauge's own geometry: the same 270-degree track, ticks and needle, and the same value arc in the tone of the zone the needle is in. Scale numbers and the readout are set in the kit's type and shrink only as far as the dial makes necessary, so a wider dial keeps them at full size.",
  ],
};
