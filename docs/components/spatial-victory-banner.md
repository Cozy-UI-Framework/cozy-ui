# Spatial Victory Banner

3D victory banner, the .gz-banner of the kit: each letter of the text is display text, popping in one after another from `at` (0.06 s apart by default), rising, tilting and bobbing as the letter motion says, alternating the surface and reward faces. Behind them a burst of 90 outlined paper bits (the kit's confetti) launches from the bottom corners, flies up and falls off the view. Its children sit in a slot under the letters, popping in 0.45 s after `at`. It is drawn on a moment layer in front of the camera, and under a SpatialClock it is a pure function of the clock.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/spatial-victory-banner/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/spatial-victory-banner`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
import { SpatialClock, SpatialProvider, SpatialVictoryBanner } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0, 0.3, 1.9], fov: 38 }}>
    <SpatialClock time={t}>
      <SpatialVictoryBanner text="LEVEL UP!" scale={0.55} />
    </SpatialClock>
  </Canvas>
</SpatialProvider>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| text | `string` | `"WIN!"` | The word or phrase, one letter at a time. Spaces keep their place but do not bounce. |
| at | `number` | `0` | Clock time in seconds the letters start. |
| stagger | `number` | `0.06` | Seconds between one letter starting and the next. |
| confetti | `boolean \| number` | `true` | true bursts 90 bits; a number sets the count; false shows no confetti. |
| children | `ReactNode` | – | A slot under the letters, usually a card. It pops in 0.45 s after `at`. |
| scale | `number` | `1` | Multiplies the size unit u: about 0.55 for a longer phrase such as LEVEL UP!. |
| material | `"plastic" \| "glass"` | `inherits data-material` | Override surface material. The banner is the same under both. |
| id | `string` | – | The name of the piece in the scene. |

Carried from `.gz-banner*`: the letters at 19u of font with 0.5u between them, a space 6u wide, the letters' rise (0.9 em), bob (0.04 em), scale and rotation of letterState, alternating the surface and reward faces, and the slot's pop at 0.45 s.

The confetti is the 2D burst: 90 bits from the bottom corners (or the count you give), each the 2D bit's size, outline (1px or 0.15u) and corner radius, in the six palette colours, falling by the 2D launch values. The confetti is one canvas, repainted 30 times a second with the time rounded to that step (a full-view texture is made again on each change). Its unit is 1cqw at least, as the 2D's max(scale, 1).

The slot is centred 3u under the letters: its size is its own, so a child taller than its own height can touch the letters. Give such a child its own position, and the letters are not moved up to make room for it.

A live banner is a status on the mirror, with its text as the note, as the 2D one is a status region while it is not drawn in a GoozzFrame. Under reduced motion the letters show settled and the confetti at rest.

### Example

```tsx
import * as React from "react";
import { SpatialBadge, SpatialClock, SpatialSlider, SpatialVictoryBanner } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

/** The slider counts hundredths of a second: 0 to 4 s. */
const HUNDREDTHS = 400;

export default function SpatialVictoryBannerDemo() {
  const [time, setTime] = React.useState(0.5);
  return (
    <SpatialDemoFrame
      status={`The victory banner at ${time.toFixed(2)} s: the letters rise and pop one by one, and the confetti flies up from the bottom corners.`}
      camera={{ position: [0.05, 0.3, 1.9], fov: 38 }}
      target={[0, 0.2, 0]}
      orbit={{ minDistance: 0.7, maxDistance: 4.8 }}
    >
      <GoozzConsole />
      <SpatialSlider id="demo-victory-time" label="Time" value={Math.round(time * 100)} min={0} max={HUNDREDTHS} step={1} onValueChange={(value) => setTime(value / 100)} width={1} position={[0, 0.62, 0.02]} />
      <SpatialClock time={time}>
        <SpatialVictoryBanner text="LEVEL UP!" scale={0.55}>
          <SpatialBadge label="+120 XP" variant="reward" />
        </SpatialVictoryBanner>
      </SpatialClock>
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-victory-banner.tsx)

```tsx
// The victory banner of a game moment (.gz-banner and .gz-confetti in components.css, drawn in 2D by
// src/components/ui/victory-banner.tsx): big letters that rise, pop and bob in one after another, alternating surface
// and reward faces, a burst of outlined confetti behind them, and a slot under the letters for a card. The letters are
// SpatialDisplayText, the motion is letterState (moment-state.ts), the confetti is one canvas repainted 30 times a second
// from the clock. It is drawn on a moment layer in front of the camera; used alone it stands its own.
import * as React from "react";
import * as THREE from "three";
import { cssColorText } from "../css";
import { CONFETTI_COLOURS, CONFETTI_COUNT, CONFETTI_FPS, confettiBits, type ConfettiBit } from "../confetti-state";
import { paintConfetti } from "../confetti-paint";
import { letterState } from "../moment-state";
import { pop } from "../timing";
import type { GoozzSpatialMaterial } from "../material";
import { useInSpatialMomentLayer, useSpatialMoment, useSpatialMomentFrame, SpatialMomentLayer } from "../moment";
import { useSpatialNote } from "../input";
import { SPATIAL_PLANE_GAP } from "../surface";
import { SpatialPaint } from "../paint-plane";
import { useSpatialMeasure } from "../text";
import { useGoozzSpatialTheme } from "../theme";
import { SpatialDisplayText } from "./spatial-display-text";

