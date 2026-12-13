var e=`// Easing for Goozz Spatial motion: CSS cubic-bezier() solved the way the browser solves it.
// Dependency-free: the PR workflow runs the tests without node_modules.
import type { Bezier } from "./units";

const sample = (a: number, b: number, t: number) => 3 * (1 - t) * (1 - t) * t * a + 3 * (1 - t) * t * t * b + t * t * t;
const derivative = (a: number, b: number, t: number) =>
  3 * (1 - t) * (1 - t) * a + 6 * (1 - t) * t * (b - a) + 3 * t * t * (1 - b);

/**
 * The CSS keyword easings, as the CSS Easing Functions specification defines them. The kit times many of its
 * rules with ease-in, ease-out, ease-in-out and linear beside its own --gz-motion-ease-* tokens: a rule that
 * says \`ease-out\` plays the keyword's curve, which is not the curve of the kit's --gz-motion-ease-out.
 */
export const SPATIAL_EASINGS: Record<string, Bezier> = {
  linear: [0, 0, 1, 1],
  ease: [0.25, 0.1, 0.25, 1],
  "ease-in": [0.42, 0, 1, 1],
  "ease-out": [0, 0, 0.58, 1],
  "ease-in-out": [0.42, 0, 0.58, 1],
};

/**
 * Progress at time fraction \`x\` (0..1) of a CSS cubic-bezier() whose two control points are \`bezier\`.
 * The result may leave 0..1 on purpose: ease-bounce overshoots past the target and settles back.
 */
export function solveBezier(x: number, bezier: Bezier): number {
  const [x1, y1, x2, y2] = bezier;
  const time = Math.min(1, Math.max(0, x));
  if (time <= 0) return 0;
  if (time >= 1) return 1;

  // Newton-Raphson on x(t) = time, which converges in a few steps for smooth curves.
  let t = time;
  for (let i = 0; i < 10; i++) {
    const dx = sample(x1, x2, t) - time;
    if (Math.abs(dx) < 1e-9) return sample(y1, y2, t);
    const slope = derivative(x1, x2, t);
    if (Math.abs(slope) < 1e-6) break;
    t -= dx / slope;
  }

  // Near a flat spot (x1 = x2 = 1, or the ends of every curve) the slope is too small for Newton to be exact:
  // fall back to bisection, which halves the interval 52 times whatever the slope is.
  let lo = 0;
  let hi = 1;
  t = time;
  for (let i = 0; i < 52; i++) {
    if (sample(x1, x2, t) < time) lo = t;
    else hi = t;
    t = (lo + hi) / 2;
  }
  return sample(y1, y2, t);
}

/** Eased progress for a tween that has run \`elapsedMs\` of \`durationMs\`. Jumps to the end when duration is 0. */
export function easeProgress(elapsedMs: number, durationMs: number, bezier: Bezier): number {
  if (durationMs <= 0) return 1;
  return solveBezier(elapsedMs / durationMs, bezier);
}
`;export{e as default};