# Spatial Toggle Group

3D toggle group, the .gz-toggle-group of the kit with real depth: a sunken tray of keys, each a small block that stays pressed in and turns reward while it is chosen. One choice or several. Press a segment with the pointer, a touch or a controller ray; on the keyboard one choice is a radio group. Tactile plastic or Liquid Glass.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/spatial-toggle-group/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/spatial-toggle-group`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialToggleGroup, SpatialToggleGroupItem } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas shadows camera={{ position: [0, 0.5, 2.2], fov: 38 }}>
    <SpatialToggleGroup label="Range" value={range} onValueChange={(value) => setRange(String(value))} position={[0, 0.2, 0]}>
      <SpatialToggleGroupItem value="day" label="Day" />
      <SpatialToggleGroupItem value="week" label="Week" />
    </SpatialToggleGroup>
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| SpatialToggleGroup: label | `string` | `required` | The accessible name of the group. |
| SpatialToggleGroup: type | `"single" \| "multiple"` | `"single"` | "single" chooses one segment, and pressing it again clears the choice, as the 2D group does; "multiple" toggles each segment. |
| SpatialToggleGroup: value / defaultValue | `string \| string[]` | `""` | The chosen segment, or the chosen segments for "multiple". Controlled with `value`, kept by the group with `defaultValue`. |
| SpatialToggleGroup: onValueChange | `(value: string \| string[]) => void` | – | Called with the choice as the group now holds it: a string for "single", an array for "multiple", as the 2D group reports it. |
| SpatialToggleGroup: gap | `number` | `0.015` | Space between two segments in scene units. Default: the --gz-space-1 gap of .gz-toggle-group. |
| SpatialToggleGroup: disabled | `boolean` | `false` | Disables every segment of the group. |
| SpatialToggleGroup: material / position / rotation / scale / id / children | `` | – | As every Spatial control takes them. Children are SpatialToggleGroupItem elements; the group measures their labels and lays them out. |
| SpatialToggleGroupItem: value | `string` | `required` | What the segment is worth to the group. |
| SpatialToggleGroupItem: label | `string` | `required` | The text of the segment, set at .gz-toggle size (the small type of the kit). |
| SpatialToggleGroupItem: disabled | `boolean` | `false` | Disables this segment alone: it dims to 0.5 (.gz-toggle:disabled), where the other controls keep 0.55. |

Built from the same numbers as the 2D `.gz-toggle-group` and `.gz-toggle`: a tray with 4px around its keys and 4px more below, and keys 40px tall inside a 2px outline, standing 4px on the outline (5px hovered). A chosen key is pressed into the tray, 1px thick, with the shadows of a well and the `--gz-reward` face.

The group measures its labels in the kit's font and gives each key the width it needs, never less than a touch target (44px). A label is never squeezed sideways.

In Liquid Glass the tray is a strip of tinted glass: a segment that is off is only its label, one that is hovered takes the clear fill, and the chosen one is a clear drop with the sheen and rim of the kit.

Mount `<SpatialA11yMirror />` inside `<SpatialProvider>`: one choice is a real `role="radiogroup"` (one tab stop, arrow keys inside it), several are a `role="group"` of pressed buttons.

### Example

```tsx
import * as React from "react";
import { SpatialToggleGroup, SpatialToggleGroupItem } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

function ToggleRows({ range, layers, disabled, onRange, onLayers }: { range: string; layers: string[]; disabled: boolean; onRange: (value: string) => void; onLayers: (value: string[]) => void }) {
  // Two trays, one under the other: one choice, then several
  return (
    <>
      <SpatialToggleGroup id="demo-toggle-range" label="Range" value={range} onValueChange={(value) => onRange(String(value))} disabled={disabled} position={[0, 0.56, 0.02]}>
        <SpatialToggleGroupItem value="day" label="Day" />
        <SpatialToggleGroupItem value="week" label="Week" />
        <SpatialToggleGroupItem value="month" label="Month" />
      </SpatialToggleGroup>
      <SpatialToggleGroup
        id="demo-toggle-layers"
        label="Layers"
        type="multiple"
        value={layers}
        onValueChange={(value) => onLayers(Array.isArray(value) ? value : [value])}
        disabled={disabled}
        position={[0, 0.28, 0.02]}
      >
        <SpatialToggleGroupItem value="ground" label="Ground" />
        <SpatialToggleGroupItem value="pipes" label="Pipes" />
        <SpatialToggleGroupItem value="valves" label="Valves" />
      </SpatialToggleGroup>
    </>
  );
}


