# Spatial Input

3D input, the .gz-input of the kit cut into a 3D face: a well with its text, its caret and its selection painted on it, and a real text field behind it in the DOM. Press in it and type, drag to select, double click for a word. With invalid, disabled and read-only states. Tactile plastic or Liquid Glass.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/spatial-input/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/spatial-input`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialInput } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas shadows camera={{ position: [0, 0, 2.2], fov: 38 }}>
    <SpatialInput label="Village name" value={name} onValueChange={setName} placeholder="Name your village…" width={1.44} />
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| label | `string` | `required` | The accessible name of the field. It shows no text of its own: set the words around it with SpatialText. |
| value / defaultValue | `string` | `""` | The text of the field: controlled with `value`, kept by the field from `defaultValue`. |
| onValueChange | `(value: string) => void` | – | Called with the text each time it changes, by a key, a paste, a cut or an undo. |
| placeholder | `string` | – | Shown while the field is empty, in --gz-text-muted mixed 82% with --gz-surface (.gz-input::placeholder). |
| masked | `boolean` | `false` | Hides the text behind a bullet for each character, as `type="password"` does; the DOM field is a password field. |
| invalid | `boolean` | `false` | Marks the field invalid (aria-invalid): a --gz-danger border, a flush 3px ring at 25%, and gz-shake once when it turns so. |
| disabled | `boolean` | `false` | The dashed border and --gz-text-muted of .gz-input:disabled. The field cannot be focused. |
| readOnly / required / maxLength | `boolean / boolean / number` | `false / false / -` | As the 2D input takes them: a read-only field can be selected but not changed; `maxLength` counts what the user types and pastes. |
| material | `"plastic" \| "glass"` | `inherits data-material` | Tactile plastic, or Liquid Glass: the field is the glass of the board it is on. |
| width / height | `number` | `1.44 / 0.18` | Size in metres when `box` does not place it: the 384px (max-w-sm) the kit's own field demo is given, and the 48px of --gz-size-control-md. |
| box / lift | `SpatialBox / number` | `- / 0` | Where the field stands in the frame around it (useSpatialFrame), in design px, as it is sized on a board in 2D. |
| position / rotation / scale | `[number, number, number] / number` | `[0, 0, 0] / 1` | 3D transform in scene units (meters). |
| inset / children | `{ left, right } / ReactNode` | `0 / -` | An icon drawn on the face (`children`) and the room the text leaves for it, in design px. |
| id | `string` | `auto` | Stable id for SpatialA11yMirror focus sync. |

Built from the same numbers as the 2D `.gz-input`: 48px tall (--gz-size-control-md), its text 8px from the top and bottom (--gz-space-2) and 16px from the sides (--gz-space-4) inside a 3px --gz-border-thick border, corners of 12px, the well lightening from --gz-surface-sunken to --gz-surface in its first 14px under the well shadows, and the type at size-md (16px on a 23.2px line).

Hovered, the well runs out at --gz-surface-top. With the focus, from the keyboard or from a press, the rim takes --gz-primary with a 1px hairline of it inside, the face is --gz-surface-top and the caret is --gz-primary: there is no ring, as `.gz-input:focus` has `outline: none`. A selection is --gz-reward at 45% behind the text, and the text keeps its colour.

It is a real text field. Mount `<SpatialA11yMirror />` inside `<SpatialProvider>` and the mirror holds an `<input>` with the value and the selection: typing, paste, cut, undo, IME composition, word to word with Alt or Option and the arrows, Select All, and what a screen reader reads are the browser's own, exactly as for the 2D Input. Tab reaches the field in the order the controls were mounted.

On the face: a press puts the caret where the ray meets it and brings the keyboard focus; a drag selects; Shift with a press extends the selection; a double click selects a word. In a window that scrolls, a drag along the field selects instead of scrolling, as a mouse does in a text field.

A line longer than the field scrolls along itself to keep the caret in view, and no further than its own end. The caret is 2px wide (--gz-border-thin) and blinks every 500ms; it shows again with every change, as a caret does while you type.

Under Liquid Glass the field is cut from the glass of the board (--gz-surface at --gz-glass-board, no sheen) behind a clear 3px border; hovered it shows the plastic well, as glass.css cascades, and with the focus it keeps --gz-surface-top at 88% behind a primary rim.

Not built: typing inside a WebXR session, which has no system keyboard yet (the field needs a physical keyboard or the one of a phone or tablet); the IME candidate window appears at the place of the mirror in the page, not at the field in the scene.

### Example

```tsx
import * as React from "react";
import { SpatialInput, SpatialText, useSpatialMeasure } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

/** Width of a field, in metres: the 384px (max-w-sm) the kit's own field demo is given. */
const WIDTH = 1.44;

function FieldRows({ name, code, invalid, disabled, onName, onCode }: { name: string; code: string; invalid: boolean; disabled: boolean; onName: (value: string) => void; onCode: (value: string) => void }) {
  // Two fields in a column, each with its name above it. Free text is centred on the position it is given, so
  // the name is set half its width in from the left end of the field.
  const measure = useSpatialMeasure();
  const left = (text: string) => -WIDTH / 2 + (measure(text, "small").width * 0.00375) / 2;
  return (
    <>
      <SpatialText variant="small" tone="muted" position={[left("Village name"), 0.508, 0.02]}>
        Village name
      </SpatialText>
      <SpatialInput id="demo-input-name" label="Village name" placeholder="Name your village…" value={name} onValueChange={onName} invalid={invalid} disabled={disabled} width={WIDTH} position={[0, 0.35, 0.02]} />
      <SpatialText variant="small" tone="muted" position={[left("Invite code"), 0.208, 0.02]}>
        Invite code
      </SpatialText>
      <SpatialInput id="demo-input-code" label="Invite code" placeholder="Code" masked value={code} onValueChange={onCode} invalid={invalid} disabled={disabled} width={WIDTH} position={[0, 0.05, 0.02]} />
    </>
  );
}

export default function SpatialInputDemo() {
  const [invalid, setInvalid] = React.useState(false);
  const [disabled, setDisabled] = React.useState(false);
  const [name, setName] = React.useState("");
  const [code, setCode] = React.useState("");

  return (
    <SpatialDemoFrame
      toggles={[
        { id: "invalid", label: "Invalid", checked: invalid, onChange: setInvalid },
        { id: "disabled", label: "Disabled", checked: disabled, onChange: setDisabled },
      ]}
      status={`Village name: "${name}" · Invite code: ${code.length} characters`}
      camera={{ position: [0.16, 0.36, 1.38], fov: 38 }}
      target={[0, 0.24, 0]}
      orbit={{ minDistance: 0.7, maxDistance: 4.8 }}
    >
      <GoozzConsole />
      <FieldRows name={name} code={code} invalid={invalid} disabled={disabled} onName={setName} onCode={setCode} />
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-input.tsx)

```tsx
// SpatialInput: the .gz-input of the kit on one line in 3D, a SpatialField that does not wrap. Its text scrolls
// along the line to keep the caret in view, as an input does.
import { SpatialField, type SpatialFieldProps } from "../field";

export type SpatialInputProps = Omit<SpatialFieldProps, "multiline">;

/**
 * 3D input, a field of one line: press in it and type, drag to select, double click for a word. Tab reaches
 * it and a screen reader reads it as a text field. Tactile plastic or Liquid Glass.
 */
function SpatialInput(props: SpatialInputProps) {
  return <SpatialField {...props} />;
}

export { SpatialInput };
```

npm: `import { SpatialInput } from "@0xtrou/goozz-ui/spatial"` (after `npm install @0xtrou/goozz-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).
