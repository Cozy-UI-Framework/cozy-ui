# Spatial Checkbox

3D checkbox, the .gz-checkbox of the kit with real depth: a well in the surface that turns into a raised success block carrying the check mark. Press it with the pointer, a touch or a controller ray; Enter and Space work on its SpatialA11yMirror checkbox. Tactile plastic or Liquid Glass, coloured by the active Goozz palette.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/spatial-checkbox/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/spatial-checkbox`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialCheckbox, SpatialText } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas shadows camera={{ position: [0, 0.5, 2.2], fov: 38 }}>
    <SpatialCheckbox label="Email" checked={email} onCheckedChange={setEmail} position={[-0.1, 0.2, 0]} />
    <SpatialText variant="small" tone="muted" position={[0.03, 0.2, 0]}>Email</SpatialText>
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| label | `string` | `required` | The accessible name of the checkbox. It shows no text of its own: set the words beside it with SpatialText. |
| checked | `boolean` | `uncontrolled` | Makes the checkbox controlled; without it the checkbox keeps its own state from `defaultChecked`. |
| defaultChecked | `boolean` | `false` | Where an uncontrolled checkbox starts. |
| onCheckedChange | `(checked: boolean) => void` | – | Called with the state the checkbox turns to, on release inside its hit area (mouse, touch, controller ray or the keyboard). |
| disabled | `boolean` | `false` | Keeps its colours and dims as a whole to 0.55 (.gz-checkbox:disabled), and blocks pointer, touch, controller ray and keyboard. |
| material | `"plastic" \| "glass"` | `inherits data-material` | Tactile plastic, or Liquid Glass: a clear chip that turns success-tinted glass when checked. |
| position / rotation / scale | `[number, number, number] / number` | `[0, 0, 0] / 1` | 3D transform in scene units (meters). |
| size | `number` | `0.105` | Physical side in scene units. Default: the 28px of .gz-checkbox. |
| sound | `boolean` | `true` | Plays the GoozzSound press and release cues when wrapped in GoozzSoundProvider. |
| id | `string` | `auto` | Stable control id for SpatialA11yMirror focus sync. |

Built from the same numbers as the 2D `.gz-checkbox`: a 28px well with the kit's well shadows inside a `--gz-border-thick` outline. Checked, it is a block standing 3px on `--gz-success-wall` inside a 2px outline band, over a 3px lower lip, carrying the 18px check mark.

Being chosen plays the kit's `gz-jelly` on the block and `gz-stamp` on the check mark; pressed, it scales to 0.9. All of it stands still under `prefers-reduced-motion`.

In Liquid Glass it is a clear chip (`--gz-glass-fill`, a dimming ink in a dark palette) that turns success-tinted glass when checked. A disabled checkbox keeps the dashed plastic look, as the 2D rule does.

Mount `<SpatialA11yMirror />` inside `<SpatialProvider>` so it is a real `role="checkbox"` for the keyboard and screen readers, with a keyboard-only focus ring in `--gz-ring`: never on hover or a pointer click.

The control works controlled (`checked`) or uncontrolled (`defaultChecked`), the way the 2D Radix checkbox does.

### Example

```tsx
import * as React from "react";
import { SpatialCheckbox, SpatialText } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

const ALERTS = ["Mail", "Push", "Sync"] as const;
type Alert = (typeof ALERTS)[number];

function CheckboxRow({ value, disabled, onChange }: { value: Record<Alert, boolean>; disabled: boolean; onChange: (name: Alert, on: boolean) => void }) {
  // One row across the console: a checkbox, and its name under it
  return (
    <>
      {ALERTS.map((name, i) => (
        <React.Fragment key={name}>
          <SpatialCheckbox
            id={`demo-check-${name}`}
            label={name}
            checked={value[name]}
            disabled={disabled}
            onCheckedChange={(on) => onChange(name, on)}
            position={[(i - 1) * 0.34, 0.52, 0.02]}
          />
          <SpatialText variant="small" tone="muted" align="center" position={[(i - 1) * 0.34, 0.41, 0.02]}>
            {name}
          </SpatialText>
        </React.Fragment>
      ))}
    </>
  );
}

