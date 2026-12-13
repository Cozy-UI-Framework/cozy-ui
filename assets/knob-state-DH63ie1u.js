var e=`// The arithmetic of the kit's rotary knob (.gz-knob in components.css, drawn by src/components/ui/knob.tsx): where
// its value puts its arc, its ticks and its pointer, and what a drag and a wheel do to the value. The ring is read
// in the 100-unit box the 2D one is drawn in, the knob itself in design px. Dependency-free: pnpm test.
import { sliderStepped, type SpatialSliderKey } from "./control-state";

/** .gz-knob, as its rule and its component draw it. */
export const KNOB = {
  /** --knob-size: 86px; 68px small (.gz-knob--sm) and 108px large (.gz-knob--lg). */
  sizePx: 86,
  smallPx: 68,
  largePx: 108,
  /** The ring (.gz-knob__ring) in a viewBox of 100: a track 7 wide round the edge at 42, its ends round. */
  box: 100,
  ring: 42,
  stroke: 7,
  /** Ticks (.gz-knob__tick): 2 wide, from 46 out to 49. */
  tickFrom: 46,
  tickTo: 49,
  tickStroke: 2,
  /** The dial runs from 135 degrees round to the left of the top, clockwise, through the top, to 135 round to its right. */
  startDeg: -135,
  sweepDeg: 270,
  /** .gz-knob__cap: 64% of the knob, turned by the value; its pointer 6 by 15px, 6px down from its top. */
  capShare: 0.64,
  pointer: { top: 6, width: 6, height: 15 },
  /** A drag that crosses the whole range: 160px, and 360px with Shift held for a fine one. */
  dragPx: 160,
  fineDragPx: 360,
  /** The arc is not drawn at all below this share of the range, as the 2D knob leaves it out. */
  arcFrom: 0.002,
  /** .gz-knob__cap stands 5px on its wall (.gz-surface-wall), on a 3px band of outline (its box-shadow's 0 5px 0 var(--gz-border-thick) var(--gz-outline)); its dark lip is the bevel's flat 4px at 18%. */
  capWall: 5,
  capLip: 4,
  capLipAlpha: 0.18,
  /** .gz-knob__pointer: 1.5px of --gz-outline round the bar. */
  pointerStroke: 1.5,
  /** .gz-knob[data-error="true"] .gz-knob__dial: a ring 3px wide of --gz-danger at 42%. */
  errorRing: 3,
  errorAlpha: 0.42,
  /** .gz-knob__spinner: 20px, the colour of --gz-text. */
  spin: 20,
  /** .gz-knob__meta keeps 1px between the value and the label. */
  metaGap: 1,
} as const;

/** The animations its rules play, as they write them. */
export const KNOB_ANIMATION = {
  /** gz-shake: the dial shakes once while the knob is in error (.gz-knob[data-error="true"] .gz-knob__dial). */
  shake: "gz-shake 360ms var(--gz-motion-ease-out) 1",
  /** gz-spin: the spinner of a pending knob turns (.gz-knob__spinner is a .gz-spinner). */
  spin: "gz-spin 0.8s linear infinite",
} as const;

/** What its rules paint the knob with, as they write it; read by the kit's own reader (cssGradient), never retyped. */
export const KNOB_PAINT = {
  /** .gz-knob__cap background, its top layer: the catchlight over the satin dome and the surface. */
  catchlight: "radial-gradient(circle at 34% 26%, rgb(255 255 255 / 0.72) 0 18%, transparent 48%)",
} as const;

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

/** Where a value stands in its range: 0 to 1, held to those at either end (the 2D knob turns only a value it has snapped), and 0 for a range with no width. */
export function knobFraction(value: number, min: number, max: number): number {
  return max === min ? 0 : Math.min(1, Math.max(0, (value - min) / (max - min)));
}

/** Where the knob is turned for a value: degrees clockwise from the top, from -135 at min to 135 at max. */
export function knobAngle(value: number, min: number, max: number): number {
  return KNOB.startDeg + knobFraction(value, min, max) * KNOB.sweepDeg;
}

/** A value brought into its range and onto one of its steps (.gz-knob's clampSnap), with no more decimals than the step has. */
export function knobSnapped(value: number, min: number, max: number, step: number): number {
  const size = step > 0 ? step : 1;
  const decimals = String(step).includes(".") ? String(step).split(".")[1].length : 0;
  return Number(clamp(Math.round((clamp(value, min, max) - min) / size) * size + min, min, max).toFixed(decimals));
}

/**
 * The value after a drag: the knob turns by how far the pointer rose, not by where it is, so it can be dragged
 * past the dial's own size. \`risePx\` is up in design px; a drag of KNOB.dragPx crosses the whole range, and
 * KNOB.fineDragPx with Shift held. Not brought into the range: knobSnapped does that.
 */
export function knobDragValue(startValue: number, risePx: number, min: number, max: number, fine = false): number {
  return startValue + (risePx / (fine ? KNOB.fineDragPx : KNOB.dragPx)) * (max === min ? 1 : max - min);
}

/** The value one turn of a wheel gives: a step up when the wheel turns up (deltaY under 0), a step down otherwise. */
export function knobWheelValue(value: number, deltaY: number, step: number): number {
  return value + (deltaY < 0 ? 1 : -1) * step;
}

/** The value one key gives the knob, as the keys of a slider: arrows step, Page keys step ten, Home and End go to the ends. */
export function knobKeyValue(value: number, key: SpatialSliderKey, min: number, max: number, step: number): number {
  return sliderStepped(value, key, min, max, step);
}

/** The angles of \`count\` ticks spread over the dial, the first at the start and the last at the end. */
export function knobTickAngles(count: number): number[] {
  return Array.from({ length: Math.max(0, Math.floor(count)) }, (_, i) => KNOB.startDeg + (count > 1 ? (i / (count - 1)) * KNOB.sweepDeg : 0));
}

/** Whether a tick at \`deg\` is lit for a knob turned to \`angle\`: the ones the value has passed. */
export function knobTickLit(deg: number, angle: number): boolean {
  return deg <= angle + 0.5;
}

/**
 * The arc a value draws, in the degrees of the dial: nothing at all when the value has barely left its minimum,
 * as .gz-knob leaves the arc out under 0.2% of the range; otherwise from the start to where the value stands, and
 * never shorter than 0.01 degrees, so its round end shows where it starts.
 */
export function knobArc(value: number, min: number, max: number): { from: number; to: number } | null {
  const share = knobFraction(value, min, max);
  if (!(share > KNOB.arcFrom)) return null;
  return { from: KNOB.startDeg, to: KNOB.startDeg + Math.max(0.01, share * KNOB.sweepDeg) };
}

/** A point on a circle about (cx, cy): \`deg\` clockwise from the top, in a frame whose y runs down, as a canvas's does. */
export function knobPoint(cx: number, cy: number, radius: number, deg: number): { x: number; y: number } {
  const rad = ((deg - 90) * Math.PI) / 180;
  return { x: cx + radius * Math.cos(rad), y: cy + radius * Math.sin(rad) };
}
`;export{e as default};