import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-input",
  title: "Spatial Input",
  file: "spatial-input",
  section: "Forms",
  order: 60,
  short: "3D Goozz input: a well you write in, with a blinking caret, a selection and a placeholder. Press in it and type; the keyboard is the browser's own, as it is for the 2D field.",
  card: {
    what: "A field of one line to type in: press in it, drag to select, double click for a word.",
    props: "label, value, defaultValue, onValueChange, placeholder, masked, invalid, disabled, width",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Goozz input, the .gz-input of the kit cut into a 3D face: a well with its text, its caret and its selection painted on it, and a real text field behind it in the DOM. Press in it and type, drag to select, double click for a word. With invalid, disabled and read-only states. Tactile plastic or Liquid Glass.",
  examples: [
    {
      id: "spatial-input-demo",
      description: "Two fields on a 3D console, a name and a code. Press in a field and type, drag to select, double click for a word; toggle Invalid, Disabled and Liquid Glass.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialInput } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas shadows camera={{ position: [0, 0, 2.2], fov: 38 }}>
    <SpatialInput label="Village name" value={name} onValueChange={setName} placeholder="Name your village…" width={1.44} />
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>`,
  props: [
    { name: "label", type: "string", default: "required", description: "The accessible name of the field. It shows no text of its own: set the words around it with SpatialText." },
    { name: "value / defaultValue", type: "string", default: '""', description: "The text of the field: controlled with `value`, kept by the field from `defaultValue`." },
    { name: "onValueChange", type: "(value: string) => void", default: "", description: "Called with the text each time it changes, by a key, a paste, a cut or an undo." },
    { name: "placeholder", type: "string", default: "", description: "Shown while the field is empty, in --gz-text-muted mixed 82% with --gz-surface (.gz-input::placeholder)." },
    { name: "masked", type: "boolean", default: "false", description: "Hides the text behind a bullet for each character, as `type=\"password\"` does; the DOM field is a password field." },
    { name: "invalid", type: "boolean", default: "false", description: "Marks the field invalid (aria-invalid): a --gz-danger border, a flush 3px ring at 25%, and gz-shake once when it turns so." },
    { name: "disabled", type: "boolean", default: "false", description: "The dashed border and --gz-text-muted of .gz-input:disabled. The field cannot be focused." },
    { name: "readOnly / required / maxLength", type: "boolean / boolean / number", default: "false / false / -", description: "As the 2D input takes them: a read-only field can be selected but not changed; `maxLength` counts what the user types and pastes." },
    { name: "material", type: '"plastic" | "glass"', default: "inherits data-material", description: "Tactile plastic, or Liquid Glass: the field is the glass of the board it is on." },
    { name: "width / height", type: "number", default: "1.44 / 0.18", description: "Size in metres when `box` does not place it: the 384px (max-w-sm) the kit's own field demo is given, and the 48px of --gz-size-control-md." },
    { name: "box / lift", type: "SpatialBox / number", default: "- / 0", description: "Where the field stands in the frame around it (useSpatialFrame), in design px, as it is sized on a board in 2D." },
    { name: "position / rotation / scale", type: "[number, number, number] / number", default: "[0, 0, 0] / 1", description: "3D transform in scene units (meters)." },
    { name: "inset / children", type: "{ left, right } / ReactNode", default: "0 / -", description: "An icon drawn on the face (`children`) and the room the text leaves for it, in design px." },
    { name: "id", type: "string", default: "auto", description: "Stable id for SpatialA11yMirror focus sync." },
  ],
  notes: [
    "Built from the same numbers as the 2D `.gz-input`: 48px tall (--gz-size-control-md), its text 8px from the top and bottom (--gz-space-2) and 16px from the sides (--gz-space-4) inside a 3px --gz-border-thick border, corners of 12px, the well lightening from --gz-surface-sunken to --gz-surface in its first 14px under the well shadows, and the type at size-md (16px on a 23.2px line).",
    "Hovered, the well runs out at --gz-surface-top. With the focus, from the keyboard or from a press, the rim takes --gz-primary with a 1px hairline of it inside, the face is --gz-surface-top and the caret is --gz-primary: there is no ring, as `.gz-input:focus` has `outline: none`. A selection is --gz-reward at 45% behind the text, and the text keeps its colour.",
    "It is a real text field. Mount `<SpatialA11yMirror />` inside `<SpatialProvider>` and the mirror holds an `<input>` with the value and the selection: typing, paste, cut, undo, IME composition, word to word with Alt or Option and the arrows, Select All, and what a screen reader reads are the browser's own, exactly as for the 2D Input. Tab reaches the field in the order the controls were mounted.",
    "On the face: a press puts the caret where the ray meets it and brings the keyboard focus; a drag selects; Shift with a press extends the selection; a double click selects a word. In a window that scrolls, a drag along the field selects instead of scrolling, as a mouse does in a text field.",
    "A line longer than the field scrolls along itself to keep the caret in view, and no further than its own end. The caret is 2px wide (--gz-border-thin) and blinks every 500ms; it shows again with every change, as a caret does while you type.",
    "Under Liquid Glass the field is cut from the glass of the board (--gz-surface at --gz-glass-board, no sheen) behind a clear 3px border; hovered it shows the plastic well, as glass.css cascades, and with the focus it keeps --gz-surface-top at 88% behind a primary rim.",
    "Not built: typing inside a WebXR session, which has no system keyboard yet (the field needs a physical keyboard or the one of a phone or tablet); the IME candidate window appears at the place of the mirror in the page, not at the field in the scene.",
  ],
};
