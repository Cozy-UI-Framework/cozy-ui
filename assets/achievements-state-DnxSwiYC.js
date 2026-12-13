var e=`// The arithmetic of the kit's achievements (.gz-ach in components.css, glass.css; drawn in 2D by
// src/components/ui/achievements.tsx): what is unlocked, the points, the filter, the progress fraction of a locked badge,
// the words of a badge's state and its details line, and the 2D strings. The 2D pure parts are copied and held to the 2D
// source by tests/spatial-achievements.test.mjs.

export type AchievementsSpatialFilter = "all" | "unlocked" | "locked";

export type AchievementsSpatialLabels = {
  grid: string;
  unlocked: string;
  points: string;
  all: string;
  filterUnlocked: string;
  filterLocked: string;
  filter: string;
  hiddenName: string;
  hiddenDescription: string;
  unlockedOn: string;
  locked: string;
  progress: string;
  empty: string;
  pts: string;
  hint: string;
};

/** The built-in English strings, as the 2D file gives them. */
export const ACHIEVEMENTS_LABELS: AchievementsSpatialLabels = {
  grid: "Achievements", unlocked: "{unlocked} of {total} unlocked", points: "{points} points", all: "All", filterUnlocked: "Unlocked", filterLocked: "Locked",
  filter: "Show", hiddenName: "???", hiddenDescription: "Keep playing to find out.", unlockedOn: "Unlocked {date}", locked: "Locked",
  progress: "{current} / {target}", empty: "Nothing here yet.", pts: "{points} pts", hint: "Select a badge for details.",
};

/** The 2D \`fill\`, copied: replaces \`{name}\` by the value given for it. */
export const fill = (text: string, vars: Record<string, string | number>): string =>
  text.replace(/\\{(\\w+)\\}/g, (m, k) => (k in vars ? String(vars[k]) : m));

/** Whether a badge is unlocked: it has an unlock time (the 2D \`isUnlocked\`, copied). */
export const isUnlocked = (a: { unlockedAt?: number }): boolean => a.unlockedAt != null;

/** The badges the filter shows, in their order (the 2D \`shown\`, copied). */
export function shownBy<A extends { unlockedAt?: number }>(achievements: A[], filter: AchievementsSpatialFilter): A[] {
  return achievements.filter((a) => (filter === "all" ? true : filter === "unlocked" ? isUnlocked(a) : !isUnlocked(a)));
}

/** The points of the unlocked badges, and the total of all of them (the 2D header's sums, copied). */
export function pointsOf(achievements: { unlockedAt?: number; points?: number }[]): { points: number; total: number } {
  const points = achievements.filter(isUnlocked).reduce((s, a) => s + (a.points ?? 0), 0);
  const total = achievements.reduce((s, a) => s + (a.points ?? 0), 0);
  return { points, total };
}

/** The fraction a locked badge's progress bar fills, 0 to 1 (the 2D \`f\`, copied). */
export function progressFraction(progress: { current: number; target: number } | undefined): number {
  return progress && progress.target > 0 ? Math.max(0, Math.min(1, progress.current / progress.target)) : 0;
}

/** The words of a badge's state: "Unlocked 3 May 2026", or "Locked" (the 2D \`state\`, the date given as text). */
export function stateText(open: boolean, dateText: string | undefined, L: Pick<AchievementsSpatialLabels, "unlockedOn" | "locked">): string {
  return open ? L.unlockedOn.replace("{date}", dateText ?? "") : L.locked;
}

/** The progress of a locked badge, "3 / 10" (the 2D \`progress\`, with the current clamped to the target in the details). */
export function progressText(progress: { current: number; target: number }, L: Pick<AchievementsSpatialLabels, "progress">): string {
  return fill(L.progress, { current: progress.current, target: progress.target });
}

/** The spoken name of a badge: "Rain on the roof, Locked, 3 / 10" (the 2D \`aria-label\`, copied). */
export function badgeSpoken(name: string, state: string, progress: { current: number; target: number } | undefined, mystery: boolean, open: boolean, L: Pick<AchievementsSpatialLabels, "progress">): string {
  return \`\${name}, \${state}\${!open && progress && !mystery ? \`, \${progressText(progress, L)}\` : ""}\`;
}

/** The header's count line, "3 of 8 unlocked". */
export const countText = (unlocked: number, total: number, L: Pick<AchievementsSpatialLabels, "unlocked">): string => fill(L.unlocked, { unlocked, total });
`;export{e as default};