var e=`import * as React from "react";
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
  const groupId = id ?? \`spatial-toggle-group-\${React.useId()}\`;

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
    id: \`spatial-toggle-\${React.useId()}\`,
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
`;export{e as default};