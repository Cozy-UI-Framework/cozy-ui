import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-separator",
  title: "Spatial Separator",
  file: "spatial-separator",
  section: "Layout",
  order: 10,
  short: "3D Goozz separator: a carved groove 2px thick with the light line of its rule beside it, running across or down, or a strip of tinted glass under Liquid Glass.",
  card: {
    what: "The kit's groove with real depth: 2px of --gz-outline-soft and the light line its rule throws beside it.",
    props: "orientation, length",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Goozz separator, the .gz-separator of the kit with real depth: a flat groove 2px thick, painted with the words of its rule — --gz-outline-soft in plastic, a strip of tinted glass under Liquid Glass — and the light line its box-shadow throws beside it, drawn on a plane just behind the piece. It runs across, or down. Decorative, as the 2D one is by default.",
  examples: [
    {
      id: "spatial-separator-demo",
      description: "A groove under a title, and a row of words parted by vertical grooves, as the 2D demo lays them out. Switch Liquid Glass on to see the strip of tinted glass.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialSeparator, SpatialProvider } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0, 0.4, 1.7], fov: 38 }}>
    <SpatialText position={[-0.5, 0.4, 0]}>Cloudvale</SpatialText>
    <SpatialSeparator position={[0, 0.32, 0]} />
    <SpatialSeparator orientation="vertical" length={0.08} position={[0, 0.16, 0]} />
  </Canvas>
</SpatialProvider>`,
  props: [
    { name: "orientation", type: '"horizontal" | "vertical"', default: '"horizontal"', description: "How the groove runs. Under Liquid Glass the sheet keeps one rule for both orientations, so the vertical groove keeps the light line under it, as it is written." },
    { name: "length", type: "number", default: "1.44 (384px)", description: "How long the groove is, in scene units (meters): across for a horizontal one, down for a vertical one. The full width of a max-w-sm, the block the 2D demos give their separator." },
    { name: "material", type: '"plastic" | "glass"', default: "inherits data-material", description: "Tactile plastic, or Liquid Glass: a strip of tinted glass, --gz-outline at 18%." },
    { name: "position / rotation / scale", type: "[number, number, number] / number", default: "[0, 0, 0] / 1", description: "3D transform in scene units (meters)." },
    { name: "box", type: "SpatialBox", default: "", description: "Where the groove stands in the frame around it (useSpatialFrame), in design px: as long as the box runs along its orientation, 2px across. `length` and `position` are then not read." },
    { name: "lift", type: "number", default: "0", description: "How far the groove stands off the face it is on, in design px, when `box` places it." },
  ],
  notes: [
    "Built from the same numbers as the 2D `.gz-separator`: 2px of groove (height on a horizontal one, width on a vertical one), `--gz-outline-soft` in plastic and `color-mix(in srgb, var(--gz-outline) 18%, transparent)` under Liquid Glass.",
    "The light line of the rule (`0 1px 0 color-mix(in srgb, var(--gz-surface-top) 80%, transparent)`; `1px 0 0 …` on a vertical one) is drawn as a SpatialCast on a plane just behind the piece, its colour resolved by the kit's own reader. glass.css keeps one rule for both orientations, so the vertical groove keeps the line under it there, exactly as it is written.",
    "It is a flat piece: no relief, no border, no radius — it stands on the face it is laid on and casts no block of its own.",
    "Decorative, as the 2D one is by default: it takes no place on the SpatialA11yMirror. A non-decorative separator's `role=\"separator\"` is not carried on the mirror yet — the mirror has no kind for one.",
  ],
};
