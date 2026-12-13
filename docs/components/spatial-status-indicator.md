# Spatial Status Indicator

3D status indicator, the `.gz-status` of the kit with real depth: a jewel lamp — circle, diamond, square, spinner or flat disc by kind — beside its label, in the framed pill or as a bare row or dot. The lamp is painted from its rule and the pill is the kit's raised block. Active statuses pulse their ring out of the lamp (`gz-status-ring`); a pending one spins. It reads to screen readers as `role="status"` on its SpatialA11yMirror. Under Liquid Glass the pill is a strip of tinted glass.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/spatial-status-indicator/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/spatial-status-indicator`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialStatusIndicator } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas shadows camera={{ position: [0, 0.4, 1.4], fov: 38 }}>
    <SpatialStatusIndicator status="online" label="Pump A running" position={[-0.35, 0.3, 0]} />
    <SpatialStatusIndicator status="warning" position={[0.35, 0.3, 0]} />
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| status | `"online" \| "idle" \| "pending" \| "warning" \| "error" \| "offline"` | `required` | The kind: it draws the lamp's shape — circle, diamond, square, spinner — and its --lamp colour (--gz-success-bright, --gz-info, --gz-reward, --gz-danger), and reads its own name when no label is given. |
| label | `string` | `the status's name` | The words beside the lamp. Left out, "Online", "Idle", "Pending", "Warning", "Error" or "Offline", as the 2D component reads them. |
| variant | `"pill" \| "inline" \| "dot"` | `"pill"` | The framed pill of the kit, a bare row, or the lamp alone (.gz-status--pill, --inline, --dot). A dot carries no text; its name goes to aria-label on the mirror. |
| pulse | `boolean` | `auto` | The ambient ring pulse round the lamp (gz-status-ring). Left out, the active statuses pulse: online, pending, warning and error. |
| selected | `boolean` | `false` | The flush ring of .gz-status[data-selected="true"], 3px of --gz-ring round the indicator. |
| material | `"plastic" \| "glass"` | `inherits data-material` | Tactile plastic, or Liquid Glass: the pill a strip of tinted glass with no border, its rim and sheen on the face. |
| position / rotation / scale | `[number, number, number] / number` | `[0, 0, 0] / 1` | 3D transform in scene units (meters). |
| box | `SpatialBox` | – | Where the indicator stands in the frame around it (useSpatialFrame: a board, a window that scrolls), in design px, centred on the box: an indicator is as wide as its own label makes it, so the box places it and does not stretch it. |
| lift | `number` | `0` | How far the indicator stands off the face it is on, in design px, when `box` places it. |
| id | `string` | `auto` | Stable id for SpatialA11yMirror. |

Built from the same numbers as the 2D `.gz-status`: a 12px lamp in a 2px outline ring, its jewel `radial-gradient(circle at 35% 30%, #fff 0 18%, var(--lamp) 55%)` read from the rule and its glow the rule's own `0 0 8px` of the lamp at 65%; the pill `4px var(--gz-space-3)` tall in its padding, `--gz-space-2` between lamp and label, on a 3px wall inside a 1.5px outline band.

Every animation is the rule's own shorthand read by `kitAnimation`: `gz-status-ring` runs the pulse ring out of the lamp and away (a `SpatialLoop` carries it: scale 0.85 to 1.9, opacity 0.75 to 0), and `gz-spin` turns a pending lamp's spinner. Under `prefers-reduced-motion` nothing pulses or spins.

The lamp is a painted plane of its own, one glow wider each way, so the glow and the pulse ring reach past the row as the 2D box-shadow and `::after` do — the pill's face alone would clip them.

In Liquid Glass the pill keeps the treatment glass.css gives it: no border, `--gz-surface` at `--gz-glass-board`, the sheen and the rim on the face. Its outer float shadow is not carried: a painted face throws no blurred drop.

Mount `<SpatialA11yMirror />` inside `<SpatialProvider>` so it is a real `role="status"` for screen readers — the lamp alone (the dot variant) carries its name as an aria-label. Nothing can focus it or change it by key.

