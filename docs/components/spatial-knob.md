# Spatial Knob

3D knob, the `.gz-knob` of the kit with real depth: a jewel cap on a 5px wall inside a 3px outline band, turning from 135 degrees left of the top, through the top, to 135 degrees right of it. Its ring, arc and ticks are painted where the 2D one draws them. Drag the dial up and down (Shift holds a fine one), wheel it, or step it by key on its SpatialA11yMirror slider. An invalid knob shakes and turns its arc to danger; a pending one spins; a disabled one dims.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/spatial-knob/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/spatial-knob`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialKnob } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas shadows camera={{ position: [0, 0.4, 1.6], fov: 38 }}>
    <SpatialKnob label="Pump speed" defaultValue={45} unit="%" step={5} />
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| label | `string` | – | The accessible name of the dial and the words beneath it. Left out, the dial reads as "Rotary knob" and shows no words. |
| ariaLabel | `string` | – | The name the dial reads as, when it is not the label shown beneath it. |
| value / defaultValue | `number` | `min` | Controlled or uncontrolled dial value, snapped onto a step of its range as the 2D knob holds it. |
| min / max / step | `number` | `0 / 100 / 1` | Scale bounds and snap increment. |
| onValueChange / onValueCommit | `(value: number) => void` | – | Live callback while the dial turns, and the value a drag, a wheel step or a key step lands on. |
| ticks | `number` | `11` | The tick marks round the collar, from 46 out to 49 in the dial's 100-unit box (0 hides them). |
| unit / formatValue | `string / (value: number) => string` | – | The unit appended to the readout ("45 %"), or a formatter of your own. |
| size | `"sm" \| "md" \| "lg"` | `"md"` | --knob-size: 68px, 86px or 108px (.gz-knob--sm, --lg). |
| tone | `"reward" \| "primary" \| "success" \| "info"` | `"reward"` | --tone: the colour of the arc and the pointer. |
| pending / error / disabled | `boolean / boolean \| string / boolean` | `false` | A spinner over the dial and nothing to turn; the danger ring and arc with one shake of the dial (gz-shake); or the whole knob dimmed to 55% and blocked. |
| selected | `boolean` | `false` | The flush ring of .gz-knob[data-selected="true"] round the dial. |
| sound | `boolean` | `true` | The kit's tick while the value moves. |
| material | `"plastic" \| "glass"` | `inherits data-material` | Tactile plastic, or Liquid Glass. glass.css says nothing of the knob: its dial and cap follow the material as the kit's other controls do. |
| position / rotation / scale | `[number, number, number] / number` | `[0, 0, 0] / 1` | 3D transform in scene units (meters). |
| box / lift | `SpatialBox / number` | – | Where the knob stands in the frame around it (useSpatialFrame), in design px, as long and as tall as the box, centred in it; and how far it stands off the face it is on. |
| id | `string` | `auto` | Stable id for SpatialA11yMirror. |

Built from the same numbers as the 2D `.gz-knob` (knob-state.ts, the foundation's own table): a dial of 68, 86 or 108px whose ring is read in the 100-unit viewBox the 2D one draws — a track and an arc 7 wide at 42, ticks 2 wide from 46 out to 49, the arc left out under 0.2% of the range. The cap is 64% of the dial on a 5px wall inside a 3px outline band, with the bevel's flat 4px lip under it.

A drag turns the dial by how far the pointer rose — 160px to the whole range, 360 with Shift — not by where the pointer is, so it can be dragged past its own size, as the 2D one does. The value is snapped onto a step of its range at every turn (knobSnapped), a wheel step raises or lowers it one step, and the keys of a slider step it by one, by ten, or to its ends.

The cap's rotate snaps with the value, as the 2D `rotate` does — only its scale tweens, on `--gz-motion-fast` with ease-bounce (1.04 hovered, 0.96 dragged). Each animation is the rule's own shorthand read by `kitAnimation`: `gz-shake` shakes an invalid dial once, `gz-spin` turns a pending spinner. Under `prefers-reduced-motion` nothing shakes or spins.

The ring is painted on the dial's face with the kit's own strokes (paintArc, paintSegment); the catchlight of the cap is the top layer of its background, read by the kit's reader from the rule's own words. Under Liquid Glass the sunken track keeps the board's tint, as the gauge's track does.

To assistive technology the knob is a role="slider" on its SpatialA11yMirror (arrows, Page Up and Down, Home and End, Shift for the pages). Every change lands on the slider's onChange, and one that did not come from a drag is its own final one, as the 2D commit(next, true) is: the mirror's keys and a step of the wheel commit as they land, a drag commits the value it lands on when the pointer lets the dial go. The DOM mirror itself reads the value as a number: the 2D aria-valuetext ("45 %", or a formatter's words) is not carried.

Not carried from the 2D component, with its SelectionProvider sync: `entityId` has no counterpart, so `selected` is a prop of its own. The selection ring is the kit's shared flush ring (3px): the 2D knob draws its own at 4px. The readout and label are drawn as the kit's ramp sets them (size-sm strong, size-xs strong) — the 2D meta's line-height of 1.25 and the label's regular weight have no tokens of their own. The blurred run of the cap's bevel and its contact shadow stand as the kit's walls and cast shadows do.

### Example

```tsx
import * as React from "react";
import { SpatialKnob, useGoozzSpatialTheme } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { lookAtWall } from "@/docs/spatial/stage-fit";
import { MeasuredRow } from "@/docs/spatial/stage-measure";

