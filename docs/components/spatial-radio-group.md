# Spatial Radio Group

3D radio group, the .gz-radio-group of the kit with real depth: round wells in a row or a column, one of which holds the success jewel. Press an option with the pointer, a touch or a controller ray; on the keyboard it is one tab stop whose arrow keys move inside it. Tactile plastic or Liquid Glass.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/spatial-radio-group/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/spatial-radio-group`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialRadioGroup, SpatialRadioGroupItem } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas shadows camera={{ position: [0, 0.5, 2.2], fov: 38 }}>
    <SpatialRadioGroup label="Speed" value={speed} onValueChange={setSpeed} position={[0, 0.2, 0]}>
      <SpatialRadioGroupItem value="slow" label="Slow" />
      <SpatialRadioGroupItem value="fast" label="Fast" />
    </SpatialRadioGroup>
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| SpatialRadioGroup: label | `string` | `required` | The accessible name of the group; it shows no text of its own. |
| SpatialRadioGroup: value / defaultValue | `string` | `""` | The chosen option: controlled with `value`, kept by the group with `defaultValue`. |
| SpatialRadioGroup: onValueChange | `(value: string) => void` | – | Called with the option that was chosen. A radio only switches on: choosing the chosen option again changes nothing. |
| SpatialRadioGroup: orientation | `"row" \| "column"` | `"row"` | Lines the options up to the right, or stacks them downwards. |
| SpatialRadioGroup: gap | `number` | `0.045` | Space between two options in scene units. Default: the 12px of .gz-radio-group. |
| SpatialRadioGroup: disabled | `boolean` | `false` | Disables every option of the group. |
| SpatialRadioGroup: material / position / rotation / scale / id / children | `` | – | As every Spatial control takes them. Children are SpatialRadioGroupItem elements; the group places them. |
| SpatialRadioGroupItem: value | `string` | `required` | What the option is worth to the group. |
| SpatialRadioGroupItem: label | `string` | `required` | The accessible name of the option: a radio shows no text of its own. |
| SpatialRadioGroupItem: disabled / size / sound | `boolean / number / boolean` | `false / 0.105 / true` | Disables this option alone; its physical side (the 28px of .gz-radio); GoozzSound cues. |

Built from the same numbers as the 2D `.gz-radio`: a 28px circle with the well shadows inside a `--gz-border-thick` outline, 12px apart. The chosen one holds the 16px success jewel, lifted 1px on 2px of outline, which arrives with the kit's `gz-jelly`.

In Liquid Glass each option is a clear chip (`--gz-glass-fill`, a dimming ink in a dark palette) and the chosen jewel keeps its radial success gradient under the glass rim.

Mount `<SpatialA11yMirror />` inside `<SpatialProvider>` and the group is a real `role="radiogroup"`: one tab stop, Left, Right, Up and Down move the choice (skipping disabled options and wrapping around), and the focus ring in `--gz-ring` shows for the keyboard only.

A disabled option dims to 0.55, as `.gz-radio:disabled` does, and cannot be chosen.

### Example

```tsx
import * as React from "react";
import { SpatialRadioGroup, SpatialRadioGroupItem, SpatialText, useSpatialMeasure } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

/** .gz-radio-group keeps 12px between two options, a 28px circle each. */
/** Radio to radio down the column: the circle, and the gap under it. */
const STEP = (28 + 12) * 0.00375;
/** Where the column of options stands. */
const DRIVE_X = -0.42;
const SPEEDS = ["Low", "Cruise", "Fast", "Turbo"] as const;
const DRIVES = ["Auto", "Manual", "Hold"] as const;