Not carried from the 2D component: a `label` of any ReactNode (a string here), and the SelectionProvider sync — `entityId` has no counterpart, so `selected` is a prop of its own.

### Example

```tsx
import * as React from "react";
import { SpatialStatusIndicator } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { lookAtWall } from "@/docs/spatial/stage-fit";
import type { StatusKind } from "@/components/ui/status-indicator";

/** The camera: 1.45 m in front of the wall, a hand's width aside, where the stage shows the wall and the desk, and no page beyond the wall. */
const STAGE = lookAtWall(1.45, 0.1);
/** Where each row of the grid has its centre, in metres up from the middle of the wall the camera shows. */
const ROWS = [0.3, 0.15, -0.01, -0.16, -0.3];
/** Where a column of the grid has its centre, in metres: three lamps of the kit to a row. */
const COLUMNS = [-0.6, 0, 0.6];
const KINDS: StatusKind[] = ["online", "idle", "pending", "warning", "error", "offline"];

/** Where a piece of the grid stands: `x` metres across from the console's centre, on row `row`. */
const at = (x: number, row: number): [number, number, number] => [x, (STAGE.floor + STAGE.top) / 2 + ROWS[row], 0.02];

export default function SpatialStatusIndicatorDemo() {
  const [steady, setSteady] = React.useState(false);
  const [selected, setSelected] = React.useState(false);

  return (
    <SpatialDemoFrame
      toggles={[
        { id: "steady", label: "Steady", checked: steady, onChange: setSteady },
        { id: "selected", label: "Selected", checked: selected, onChange: setSelected },
      ]}
      status={`6 kinds · ${steady ? "no pulse" : "active kinds pulse"}`}
      camera={STAGE.camera}
      target={STAGE.target}
      orbit={{ minDistance: 0.6, maxDistance: 4.8 }}
    >
      <GoozzConsole />
      {/* The six kinds, each in its own pill: a circle, a circle, a spinner over a circle, a diamond, a square, a flat disc. */}
      {KINDS.slice(0, 3).map((kind, i) => (
        <SpatialStatusIndicator key={`pill-${kind}`} id={`demo-status-${kind}`} status={kind} pulse={steady ? false : undefined} selected={selected} position={at(COLUMNS[i], 0)} />
      ))}
      {KINDS.slice(3).map((kind, i) => (
        <SpatialStatusIndicator key={`pill-${kind}`} id={`demo-status-${kind}`} status={kind} pulse={steady ? false : undefined} selected={selected} position={at(COLUMNS[i], 1)} />
      ))}
      {/* Labels of their own, as the 2D demo names its pumps and valves. */}
      <SpatialStatusIndicator id="demo-status-pump" status="online" label="Pump A running" pulse={steady ? false : undefined} selected={selected} position={at(-0.5, 2)} />
      <SpatialStatusIndicator id="demo-status-seal" status="error" label="Seal fault" pulse={steady ? false : undefined} selected={selected} position={at(0.42, 2)} />
      {/* Bare inline rows, and the lamp alone. */}
      <SpatialStatusIndicator id="demo-inline-online" status="online" variant="inline" pulse={steady ? false : undefined} position={at(-0.55, 3)} />
      <SpatialStatusIndicator id="demo-inline-pending" status="pending" variant="inline" pulse={steady ? false : undefined} position={at(0, 3)} />
      <SpatialStatusIndicator id="demo-inline-offline" status="offline" variant="inline" pulse={steady ? false : undefined} position={at(0.55, 3)} />
      {KINDS.map((kind, i) => (
        <SpatialStatusIndicator key={`dot-${kind}`} id={`demo-dot-${kind}`} status={kind} variant="dot" pulse={steady ? false : undefined} selected={selected} position={at(-0.3 + i * 0.12, 4)} />
      ))}
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-status-indicator.tsx)

```tsx
// The kit's status indicator with real depth (.gz-status in components.css, drawn in 2D by
// src/components/ui/status-indicator.tsx): a jewel lamp — circle, diamond, square or spinner — beside its
// label, in the framed pill of the kit or bare. The lamp is painted from its rule (the glow, the jewel
// gradient, the ring), the pill is the kit's raised block (rim, 3px wall, 1.5px outline band), and each
// animation is the rule's own shorthand: the pulse ring runs out of the lamp and fades (gz-status-ring), a
// pending status spins (gz-spin). To assistive technology it is a status on its SpatialA11yMirror: read, not
// worked. Under Liquid Glass the pill is a strip of tinted glass.
import * as React from "react";
import { cssGradient, cssOuterShadows, withVars } from "../css";
import { useOptionalSpatialContext } from "../input";
import { spatialAccent, type GoozzSpatialMaterial } from "../material";
import { SpatialPaint } from "../paint-plane";
import { SpatialLoop, type SpatialLoopProps } from "../pose-group";
import { paintStatusLamp, paintStatusRing, paintStatusSpin } from "../status-paint";
import { STATUS, STATUS_ANIMATION, STATUS_LAMP, STATUS_LABELS, STATUS_PAINT, STATUS_RING_SIDE, statusPulse, type StatusKind } from "../status-state";
import { SPATIAL_PLANE_GAP, SpatialSurface, useSpatialFrame, useSpatialPlacement, type SpatialBox } from "../surface";
import { SpatialText, useSpatialMeasure } from "../text";
import { useGoozzSpatialTheme } from "../theme";
import { useKitAnimation } from "../use-motion";

