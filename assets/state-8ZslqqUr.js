var e=`// State of Goozz Spatial controls that are used controlled or uncontrolled, the way the 2D Radix components are.
import * as React from "react";
import type { SpatialControlState } from "./control-state";
import type { SpatialSurfaceState } from "./material";

/**
 * The value of a control and the setter its face uses. With \`value\` the control is controlled and the setter
 * only reports; without it the control keeps its own value from \`defaultValue\`.
 */
export function useSpatialValue<T>(value: T | undefined, defaultValue: T, onChange?: (next: T) => void): [T, (next: T) => void] {
  const [inner, setInner] = React.useState<T>(defaultValue);
  const onChangeRef = React.useRef(onChange);
  onChangeRef.current = onChange;
  const set = React.useCallback(
    (next: T) => {
      if (value === undefined) setInner(next);
      onChangeRef.current?.(next);
    },
    [value],
  );
  return [value === undefined ? inner : value, set];
}

/**
 * The surface state of a control from what the pointer does to it. A disabled control keeps its colours (it is
 * dimmed as a whole instead), and \`hover\` says whether the 2D rule lifts the control when it is hovered: a
 * button and a toggle do, a checkbox, a radio and a switch do not.
 */
export function spatialChoiceState(control: SpatialControlState, { disabled, hover }: { disabled: boolean; hover: boolean }): SpatialSurfaceState {
  if (disabled) return "rest";
  if (control.phase === "pressed") return "pressed";
  if (hover && control.phase === "hovered") return "hover";
  return "rest";
}

/**
 * The share of its strength a control keeps when it is disabled, whole: 0.55 for a checkbox, a switch, a radio and
 * a slider, 0.5 for a segment of a toggle group (.gz-toggle:disabled).
 */
export const DISABLED = { control: 0.55, toggle: 0.5 } as const;
`;export{e as default};