var e=`// The arithmetic of the kit's progress bar (.gz-progress in components.css, drawn by src/components/ui/progress.tsx):
// how far its fill stands, how wide it is while something is pending, and the lengths and the animations its rule
// and its keyframes are read in. Dependency-free: pnpm test.

/** --fill of .gz-progress__fill: --gz-reward, and the tone classes that take its place. An error is danger. */
export type ProgressTone = "reward" | "success" | "primary" | "danger" | "info";

/** .gz-progress, as its rule and its component draw it. */
export const PROGRESS = {
  /** 22px tall, inside a thick border; 14px (.gz-progress--sm) inside a thin one. */
  height: 22,
  smallHeight: 14,
  /** A bar on its own is as wide as the kit's own demos give one: the full width of a max-w-sm block. */
  width: 384,
  /** .gz-progress[data-error]: a ring 3px wide of --gz-danger at 24%, round the outside of the border. */
  errorRing: 3,
  errorAlpha: 0.24,
  /** The stripes (repeating-linear-gradient(-45deg)): 8px clear, then 8px of white at 18%. One tile of them is 22.63px square: two periods across the diagonal of a square. */
  stripe: { clear: 8, band: 8, alpha: 0.18, angle: -45, tile: 22.63 },
  /** .gz-progress[data-pending] .gz-progress__fill: 45% of the track's width. */
  pendingShare: 0.45,
} as const;

/**
 * What .gz-progress__fill paints itself with, as its rule writes it: the gloss, the top layer of its background,
 * and in plastic the edge it throws before it (box-shadow); under Liquid Glass an inner light along its top edge
 * stands in its place (GLASS_RUN_LIGHT, paint.ts). Read by cssGradient and cssOuterShadows, never retyped.
 */
export const PROGRESS_PAINT = {
  gloss: "linear-gradient(180deg, rgb(255 255 255 / 0.55) 0 22%, rgb(255 255 255 / 0.12) 40%, transparent 60%, rgb(0 0 0 / 0.16) 100%)",
  edge: "2px 0 0 var(--gz-outline)",
} as const;

/** The animations the fill plays, as its rules write them. */
export const PROGRESS_ANIMATION = {
  /** gz-stripes: the stripe layer slides one tile (22.63px) to the right, over and over. */
  stripes: "gz-stripes 900ms linear infinite",
  /** The same, faster, while something is pending. */
  stripesPending: "gz-stripes 700ms linear infinite",
  /** gz-indeterminate: the fill's own width being 45% of the track, it crosses from 110% of itself out on the left to 240% on the right. */
  indeterminate: "gz-indeterminate 1.4s var(--gz-motion-ease-out) infinite",
  /** gz-glint: the fill brightens to 1.18 and back. */
  glint: "gz-glint 1.4s ease-in-out infinite",
} as const;

/** The \`animation:\` of the fill for a state, as its three rules cascade: the stripes always, and what the state adds. */
export function progressAnimations(pending: boolean, complete: boolean): string[] {
  return [pending ? PROGRESS_ANIMATION.stripesPending : PROGRESS_ANIMATION.stripes, ...(pending ? [PROGRESS_ANIMATION.indeterminate] : complete ? [PROGRESS_ANIMATION.glint] : [])];
}

export type ProgressState = {
  /** How much of its range the value fills, held to 0..1; 0 for a range with no width. */
  fraction: number;
  /** data-complete: full, and nothing pending. */
  complete: boolean;
  pending: boolean;
  /** How wide the fill is, as a share of the track inside its border: all of it, or 45% while pending. */
  fill: number;
  /**
   * Where the fill has moved from the left inner edge of the track, as a share of that width (the rule's
   * translateX): 0 while pending, where the animation translates it instead of the transform, and for a range
   * the value cannot be scaled by, whose translateX() the browser reads as invalid and leaves out.
   */
  shift: number;
  /** --fill: the tone asked for, or danger while in error. */
  tone: ProgressTone;
  /** What the fill reads as to assistive technology: the value brought into its range, or nothing while pending. */
  now: number | null;
  /** The animations on the fill, in the order the rule lists them. */
  animations: string[];
};

/** Everything the bar draws itself from, for a value, read as the 2D component reads it. */
export function progressState(value: number | null | undefined, max = 100, pending = false, error = false, tone: ProgressTone = "reward"): ProgressState {
  const known = typeof value === "number" && Number.isFinite(value);
  const scaled = known && Number.isFinite(max) && max !== 0 ? (value as number) / max : NaN;
  // The bar is drawn by the value as it was given, over the range as it was given; it is the value assistive
  // technology reads that is brought into the range.
  const fraction = Number.isFinite(scaled) ? Math.min(1, Math.max(0, scaled)) : 0;
  const complete = !pending && fraction >= 1;
  return {
    fraction,
    complete,
    pending,
    fill: pending ? PROGRESS.pendingShare : 1,
    // translateX(-(100% - pct)): the fill is a whole track wide, stood as far left as it is empty.
    shift: pending || !Number.isFinite(scaled) ? 0 : fraction - 1,
    tone: error ? "danger" : tone,
    now: pending || !known ? null : Math.min(max, Math.max(0, value as number)),
    animations: progressAnimations(pending, complete),
  };
}
`;export{e as default};