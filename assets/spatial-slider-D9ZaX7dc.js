var e=`import * as React from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { resolveSpatialShade, resolveSpatialThumbFeedback, SPATIAL_THUMB_DRAG_DROP, type GoozzSpatialMaterial, type SpatialSurfaceState } from "../material";
import { useOptionalSpatialContext, useSpatialPointerVoice, useSpatialSlider } from "../input";
import { SpatialDimContext } from "../materials";
import { GLASS_INSET, GLASS_RUN_LIGHT, paintSliderRange } from "../paint";
import { sliderFractionOf, sliderValueAt } from "../control-state";
import { useGoozzSpatialTheme } from "../theme";
import { SpatialSurface, useSpatialPlacement, type SpatialBox, type SpatialSurfacePointerEvent } from "../surface";
import { DISABLED, useSpatialValue } from "../state";
import { useSpatialTween } from "../use-motion";

export type SpatialSliderProps = {
  /** Stable id for SpatialA11yMirror focus sync; automatic when omitted. */
  id?: string;
  /** The accessible name of the slider: it shows no text of its own. */
  label: string;
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  /** Blocks the slider while something is pending (.gz-slider[data-pending]): its thumb breathes. */
  pending?: boolean;
  /** Marks the slider invalid: a --gz-danger track border and range (.gz-slider[data-error]). */
  error?: boolean;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /** Physical width in scene units (meters). Default: the 384px (max-w-sm) the kit's own slider demo is given. Not read when \`box\` places the slider. */
  width?: number;
  /**
   * Where the slider stands in the frame around it (useSpatialFrame: a board, a window that scrolls), in design
   * px, the way it is sized and placed on a board in 2D: as long as the box is wide, centred on the box's
   * height (the slider is 44px tall). \`width\` and \`position\` are then not read.
   */
  box?: SpatialBox;
  /** How far the slider stands off the face it is on, in design px, when \`box\` places it. */
  lift?: number;
  sound?: boolean;
};

/** .gz-slider: 44px tall; .gz-slider__track: 16px inside a thick border; .gz-slider__thumb: 32px on a 4px drop, with a 4px lip. */
const SLIDER = { width: 384, height: 44, track: 16, thumb: 32, wall: 4, lip: 4, invalidAlpha: 0.25 } as const;

/**
 * 3D slider, the .gz-slider of the kit with real depth: a sunken track with the reward-coloured run up to
 * its thumb, a round jewel standing on its outline wall. Drag the thumb or the track with the pointer, a touch
 * or a controller ray; the keyboard drives it on its SpatialA11yMirror slider (arrows, Page Up and Down, Home
 * and End). Under Liquid Glass the track is a strip of tinted glass and the thumb a clear drop.
 */
function SpatialSlider({
  id,
  label,
  value,
  defaultValue,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  disabled = false,
  pending = false,
  error = false,
  material,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  width,
  box,
  lift = 0,
  sound = true,
}: SpatialSliderProps) {
  const controlId = id ?? \`spatial-slider-\${React.useId()}\`;
  const { tokens, px, colors } = useGoozzSpatialTheme(material);
  const spatial = useOptionalSpatialContext();
  // A window the thumb is dragged in lets the thumb keep the drag: it hears that the pointer holds a thing dragged along x.
  const holdPress = spatial?.holdPress;
  const releasePress = spatial?.releasePress;
  const voice = useSpatialPointerVoice(controlId);
  const [current, set] = useSpatialValue(value, defaultValue ?? min, onValueChange);
  const slider = useSpatialSlider({ id: controlId, label, value: current, min, max, step, disabled, pending, sound, onChange: set });

  // On a board the slider is as long and as far along as its box says, in design px of the board.
  const placed = useSpatialPlacement(box, lift, position, px(1));
  const trackWidth = placed.size ? placed.size[0] : (width ?? px(SLIDER.width));
  const trackHeight = px(SLIDER.track);
  const thumb = px(SLIDER.thumb);
  const thick = tokens.border.thick;
  const innerWidth = Math.max(0, trackWidth - 2 * px(thick));
  const glass = colors.isGlass && !disabled;

  // The thumb centres on its value, measured inside the border, as the Radix thumb does.
  const fraction = sliderFractionOf(current, min, max);
  const thumbX = -trackWidth / 2 + px(thick) + fraction * innerWidth;
  // .gz-slider__thumb:active sinks 2px; the transition is --gz-motion-fast on ease-bounce.
  const drop = useSpatialTween(slider.drag.dragging ? -px(SPATIAL_THUMB_DRAG_DROP) : 0, tokens.motion.fast, tokens.motion.easeBounce);
  const dropRef = React.useRef<THREE.Group>(null);
  useFrame(() => {
    if (dropRef.current) dropRef.current.position.y = drop.current;
  });

  const rootRef = React.useRef<THREE.Group>(null);
  const hit = React.useMemo(() => new THREE.Vector3(), []);
  const [overThumb, setOverThumb] = React.useState(false);
  // Where the ray landed, as a share of the track inside its border; null when the slider is not placed yet.
  const fractionAt = React.useCallback(
    (event: SpatialSurfacePointerEvent) => {
      const root = rootRef.current;
      if (!root || !event.point) return null;
      hit.set(event.point.x, event.point.y, event.point.z);
      return (root.worldToLocal(hit).x + trackWidth / 2 - px(thick)) / innerWidth;
    },
    [hit, trackWidth, px, thick, innerWidth],
  );
  // Whether the ray is over the thumb itself (.gz-slider__thumb:hover), and not only over the track.
  const onThumb = React.useCallback(
    (event: SpatialSurfacePointerEvent) => {
      const root = rootRef.current;
      if (!root || !event.point) return false;
      hit.set(event.point.x, event.point.y, event.point.z);
      const local = root.worldToLocal(hit);
      return Math.abs(local.x - thumbX) <= thumb / 2 && Math.abs(local.y) <= thumb / 2;
    },
    [hit, thumbX, thumb],
  );

  const pointerHandlers = React.useMemo(
    () => ({
      onPointerOver: (event: SpatialSurfacePointerEvent) => {
        event.stopPropagation();
        if (!disabled && !pending && typeof document !== "undefined") document.body.style.cursor = slider.drag.dragging ? "grabbing" : "grab";
        setOverThumb(onThumb(event));
      },
      onPointerOut: (event: SpatialSurfacePointerEvent) => {
        event.stopPropagation();
        if (typeof document !== "undefined") document.body.style.cursor = "";
        setOverThumb(false);
      },
      onPointerDown: (event: SpatialSurfacePointerEvent) => {
        event.stopPropagation();
        if (disabled || pending || event.pointerId === undefined) return;
        // Captured, the hit volume keeps following the pointer that took the thumb, wherever it goes.
        event.target?.setPointerCapture?.(event.pointerId);
        holdPress?.(event.pointerId, () => slider.dispatch({ type: "cancel" }), "x");
        // What sits around the slider hears of the pointer: an open layer, and a window that is dragged from the slider when the pointer goes along its axis.
        voice.down(event);
        slider.dispatch({ type: "down", pointerId: event.pointerId });
        const at = fractionAt(event);
        if (at !== null) slider.put(sliderValueAt(at, min, max, step));
      },
      onPointerMove: (event: SpatialSurfacePointerEvent) => {
        event.stopPropagation();
        voice.move(event);
        if (slider.drag.dragging) {
          if (event.pointerId === slider.drag.pointerId) {
            const at = fractionAt(event);
            if (at !== null) slider.put(sliderValueAt(at, min, max, step));
          }
          return;
        }
        setOverThumb(onThumb(event));
      },
      onPointerUp: (event: SpatialSurfacePointerEvent) => {
        event.stopPropagation();
        if (event.pointerId !== undefined) {
          releasePress?.(event.pointerId);
          voice.up(event.pointerId);
          if (event.pointerId === slider.drag.pointerId) event.target?.releasePointerCapture?.(event.pointerId);
          slider.dispatch({ type: "up", pointerId: event.pointerId });
        }
      },
      onPointerCancel: (event: SpatialSurfacePointerEvent) => {
        if (event.pointerId !== undefined) releasePress?.(event.pointerId);
        voice.cancel(event.pointerId);
        slider.dispatch({ type: "cancel" });
      },
      onLostPointerCapture: (event: SpatialSurfacePointerEvent) => {
        if (event.pointerId !== undefined) releasePress?.(event.pointerId);
        voice.cancel(event.pointerId);
        slider.dispatch({ type: "cancel" });
      },
    }),
    [disabled, pending, slider, fractionAt, onThumb, min, max, step, holdPress, releasePress, voice],
  );

  // .gz-slider__range: --gz-reward under the kit's shade, or --gz-danger alone while the slider is invalid.
  // Under Liquid Glass the run wears an inner light along its top edge (glass.css).
  const shade = React.useMemo(() => (error ? null : resolveSpatialShade(colors, "range")), [error, colors]);
  const runLight = glass ? GLASS_RUN_LIGHT : null;
  const run = fraction * innerWidth;
  const paintRange = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      paintSliderRange(ctx, { x: 0, y: 0, w: (trackWidth / px(1)) * k, h: (trackHeight / px(1)) * k }, thick * k, tokens.radius.full * k, (run / px(1)) * k, error ? colors.danger : colors.reward, shade, runLight);
    },
    [trackWidth, trackHeight, px, thick, tokens.radius.full, run, error, colors.danger, colors.reward, shade, runLight],
  );

  const thumbState: SpatialSurfaceState = slider.drag.dragging ? "pressed" : overThumb ? "hover" : "rest";

  return (
    <SpatialDimContext.Provider value={disabled && !pending ? DISABLED.control : 1}>
      <group ref={rootRef} position={placed.at} rotation={rotation} scale={scale} name={controlId} userData={{ spatialLabel: label }}>
        <SpatialSurface
          size={[trackWidth, trackHeight]}
          tone="sunken"
          material={material}
          relief={glass ? "flat" : "sunken"}
          finish="plain"
          // glass.css, .gz-slider__track: inset 0 2px 6px rgb(0 0 0 / 0.12) in place of the well.
          glassShade={GLASS_INSET.track}
          radius={tokens.radius.full}
          band={0}
          animate={false}
          invalid={error}
          invalidAlpha={SLIDER.invalidAlpha}
          paint={paintRange}
          handlers={pointerHandlers}
          hitPadding={(SLIDER.height - SLIDER.track) / 2}
        />
        <group ref={dropRef} position={[thumbX, 0, 0]}>
          <SpatialSurface
            size={[thumb, thumb]}
            shape="circle"
            tone="surface"
            state={thumbState}
            material={material}
            relief="raised"
            depth={SLIDER.wall}
            band={0}
            wall={colors.outline}
            border={thick}
            radius={tokens.radius.full}
            finish="jewel"
            lip={SLIDER.lip}
            veil={glass ? "hover" : undefined}
            feedback={resolveSpatialThumbFeedback(thumbState)}
            instantPress={false}
            pulse={pending}
            animate={false}
            focus={slider.focused}
          />
        </group>
      </group>
    </SpatialDimContext.Provider>
  );
}

export { SpatialSlider };
`;export{e as default};