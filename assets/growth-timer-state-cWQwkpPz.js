var e=`// The arithmetic of the kit's growth timer (.gz-timer in components.css, glass.css; drawn in 2D by
// src/components/ui/growth-timer.tsx): the ring's side by its size (--ring), its ring's stroke and radius in the 44 view
// of its <svg>, the bar's height, the chip's height, and the timer's own logic: how far it has got, the time it shows, the
// moment it is paused, and the one-time completion (the 2D \`track\` ref, as a pure step: a test runs it).
// Every number is the rule's; tests/spatial-growth-timer.test.mjs holds them to the stylesheet and the 2D source.

export type GrowthTimerSpatialVariant = "ring" | "bar" | "chip";
export type GrowthTimerSpatialSize = "sm" | "md" | "lg";

/** \`.gz-timer { --ring: 72px }\`, \`[data-size="sm"] { --ring: 56px }\`, \`[data-size="lg"] { --ring: 104px }\`. */
export const GROWTH_TIMER_RING: Record<GrowthTimerSpatialSize, number> = { sm: 56, md: 72, lg: 104 };
/** The ring's <svg>: a 44 view, the circle of r 18 (pathLength 100), stroke 5, turned -90 degrees (it starts at the top). */
export const GROWTH_TIMER_SVG = { view: 44, radius: 18, stroke: 5, pathLength: 100 } as const;
/** The paused arc's dash: \`stroke-dasharray: 4 3.2\`. */
export const GROWTH_TIMER_PAUSED_DASH: [number, number] = [4, 3.2];
/** The centre text: the time at calc(var(--ring) * 0.2), the ready word the same; the icon at 0.26 of the ring; the centre inset 14%. */
export const GROWTH_TIMER_DIAL = { timeShare: 0.2, iconShare: 0.26, insetShare: 0.14, timeWeight: 800, timeLineHeight: 1.1 } as const;
/** \`.gz-timer__bar\`: height 14px, 10px on sm, 20px on lg. \`.gz-timer__label\` font-size --gz-font-size-sm, weight 800. */
export const GROWTH_TIMER_BAR: Record<GrowthTimerSpatialSize, number> = { sm: 10, md: 14, lg: 20 };
/** \`.gz-timer[data-variant="chip"]\`: min-height 36px, 30px on sm, 44px on lg; padding 3px 10px 3px 8px; gap 8px. */
export const GROWTH_TIMER_CHIP: Record<GrowthTimerSpatialSize, number> = { sm: 30, md: 36, lg: 44 };
export const GROWTH_TIMER_CHIP_PAD = { top: 3, right: 10, bottom: 3, left: 8, gap: 8 } as const;
/** The chip's mini ring: 22px, 28px on lg. The icon 22px. The head gap 8px. The column gap 6px. */
export const GROWTH_TIMER_MINI: Record<GrowthTimerSpatialSize, number> = { sm: 22, md: 22, lg: 28 };
export const GROWTH_TIMER_GAP = { column: 6, head: 8, icon: 22 } as const;

/** The track and the arcs of the ring, as the rule's words: the track is --gz-text at 14%, the arc --gz-success, done --gz-reward. */
export const GROWTH_TIMER_RULE = {
  trackWords: "color-mix(in srgb, var(--gz-text) 14%, transparent)",
  arcWords: "var(--gz-success)",
  doneWords: "var(--gz-reward)",
  pausedTime: 0.75,
} as const;

/** The ring's progress: 0 at the start, 1 at the end (clamped), and done at 1 (a timer past its end is done). */
export const timerProgress = (startedAt: number, endsAt: number, now: number): number => {
  const total = Math.max(1, endsAt - startedAt);
  return Math.max(0, Math.min(1, (now - startedAt) / total));
};

/** The time left, never below 0. */
export const timerLeft = (endsAt: number, now: number): number => Math.max(0, endsAt - now);

/** The clock reads "Ready!" once nothing is left (the 2D \`done\`). */
export const timerDone = (endsAt: number, now: number): boolean => endsAt - now <= 0;

/** The moment the display freezes at: the time it was paused, else the live clock (the 2D \`now\`). */
export const timerNow = (paused: boolean, pausedAt: number | null, live: number): number => (paused && pausedAt != null ? pausedAt : live);

/** The spoken name: "Rice paddy: 4:32 left", "Rice paddy: 4:32 left, paused", "Rice paddy: Ready!" (the 2D group name, copied). */
export function timerSpoken(name: string | undefined, left: { done: boolean; time: string; paused: boolean; ready: string; timeLeft: string; pausedText: string }): string {
  const spoken = left.done ? left.ready : (left.paused ? left.pausedText : left.timeLeft).replace("{time}", left.time);
  return \`\${name ? \`\${name}: \` : ""}\${spoken}\`;
}

/** The one-time completion, a step of the 2D \`track\` ref: the state is kept per end time, and onComplete fires once, only when the timer
 * was still running when it was first shown. \`wasDone\` is whether it was over at the first look. Returns the next state and whether to fire. */
export type CompletionTrack = { key: number; wasDone: boolean; fired: boolean };
export function stepCompletion(track: CompletionTrack | null, endsAt: number, done: boolean): { track: CompletionTrack; fire: boolean } {
  const current = !track || track.key !== endsAt ? { key: endsAt, wasDone: done, fired: false } : track;
  if (done && !current.wasDone && !current.fired) return { track: { ...current, fired: true }, fire: true };
  return { track: current, fire: false };
}

/** The ring's size in design px for a size, and the chip's height. */
export const growthTimerRingPx = (size: GrowthTimerSpatialSize): number => GROWTH_TIMER_RING[size];
export const growthTimerChipPx = (size: GrowthTimerSpatialSize): number => GROWTH_TIMER_CHIP[size];

/** The fill of a bar as a percentage text (the 2D \`width\`): done is full. */
export const barFraction = (progress: number, done: boolean): number => (done ? 1 : progress);
`;export{e as default};