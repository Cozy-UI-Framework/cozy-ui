import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-button",
  title: "Spatial Button",
  file: "spatial-button",
  section: "Components",
  order: 10,
  short: "3D Goozz plastic button mesh with dedicated hit area, local-axis press travel, pending spinner, focus rim and GoozzSound feedback.",
  card: {
    what: "3D Goozz plastic button mesh + dedicated hit area that depresses physically along its local -Z axis on press, with hover/focus rim, pending 3D spinner, disabled state and optional GoozzSound click.",
    props: "label, variant, position, rotation, travel, pending, disabled, onPress",
  },
  dependencies: ["three", "@react-three/fiber", "@react-three/xr"],
  description:
    "3D Goozz plastic button mesh mounted directly inside React Three Fiber and WebXR scenes. Depresses physically along its local -Z axis on press, with a generous invisible hit box, hover/focus collar, 3D pending spinner, disabled state, procedural GoozzSound click and keyboard/screen-reader DOM mirror.",
  examples: [
    {
      id: "spatial-button-demo",
      description:
        "All six variants mounted on a 3D console. Click or tap any button, orbit with the pointer, or toggle Pending and Disabled.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import { GoozzSoundProvider } from "@0xtrou/goozz-ui"
import {
  SpatialProvider,
  SpatialA11yMirror,
  SpatialButton,
  SpatialOrbitControls,
} from "@0xtrou/goozz-ui/spatial"

<GoozzSoundProvider>
  <SpatialProvider>
    <Canvas shadows camera={{ position: [0, 0.5, 2.2], fov: 38 }}>
      <SpatialButton
        label="Test"
        variant="reward"
        position={[0, 0.3, 0]}
        pending={testing}
        onPress={runTest}
      />
      <SpatialOrbitControls />
    </Canvas>
    <SpatialA11yMirror />
  </SpatialProvider>
</GoozzSoundProvider>`,
  props: [
    { name: "label", type: "string", default: "", description: "Text rendered on the high-DPI button face." },
    { name: "variant", type: '"primary" | "reward" | "success" | "secondary" | "destructive" | "outline"', default: '"reward"', description: "Face and wall colours read live from the active Goozz palette. `outline` is the kit's quiet button: the surface colour on its wall, as `.gz-button--outline`." },
    { name: "material", type: '"plastic" | "glass"', default: "inherits data-material", description: "Surface material: tactile plastic (local -Z press) or Liquid Glass (translucent capsule with press swell)." },
    { name: "position / rotation / scale", type: "[number, number, number] / number", default: "[0, 0, 0] / 1", description: "3D transform in scene units (meters)." },
    { name: "width / height", type: "number", default: "0.42 / 0.18", description: "Physical button dimensions in scene units." },
    { name: "travel", type: "number", default: "lift - press", description: "How far the pressed block sinks along the button's local -Z axis, in scene units. Default: --gz-depth-lift minus --gz-depth-press, so a pressed block keeps exactly the wall the kit leaves it." },
    { name: "pending", type: "boolean", default: "false", description: "Holds the cap half-depressed, shows the kit's .gz-spinner ring before the label, sets aria-busy on the DOM mirror and blocks presses." },
    { name: "disabled", type: "boolean", default: "false", description: "Flattens the face with a dashed outline and disables pointer, VR ray and keyboard activation." },
    { name: "sound", type: "boolean", default: "true", description: "Plays GoozzSound press and release cues when wrapped in GoozzSoundProvider." },
    { name: "onPress", type: "() => void", default: "", description: "Called on release inside the hit area (mouse, touch, VR controller ray or keyboard Enter/Space on SpatialA11yMirror)." },
    { name: "id", type: "string", default: "auto", description: "Stable control id for SpatialA11yMirror focus sync." },
  ],
  notes: [
    "Imports from `@0xtrou/goozz-ui/spatial` share the exact system version with `@0xtrou/goozz-ui` while adding zero Three.js footprint to 2D apps.",
    "Mount `<SpatialA11yMirror />` inside `<SpatialProvider>` so every `SpatialButton` is keyboard-focusable (`Tab`/`Enter`/`Space`) with a rounded keyboard-only focus halo — never a square border on hover or pointer click.",
    "Supports Liquid Glass automatically via `data-material=\"glass\"` or `material=\"glass\"` (falling back to solid opaque surfaces under `prefers-reduced-transparency: reduce`).",
    "Press travel, glass press swell and spinner rotation automatically respect `prefers-reduced-motion`.",
    "The block is built from the same numbers as the 2D `.gz-button`: its outline band, the wall it stands on, the glint bar and the pressed squash all come from the tokens.",
    "A pending button shows the kit's `.gz-spinner` before its label: 1.1em across, a `--gz-border-thick` line, three quarters of a turn in 0.8s, its head round and its tail running out.",
    "A label is set in the kit's font at `.gz-button` size and never wraps or squeezes. One too wide for the room the padding and the ring leave shrinks in both directions alike, so it keeps its letterforms.",
  ],
};
