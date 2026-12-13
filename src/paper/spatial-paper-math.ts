// Pure helpers of SpatialPaper (no three, no DOM): the tests import them without node_modules.
import type { PaperMotion } from "./types";

/** How a piece is drawn in: "cartoon" (on twos, with a squash on landing), "draw" (smooth), "none" (appears at once). */
export type PaperStyle = PaperMotion;

/** squash & stretch as the last stroke lands (same curve as pp-land in goozz-paper.css): [scaleX, scaleY] at time t (0..1) */
const LAND: [number, number, number][] = [
  [0.8, 1, 1],
  [0.85, 1.03, 0.955],
  [0.91, 0.985, 1.025],
  [0.96, 1.006, 0.995],
  [1, 1, 1],
];

export function land(t: number): [number, number] {
  if (t <= 0.8 || t >= 1) return [1, 1];
  for (let i = 1; i < LAND.length; i++) {
    if (t <= LAND[i][0]) {
      const [a, x0, y0] = LAND[i - 1];
      const [b, x1, y1] = LAND[i];
      const f = (t - a) / (b - a);
      return [x0 + (x1 - x0) * f, y0 + (y1 - y0) * f];
    }
  }
  return [1, 1];
}

/** the outline pencil: --gz-outline taken 45% toward a deep plum, as dark as the plastic outline (sRGB 0..255) */
export function lineColor(outline: [number, number, number] | null): [number, number, number] {
  if (!outline) return [0, 0, 0];
  const toward = (v: number, target: number): number => v + (target - v) * 0.45;
  return [toward(outline[0], 40), toward(outline[1], 12), toward(outline[2], 24)];
}

function isStyle(v: unknown): v is PaperStyle {
  return v === "cartoon" || v === "draw" || v === "none";
}

/** The motion of one piece: reduced motion wins, then the piece's own userData.ppMotion, then the prop (true = cartoon). */
export function resolveStyle(motion: boolean | string | undefined, reduced: boolean, own?: string): PaperStyle {
  if (reduced) return "none";
  if (isStyle(own)) return own;
  if (motion === true) return "cartoon";
  if (isStyle(motion)) return motion;
  return "none";
}

/** When a piece starts drawing. A piece that appears after its component has finished drawing (Spatial adds the check mark when
 *  a checkbox is ticked, swaps a material on hover or press) is shown at once: it does not draw in again on its own.
 *  rootDoneAt: when the component's first drawing ends (undefined before it starts); scheduled: the start the stagger gives. */
export function pieceStart(rootDoneAt: number | undefined, now: number, scheduled: number): number {
  return rootDoneAt !== undefined && now >= rootDoneAt ? -1e9 : scheduled;
}
