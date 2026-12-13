# Spatial Slider

3D slider, the .gz-slider of the kit with real depth: a sunken track with the reward-coloured run up to its jewel thumb. Drag the thumb or the track with the pointer, a touch or a controller ray; the keyboard steps it. With pending, error and disabled states. Tactile plastic or Liquid Glass.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/spatial-slider/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/spatial-slider`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialSlider } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas shadows camera={{ position: [0, 0.5, 2.2], fov: 38 }}>
    <SpatialSlider label="Volume" value={volume} onValueChange={setVolume} position={[0, 0.2, 0]} />
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| label | `string` | `required` | The accessible name of the slider. It shows no text of its own: set the words around it with SpatialText. |
| value / defaultValue | `number` | `min` | The value of the thumb: controlled with `value`, kept by the slider from `defaultValue`. |
| onValueChange | `(value: number) => void` | – | Called each time the thumb lands on a new value, by a drag, a click on the track or a key. |
| min / max / step | `number` | `0 / 100 / 1` | Its range and the step the thumb snaps to, as the Radix slider takes them. |
| disabled | `boolean` | `false` | Dims the whole slider to 0.55 (.gz-slider[data-disabled]) and blocks dragging and the keyboard. |
| pending | `boolean` | `false` | Blocks the slider while something is in flight (.gz-slider[data-pending]): its thumb breathes gz-pulse-soft. Sets aria-busy on the DOM mirror. |
| error | `boolean` | `false` | Marks the slider invalid (.gz-slider[data-error]): a --gz-danger track border with a flush 3px ring at 25%, and the run in --gz-danger. |
| material | `"plastic" \| "glass"` | `inherits data-material` | Tactile plastic, or Liquid Glass: a strip of tinted glass and a clear drop for a thumb. |
| width | `number` | `1.44` | Physical width in scene units. Default: the 384px (max-w-sm) the kit's own slider demo is given. |
| position / rotation / scale | `[number, number, number] / number` | `[0, 0, 0] / 1` | 3D transform in scene units (meters). |
| sound | `boolean` | `true` | Plays the GoozzSound tick while the value changes, at most every 45ms as the 2D slider does. |
| id | `string` | `auto` | Stable control id for SpatialA11yMirror focus sync. |

Built from the same numbers as the 2D `.gz-slider`: a 44px row holding a 16px track inside a `--gz-border-thick` outline with the well shadows, the run up to the thumb in `--gz-reward` under the rule's own shade, and a 32px jewel thumb with a 4px lower lip standing on 4px of outline.

Hovered, the thumb scales to 1.1; dragged, it squashes to 1.12 by 0.92 and sinks 2px, and it eases back on `--gz-motion-fast` with ease-bounce. Under `prefers-reduced-motion` it only is where it belongs.

Mount `<SpatialA11yMirror />` inside `<SpatialProvider>` and the thumb is a real `role="slider"` with its value, minimum and maximum: Left, Right, Up and Down step, ten steps with Shift and for Page Up and Page Down, Home and End go to the ends. The focus ring in `--gz-ring` shows for the keyboard only.

The thumb snaps to its step and its value is written exactly: a step of 0.1 lands on 0.3, never on 0.30000000000000004.

One slider carries one thumb. A range of two thumbs, which the 2D slider also offers, is not built yet.

### Example

```tsx
import * as React from "react";
import { SpatialSlider, SpatialText, useSpatialMeasure } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

/** Length of a track, in metres. */
const TRACK = 1.12;

function SliderRows({ volume, brightness, disabled, pending, error, onVolume, onBrightness }: { volume: number; brightness: number; disabled: boolean; pending: boolean; error: boolean; onVolume: (value: number) => void; onBrightness: (value: number) => void }) {
  // Two sliders in a column, each with its name and value above it. Free text is centred on the position it is
  // given, so the name is set half its width in from the left end of the track and the value half its width in
  // from the right.
  const measure = useSpatialMeasure();
  const half = (text: string) => (measure(text, "small").width * 0.00375) / 2;
  const left = (text: string) => -TRACK / 2 + half(text);
  const right = (text: string) => TRACK / 2 - half(text);
  return (
    <>
      <SpatialText variant="small" tone="muted" position={[left("Volume"), 0.55, 0.02]}>
        Volume
      </SpatialText>
      <SpatialText variant="small" position={[right(volume + "%"), 0.55, 0.02]}>
        {volume + "%"}
      </SpatialText>
      <SpatialSlider id="demo-slider-volume" label="Volume" value={volume} onValueChange={onVolume} disabled={disabled} pending={pending} error={error} width={TRACK} position={[0, 0.47, 0.02]} />
      <SpatialText variant="small" tone="muted" position={[left("Brightness"), 0.29, 0.02]}>
        Brightness
      </SpatialText>
      <SpatialText variant="small" position={[right(String(brightness)), 0.29, 0.02]}>
        {String(brightness)}
      </SpatialText>
      <SpatialSlider id="demo-slider-brightness" label="Brightness" value={brightness} onValueChange={onBrightness} min={1} max={10} step={1} disabled={disabled} width={TRACK} position={[0, 0.21, 0.02]} />
    </>
  );
}


export default function SpatialSliderDemo() {
  const [disabled, setDisabled] = React.useState(false);
  const [pending, setPending] = React.useState(false);
  const [error, setError] = React.useState(false);
  const [volume, setVolume] = React.useState(60);
  const [brightness, setBrightness] = React.useState(7);

  return (
    <SpatialDemoFrame
      toggles={[
        { id: "pending", label: "Pending", checked: pending, onChange: setPending },
        { id: "error", label: "Error", checked: error, onChange: setError },
        { id: "disabled", label: "Disabled", checked: disabled, onChange: setDisabled },
      ]}
      status={`Volume: ${volume}% · Brightness: ${brightness}`}
      camera={{ position: [0.21, 0.43, 1.38], fov: 38 }}
      target={[0, 0.36, 0]}
      orbit={{ minDistance: 0.8, maxDistance: 4.8 }}
    >
      <GoozzConsole />
      <SliderRows volume={volume} brightness={brightness} disabled={disabled} pending={pending} error={error} onVolume={setVolume} onBrightness={setBrightness} />
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-slider.tsx)

```tsx
import * as React from "react";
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
  /** Physical width in scene units (meters). Default: the 384px (max-w-sm) the kit's own slider demo is given. Not read when `box` places the slider. */
  width?: number;
  /**
   * Where the slider stands in the frame around it (useSpatialFrame: a board, a window that scrolls), in design
   * px, the way it is sized and placed on a board in 2D: as long as the box is wide, centred on the box's
   * height (the slider is 44px tall). `width` and `position` are then not read.
   */
  box?: SpatialBox;
  /** How far the slider stands off the face it is on, in design px, when `box` places it. */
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
  const controlId = id ?? `spatial-slider-${React.useId()}`;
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
```

npm: `import { SpatialSlider } from "@0xtrou/goozz-ui/spatial"` (after `npm install @0xtrou/goozz-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).