export type SpatialStatusIndicatorProps = {
  /** Stable id for SpatialA11yMirror: automatic when omitted. */
  id?: string;
  /** What the indicator is of: the lamp's shape and colour and the label it reads when none is given. */
  status: StatusKind;
  /** The words beside the lamp. Left out, the status's own name ("Online", "Idle", …). */
  label?: string;
  /** The framed pill of the kit, a bare row, or the lamp alone (.gz-status--pill, --inline, --dot). */
  variant?: "pill" | "inline" | "dot";
  /** The ambient ring pulse. Left out, the active statuses pulse (online, pending, warning, error). */
  pulse?: boolean;
  /** Marks the indicator selected: the flush ring of .gz-status[data-selected="true"]. */
  selected?: boolean;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /**
   * Where the indicator stands in the frame around it (useSpatialFrame: a board, a window that scrolls), in
   * design px, centred on the box: an indicator is as wide as its own label makes it, so the box places it and
   * does not stretch it. `position` is then not read.
   */
  box?: SpatialBox;
  /** How far the indicator stands off the face it is on, in design px, when `box` places it. */
  lift?: number;
};

/** Where the lamp's own plane, its pulse ring and its spinner stand above the pill's face: a plane's gap apart. */
const LAMP_Z = { lamp: 2 * SPATIAL_PLANE_GAP, ring: 3 * SPATIAL_PLANE_GAP, spin: 4 * SPATIAL_PLANE_GAP };

type LampPlanesProps = {
  /** The lamp's box, its pulse ring's and its spinner's, in design px from the face's top-left corner. */
  lampBox: SpatialBox;
  ringBox: SpatialBox;
  spinBox: SpatialBox;
  plane: number;
  ring: number;
  spin: number;
  paintLamp: (ctx: CanvasRenderingContext2D, k: number) => void;
  paintRing: (ctx: CanvasRenderingContext2D, k: number) => void;
  paintSpin: (ctx: CanvasRenderingContext2D, k: number) => void;
  /** The pulse ring's round (gz-status-ring), played while the status pulses. */
  ringAnimation: SpatialLoopProps["animation"];
  /** The spinner's turn (gz-spin), played while the status is pending. */
  spinAnimation: SpatialLoopProps["animation"];
  pulsing: boolean;
  pending: boolean;
};

/**
 * The lamp, its pulse ring and its spinner, placed by the face's own frame: the glow and the ring reach past the
 * row, as the 2D box-shadow and the ::after do, and the ring runs out to 1.9 of itself while it pulses.
 */
