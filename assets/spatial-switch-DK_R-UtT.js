var e=`import * as React from "react";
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
  const controlId = id ?? \`spatial-switch-\${React.useId()}\`;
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
`;export{e as default};