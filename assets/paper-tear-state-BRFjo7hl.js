var e=`// The rule words of the paper tear's torn rim (.gz-paper-tear__shadow, __rim and __fibre in components.css, drawn in 2D by
// src/components/ui/paper-tear.tsx) and the arithmetic of the sheet that is torn away in Goozz Spatial. Widths are px of
// the rule (\`calc(var(--gz-space-2) * 2.25)\` is 18). Dependency-free: pnpm test runs without node_modules.

import { tearEdge, tearProgress, type TearDirection } from "./cam";

/** The sheet itself: the paper the tear rips. */
export const TEAR_SHEET = "var(--gz-surface)";
/** \`.gz-paper-tear__shadow\`, \`__rim\` and \`__fibre\`: stroke colour and width in px, and the fibre's dash. */
export const TEAR_EDGE = {
  shadow: { color: "color-mix(in srgb, var(--gz-outline) 28%, transparent)", width: 18 },
  rim: { color: "var(--gz-surface-top)", width: 14 },
  fibre: { color: "color-mix(in srgb, var(--gz-text) 38%, var(--gz-surface-top))", width: 2, dash: [3, 5] },
} as const;
/** The shadow stands this far (% of the sheet, along the travel) toward the paper that is still there. */
export const TEAR_SHADOW_OFFSET = 0.8;

export const TEAR_DEFAULT = { duration: 0.6, seed: 5, direction: "right", size: [1.6, 0.9] } as const;

const NONE: [number, number][] = [];

export type TearSheet = {
  /** 0 before the tear, 1 after. */
  progress: number;
  /** Whether the sheet is whole, tearing, or gone. */
  phase: "whole" | "tearing" | "gone";
  /** The ragged line and its shadow, in % of the sheet (empty unless tearing). */
  edge: [number, number][];
  shadow: [number, number][];
};

/** What the sheet looks like at clock time \`t\` for a tear that starts at \`at\` and takes \`duration\`. */
export function tearSheet(t: number, { at = 0, duration = TEAR_DEFAULT.duration, progress, seed = TEAR_DEFAULT.seed, direction = TEAR_DEFAULT.direction }: { at?: number; duration?: number; progress?: number; seed?: number; direction?: TearDirection } = {}): TearSheet {
  const p = progress ?? tearProgress(t, at, duration);
  const clamped = Math.min(1, Math.max(0, p));
  const phase = clamped <= 0 ? "whole" : clamped >= 1 ? "gone" : "tearing";
  if (phase !== "tearing") return { progress: clamped, phase, edge: NONE, shadow: NONE };
  const edge = tearEdge(clamped, { seed, direction });
  return { progress: clamped, phase, edge, shadow: tearEdge(clamped, { seed, direction, offset: TEAR_SHADOW_OFFSET }) };
}
`;export{e as default};