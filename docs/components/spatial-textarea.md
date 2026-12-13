# Spatial Textarea

3D textarea, textarea.gz-input in 3D: the well of the input with several lines in it. The text wraps inside the field as a textarea wraps it, the caret moves by the lines it shows with Up and Down, Home and End, and a wheel scrolls it when it is longer than the field. Press in it and type, drag to select. Tactile plastic or Liquid Glass.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/spatial-textarea/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/spatial-textarea`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialTextarea } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas shadows camera={{ position: [0, 0, 2.2], fov: 38 }}>
    <SpatialTextarea label="Notes" value={notes} onValueChange={setNotes} placeholder="Write something…" width={1.44} />
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| label | `string` | `required` | The accessible name of the field. It shows no text of its own: set the words around it with SpatialText. |
| value / defaultValue | `string` | `""` | The text of the field, line breaks included: controlled with `value`, kept by the field from `defaultValue`. |
| onValueChange | `(value: string) => void` | – | Called with the text each time it changes. |
| placeholder | `string` | – | Shown on the first line while the field is empty. |
| invalid / disabled / readOnly / required / maxLength | `boolean / boolean / boolean / boolean / number` | `false / false / false / false / -` | As SpatialInput takes them: the same .gz-input rule. |
| material | `"plastic" \| "glass"` | `inherits data-material` | Tactile plastic, or Liquid Glass. |
| width / height | `number` | `1.44 / 0.36` | Size in metres when `box` does not place it: 384px wide, and the 96px textarea.gz-input is at the least. |
| box / lift | `SpatialBox / number` | `- / 0` | Where the field stands in the frame around it (useSpatialFrame), in design px. |
| position / rotation / scale | `[number, number, number] / number` | `[0, 0, 0] / 1` | 3D transform in scene units (meters). |
| id | `string` | `auto` | Stable id for SpatialA11yMirror focus sync. |

The field of SpatialInput, on several lines: the same .gz-input rule, 96px tall at the least (textarea.gz-input), its text set from the top left.

The text wraps as a textarea does with `white-space: pre-wrap`: a line breaks at the last space or tab that fits, a space that does not fit stays at the end of its line, a word longer than a line of its own is cut where the line is full, and a tab is as wide as 8 spaces.

The lines are laid out by the scene, so the keys that move by lines are too: Up and Down keep the place across the line the caret aims at, Home and End go to the start and the end of the line on Windows and Linux, and Cmd with Left and Right on a Mac, where Home and End only scroll. Everything else (typing, undo, IME, word to word) is the browser's own, through the real `<textarea>` the mirror holds.

The field scrolls down its lines to keep the caret in view, and takes a wheel while its text is longer than the field; at its end the wheel goes on to what is around it. In a window that scrolls, a drag inside the field selects instead of scrolling.

Not built: the resize handle of the 2D textarea (`resize: vertical`), and typing inside a WebXR session, which has no system keyboard yet.

### Example

```tsx
import * as React from "react";
import { SpatialTextarea, SpatialText, useSpatialMeasure } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

/** Size of the field, in metres: 384px wide (max-w-sm), and 192px tall: four lines of the kit's 96px least. */
const SIZE = { width: 1.44, height: 0.72 };

const NOTES = "The mill turns twice before noon.\nBring four sacks of flour and one of sugar, and tell the baker the bread is for the festival.\n\nSigned, the miller";

function FieldRows({ notes, invalid, disabled, onNotes }: { notes: string; invalid: boolean; disabled: boolean; onNotes: (value: string) => void }) {
  // A field with its name above it, lifted clear of the console's shelf (its top is at y -0.21). Free text is centred
  // on the position it is given, so the name is set half its width in from the left end of the field.
  const measure = useSpatialMeasure();
  const left = (text: string) => -SIZE.width / 2 + (measure(text, "small").width * 0.00375) / 2;
  return (
    <>
      <SpatialText variant="small" tone="muted" position={[left("Mill notes"), 0.578, 0.02]}>
        Mill notes
      </SpatialText>
      <SpatialTextarea id="demo-textarea-notes" label="Mill notes" placeholder="Write something…" value={notes} onValueChange={onNotes} invalid={invalid} disabled={disabled} width={SIZE.width} height={SIZE.height} position={[0, 0.19, 0.02]} />
    </>
  );
}

export default function SpatialTextareaDemo() {
  const [invalid, setInvalid] = React.useState(false);
  const [disabled, setDisabled] = React.useState(false);
  const [notes, setNotes] = React.useState(NOTES);

  return (
    <SpatialDemoFrame
      toggles={[
        { id: "invalid", label: "Invalid", checked: invalid, onChange: setInvalid },
        { id: "disabled", label: "Disabled", checked: disabled, onChange: setDisabled },
      ]}
      status={`Mill notes: ${notes.length} characters, ${notes.split("\n").length} lines`}
      camera={{ position: [0.16, 0.34, 1.5], fov: 38 }}
      target={[0, 0.19, 0]}
      orbit={{ minDistance: 0.7, maxDistance: 4.8 }}
    >
      <GoozzConsole />
      <FieldRows notes={notes} invalid={invalid} disabled={disabled} onNotes={setNotes} />
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-textarea.tsx)

```tsx
// SpatialTextarea: textarea.gz-input in 3D, a SpatialField that wraps its lines and is 96px tall at the least.
import { SpatialField, type SpatialFieldProps } from "../field";

export type SpatialTextareaProps = Omit<SpatialFieldProps, "multiline" | "masked">;

/**
 * 3D textarea, a field of several lines: press in it and type, drag to select, double click for a word. The
 * text wraps inside the field, Up and Down move the caret by its lines, and a wheel scrolls it when it is full.
 */
function SpatialTextarea(props: SpatialTextareaProps) {
  return <SpatialField {...props} multiline />;
}

export { SpatialTextarea };
```

npm: `import { SpatialTextarea } from "@0xtrou/goozz-ui/spatial"` (after `npm install @0xtrou/goozz-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).