export default function SpatialToggleGroupDemo() {
  const [disabled, setDisabled] = React.useState(false);
  const [range, setRange] = React.useState("week");
  const [layers, setLayers] = React.useState<string[]>(["pipes", "valves"]);

  return (
    <SpatialDemoFrame
      toggles={[{ id: "disabled", label: "Disabled", checked: disabled, onChange: setDisabled }]}
      status={`Range: ${range || "none"} · Layers: ${layers.join(", ") || "none"}`}
      camera={{ position: [0.21, 0.49, 1.38], fov: 38 }}
      target={[0, 0.42, 0]}
      orbit={{ minDistance: 0.6, maxDistance: 4.8 }}
    >
      <GoozzConsole />
      <ToggleRows range={range} layers={layers} disabled={disabled} onRange={setRange} onLayers={setLayers} />
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-toggle-group.tsx)

```tsx
import * as React from "react";
import { fitText } from "../layout";
import type { GoozzSpatialMaterial } from "../material";
import { useSpatialGroup, useSpatialToggle } from "../input";
import { useGoozzSpatialTheme } from "../theme";
import { GLASS_INSET } from "../paint";
import { SpatialSurface, useSpatialFrame } from "../surface";
import { SpatialText, useSpatialMeasure } from "../text";
import { DISABLED, spatialChoiceState, useSpatialValue } from "../state";

export type SpatialToggleGroupProps = {
  /** Stable id; automatic when omitted. */
  id?: string;
  /** The accessible name of the group. */
  label: string;
  /** "single" chooses one item, and pressing it again clears the choice, as the 2D group does; "multiple" toggles each item. */
  type?: "single" | "multiple";
  /** The chosen item, or the chosen items for "multiple". */
  value?: string | string[];
  defaultValue?: string | string[];
  onValueChange?: (value: string | string[]) => void;
  disabled?: boolean;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /** Space between two items in scene units (meters). Default: the --gz-space-1 gap of .gz-toggle-group. */
  gap?: number;
  /** SpatialToggleGroupItem elements. */
  children: React.ReactNode;
};

export type SpatialToggleGroupItemProps = {
  value: string;
  /** Text of the segment, set at .gz-toggle size. */
  label: string;
  disabled?: boolean;
  /** Where the group places the item, in design px from the top-left corner of the tray. The group sets it. */
  box?: { x: number; y: number; width: number; height: number };
};

/** .gz-toggle: 40px tall and at least --gz-size-touch wide, 12px padding; .gz-toggle-group keeps 4px around it and 4px more below. */
const TOGGLE = { height: 40, wall: 4, wallHover: 5, wallOn: 1 } as const;

type Group = {
  id: string;
  selected: string[];
  toggle: (value: string) => void;
  disabled: boolean;
  role: "radio" | "toggle";
  material: GoozzSpatialMaterial | undefined;
};
const ToggleGroupContext = React.createContext<Group | null>(null);

/** The choice of a group as a list, whichever type it is: a single choice of "" is none. */
const toList = (value: string | string[] | undefined): string[] | undefined =>
  value === undefined ? undefined : Array.isArray(value) ? value : value === "" ? [] : [value];

/**
 * 3D toggle group, the .gz-toggle-group of the kit with real depth: a sunken tray of segments, each a
 * small block that sits pressed in the tray (--gz-reward) while it is the one chosen. Under Liquid Glass the
 * tray is a strip of tinted glass and a chosen segment a clear drop. Items are SpatialToggleGroupItem
 * children; the group measures their labels and lays them out.
 */
function SpatialToggleGroup({
  id,
  label,
  type = "single",
  value,
  defaultValue,
  onValueChange,
  disabled = false,
  material,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  gap,
  children,
}: SpatialToggleGroupProps) {
  const { tokens, px, colors } = useGoozzSpatialTheme(material);
  const measure = useSpatialMeasure();
  const [selected, setSelected] = useSpatialValue(toList(value), toList(defaultValue) ?? [], (next) =>
    onValueChange?.(type === "single" ? next[0] ?? "" : next),
  );
  const toggle = React.useCallback(
    (item: string) => setSelected(type === "single" ? (selected.includes(item) ? [] : [item]) : selected.includes(item) ? selected.filter((v) => v !== item) : [...selected, item]),
    [setSelected, type, selected],
  );

  // The tray is as wide as its segments: each is a touch target, or its label and the padding.
  const itemGap = gap ?? px(tokens.space["1"]);
  const padX = tokens.space["3"];
  const items = React.Children.toArray(children)
    .filter((child) => React.isValidElement(child))
    .map((child) => child as React.ReactElement<SpatialToggleGroupItemProps>);
  let cursor = tokens.space["1"];
  const boxes = items.map((item) => {
    const width = Math.max(tokens.size.touch, 2 * padX + measure(item.props.label, "small").width);
    const box = { x: cursor, y: tokens.space["1"], width, height: TOGGLE.height };
    cursor += width + itemGap / px(1);
    return box;
  });
  const trayWidth = cursor - itemGap / px(1) + tokens.space["1"];
  const trayHeight = tokens.space["1"] + TOGGLE.height + tokens.space["1"] + 4;
  const glass = colors.isGlass && !disabled;
  const groupId = id ?? `spatial-toggle-group-${React.useId()}`;

  const group = React.useMemo<Group>(
    () => ({ id: groupId, selected, toggle, disabled, role: type === "single" ? "radio" : "toggle", material }),
    [groupId, selected, toggle, disabled, type, material],
  );
  // One choice is a radio group; several are a group of pressed buttons. Either way the mirror reads them together.
  useSpatialGroup(groupId, label, type === "single" ? "radiogroup" : "group", disabled);

  return (
    <ToggleGroupContext.Provider value={group}>
      <SpatialSurface
        size={[px(trayWidth), px(trayHeight)]}
        tone="sunken"
        material={material}
        relief={glass ? "flat" : "sunken"}
        finish={glass ? "button" : "plain"}
        // glass.css, .gz-toggle-group: inset 0 2px 6px rgb(0 0 0 / 0.1) in place of the well.
        glassShade={GLASS_INSET.tray}
        radius={glass ? tokens.radius.full : tokens.radius.lg}
        position={position}
        rotation={rotation}
        scale={scale}
        name={groupId}
        userData={{ spatialLabel: label }}
      >
        {items.map((item, i) => React.cloneElement(item, { key: item.key ?? i, box: boxes[i] }))}
      </SpatialSurface>
    </ToggleGroupContext.Provider>
  );
}

/**
 * One segment of a SpatialToggleGroup, the .gz-toggle of the kit with real depth: a small block standing on the
 * tray, pressed in and turned --gz-reward while it is chosen. Press it with the pointer, a touch, a controller
 * ray, or Enter and Space on its SpatialA11yMirror button.
 */
function SpatialToggleGroupItem({ value, label, disabled = false, box }: SpatialToggleGroupItemProps) {
  const group = React.useContext(ToggleGroupContext);
  const frame = useSpatialFrame();
  const { tokens, px, colors } = useGoozzSpatialTheme(group?.material);
  const measure = useSpatialMeasure();
  const on = Boolean(group?.selected.includes(value));
  const off = disabled || Boolean(group?.disabled);
  const { state, pointerHandlers } = useSpatialToggle({
    id: `spatial-toggle-${React.useId()}`,
    label,
    checked: on,
    role: group?.role ?? "toggle",
    group: group?.id,
    disabled: off,
    onChange: () => group?.toggle(value),
  });

  if (!frame || !box) return null;
  const visual = spatialChoiceState(state, { disabled: off, hover: true });
  const glass = colors.isGlass && !off;
  // .gz-toggle stands 4px on its outline, 5px while hovered; chosen, it is 1px deep.
  const depth = on ? TOGGLE.wallOn : visual === "hover" ? TOGGLE.wallHover : TOGGLE.wall;
  const padX = tokens.space["3"];
  const text = measure(label, "small");
  const room = { x: padX, y: 0, width: box.width - 2 * padX, height: box.height };

  return (
    <group position={frame.place(box)}>
      <SpatialSurface
        size={[px(box.width), px(box.height)]}
        tone={on ? "reward" : "surface"}
        state={visual}
        material={group?.material}
        // A chosen segment is a key pressed into the tray: a block 1px thick on its outline, with the shadows of a well.
        // Under glass a segment that is off is only its label; one that is hovered takes the clear fill and one that is chosen is a drop.
        relief={on || !glass ? "raised" : "flat"}
        depth={depth}
        band={0}
        wall={colors.outline}
        border={tokens.border.thin}
        radius={glass ? tokens.radius.full : tokens.radius.md}
        // .gz-toggle: the satin dome in the rim light, without the bevel and the glint of a button; chosen, the dome in the shadows of the well.
        finish={on ? "well" : glass ? (visual === "hover" ? "plain" : "none") : "plastic"}
        veil={glass && (on || visual === "hover") ? (on ? "hover" : "fill") : undefined}
        // A segment that is only hovered takes the clear fill and nothing else (.gz-toggle:hover under glass).
        sheen={!glass || on}
        focus={state.focused}
        // .gz-toggle:disabled keeps 0.5, where the other controls keep 0.55.
        opacity={off ? DISABLED.toggle : undefined}
        handlers={pointerHandlers}
      >
        <SpatialText variant="small" box={room} scale={fitText(text, room)}>
          {label}
        </SpatialText>
      </SpatialSurface>
    </group>
  );
}

export { SpatialToggleGroup, SpatialToggleGroupItem };
```

npm: `import { SpatialToggleGroup, SpatialToggleGroupItem } from "@0xtrou/goozz-ui/spatial"` (after `npm install @0xtrou/goozz-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).
