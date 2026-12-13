import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-switch",
  title: "Spatial Switch",
  file: "spatial-switch",
  section: "Forms",
  order: 20,
  short: "3D Goozz switch with real depth: a jewel thumb sliding 28px across its well, with pending, error and disabled states; keyboard and screen-reader mirror.",
  card: {
    what: "The kit's switch with real depth: a jewel thumb sliding across its well, with pending, error and disabled states.",
    props: "label, checked, onCheckedChange, pending, error, disabled, size",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Goozz switch, the .gz-switch of the kit with real depth: a well the jewel thumb slides across, turning it to success. With pending, error and disabled states. Press it with the pointer, a touch or a controller ray; Enter and Space work on its SpatialA11yMirror switch. Tactile plastic or Liquid Glass.",
  examples: [
    {
      id: "spatial-switch-demo",
      description: "Two switches in one row on a 3D console. Toggle them, orbit with the pointer; Eco mode breathes while it is applied and is invalid while the power is off.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialSwitch, SpatialText } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas shadows camera={{ position: [0, 0.5, 2.2], fov: 38 }}>
    <SpatialSwitch label="Power" checked={power} onCheckedChange={setPower} position={[0, 0.2, 0]} />
    <SpatialText variant="small" tone="muted" position={[0.2, 0.2, 0]}>Power</SpatialText>
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>`,
  props: [
    { name: "label", type: "string", default: "required", description: "The accessible name of the switch. It shows no text of its own: set the words beside it with SpatialText." },
    { name: "checked", type: "boolean", default: "uncontrolled", description: "Makes the switch controlled; without it the switch keeps its own state from `defaultChecked`." },
    { name: "defaultChecked", type: "boolean", default: "false", description: "Where an uncontrolled switch starts." },
    { name: "onCheckedChange", type: "(checked: boolean) => void", default: "", description: "Called with the state the switch turns to, on release inside its hit area (mouse, touch, controller ray or the keyboard)." },
    { name: "disabled", type: "boolean", default: "false", description: "Dashes the border, dims the whole switch to 0.55 (.gz-switch:disabled) and blocks every kind of activation." },
    { name: "pending", type: "boolean", default: "false", description: "Blocks the switch while something is in flight (.gz-switch[data-pending]): the track desaturates to 0.85 and the thumb breathes gz-pulse-soft. Sets aria-busy on the DOM mirror." },
    { name: "error", type: "boolean", default: "false", description: "Marks the switch invalid (.gz-switch[data-error]): a --gz-danger border with a flush 3px ring at 26%, and one gz-shake as it turns invalid." },
    { name: "material", type: '"plastic" | "glass"', default: "inherits data-material", description: "Tactile plastic, or Liquid Glass: a strip of tinted glass and a clear drop for a thumb." },
    { name: "position / rotation / scale", type: "[number, number, number] / number", default: "[0, 0, 0] / 1", description: "3D transform in scene units (meters)." },
    { name: "size", type: "[number, number]", default: "[0.24, 0.135]", description: "Physical [width, height] in scene units. Default: the 64 x 36 of .gz-switch." },
    { name: "sound", type: "boolean", default: "true", description: "Plays the GoozzSound press and release cues when wrapped in GoozzSoundProvider." },
    { name: "id", type: "string", default: "auto", description: "Stable control id for SpatialA11yMirror focus sync." },
  ],
  notes: [
    "Built from the same numbers as the 2D `.gz-switch`: a 64 x 36 track inside a 3px outline with the well shadows, and a 24px jewel thumb with a 3px lower lip, lifted 2px on 3px of outline. Checked, the track takes the rule's own shade, `--gz-success-bright` darkened 70% toward black over its top 45%.",
    "The thumb travels 28px on `--gz-motion-base` with ease-bounce, and squashes as it lands (`gz-squish`). Under `prefers-reduced-motion` it simply is where it belongs.",
    "In Liquid Glass the track is a strip of tinted glass (success at 80% when checked) and the thumb a clear drop with its catchlight. A disabled switch keeps the dashed plastic look, as the 2D rule does.",
    "Mount `<SpatialA11yMirror />` inside `<SpatialProvider>` so it is a real `role=\"switch\"` for the keyboard and screen readers, with a keyboard-only focus ring in `--gz-ring`.",
    "The control works controlled (`checked`) or uncontrolled (`defaultChecked`), the way the 2D Radix switch does.",
  ],
};