/** The camera: 1.6 m in front of the wall, where the stage shows the wall and the desk, and no page beyond the wall. */
const STAGE = lookAtWall(1.6);
/** The knobs stand in the middle of the wall the camera shows. */
const ROW: [number, number, number] = [0, (STAGE.floor + STAGE.top) / 2, 0.02];

/** The 2D demo's row (`items-end justify-center gap-6`): its dial, and the tones of the kit in the three sizes of the rule. */
function KnobRow({ speed, setSpeed, pending, error, disabled }: { speed: number; setSpeed: (value: number) => void; pending: boolean; error: boolean; disabled: boolean }) {
  const { tokens } = useGoozzSpatialTheme();
  return (
    <MeasuredRow centre={ROW} gap={tokens.space["6"]}>
      {/* The dial of the 2D demo: drag it up and down, hold Shift for a fine one, wheel it, or step it by key. */}
      <SpatialKnob id="demo-knob-speed" label="Pump speed" value={speed} onValueChange={setSpeed} onValueCommit={setSpeed} min={0} max={100} step={5} unit="%" tone="reward" pending={pending} error={error} disabled={disabled} />
      <SpatialKnob id="demo-knob-primary" label="Frequency" defaultValue={30} size="sm" tone="primary" />
      <SpatialKnob id="demo-knob-success" label="Flow" defaultValue={65} tone="success" />
      <SpatialKnob id="demo-knob-info" label="Mix" defaultValue={80} ticks={7} size="lg" tone="info" />
    </MeasuredRow>
  );
}

