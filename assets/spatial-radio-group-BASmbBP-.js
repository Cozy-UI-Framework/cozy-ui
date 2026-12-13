var e=`import * as React from "react";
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
  const groupId = id ?? \`spatial-radio-group-\${React.useId()}\`;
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
    id: \`spatial-radio-\${React.useId()}\`,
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
`;export{e as default};