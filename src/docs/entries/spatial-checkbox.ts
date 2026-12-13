import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-checkbox",
  title: "Spatial Checkbox",
  file: "spatial-checkbox",
  section: "Forms",
  order: 10,
  short: "3D Goozz checkbox with real depth: a well that turns into a raised success block with the check mark, playing the kit's jelly and stamp; keyboard and screen-reader mirror.",
  card: {
    what: "The kit's checkbox with real depth: a well that turns into a raised success block carrying the check mark, with the kit's jelly and stamp animations.",
    props: "label, checked, defaultChecked, onCheckedChange, disabled, size",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Goozz checkbox, the .gz-checkbox of the kit with real depth: a well in the surface that turns into a raised success block carrying the check mark. Press it with the pointer, a touch or a controller ray; Enter and Space work on its SpatialA11yMirror checkbox. Tactile plastic or Liquid Glass, coloured by the active Goozz palette.",
  examples: [
    {
      id: "spatial-checkbox-demo",
      description: "Three checkboxes in one row on a 3D console. Click or tap them, orbit with the pointer, or toggle Disabled and Liquid Glass.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialCheckbox, SpatialText } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas shadows camera={{ position: [0, 0.5, 2.2], fov: 38 }}>
    <SpatialCheckbox label="Email" checked={email} onCheckedChange={setEmail} position={[-0.1, 0.2, 0]} />
    <SpatialText variant="small" tone="muted" position={[0.03, 0.2, 0]}>Email</SpatialText>
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>`,
  props: [
    { name: "label", type: "string", default: "required", description: "The accessible name of the checkbox. It shows no text of its own: set the words beside it with SpatialText." },
    { name: "checked", type: "boolean", default: "uncontrolled", description: "Makes the checkbox controlled; without it the checkbox keeps its own state from `defaultChecked`." },
    { name: "defaultChecked", type: "boolean", default: "false", description: "Where an uncontrolled checkbox starts." },
    { name: "onCheckedChange", type: "(checked: boolean) => void", default: "", description: "Called with the state the checkbox turns to, on release inside its hit area (mouse, touch, controller ray or the keyboard)." },
    { name: "disabled", type: "boolean", default: "false", description: "Keeps its colours and dims as a whole to 0.55 (.gz-checkbox:disabled), and blocks pointer, touch, controller ray and keyboard." },
    { name: "material", type: '"plastic" | "glass"', default: "inherits data-material", description: "Tactile plastic, or Liquid Glass: a clear chip that turns success-tinted glass when checked." },
    { name: "position / rotation / scale", type: "[number, number, number] / number", default: "[0, 0, 0] / 1", description: "3D transform in scene units (meters)." },
    { name: "size", type: "number", default: "0.105", description: "Physical side in scene units. Default: the 28px of .gz-checkbox." },
    { name: "sound", type: "boolean", default: "true", description: "Plays the GoozzSound press and release cues when wrapped in GoozzSoundProvider." },
    { name: "id", type: "string", default: "auto", description: "Stable control id for SpatialA11yMirror focus sync." },
  ],
  notes: [
    "Built from the same numbers as the 2D `.gz-checkbox`: a 28px well with the kit's well shadows inside a `--gz-border-thick` outline. Checked, it is a block standing 3px on `--gz-success-wall` inside a 2px outline band, over a 3px lower lip, carrying the 18px check mark.",
    "Being chosen plays the kit's `gz-jelly` on the block and `gz-stamp` on the check mark; pressed, it scales to 0.9. All of it stands still under `prefers-reduced-motion`.",
    "In Liquid Glass it is a clear chip (`--gz-glass-fill`, a dimming ink in a dark palette) that turns success-tinted glass when checked. A disabled checkbox keeps the dashed plastic look, as the 2D rule does.",
    "Mount `<SpatialA11yMirror />` inside `<SpatialProvider>` so it is a real `role=\"checkbox\"` for the keyboard and screen readers, with a keyboard-only focus ring in `--gz-ring`: never on hover or a pointer click.",
    "The control works controlled (`checked`) or uncontrolled (`defaultChecked`), the way the 2D Radix checkbox does.",
  ],
};
