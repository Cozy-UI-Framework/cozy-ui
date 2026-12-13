var e=`// The victory banner of a game moment (.gz-banner and .gz-confetti in components.css, drawn in 2D by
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
  /** A slot under the letters, usually a card. It pops in 0.45 s after \`at\`. */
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
`;export{e as default};