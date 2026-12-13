# Spatial Switch

3D switch, the .gz-switch of the kit with real depth: a well the jewel thumb slides across, turning it to success. With pending, error and disabled states. Press it with the pointer, a touch or a controller ray; Enter and Space work on its SpatialA11yMirror switch. Tactile plastic or Liquid Glass.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/spatial-switch/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/spatial-switch`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialSwitch, SpatialText } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas shadows camera={{ position: [0, 0.5, 2.2], fov: 38 }}>
    <SpatialSwitch label="Power" checked={power} onCheckedChange={setPower} position={[0, 0.2, 0]} />
    <SpatialText variant="small" tone="muted" position={[0.2, 0.2, 0]}>Power</SpatialText>
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| label | `string` | `required` | The accessible name of the switch. It shows no text of its own: set the words beside it with SpatialText. |
| checked | `boolean` | `uncontrolled` | Makes the switch controlled; without it the switch keeps its own state from `defaultChecked`. |
| defaultChecked | `boolean` | `false` | Where an uncontrolled switch starts. |
| onCheckedChange | `(checked: boolean) => void` | – | Called with the state the switch turns to, on release inside its hit area (mouse, touch, controller ray or the keyboard). |
| disabled | `boolean` | `false` | Dashes the border, dims the whole switch to 0.55 (.gz-switch:disabled) and blocks every kind of activation. |
| pending | `boolean` | `false` | Blocks the switch while something is in flight (.gz-switch[data-pending]): the track desaturates to 0.85 and the thumb breathes gz-pulse-soft. Sets aria-busy on the DOM mirror. |
| error | `boolean` | `false` | Marks the switch invalid (.gz-switch[data-error]): a --gz-danger border with a flush 3px ring at 26%, and one gz-shake as it turns invalid. |
| material | `"plastic" \| "glass"` | `inherits data-material` | Tactile plastic, or Liquid Glass: a strip of tinted glass and a clear drop for a thumb. |
| position / rotation / scale | `[number, number, number] / number` | `[0, 0, 0] / 1` | 3D transform in scene units (meters). |
| size | `[number, number]` | `[0.24, 0.135]` | Physical [width, height] in scene units. Default: the 64 x 36 of .gz-switch. |
| sound | `boolean` | `true` | Plays the GoozzSound press and release cues when wrapped in GoozzSoundProvider. |
| id | `string` | `auto` | Stable control id for SpatialA11yMirror focus sync. |

Built from the same numbers as the 2D `.gz-switch`: a 64 x 36 track inside a 3px outline with the well shadows, and a 24px jewel thumb with a 3px lower lip, lifted 2px on 3px of outline. Checked, the track takes the rule's own shade, `--gz-success-bright` darkened 70% toward black over its top 45%.

The thumb travels 28px on `--gz-motion-base` with ease-bounce, and squashes as it lands (`gz-squish`). Under `prefers-reduced-motion` it simply is where it belongs.

In Liquid Glass the track is a strip of tinted glass (success at 80% when checked) and the thumb a clear drop with its catchlight. A disabled switch keeps the dashed plastic look, as the 2D rule does.

Mount `<SpatialA11yMirror />` inside `<SpatialProvider>` so it is a real `role="switch"` for the keyboard and screen readers, with a keyboard-only focus ring in `--gz-ring`.

The control works controlled (`checked`) or uncontrolled (`defaultChecked`), the way the 2D Radix switch does.

### Example

```tsx
import * as React from "react";
import { SpatialSwitch, SpatialText } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