function RadioRows({ speed, drive, disabled, onSpeed, onDrive }: { speed: string; drive: string; disabled: boolean; onSpeed: (value: string) => void; onDrive: (value: string) => void }) {
  // Free text is centred on the position it is given, so a name is set half its width past the circle's edge.
  const measure = useSpatialMeasure();
  const beside = (x: number, name: string) => x + (28 / 2 + 8) * 0.00375 + (measure(name, "small").width * 0.00375) / 2;
  // Each name sits beside its circle, as in 2D, so across the row the circles are as far apart as the longest
  // name needs: the circle, 8px, the name, then the group's 12px gap.
  const widest = Math.max(...SPEEDS.map((name) => measure(name, "small").width));
  const pitch = (28 + 8 + widest + 12) * 0.00375;
  const speedLeft = -((SPEEDS.length - 1) * pitch) / 2;
  return (
    <>
      {/* A row of options, each with its name beside it */}
      <SpatialRadioGroup id="demo-radio-speed" label="Speed" value={speed} onValueChange={onSpeed} disabled={disabled} gap={pitch - 28 * 0.00375} position={[speedLeft, 0.58, 0.02]}>
        {SPEEDS.map((name) => (
          <SpatialRadioGroupItem key={name} value={name} label={name} />
        ))}
      </SpatialRadioGroup>
      {SPEEDS.map((name, i) => (
        <SpatialText key={name} variant="small" tone="muted" position={[beside(speedLeft + i * pitch, name), 0.58, 0.02]}>
          {name}
        </SpatialText>
      ))}

      {/* The same options as a column, each with its name beside it */}
      <SpatialRadioGroup id="demo-radio-drive" label="Drive" value={drive} onValueChange={onDrive} disabled={disabled} orientation="column" position={[DRIVE_X, 0.3, 0.02]}>
        {DRIVES.map((name) => (
          <SpatialRadioGroupItem key={name} value={name} label={name} />
        ))}
      </SpatialRadioGroup>
      {DRIVES.map((name, i) => (
        <SpatialText key={name} variant="small" tone="muted" position={[beside(DRIVE_X, name), 0.3 - i * STEP, 0.02]}>
          {name}
        </SpatialText>
      ))}
    </>
  );
}

