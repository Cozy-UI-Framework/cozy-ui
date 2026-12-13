import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-textarea",
  title: "Spatial Textarea",
  file: "spatial-textarea",
  section: "Forms",
  order: 61,
  short: "3D Goozz textarea: a field of several lines that wraps its text, moves the caret by its lines with Up and Down, and scrolls with a wheel when it is full.",
  card: {
    what: "A field of several lines: the text wraps, Up and Down move by lines, a wheel scrolls it when it is full.",
    props: "label, value, defaultValue, onValueChange, placeholder, invalid, disabled, width, height",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Goozz textarea, textarea.gz-input in 3D: the well of the input with several lines in it. The text wraps inside the field as a textarea wraps it, the caret moves by the lines it shows with Up and Down, Home and End, and a wheel scrolls it when it is longer than the field. Press in it and type, drag to select. Tactile plastic or Liquid Glass.",
  examples: [
    {
      id: "spatial-textarea-demo",
      description: "A field of several lines on a 3D console. Press in it and type, use Up, Down, Home and End, scroll with a wheel; toggle Invalid, Disabled and Liquid Glass.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialTextarea } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas shadows camera={{ position: [0, 0, 2.2], fov: 38 }}>
    <SpatialTextarea label="Notes" value={notes} onValueChange={setNotes} placeholder="Write something…" width={1.44} />
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>`,
  props: [
    { name: "label", type: "string", default: "required", description: "The accessible name of the field. It shows no text of its own: set the words around it with SpatialText." },
    { name: "value / defaultValue", type: "string", default: '""', description: "The text of the field, line breaks included: controlled with `value`, kept by the field from `defaultValue`." },
    { name: "onValueChange", type: "(value: string) => void", default: "", description: "Called with the text each time it changes." },
    { name: "placeholder", type: "string", default: "", description: "Shown on the first line while the field is empty." },
    { name: "invalid / disabled / readOnly / required / maxLength", type: "boolean / boolean / boolean / boolean / number", default: "false / false / false / false / -", description: "As SpatialInput takes them: the same .gz-input rule." },
    { name: "material", type: '"plastic" | "glass"', default: "inherits data-material", description: "Tactile plastic, or Liquid Glass." },
    { name: "width / height", type: "number", default: "1.44 / 0.36", description: "Size in metres when `box` does not place it: 384px wide, and the 96px textarea.gz-input is at the least." },
    { name: "box / lift", type: "SpatialBox / number", default: "- / 0", description: "Where the field stands in the frame around it (useSpatialFrame), in design px." },
    { name: "position / rotation / scale", type: "[number, number, number] / number", default: "[0, 0, 0] / 1", description: "3D transform in scene units (meters)." },
    { name: "id", type: "string", default: "auto", description: "Stable id for SpatialA11yMirror focus sync." },
  ],
  notes: [
    "The field of SpatialInput, on several lines: the same .gz-input rule, 96px tall at the least (textarea.gz-input), its text set from the top left.",
    "The text wraps as a textarea does with `white-space: pre-wrap`: a line breaks at the last space or tab that fits, a space that does not fit stays at the end of its line, a word longer than a line of its own is cut where the line is full, and a tab is as wide as 8 spaces.",
    "The lines are laid out by the scene, so the keys that move by lines are too: Up and Down keep the place across the line the caret aims at, Home and End go to the start and the end of the line on Windows and Linux, and Cmd with Left and Right on a Mac, where Home and End only scroll. Everything else (typing, undo, IME, word to word) is the browser's own, through the real `<textarea>` the mirror holds.",
    "The field scrolls down its lines to keep the caret in view, and takes a wheel while its text is longer than the field; at its end the wheel goes on to what is around it. In a window that scrolls, a drag inside the field selects instead of scrolling.",
    "Not built: the resize handle of the 2D textarea (`resize: vertical`), and typing inside a WebXR session, which has no system keyboard yet.",
  ],
};