function SwitchRow({ value, settling, disabled, onChange }: { value: { power: boolean; eco: boolean }; /** Eco mode is being applied: its switch breathes. */ settling: boolean; disabled: boolean; onChange: (name: "power" | "eco", on: boolean) => void }) {
  // One row across the console: a switch, and its name under it. Eco mode is invalid while the power is off.
  return (
    <>
      <SpatialSwitch id="demo-switch-power" label="Power" checked={value.power} disabled={disabled} onCheckedChange={(on) => onChange("power", on)} position={[-0.24, 0.5, 0.02]} />
      <SpatialText variant="small" tone="muted" align="center" position={[-0.24, 0.39, 0.02]}>
        Power
      </SpatialText>
      <SpatialSwitch
        id="demo-switch-eco"
        label="Eco mode"
        checked={value.eco}
        pending={settling}
        error={!value.power}
        disabled={disabled}
        onCheckedChange={(on) => onChange("eco", on)}
        position={[0.24, 0.5, 0.02]}
      />
      <SpatialText variant="small" tone="muted" align="center" position={[0.24, 0.39, 0.02]}>
        Eco mode
      </SpatialText>
    </>
  );
}


export default function SpatialSwitchDemo() {
  const [disabled, setDisabled] = React.useState(false);
  const [value, setValue] = React.useState({ power: true, eco: false });
  const [settling, setSettling] = React.useState(false);

  // Turning Eco mode on takes a moment: the switch breathes until the mode has settled.
  React.useEffect(() => {
    if (!value.eco) {
      setSettling(false);
      return;
    }
    setSettling(true);
    const timer = window.setTimeout(() => setSettling(false), 1600);
    return () => window.clearTimeout(timer);
  }, [value.eco]);

  return (
    <SpatialDemoFrame
      toggles={[{ id: "disabled", label: "Disabled", checked: disabled, onChange: setDisabled }]}
      status={`Power: ${value.power ? "on" : "off"} · Eco mode: ${!value.power ? "invalid without power" : settling ? "being applied" : value.eco ? "on" : "off"}`}
      camera={{ position: [0.21, 0.57, 1.38], fov: 38 }}
      target={[0, 0.5, 0]}
      orbit={{ minDistance: 0.6, maxDistance: 4.8 }}
    >
      <GoozzConsole />
      <SwitchRow value={value} settling={settling} disabled={disabled} onChange={(name, on) => setValue((before) => ({ ...before, [name]: on }))} />
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-switch.tsx)

```tsx
import * as React from "react";
import type * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { resolveSpatialFeedback, resolveSpatialKeyframes, resolveSpatialShade, type GoozzSpatialMaterial, type SpatialFeedback } from "../material";
import { useSpatialToggle } from "../input";
import { useGoozzSpatialTheme } from "../theme";
import { GLASS_INSET } from "../paint";
import { SpatialSurface } from "../surface";
import { DISABLED, spatialChoiceState, useSpatialValue } from "../state";
import { useSpatialPose, useSpatialTween } from "../use-motion";

export type SpatialSwitchProps = {
  /** Stable id for SpatialA11yMirror focus sync; automatic when omitted. */
  id?: string;
  /** The accessible name of the switch: it shows no text of its own. */
  label: string;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  /** Blocks the switch while something is pending (.gz-switch[data-pending]). */
  pending?: boolean;
  /** Marks the switch invalid: a --gz-danger border and a flush ring (.gz-switch[data-error]). */
  error?: boolean;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /** Physical size [width, height] in scene units (meters). Default: the 64 x 36 of .gz-switch. */
  size?: [number, number];
  sound?: boolean;
};

/** .gz-switch: 64 x 36 inside a 3px border, 3px padding. .gz-switch__thumb: 24px, lifted 2px, 28px to the right when checked, on a 3px drop, with a 3px lip. */
const SWITCH = { width: 64, height: 36, pad: 3, thumb: 24, thumbLift: 2, thumbWall: 3, thumbLip: 3, travel: 28, pendingSaturate: 0.85 } as const;

/**
 * 3D switch, the .gz-switch of the kit with real depth: a well the jewel thumb slides across, turning the
 * well to --gz-success-bright. In Liquid Glass the track is a strip of tinted glass and the thumb a clear drop.
 * Toggle it with the pointer, a touch, a controller ray, or Enter and Space on its SpatialA11yMirror switch.
 */
function SpatialSwitch({
  id,
  label,
  checked,
  defaultChecked = false,
  onCheckedChange,
  disabled = false,
  pending = false,
  error = false,
  material,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  size,
  sound = true,
}: SpatialSwitchProps) {
  const controlId = id ?? `spatial-switch-${React.useId()}`;
  const { tokens, px, colors } = useGoozzSpatialTheme(material);
  const [on, setOn] = useSpatialValue(checked, defaultChecked, onCheckedChange);
  const { state, pointerHandlers } = useSpatialToggle({ id: controlId, label, checked: on, role: "switch", disabled, pending, sound, onChange: setOn });

  const [width, height] = size ?? [px(SWITCH.width), px(SWITCH.height)];
  const thumb = px(SWITCH.thumb);
  const glass = colors.isGlass && !disabled;

  // The thumb travels from the padding to the far side (translate 28px, timed by --gz-motion-base on ease-bounce).
  const thumbLeft = px(tokens.border.thick + SWITCH.pad + (on ? SWITCH.travel : 0));
  const thumbTop = height / 2 - px((SWITCH.height - SWITCH.thumb) / 2 - SWITCH.thumbLift + SWITCH.thumb / 2);
  const thumbX = (left: number) => -width / 2 + left + thumb / 2;
  const slide = useSpatialTween(thumbLeft, tokens.motion.base, tokens.motion.easeBounce);
  // gz-squish carries the thumb each time it lands; gz-shake the track when it turns invalid.
  const squish = useSpatialPose(resolveSpatialKeyframes("squish", tokens), on);
  const shake = useSpatialPose(resolveSpatialKeyframes("shake", tokens), error, error);
  // .gz-switch[data-pending="true"]: filter: saturate(0.85).
  const waiting: SpatialFeedback = { ...resolveSpatialFeedback(glass ? "glass" : "plastic", "rest", tokens), saturate: SWITCH.pendingSaturate };
  const thumbRef = React.useRef<THREE.Group>(null);
  useFrame(() => {
    if (thumbRef.current) thumbRef.current.position.x = thumbX(slide.current);
  });

  return (
    <SpatialSurface
      size={[width, height]}
      tone={on ? "success" : "sunken"}
      state={disabled ? "disabled" : spatialChoiceState(state, { disabled, hover: false })}
      feedback={pending ? waiting : undefined}
      material={material}
      relief={glass ? "flat" : "sunken"}
      finish="plain"
      // glass.css, .gz-switch: inset 0 2px 6px rgb(0 0 0 / 0.12) in place of the well.
      glassShade={GLASS_INSET.track}
      radius={tokens.radius.full}
      // .gz-switch[data-state="checked"]: --gz-success-bright, its top 45% toward black.
      shade={on && !glass ? resolveSpatialShade(colors, "switch-on") : undefined}
      focus={state.focused}
      invalid={error}
      pose={shake}
      opacity={disabled ? DISABLED.control : undefined}
      handlers={pointerHandlers}
      position={position}
      rotation={rotation}
      scale={scale}
      name={controlId}
    >
      <group ref={thumbRef} position={[thumbX(thumbLeft), thumbTop, 0]}>
        <SpatialSurface
          size={[thumb, thumb]}
          shape="circle"
          tone="surface"
          // The thumb itself is not tinted by a pending switch: it breathes gz-pulse-soft instead.
          state="rest"
          material={material}
          relief="raised"
          depth={SWITCH.thumbWall}
          band={0}
          wall={colors.outline}
          border={tokens.border.thin}
          finish="jewel"
          lip={SWITCH.thumbLip}
          veil={glass ? "hover" : undefined}
          pulse={pending}
          animate={false}
          pose={squish}
        />
      </group>
    </SpatialSurface>
  );
}

export { SpatialSwitch };
```

npm: `import { SpatialSwitch } from "@0xtrou/goozz-ui/spatial"` (after `npm install @0xtrou/goozz-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).