export type SpatialVictoryBannerProps = {
  /** The word or phrase, one letter at a time. Default "WIN!". Spaces keep their place but do not bounce. */
  text?: string;
  /** Clock time in seconds the letters start. Default 0. */
  at?: number;
  /** Seconds between one letter starting and the next. Default 0.06. */
  stagger?: number;
  /** true bursts 90 bits; a number sets the count; false shows no confetti. Default true. */
  confetti?: boolean | number;
  /** A slot under the letters, usually a card. It pops in 0.45 s after `at`. */
  children?: React.ReactNode;
  /** Multiplies the size unit u. Use about 0.55 for a longer phrase such as "LEVEL UP!". Default 1. */
  scale?: number;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
  /** The name of the piece in the scene. */
  id?: string;
};

/** The 2D confetti's launch: both top corners. */
const CONFETTI_ORIGIN = "corners" as const;
/** .gz-banner__letter and __text: 19u of font. */
const LETTER_U = 19;
/** .gz-banner__space: 6u wide. */
const SPACE_U = 6;
/** .gz-banner__letters gap 0.5u; .gz-banner__inner gap 3u (the slot's distance below the letters). */
const LETTER_GAP_U = 0.5;
const SLOT_GAP_U = 3;
/** The 2D default rest of the banner (1.5 s) and of its confetti (1.2 s). */
const BANNER_REST = 1.5;
const CONFETTI_REST = 1.2;

function VictoryPiece({ text = "WIN!", at = 0, stagger = 0.06, confetti = true, children, scale = 1, t, reduced, material, id }: Omit<SpatialVictoryBannerProps, "at" | "stagger"> & { at?: number; stagger?: number; t: number; reduced: boolean }) {
  const frame = useSpatialMomentFrame();
  const { read } = useGoozzSpatialTheme(material);
  const measure = useSpatialMeasure();
  useSpatialNote(id ?? "victory-banner", "status", text);
  const u = frame.u * scale;
  const unit = frame.unit;
  const W = frame.width;
  const H = frame.height;
  const letters = Array.from(text);
  const fontU = LETTER_U * u;

  const boxes = letters.map((ch) => (ch === " " ? { width: SPACE_U * u, height: 0 } : measure(ch, { size: fontU, weight: 900, lineHeight: 0.95 })));
  const gap = LETTER_GAP_U * u;
  const rowW = boxes.reduce((sum, b) => sum + b.width, 0) + gap * Math.max(0, letters.length - 1);
  let x = -rowW / 2;
  const centres = boxes.map((b) => {
    const c = x + b.width / 2;
    x += b.width + gap;
    return c;
  });

  // The confetti: one canvas, repainted at the step rate; its unit is 1cqw at least, as the 2D's max(scale, 1).
  const count = confetti === false ? 0 : typeof confetti === "number" ? confetti : CONFETTI_COUNT;
  const bits: ConfettiBit[] = React.useMemo(() => confettiBits(count, CONFETTI_ORIGIN), [count]);
  const since = reduced ? CONFETTI_REST : t - at;
  const step = Math.floor(since * CONFETTI_FPS) / CONFETTI_FPS;
  const confettiU = frame.u * Math.max(scale, 1);
  const colours = CONFETTI_COLOURS.map((c) => cssColorText(c, read) ?? c);
  const outline = cssColorText("var(--gz-outline)", read) ?? "var(--gz-outline)";
  const paint = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => paintConfetti(ctx, k, W, H, confettiU, bits, step, CONFETTI_ORIGIN, colours, outline),
    // The colours are read once per theme; the paint runs when the burst's step or the box changes.
    [W, H, confettiU, bits, step, outline, colours.join("|")],
  );

  const slotScale = pop(t, at + 0.45, 0.45);
  const slotY = -(boxes.reduce((m, b) => Math.max(m, b.height), 0) / 2 + SLOT_GAP_U * u);

  return (
    <group name={id}>
      {count > 0 && since >= 0 && <SpatialPaint size={{ width: W, height: H }} unit={unit} paint={paint} />}
      {letters.map((ch, i) => {
        if (ch === " ") return null;
        const s = letterState(t, at, i, letters.length, { stagger });
        // translate: 0 calc((rise * 0.9 + bob * 0.04) * 1em): down in the sheet, so negative y in the scene.
        const dropPx = (s.rise * 0.9 + s.bob * 0.04) * fontU;
        return (
          <SpatialDisplayText
            key={i}
            fontSize={fontU}
            tone={i % 2 ? "reward" : "surface"}
            scale={s.scale}
            rotation={[0, 0, -THREE.MathUtils.degToRad(s.rotate)]}
            position={[centres[i] * unit, -dropPx * unit, SPATIAL_PLANE_GAP * 2]}
            material={material}
          >
            {ch}
          </SpatialDisplayText>
        );
      })}
      {children && (
        <group position={[0, slotY * unit, SPATIAL_PLANE_GAP * 2]} scale={slotScale}>
          {children}
        </group>
      )}
    </group>
  );
}

function SpatialVictoryBanner({ text = "WIN!", at = 0, stagger = 0.06, confetti = true, children, scale = 1, material, id }: SpatialVictoryBannerProps) {
  const moment = useSpatialMoment({ at, rest: BANNER_REST });
  const inLayer = useInSpatialMomentLayer();
  const piece = <VictoryPiece text={text} at={at} stagger={stagger} confetti={confetti} scale={scale} t={moment.t} reduced={moment.reduced} material={material} id={id}>{children}</VictoryPiece>;
  return inLayer ? piece : <SpatialMomentLayer material={material}>{piece}</SpatialMomentLayer>;
}

export { SpatialVictoryBanner };
```

npm: `import { SpatialVictoryBanner } from "@0xtrou/goozz-ui/spatial"` (after `npm install @0xtrou/goozz-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).
