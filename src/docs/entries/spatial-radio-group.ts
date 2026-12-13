import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-radio-group",
  title: "Spatial Radio Group",
  file: "spatial-radio-group",
  section: "Forms",
  order: 30,
  short: "3D Goozz radio group with real depth: round wells in a row or a column, the chosen one holding the success jewel; one keyboard tab stop with arrow keys.",
  card: {
    what: "Round wells in a row or a column, the chosen one holding the success jewel. One keyboard tab stop with arrow keys.",
    props: "label, value, onValueChange, orientation, gap, disabled",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Goozz radio group, the .gz-radio-group of the kit with real depth: round wells in a row or a column, one of which holds the success jewel. Press an option with the pointer, a touch or a controller ray; on the keyboard it is one tab stop whose arrow keys move inside it. Tactile plastic or Liquid Glass.",
  examples: [
    {
      id: "spatial-radio-group-demo",
      description: "One group in a row and one in a column on a 3D console. Pick an option, orbit with the pointer, or toggle Disabled and Liquid Glass.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialRadioGroup, SpatialRadioGroupItem } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas shadows camera={{ position: [0, 0.5, 2.2], fov: 38 }}>
    <SpatialRadioGroup label="Speed" value={speed} onValueChange={setSpeed} position={[0, 0.2, 0]}>
      <SpatialRadioGroupItem value="slow" label="Slow" />
      <SpatialRadioGroupItem value="fast" label="Fast" />
    </SpatialRadioGroup>
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>`,
  props: [
    { name: "SpatialRadioGroup: label", type: "string", default: "required", description: "The accessible name of the group; it shows no text of its own." },
    { name: "SpatialRadioGroup: value / defaultValue", type: "string", default: '""', description: "The chosen option: controlled with `value`, kept by the group with `defaultValue`." },
    { name: "SpatialRadioGroup: onValueChange", type: "(value: string) => void", default: "", description: "Called with the option that was chosen. A radio only switches on: choosing the chosen option again changes nothing." },
    { name: "SpatialRadioGroup: orientation", type: '"row" | "column"', default: '"row"', description: "Lines the options up to the right, or stacks them downwards." },
    { name: "SpatialRadioGroup: gap", type: "number", default: "0.045", description: "Space between two options in scene units. Default: the 12px of .gz-radio-group." },
    { name: "SpatialRadioGroup: disabled", type: "boolean", default: "false", description: "Disables every option of the group." },
    { name: "SpatialRadioGroup: material / position / rotation / scale / id / children", type: "", default: "", description: "As every Spatial control takes them. Children are SpatialRadioGroupItem elements; the group places them." },
    { name: "SpatialRadioGroupItem: value", type: "string", default: "required", description: "What the option is worth to the group." },
    { name: "SpatialRadioGroupItem: label", type: "string", default: "required", description: "The accessible name of the option: a radio shows no text of its own." },
    { name: "SpatialRadioGroupItem: disabled / size / sound", type: "boolean / number / boolean", default: "false / 0.105 / true", description: "Disables this option alone; its physical side (the 28px of .gz-radio); GoozzSound cues." },
  ],
  notes: [
    "Built from the same numbers as the 2D `.gz-radio`: a 28px circle with the well shadows inside a `--gz-border-thick` outline, 12px apart. The chosen one holds the 16px success jewel, lifted 1px on 2px of outline, which arrives with the kit's `gz-jelly`.",
    "In Liquid Glass each option is a clear chip (`--gz-glass-fill`, a dimming ink in a dark palette) and the chosen jewel keeps its radial success gradient under the glass rim.",
    "Mount `<SpatialA11yMirror />` inside `<SpatialProvider>` and the group is a real `role=\"radiogroup\"`: one tab stop, Left, Right, Up and Down move the choice (skipping disabled options and wrapping around), and the focus ring in `--gz-ring` shows for the keyboard only.",
    "A disabled option dims to 0.55, as `.gz-radio:disabled` does, and cannot be chosen.",
  ],
};