export default function SpatialKnobDemo() {
  const [speed, setSpeed] = React.useState(45);
  const [pending, setPending] = React.useState(false);
  const [error, setError] = React.useState(false);
  const [disabled, setDisabled] = React.useState(false);

  return (
    <SpatialDemoFrame
      toggles={[
        { id: "pending", label: "Pending", checked: pending, onChange: setPending },
        { id: "error", label: "Error", checked: error, onChange: setError },
        { id: "disabled", label: "Disabled", checked: disabled, onChange: setDisabled },
      ]}
      status={`Pump speed: ${speed}%`}
      camera={STAGE.camera}
      target={STAGE.target}
      orbit={{ minDistance: 0.6, maxDistance: 4.8 }}
    >
      <GoozzConsole />
      <KnobRow speed={speed} setSpeed={setSpeed} pending={pending} error={error} disabled={disabled} />
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-knob.tsx)

```tsx
// The kit's rotary knob with real depth (.gz-knob in components.css, drawn in 2D by
// src/components/ui/knob.tsx): a dial whose ring, arc and ticks are painted where the 2D one draws them in
// its 100-unit viewBox, a jewel cap that turns with the value, a pointer in the tone's colour, and the value
// over the label beneath. It is useSpatialSlider + the knob's own arithmetic (knob-state.ts): drag it up and
// down — Shift for a fine one — wheel it, or step it on the SpatialA11yMirror slider. An invalid knob shakes
// once (gz-shake) and turns its arc to danger; a pending one spins (gz-spin) over the dial; a disabled one
// dims to the rule's 55%. glass.css says nothing of the knob: under Liquid Glass its dial and cap follow the
// material as the kit's other controls do, the way the gauge wears its watch crystal.
import * as React from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { paintGradient } from "../gradient";
import { useOptionalSpatialContext, useSpatialPointerVoice, useSpatialSlider } from "../input";
import { colorWithAlpha, scaledSpatialFeedback, spatialAccent, type GoozzSpatialMaterial, type SpatialAccent } from "../material";
import { SpatialDimContext } from "../materials";
import { drawRoundedRect, paintArc, paintGlyph, paintSegment } from "../paint";
import { SpatialPaint } from "../paint-plane";
import { SpatialLoop } from "../pose-group";
import { DISABLED, useSpatialValue } from "../state";
import { SPATIAL_PLANE_GAP, SpatialOrderContext, SpatialSurface, useSpatialPlacement, type SpatialBox, type SpatialSurfaceHandlers, type SpatialSurfacePointerEvent } from "../surface";
import { SpatialText, useSpatialMeasure } from "../text";
import { useGoozzSpatialTheme } from "../theme";
import { useKitAnimation, useSpatialPose } from "../use-motion";
import { KNOB, KNOB_ANIMATION, KNOB_PAINT, knobAngle, knobArc, knobDragValue, knobSnapped, knobTickAngles, knobTickLit, knobWheelValue } from "../knob-state";

export type SpatialKnobProps = {
  /** Stable id for SpatialA11yMirror focus sync; automatic when omitted. */
  id?: string;
  /** The accessible name of the dial and the words beneath it. Left out, the dial reads as "Rotary knob". */
  label?: string;
  /** The name the dial reads as, when it is not the label shown beneath it. */
  ariaLabel?: string;
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  /** Called with the value a drag lands on, a wheel step, or a key step. */
  onValueCommit?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** The tick marks round the collar (.gz-knob__tick); 0 hides them. */
  ticks?: number;
  /** Unit appended to the numeric readout, e.g. "%", "bar", "RPM". */
  unit?: string;
  /** Custom value formatter for the readout. */
  formatValue?: (value: number) => string;
  /** --knob-size: 86px; 68px small (.gz-knob--sm) and 108px large (.gz-knob--lg). */
  size?: "sm" | "md" | "lg";
  /** --tone: the colour of the arc and the pointer (.gz-knob--reward, --primary, --success, --info). */
  tone?: "reward" | "primary" | "success" | "info";
  /** The flush ring of .gz-knob[data-selected="true"] round the dial. */
  selected?: boolean;
  /** Blocks the dial and spins over it (.gz-knob[data-pending="true"]). Sets aria-busy on the DOM mirror. */
  pending?: boolean;
  /** Marks the knob invalid: the danger ring and arc, and one shake of the dial (.gz-knob[data-error="true"]). */
  error?: boolean | string;
  /** Dims the knob to the rule's 55% and blocks it (.gz-knob[data-disabled="true"]). */
  disabled?: boolean;
  /** The kit's tick while the value moves. */
  sound?: boolean;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /**
   * Where the knob stands in the frame around it (useSpatialFrame: a board, a window that scrolls), in design
   * px, as long and as tall as the box, centred in it. `position` is then not read.
   */
  box?: SpatialBox;
  /** How far the knob stands off the face it is on, in design px, when `box` places it. */
  lift?: number;
};

/** The accents of --tone, as the classes set it (.gz-knob--reward, --primary, --success, --info). */
const TONE_ACCENT: Record<SpatialKnobProps["tone"] & string, SpatialAccent> = { reward: "reward", primary: "primary", success: "success", info: "info" };

/**
 * 3D knob, the .gz-knob of the kit with real depth: a jewel cap that turns from 135 degrees round to the
 * left of the top, clockwise, through the top, to 135 round to its right, over a track it fills with its arc,
 * between ticks that light as the value passes them.
 */
function SpatialKnob({
  id,
  label,
  ariaLabel,
  value,
  defaultValue,
  onValueChange,
  onValueCommit,
  min = 0,
  max = 100,
  step = 1,
  ticks = 11,
  unit,
  formatValue,
  size = "md",
  tone = "reward",
  selected = false,
  pending = false,
  error = false,
  disabled = false,
  sound = true,
  material,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  box,
  lift = 0,
}: SpatialKnobProps) {
  const controlId = id ?? `spatial-knob-${React.useId()}`;
  const { tokens, px, colors, read } = useGoozzSpatialTheme(material);
  const spatial = useOptionalSpatialContext();
  // A window the dial is dragged in lets the dial keep the drag: it hears that the pointer holds a thing dragged along y.
  const holdPress = spatial?.holdPress;
  const releasePress = spatial?.releasePress;
  const voice = useSpatialPointerVoice(controlId);
  const order = React.useContext(SpatialOrderContext);
  const blocked = disabled || pending;
  const hasError = Boolean(error);
  const measure = useSpatialMeasure();

  // The value, as the 2D knob holds it: snapped onto a step of its range, controlled or not.
  const [current, set] = useSpatialValue(value, knobSnapped(defaultValue ?? min, min, max, step), onValueChange);
  const name = ariaLabel ?? (typeof label === "string" && label ? label : "Rotary knob");

  // One design px in metres: the whole knob is laid out with it.
  const each = px(1);

  // The drag: the knob turns by how far the pointer rose, not by where it is, so it can be dragged past its
  // own size. The rise is read in the knob's own space, in design px.
  const rootRef = React.useRef<THREE.Group>(null);
  const hit = React.useMemo(() => new THREE.Vector3(), []);
  const held = React.useRef<{ startY: number; startVal: number; pointerId: number } | null>(null);
  const localY = React.useCallback(
    (event: SpatialSurfacePointerEvent) => {
      const root = rootRef.current;
      if (!root || !event.point) return null;
      hit.set(event.point.x, event.point.y, event.point.z);
      return root.worldToLocal(hit).y / each;
    },
    [hit, each],
  );

  // Every change the slider is put on lands here. A change that did not come from a drag is its own final
  // one, as the 2D knob's commit(next, true) is: the keys of the mirror and a step of the wheel commit as
  // they land; a drag commits when the pointer lets the dial go (onPointerUp).
  const commitOnChange = React.useCallback(
    (next: number) => {
      set(next);
      if (!held.current) onValueCommit?.(next);
    },
    [set, onValueCommit],
  );
  const slider = useSpatialSlider({ id: controlId, label: name, value: current, min, max, step, disabled, pending, sound, onChange: commitOnChange });

  // Where the value stands: the turn of the cap, the arc it fills the track with, the ticks it has lit.
  const knob = px(size === "sm" ? KNOB.smallPx : size === "lg" ? KNOB.largePx : KNOB.sizePx);
  const dial = knob / each;
  const angle = knobAngle(current, min, max);
  const arc = knobArc(current, min, max);
  const tickDegrees = React.useMemo(() => knobTickAngles(ticks), [ticks]);
  const formatted = formatValue ? formatValue(current) : `${current}${unit ? ` ${unit}` : ""}`;
  const valueBlock = measure(formatted, "status");
  const labelBlock = label ? measure(label, "caption") : null;

  // On a board the knob is as big and as far along as its box says, in design px of the board.
  const placed = useSpatialPlacement(box, lift, position, each);
  const glass = colors.isGlass;
  // The whole knob: the dial, --gz-space-2 below it, then the readout and, when there is one, the label.
  // Everything is centred on the dial's axis, so only the height decides where its pieces stand.
  const height = dial + tokens.space["2"] + valueBlock.height + (labelBlock ? KNOB.metaGap + labelBlock.height : 0);

  // The dial shakes once while the knob is in error (gz-shake carries the translate).
  const shake = useSpatialPose(useKitAnimation(KNOB_ANIMATION.shake), hasError, hasError);
  // The spinner of a pending knob turns round and round.
  const spinAnimation = useKitAnimation(KNOB_ANIMATION.spin);

  // The cap turns by the value, as the 2D one does: its rotate snaps; only its scale tweens.
  const capTurn = React.useRef<THREE.Group>(null);
  useFrame(() => {
    if (capTurn.current) capTurn.current.rotation.z = (-angle * Math.PI) / 180;
  });

  const [over, setOver] = React.useState(false);
  const handlers = React.useMemo<SpatialSurfaceHandlers>(
    () => ({
      onPointerOver: (event) => {
        event.stopPropagation();
        if (!blocked && typeof document !== "undefined") document.body.style.cursor = held.current ? "grabbing" : "grab";
        setOver(true);
      },
      onPointerOut: (event) => {
        event.stopPropagation();
        if (typeof document !== "undefined") document.body.style.cursor = "";
        setOver(false);
      },
      onPointerDown: (event) => {
        event.stopPropagation();
        if (blocked || event.pointerId === undefined) return;
        // Captured, the hit volume keeps following the pointer that took the dial, wherever it goes.
        event.target?.setPointerCapture?.(event.pointerId);
        const at = localY(event);
        held.current = { startY: at ?? 0, startVal: current, pointerId: event.pointerId };
        holdPress?.(event.pointerId, () => slider.dispatch({ type: "cancel" }), "y");
        voice.down(event);
        slider.dispatch({ type: "down", pointerId: event.pointerId });
      },
      onPointerMove: (event) => {
        event.stopPropagation();
        voice.move(event);
        const drag = held.current;
        if (!drag || blocked || event.pointerId !== drag.pointerId) return;
        const at = localY(event);
        if (at !== null) slider.put(knobSnapped(knobDragValue(drag.startVal, at - drag.startY, min, max, Boolean(event.nativeEvent?.shiftKey)), min, max, step));
      },
      onPointerUp: (event) => {
        event.stopPropagation();
        if (event.pointerId === undefined) return;
        releasePress?.(event.pointerId);
        voice.up(event.pointerId);
        if (event.pointerId === held.current?.pointerId) event.target?.releasePointerCapture?.(event.pointerId);
        held.current = null;
        slider.dispatch({ type: "up", pointerId: event.pointerId });
        onValueCommit?.(current);
      },
      onPointerCancel: (event) => {
        if (event.pointerId !== undefined) releasePress?.(event.pointerId);
        voice.cancel(event.pointerId);
        held.current = null;
        slider.dispatch({ type: "cancel" });
      },
      onLostPointerCapture: (event) => {
        if (event.pointerId !== undefined) releasePress?.(event.pointerId);
        voice.cancel(event.pointerId);
        held.current = null;
        slider.dispatch({ type: "cancel" });
      },
      // A wheel step, as the 2D knob takes it: a wheel that turns up raises the value; the board around it does not scroll.
      // The step is the value the knob commits, as commit(value + dir * step, true) is in the 2D one.
      onWheel: (event) => {
        event.stopPropagation();
        if (blocked) return;
        const next = knobSnapped(knobWheelValue(current, event.deltaY, step), min, max, step);
        slider.put(next);
        onValueCommit?.(next);
      },
    }),
    [blocked, current, localY, min, max, step, slider, holdPress, releasePress, voice, onValueCommit],
  );

  // --tone: the arc's and the pointer's colour, --gz-danger while the knob is invalid.
  const accent = spatialAccent(colors, TONE_ACCENT[tone]);
  const arcColour = hasError ? colors.danger : accent;
  // The ring is read in the dial's 100-unit box, the way the 2D one is, and painted on the dial's face.
  const paintRing = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      const c = (dial / 2) * k;
      const u = (dial / KNOB.box) * k;
      const at = (deg: number, radius: number) => [c + Math.cos(((deg - 90) * Math.PI) / 180) * radius, c + Math.sin(((deg - 90) * Math.PI) / 180) * radius] as const;
      // .gz-knob__track: --gz-surface-sunken, 7 wide; under glass the sunken track at the board's keep, as the gauge's is.
      paintArc(ctx, c, c, KNOB.ring * u, KNOB.startDeg, KNOB.startDeg + KNOB.sweepDeg, KNOB.stroke * u, glass ? colorWithAlpha(colors.surfaceSunken, tokens.glass.board) : colors.surfaceSunken);
      // .gz-knob__arc: the run to where the value stands, left out under 0.2% of the range.
      if (arc) paintArc(ctx, c, c, KNOB.ring * u, arc.from, arc.to, KNOB.stroke * u, arcColour);
      // .gz-knob__tick: 2 wide, from 46 out to 49, lit once the value has passed them.
      for (const deg of tickDegrees) {
        const [x0, y0] = at(deg, KNOB.tickFrom * u);
        const [x1, y1] = at(deg, KNOB.tickTo * u);
        paintSegment(ctx, x0, y0, x1, y1, KNOB.tickStroke * u, knobTickLit(deg, angle) ? colors.outline : colors.outlineSoft);
      }
    },
    [dial, glass, colors.surfaceSunken, colors.outline, colors.outlineSoft, tokens.glass.board, arc, arcColour, tickDegrees, angle],
  );
  // The cap's face: the catchlight of its rule, over the satin dome the finish paints, and the pointer.
  const paintCap = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      const cap = dial * KNOB.capShare;
      // radial-gradient(circle at 34% 26%, …), the top layer of the cap's background.
      paintGradient(ctx, KNOB_PAINT.catchlight, read, { x: 0, y: 0, w: cap * k, h: cap * k });
      // .gz-knob__pointer: 6 by 15px, 6px down from the top, in --tone inside 1.5px of --gz-outline.
      const w = KNOB.pointer.width * k;
      const h = KNOB.pointer.height * k;
      drawRoundedRect(ctx, (cap * k - w) / 2, KNOB.pointer.top * k, w, h, w / 2);
      ctx.fillStyle = accent;
      ctx.fill();
      ctx.lineWidth = KNOB.pointerStroke * k;
      ctx.strokeStyle = colors.outline;
      ctx.stroke();
    },
    [dial, read, accent, colors.outline],
  );
  // The spinner of a pending knob, a .gz-spinner 20px in --gz-text, over the centre of the dial.
  const paintSpin = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      paintGlyph(ctx, k, "spinner", KNOB.spin / 2, KNOB.spin / 2, KNOB.spin, colors.text);
    },
    [colors.text],
  );

  // .gz-knob__cap: hover scales it to 1.04, a drag to 0.96, on --gz-motion-fast with ease-bounce; it never sinks.
  const dragging = slider.drag.dragging;
  const capFeedback = React.useMemo(() => scaledSpatialFeedback(dragging || held.current ? 0.96 : over ? 1.04 : 1), [dragging, over]);
  const cap = knob * KNOB.capShare;
  const dialCentre: [number, number, number] = [0, (height / 2 - dial / 2) * each, 0];
  const valueAt: [number, number, number] = [0, (height / 2 - dial - tokens.space["2"] - valueBlock.height / 2) * each, 0];
  const labelAt: [number, number, number] = [0, (height / 2 - dial - tokens.space["2"] - valueBlock.height - KNOB.metaGap - (labelBlock?.height ?? 0) / 2) * each, 0];

  return (
    <SpatialDimContext.Provider value={disabled && !pending ? DISABLED.control : 1}>
      <group ref={rootRef} position={placed.at} rotation={rotation} scale={scale} name={controlId} userData={{ spatialLabel: name }}>
        <SpatialText variant="status" align="center" position={valueAt}>
          {formatted}
        </SpatialText>
        {label != null && labelBlock && (
          <SpatialText variant="caption" tone="muted" align="center" position={labelAt}>
            {label}
          </SpatialText>
        )}
        <group position={dialCentre}>
          {/* The dial of the rule: the ring the value draws is painted on its face; its state rings stand round it; */}
          {/* it shakes as one while the knob is in error, cap and spinner with it. */}
          <SpatialSurface
            size={[knob, knob]}
            shape="circle"
            tone="surface"
            material={material}
            finish="none"
            relief="flat"
            border={0}
            band={0}
            radius={tokens.radius.full}
            animate={false}
            // .gz-knob[data-selected="true"] .gz-knob__dial: 0 0 0 4px; [data-error]: 3px of danger at 42%;
            // :focus-visible: the kit's outline in --gz-ring, 3px out.
            selected={selected}
            invalid={hasError}
            invalidAlpha={KNOB.errorAlpha}
            focus={slider.focused}
            pose={shake}
            paint={paintRing}
            handlers={handlers}
            hitPadding={0}
          >
            {/* The cap, turned by the value about the centre of the dial. */}
            <group ref={capTurn}>
              <SpatialSurface
                size={[cap, cap]}
                shape="circle"
                tone="surface"
                state={dragging ? "pressed" : over ? "hover" : "rest"}
                feedback={capFeedback}
                material={material}
                // The cap of the rule: the satin dome under its catchlight, on the bevel's flat 4px lip,
                // standing 5px on its wall inside a 3px outline band.
                finish="plastic"
                relief="raised"
                depth={KNOB.capWall}
                band={tokens.border.thick}
                border={tokens.border.thick}
                radius={tokens.radius.full}
                lip={KNOB.capLip}
                lipAlpha={KNOB.capLipAlpha}
                animate={false}
                instantPress={false}
                paint={paintCap}
                position={[0, 0, SPATIAL_PLANE_GAP]}
              />
            </group>
            {pending && (
              <group position={[0, 0, px(KNOB.capWall) + 3 * SPATIAL_PLANE_GAP]}>
                <SpatialLoop animation={spinAnimation}>
                  <SpatialPaint size={{ width: KNOB.spin, height: KNOB.spin }} paint={paintSpin} z={SPATIAL_PLANE_GAP} renderOrder={order + 6} />
                </SpatialLoop>
              </group>
            )}
          </SpatialSurface>
        </group>
      </group>
    </SpatialDimContext.Provider>
  );
}

export { SpatialKnob };
```

npm: `import { SpatialKnob } from "@0xtrou/goozz-ui/spatial"` (after `npm install @0xtrou/goozz-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).
