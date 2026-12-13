var e=`// The rule words and arithmetic of the speed lines and the screen flash (.gz-speed-lines and .gz-flash in
// components.css 336-339, drawn in 2D by src/components/ui/speed-lines.tsx and screen-flash.tsx). The line geometry
// and the flash timing are copies of src/lib/particles.ts and src/lib/moments.ts (held to them by the tests).
// Dependency-free apart from ./moment-state, which is itself dependency-free: the tests run without node_modules.

import { flashOpacity } from "./moment-state";

/** .gz-speed-lines colour: the lines are drawn in the surface top colour at 55%, fully transparent elsewhere. */
export const SPEED_LINES_COLOR = "color-mix(in srgb, var(--gz-surface-top) 55%, transparent)";

/** .gz-flash background, by its tone: \`.gz-flash\` (surface) and \`.gz-flash[data-tone="reward"]\`. */
export const FLASH_COLOR = {
  surface: "color-mix(in srgb, var(--gz-surface-top) 55%, white)",
  reward: "color-mix(in srgb, var(--gz-reward) 45%, white)",
} as const;

/** The 2D component's own defaults: 64 radial lines or 26 streaks, the flash 0.1 s either side, peak 0.85. */
export const SPEED_LINES_DEFAULT = { radial: 64, streak: 26 } as const;
export const FLASH_DEFAULT: { width: number; peak: number } = { width: 0.1, peak: 0.85 };

/** The 2D speed lines draw in a 100 by 100 box stretched over their parent (viewBox 0 0 100 100, none). */
export const SPEED_LINES_VIEW = 100;

/**
 * The lines are repainted this many times a second, not at every frame of a live clock: a full-frame texture is
 * made again on each change. The same time gives the same lines (the time is rounded down to a step).
 */
export const SPEED_LINES_FPS = 30;

/**
 * An immersive session (WebXR) halves the flash's peak: a full-eye flash at the 2D peak is too strong to look at
 * for a moment. The 2D page has no session, so this is the 3D decision.
 */
export const FLASH_IMMERSIVE_SHARE = 0.5;

export type RadialLine = { angle: number; inner: number; halfWidth: number };
export type StreakLine = { x: number; y: number; length: number; thickness: number };

/** A hash of an index to [0, 1): the same index always gives the same value. Copy of particles.ts. */
export function hash01(i: number, salt = 0): number {
  return ((Math.imul(i + 1 + salt * 977, 2654435761) >>> 0) % 1000) / 1000;
}

/** Lines fanning out from the centre. Copy of speedLinesRadial in src/lib/particles.ts. */
export function speedLinesRadial(count: number, t: number, speed = 1): RadialLine[] {
  const lines: RadialLine[] = [];
  for (let i = 0; i < count; i++) {
    const r = hash01(i);
    lines.push({
      angle: (i / count) * 2 * Math.PI + r * 0.05,
      inner: 0.28 + 0.12 * ((((r * 13 + t * 9 * speed) % 1) + 1) % 1),
      halfWidth: 0.012 + r * 0.02,
    });
  }
  return lines;
}

/** Horizontal streaks that move right to left. Copy of speedLinesStreak in src/lib/particles.ts. */
export function speedLinesStreak(count: number, t: number, speed = 1): StreakLine[] {
  const lines: StreakLine[] = [];
  for (let i = 0; i < count; i++) {
    const r = hash01(i);
    const length = 0.2 + r * 0.4;
    const travel = (((r * 5 + t * 3.5 * speed) % 1.6) + 1.6) % 1.6;
    lines.push({
      x: 1 - (travel - length) - length,
      y: hash01(i, 3),
      length,
      thickness: 0.007 + r * 0.021,
    });
  }
  return lines;
}

/** The time the lines are drawn at: the moment's time since it started, rounded down to a repaint step. */
export function speedLinesTime(t: number, at: number): number {
  return Math.floor((t - at) * SPEED_LINES_FPS) / SPEED_LINES_FPS;
}

/** The flash's peak: the 2D peak, halved in an immersive session. */
export function flashPeak(peak: number, immersive: boolean): number {
  return immersive ? peak * FLASH_IMMERSIVE_SHARE : peak;
}

/** The flash's opacity at \`t\`, as the 2D flashOpacity draws it, with the immersive peak. */
export function flashAlpha(t: number, at: number | readonly number[], { width = FLASH_DEFAULT.width, peak = FLASH_DEFAULT.peak, immersive = false } = {}): number {
  return flashOpacity(t, at, { width, peak: flashPeak(peak, immersive) });
}

export { flashOpacity };
`;export{e as default};