function LampPlanes({ lampBox, ringBox, spinBox, plane, ring, spin, paintLamp, paintRing, paintSpin, ringAnimation, spinAnimation, pulsing, pending }: LampPlanesProps) {
  const frame = useSpatialFrame();
  if (!frame) return null;
  return (
    <>
      <group position={frame.place(lampBox)}>
        <SpatialPaint size={{ width: plane, height: plane }} paint={paintLamp} z={LAMP_Z.lamp} />
      </group>
      {pulsing && (
        <group position={frame.place(ringBox)}>
          <SpatialLoop animation={ringAnimation}>
            <SpatialPaint size={{ width: ring, height: ring }} paint={paintRing} z={LAMP_Z.ring} />
          </SpatialLoop>
        </group>
      )}
      {pending && (
        <group position={frame.place(spinBox)}>
          <SpatialLoop animation={spinAnimation}>
            <SpatialPaint size={{ width: spin, height: spin }} paint={paintSpin} z={LAMP_Z.spin} />
          </SpatialLoop>
        </group>
      )}
    </>
  );
}

/**
 * 3D status indicator, the .gz-status of the kit with real depth. Every kind keeps the shape and the
 * colour of its 2D lamp — the circle of an online or idle one, the diamond of a warning, the square of an
 * error, the spinner of a pending one and the flat disc of an offline one — so states never rely on hue
 * alone. Active statuses pulse their ring round the lamp; a pending one spins.
 */
