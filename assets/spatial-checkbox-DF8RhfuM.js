var e=`import * as React from "react";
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
  const controlId = id ?? \`spatial-checkbox-\${React.useId()}\`;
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
`;export{e as default};