export default function SpatialCheckboxDemo() {
  const [disabled, setDisabled] = React.useState(false);
  const [value, setValue] = React.useState<Record<Alert, boolean>>({ Mail: true, Push: false, Sync: true });
  const names = ALERTS.filter((name) => value[name]);

  return (
    <SpatialDemoFrame
      toggles={[{ id: "disabled", label: "Disabled", checked: disabled, onChange: setDisabled }]}
      status={`On: ${names.length} of ${ALERTS.length}${names.length ? ` (${names.join(", ")})` : ""}`}
      camera={{ position: [0.21, 0.57, 1.38], fov: 38 }}
      target={[0, 0.5, 0]}
      orbit={{ minDistance: 0.6, maxDistance: 4.8 }}
    >
      <GoozzConsole />
      <CheckboxRow value={value} disabled={disabled} onChange={(name, on) => setValue((before) => ({ ...before, [name]: on }))} />
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-checkbox.tsx)

```tsx
import * as React from "react";
import type { GoozzSpatialMaterial } from "../material";
import { useSpatialToggle } from "../input";
import { useGoozzSpatialTheme } from "../theme";
import { SpatialSurface } from "../surface";
import { resolveSpatialKeyframes, scaledSpatialFeedback } from "../material";
import { SpatialGlyph } from "../glyph";
import { DISABLED, spatialChoiceState, useSpatialValue } from "../state";
import { useSpatialPose } from "../use-motion";

export type SpatialCheckboxProps = {
  /** Stable id for SpatialA11yMirror focus sync; automatic when omitted. */
  id?: string;
  /** The accessible name of the checkbox: it shows no text of its own. */
  label: string;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /** Physical side in scene units (meters). Default: the 28px of .gz-checkbox. */
  size?: number;
  sound?: boolean;
};

/** .gz-checkbox: 28px square; checked it stands 3px on its --gz-success-wall inside a 2px outline band, over a 3px lip; pressed it scales to 0.9; its check glyph is 18px. */
const CHECKBOX = { side: 28, glyph: 18, wall: 3, band: 2, lip: 3, lipAlpha: 0.2, press: 0.9 } as const;

/**
 * 3D checkbox, the .gz-checkbox of the kit with real depth: a well that becomes a raised success block with
 * the check glyph. In Liquid Glass it is a clear chip, tinted success when checked. Press it with the pointer,
 * a touch, a controller ray, or Enter and Space on its SpatialA11yMirror button.
 */
function SpatialCheckbox({
  id,
  label,
  checked,
  defaultChecked = false,
  onCheckedChange,
  disabled = false,
  material,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  size,
  sound = true,
}: SpatialCheckboxProps) {
  const controlId = id ?? `spatial-checkbox-${React.useId()}`;
  const { tokens, px, colors } = useGoozzSpatialTheme(material);
  const [on, setOn] = useSpatialValue(checked, defaultChecked, onCheckedChange);
  const { state, pointerHandlers } = useSpatialToggle({ id: controlId, label, checked: on, role: "checkbox", disabled, sound, onChange: setOn });

  const side = size ?? px(CHECKBOX.side);
  const glass = colors.isGlass && !disabled;
  const visual = spatialChoiceState(state, { disabled, hover: false });
  // gz-jelly carries the block each time it is chosen, gz-stamp the check mark as it appears.
  const jelly = useSpatialPose(resolveSpatialKeyframes("jelly", tokens), on, on);
  const stamp = useSpatialPose(resolveSpatialKeyframes("stamp", tokens), on);
  return (
    <SpatialSurface
      size={[side, side]}
      radius={tokens.radius.sm}
      tone={on ? "success" : "surface"}
      // .gz-checkbox has no hover style: pressed it only scales, on --gz-motion-fast.
      state={visual}
      feedback={visual === "pressed" ? scaledSpatialFeedback(CHECKBOX.press) : undefined}
      instantPress={false}
      material={material}
      // A well in plastic; under glass a chip that floats, as its shadow says.
      relief={on || glass ? "raised" : "sunken"}
      depth={on ? CHECKBOX.wall : undefined}
      band={on ? CHECKBOX.band : undefined}
      // A checked box is the satin dome in the rim light, over its dark lower lip: no bevel and no glint
      // (.gz-checkbox[data-state="checked"]); under glass a chip that floats.
      finish={on || glass ? "plastic" : "plain"}
      lip={on ? CHECKBOX.lip : 0}
      lipAlpha={CHECKBOX.lipAlpha}
      pose={jelly}
      veil={!on && glass ? "fill" : undefined}
      focus={state.focused}
      opacity={disabled ? DISABLED.control : undefined}
      handlers={pointerHandlers}
      position={position}
      rotation={rotation}
      scale={scale}
      name={controlId}
    >
      {on && <SpatialGlyph glyph="check" size={CHECKBOX.glyph} pose={stamp} />}
    </SpatialSurface>
  );
}

export { SpatialCheckbox };
```

npm: `import { SpatialCheckbox } from "@0xtrou/goozz-ui/spatial"` (after `npm install @0xtrou/goozz-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).