export default function SpatialRadioGroupDemo() {
  const [disabled, setDisabled] = React.useState(false);
  const [speed, setSpeed] = React.useState("Cruise");
  const [drive, setDrive] = React.useState("Auto");

  return (
    <SpatialDemoFrame
      toggles={[{ id: "disabled", label: "Disabled", checked: disabled, onChange: setDisabled }]}
      status={`Speed: ${speed} · Drive: ${drive}`}
      camera={{ position: [0.28, 0.42, 1.48], fov: 38 }}
      target={[0.06, 0.34, 0]}
      orbit={{ minDistance: 0.7, maxDistance: 4.8 }}
    >
      <GoozzConsole />
      <RadioRows speed={speed} drive={drive} disabled={disabled} onSpeed={setSpeed} onDrive={setDrive} />
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-radio-group.tsx)

```tsx
import * as React from "react";
import { resolveSpatialKeyframes, type GoozzSpatialMaterial } from "../material";
import { useSpatialGroup, useSpatialToggle } from "../input";
import { useGoozzSpatialTheme } from "../theme";
import { SpatialSurface, useSpatialFrame } from "../surface";
import { DISABLED, spatialChoiceState, useSpatialValue } from "../state";
import { useSpatialPose } from "../use-motion";

export type SpatialRadioGroupProps = {
  /** Stable id for SpatialA11yMirror; automatic when omitted. */
  id?: string;
  /** The accessible name of the group. */
  label: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  /** "row" lines the items up to the right, "column" stacks them downwards. */
  orientation?: "row" | "column";
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /** Space between two items in scene units (meters). Default: the --gz-space-3 gap of .gz-radio-group. */
  gap?: number;
  /** SpatialRadioGroupItem elements. */
  children: React.ReactNode;
};

export type SpatialRadioGroupItemProps = {
  value: string;
  /** The accessible name of this option: a radio shows no text of its own. */
  label: string;
  disabled?: boolean;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
  /** Offset from the place the group gives the item, in scene units. */
  position?: [number, number, number];
  /** Physical side in scene units (meters). Default: the 28px of .gz-radio. */
  size?: number;
  sound?: boolean;
};

/** .gz-radio: a 28px circle; .gz-radio__dot: 16px, lifted 1px, on a 2px drop; the group is a grid with a 12px gap. */
const RADIO = { side: 28, dot: 16, dotLift: 1, dotWall: 2, gap: 12 } as const;

type Group = { id: string; selected: string | undefined; select: (value: string) => void; disabled: boolean; material: GoozzSpatialMaterial | undefined };
const RadioGroupContext = React.createContext<Group | null>(null);

/**
 * 3D radio group, the .gz-radio-group of the kit: round wells laid out in a row or a column, one of which
 * holds the success jewel. Items are SpatialRadioGroupItem children; the group places them.
 */
function SpatialRadioGroup({
  id,
  label,
  value,
  defaultValue = "",
  onValueChange,
  disabled = false,
  orientation = "row",
  material,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  gap,
  children,
}: SpatialRadioGroupProps) {
  const { px } = useGoozzSpatialTheme(material);
  const [selected, select] = useSpatialValue(value, defaultValue, onValueChange);
  const groupId = id ?? `spatial-radio-group-${React.useId()}`;
  const step = px(RADIO.side) + (gap ?? px(RADIO.gap));
  const group = React.useMemo<Group>(() => ({ id: groupId, selected, select, disabled, material }), [groupId, selected, select, disabled, material]);
  // The options are one radio group for the keyboard and screen readers: one tab stop, arrow keys inside it.
  useSpatialGroup(groupId, label, "radiogroup", disabled);

  const items = React.Children.toArray(children).filter((child) => React.isValidElement(child)) as React.ReactElement<SpatialRadioGroupItemProps>[];
  return (
    <RadioGroupContext.Provider value={group}>
      <group position={position} rotation={rotation} scale={scale} name={groupId} userData={{ spatialLabel: label }}>
        {items.map((child, i) =>
          React.cloneElement(child, {
            key: child.key ?? i,
            position: [orientation === "row" ? i * step : 0, orientation === "column" ? -i * step : 0, 0] as [number, number, number],
          }),
        )}
      </group>
    </RadioGroupContext.Provider>
  );
}

/**
 * One option of a SpatialRadioGroup, the .gz-radio of the kit with real depth: a round well that takes the jewel
 * dot when it is the one selected. Press it with the pointer, a touch, a controller ray, or Enter and Space.
 */
function SpatialRadioGroupItem({ value, label, disabled = false, material, position = [0, 0, 0], size, sound = true }: SpatialRadioGroupItemProps) {
  const group = React.useContext(RadioGroupContext);
  const frame = useSpatialFrame();
  const { tokens, px, colors } = useGoozzSpatialTheme(material);
  const on = group?.selected === value;
  const off = disabled || Boolean(group?.disabled);
  const { state, pointerHandlers } = useSpatialToggle({
    id: `spatial-radio-${React.useId()}`,
    label,
    checked: on,
    role: "radio",
    group: group?.id,
    disabled: off,
    sound,
    // A radio only switches on: choosing the selected option again changes nothing.
    onChange: () => group?.select(value),
  });

  const side = size ?? px(RADIO.side);
  const dot = px(RADIO.dot);
  const glass = colors.isGlass && !off;
  const dotAt: [number, number, number] = frame ? frame.place({ x: (RADIO.side - RADIO.dot) / 2, y: (RADIO.side - RADIO.dot) / 2 - RADIO.dotLift, width: RADIO.dot, height: RADIO.dot }) : [0, 0, 0];
  // gz-jelly carries the dot from the moment it is chosen.
  const jelly = useSpatialPose(resolveSpatialKeyframes("jelly", tokens), true);

  return (
    <group position={position}>
      <SpatialSurface
        size={[side, side]}
        shape="circle"
        tone="sunken"
        state={spatialChoiceState(state, { disabled: off, hover: false })}
        material={material}
        relief={glass ? "raised" : "sunken"}
        finish={glass ? "button" : "plain"}
        veil={glass ? "fill" : undefined}
        focus={state.focused}
        opacity={off ? DISABLED.control : undefined}
        handlers={pointerHandlers}
      >
        {on && (
          <group position={dotAt}>
            <SpatialSurface
              size={[dot, dot]}
              shape="circle"
              tone="success"
              material={material}
              relief="raised"
              depth={RADIO.dotWall}
              band={0}
              wall={colors.outline}
              border={tokens.border.thin}
              finish="jewel"
              animate={false}
              pose={jelly}
            />
          </group>
        )}
      </SpatialSurface>
    </group>
  );
}

export { SpatialRadioGroup, SpatialRadioGroupItem };
```

npm: `import { SpatialRadioGroup, SpatialRadioGroupItem } from "@0xtrou/goozz-ui/spatial"` (after `npm install @0xtrou/goozz-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).
