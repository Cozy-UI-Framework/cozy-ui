import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-label",
  title: "Spatial Label",
  file: "spatial-label",
  section: "Components",
  order: 20,
  short: "3D Goozz anchor pill label with camera billboard or fixed orientation and depth/hide/fade occlusion rules.",
  card: {
    what: "High-DPI 3D anchor pill that either faces the camera (billboard) or keeps a fixed angle, with occlusion rules (depth, hide or fade) when scene geometry blocks the view.",
    props: "text, subtitle, position, facing, occlusion, selected, tone",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "High-DPI 3D Goozz anchor pill pinned to objects in WebGL, VR and AR scenes. Supports camera billboarding or fixed orientation, deterministic occlusion rules (hide, fade or depth) when geometry blocks the view, status tones and click selection.",
  examples: [
    {
      id: "spatial-label-demo",
      description:
        "Switch between Camera billboard and Fixed angle, compare Hide / Fade / Depth occlusion, and orbit behind the center block to see occluded labels react.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialLabel, SpatialOrbitControls } from "@0xtrou/goozz-ui/spatial"

<Canvas camera={{ position: [0.6, 0.9, 2.5], fov: 40 }}>
  {/* Mark solid scene meshes with userData.spatialOccluder for hide/fade occlusion */}
  <mesh position={[0, 0.45, 0]} userData={{ spatialOccluder: true }}>
    <boxGeometry args={[1, 0.9, 0.6]} />
    <meshStandardMaterial color="#c9a979" />
  </mesh>

  <SpatialLabel
    text="V-102"
    subtitle="5.8 bar · Open"
    position={[0, 0.8, 0.45]}
    facing="camera"
    occlusion="hide"
    tone="reward"
    selected={selectedId === "V-102"}
    onSelect={() => setSelectedId("V-102")}
  />
  <SpatialOrbitControls />
</Canvas>`,
  props: [
    { name: "text", type: "string", default: "", description: "Primary label text rendered on the Goozz pill." },
    { name: "subtitle", type: "string", default: "", description: "Optional second line for status, value or unit telemetry." },
    { name: "material", type: '"plastic" | "glass"', default: "inherits data-material", description: "Surface material: raised Goozz plastic pill or translucent frosted Liquid Glass capsule." },
    { name: "position / rotation", type: "[number, number, number]", default: "[0, 0, 0]", description: "3D anchor position and fixed-mode Euler rotation." },
    { name: "facing", type: '"camera" | "fixed"', default: '"camera"', description: "Billboard toward the active camera or stay locked to rotation." },
    { name: "occlusion", type: '"depth" | "hide" | "fade"', default: '"hide"', description: "Depth-buffer occlusion, raycast hide behind spatialOccluder meshes, or fade to 22% opacity." },
    { name: "tone", type: '"surface" | "primary" | "reward" | "success" | "danger" | "info"', default: '"surface"', description: "Status dot and selected border accent tone from the active Goozz palette." },
    { name: "selected", type: "boolean", default: "false", description: "Wears the 3px --gz-ring selection band of .gz-status[data-selected]." },
    { name: "width / height", type: "number", default: "0.54 / auto", description: "Physical pill size in scene units (height auto-sizes for subtitle)." },
    { name: "onSelect", type: "() => void", default: "", description: "Called when the user clicks or taps the 3D label." },
  ],
  notes: [
    "Set `userData={{ spatialOccluder: true }}` on machine housings or walls so `occlusion=\"hide\"` and `occlusion=\"fade\"` raycast cleanly against them.",
    "Colors read from `--gz-*` CSS variables and update automatically across all five Goozz palettes including Lantern dark.",
    "The pill follows the 2D `StatusIndicator` (`.gz-status`): a 12px jewel lamp in an outline ring, 8px before its label, set in the type of `.gz-status__label`. A selected label wears the same 3px `--gz-ring` band as `.gz-status[data-selected]`.",
    "The text is the kit's font at `.gz-status__label` size and never wraps or squeezes. A line too wide for the pill, or a pair of lines too tall, shrinks in both directions alike.",
  ],
};