function SpatialStatusIndicator({
  id,
  status,
  label,
  variant = "pill",
  pulse,
  selected = false,
  material,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  box,
  lift = 0,
}: SpatialStatusIndicatorProps) {
  const controlId = id ?? `spatial-status-${React.useId()}`;
  const { tokens, px, colors, read } = useGoozzSpatialTheme(material);
  const spatial = useOptionalSpatialContext();
  const registerMirror = spatial?.registerMirror;
  const unregisterMirror = spatial?.unregisterMirror;
  const measure = useSpatialMeasure();

  const lamp = STATUS_LAMP[status];
  const text = label ?? STATUS_LABELS[status];
  const labelled = variant !== "dot";
  const pulsing = statusPulse(status, pulse);
  const pending = status === "pending";
  const glass = colors.isGlass;

  // The lamp's colours, read through the theme: --lamp is the kind's accent, or the theme's outlineSoft for
  // an offline one, whose rule gives its disc --gz-surface-sunken in place of the jewel.
  const lampColour = lamp.accent === "offline" ? colors.outlineSoft : spatialAccent(colors, lamp.accent);
  const withLamp = React.useMemo(() => withVars(read, { "--lamp": lampColour }), [read, lampColour]);
  // The jewel gradient and the glow, as the lamp's rule writes them, read by the kit's own reader.
  const face = React.useMemo(() => cssGradient(STATUS_PAINT.face, withLamp), [withLamp]);
  const glow = React.useMemo(() => cssOuterShadows(STATUS_PAINT.glow, withLamp)?.[0] ?? null, [withLamp]);
  const stops = React.useMemo(
    () => (face && face.shape === "radial" ? face.stops.map((stop) => ({ at: (stop.at?.percent ?? 0) / 100, color: stop.color })) : null),
    [face],
  );

  // The pulse ring and the spinner, each the rule's own shorthand.
  const ringAnimation = useKitAnimation(STATUS_ANIMATION.ring);
  const spinAnimation = useKitAnimation(STATUS_ANIMATION.spin);

  React.useEffect(() => {
    if (!registerMirror || !unregisterMirror) return;
    registerMirror({ id: controlId, kind: "status", label: text, dot: variant === "dot" });
    return () => unregisterMirror(controlId);
  }, [controlId, text, variant, registerMirror, unregisterMirror]);

  // The row, laid out as the 2D pill lays it out: --gz-space-3 in at the sides, the lamp, --gz-space-2, then
  // the label; 4px above and below the row in the pill. The measured label decides how wide the row is.
  const padX = tokens.space["3"];
  const gap = tokens.space["2"];
  const block = measure(text, "status");
  const rowHeight = Math.max(STATUS.lamp, labelled ? block.height : 0);
  const faceWidth = variant === "pill" ? 2 * padX + STATUS.lamp + (labelled ? gap + block.width : 0) : labelled ? STATUS.lamp + gap + block.width : STATUS.lamp;
  const faceHeight = variant === "pill" ? rowHeight + 2 * STATUS.pillPadY : rowHeight;
  const lampCentre = { x: variant === "pill" ? padX + STATUS.lamp / 2 : STATUS.lamp / 2, y: faceHeight / 2 };

  // The lamp is a plane of its own, one glow wider each way: its glow and its pulse ring reach past the row,
  // as the 2D box-shadow and the ::after do.
  const lampPlane = STATUS.lamp + 2 * (glow?.blur ?? 0);
  const ringSide = STATUS_RING_SIDE;
  const lampBox = { x: lampCentre.x - lampPlane / 2, y: lampCentre.y - lampPlane / 2, width: lampPlane, height: lampPlane };
  const ringRect = { x: lampCentre.x - ringSide / 2, y: lampCentre.y - ringSide / 2, width: ringSide, height: ringSide };
  const spinRect = { x: lampCentre.x - STATUS.spin / 2, y: lampCentre.y - STATUS.spin / 2, width: STATUS.spin, height: STATUS.spin };
  const textBox = { x: lampCentre.x + STATUS.lamp / 2 + gap, y: (faceHeight - block.height) / 2, width: block.width, height: block.height };

  const paintLampPlane = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      paintStatusLamp(ctx, k, { x: lampPlane / 2, y: lampPlane / 2 }, STATUS.lamp, lamp.shape, {
        lamp: lampColour,
        stops,
        glow: glow ? { blur: glow.blur, alpha: glow.alpha } : null,
        flat: lamp.accent === "offline" ? colors.surfaceSunken : null,
        ring: { width: STATUS.lampRing, colour: colors.outline },
        corner: STATUS.squareCorner,
        turn: STATUS.diamondTurn,
      });
    },
    [lamp.shape, lampColour, lampPlane, glow, stops, colors.surfaceSunken, colors.outline],
  );
  const paintRingPlane = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      paintStatusRing(ctx, k, { x: ringSide / 2, y: ringSide / 2 }, ringSide, lamp.shape, { width: STATUS.pulseRing, colour: lampColour }, STATUS.squareCorner, STATUS.diamondTurn);
    },
    [lamp.shape, lampColour, ringSide],
  );
  const paintSpinPlane = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      paintStatusSpin(ctx, k, STATUS.spin, STATUS.spinRing, colors.outline);
    },
    [colors.outline],
  );

  // On a board the indicator stands centred on its box, in design px of the board.
  const placed = useSpatialPlacement(box, lift, position, px(1));

  return (
    <group position={placed.at} rotation={rotation} scale={scale} name={controlId} userData={{ spatialLabel: text }}>
      <SpatialSurface
        size={[faceWidth * px(1), faceHeight * px(1)]}
        tone="surface"
        material={material}
        // The pill of the rule: a raised block on its 3px wall, inside a 1.5px outline band; under glass a
        // strip of tinted glass with no border. The bare inline row and the dot carry nothing of their own.
        relief={variant === "pill" && !glass ? "raised" : "flat"}
        finish={variant === "pill" ? "plastic" : "none"}
        border={variant === "pill" ? tokens.border.thin : 0}
        band={variant === "pill" && !glass ? STATUS.pillBand : 0}
        depth={variant === "pill" ? STATUS.pillWall : 0}
        radius={variant === "pill" ? tokens.radius.full : 0}
        animate={false}
        selected={selected}
      >
        {labelled && <SpatialText variant="status" box={textBox}>{text}</SpatialText>}
        <LampPlanes
          lampBox={lampBox}
          ringBox={ringRect}
          spinBox={spinRect}
          plane={lampPlane}
          ring={ringSide}
          spin={STATUS.spin}
          paintLamp={paintLampPlane}
          paintRing={paintRingPlane}
          paintSpin={paintSpinPlane}
          ringAnimation={ringAnimation}
          spinAnimation={spinAnimation}
          pulsing={pulsing}
          pending={pending}
        />
      </SpatialSurface>
    </group>
  );
}

export { SpatialStatusIndicator };
```

npm: `import { SpatialStatusIndicator } from "@0xtrou/goozz-ui/spatial"` (after `npm install @0xtrou/goozz-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).
