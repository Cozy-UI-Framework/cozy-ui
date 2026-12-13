import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-toggle-group",
  title: "Spatial Toggle Group",
  file: "spatial-toggle-group",
  section: "Forms",
  order: 40,
  short: "3D Goozz toggle group with real depth: a sunken tray of keys that stay pressed in while chosen, one choice or several; tactile plastic or Liquid Glass.",
  card: {
    what: "A sunken tray of keys that stay pressed in while chosen: one choice or several, laid out from their labels.",
    props: "label, type, value, onValueChange, gap, disabled",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Goozz toggle group, the .gz-toggle-group of the kit with real depth: a sunken tray of keys, each a small block that stays pressed in and turns reward while it is chosen. One choice or several. Press a segment with the pointer, a touch or a controller ray; on the keyboard one choice is a radio group. Tactile plastic or Liquid Glass.",
  examples: [
    {
      id: "spatial-toggle-group-demo",
      description: "A tray of one choice over a tray of several on a 3D console. Press the segments, orbit with the pointer, or toggle Disabled and Liquid Glass.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialToggleGroup, SpatialToggleGroupItem } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas shadows camera={{ position: [0, 0.5, 2.2], fov: 38 }}>
    <SpatialToggleGroup label="Range" value={range} onValueChange={(value) => setRange(String(value))} position={[0, 0.2, 0]}>
      <SpatialToggleGroupItem value="day" label="Day" />
      <SpatialToggleGroupItem value="week" label="Week" />
    </SpatialToggleGroup>
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>`,
  props: [
    { name: "SpatialToggleGroup: label", type: "string", default: "required", description: "The accessible name of the group." },
    { name: "SpatialToggleGroup: type", type: '"single" | "multiple"', default: '"single"', description: "\"single\" chooses one segment, and pressing it again clears the choice, as the 2D group does; \"multiple\" toggles each segment." },
    { name: "SpatialToggleGroup: value / defaultValue", type: "string | string[]", default: '""', description: "The chosen segment, or the chosen segments for \"multiple\". Controlled with `value`, kept by the group with `defaultValue`." },
    { name: "SpatialToggleGroup: onValueChange", type: "(value: string | string[]) => void", default: "", description: "Called with the choice as the group now holds it: a string for \"single\", an array for \"multiple\", as the 2D group reports it." },
    { name: "SpatialToggleGroup: gap", type: "number", default: "0.015", description: "Space between two segments in scene units. Default: the --gz-space-1 gap of .gz-toggle-group." },
    { name: "SpatialToggleGroup: disabled", type: "boolean", default: "false", description: "Disables every segment of the group." },
    { name: "SpatialToggleGroup: material / position / rotation / scale / id / children", type: "", default: "", description: "As every Spatial control takes them. Children are SpatialToggleGroupItem elements; the group measures their labels and lays them out." },
    { name: "SpatialToggleGroupItem: value", type: "string", default: "required", description: "What the segment is worth to the group." },
    { name: "SpatialToggleGroupItem: label", type: "string", default: "required", description: "The text of the segment, set at .gz-toggle size (the small type of the kit)." },
    { name: "SpatialToggleGroupItem: disabled", type: "boolean", default: "false", description: "Disables this segment alone: it dims to 0.5 (.gz-toggle:disabled), where the other controls keep 0.55." },
  ],
  notes: [
    "Built from the same numbers as the 2D `.gz-toggle-group` and `.gz-toggle`: a tray with 4px around its keys and 4px more below, and keys 40px tall inside a 2px outline, standing 4px on the outline (5px hovered). A chosen key is pressed into the tray, 1px thick, with the shadows of a well and the `--gz-reward` face.",
    "The group measures its labels in the kit's font and gives each key the width it needs, never less than a touch target (44px). A label is never squeezed sideways.",
    "In Liquid Glass the tray is a strip of tinted glass: a segment that is off is only its label, one that is hovered takes the clear fill, and the chosen one is a clear drop with the sheen and rim of the kit.",
    "Mount `<SpatialA11yMirror />` inside `<SpatialProvider>`: one choice is a real `role=\"radiogroup\"` (one tab stop, arrow keys inside it), several are a `role=\"group\"` of pressed buttons.",
  ],
};
