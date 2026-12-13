var e=`// The arithmetic of the kit's leaderboard (.gz-ranks in components.css, glass.css; drawn in 2D by
// src/components/ui/leaderboard.tsx): the order of the podium (2, 1, 3 from left to right), the order of the rows by
// rank, the rank change text (up, down, no change), the spoken text of a row, and the 2D strings. The 2D pure parts are
// copied and held to the 2D source by tests/spatial-leaderboard.test.mjs.

export type LeaderboardSpatialLabels = {
  board: string;
  periods: string;
  you: string;
  loadMore: string;
  empty: string;
  row: string;
  up: string;
  down: string;
  same: string;
  loading: string;
};

/** The built-in English strings, as the 2D file gives them. */
export const LEADERBOARD_LABELS: LeaderboardSpatialLabels = {
  board: "Leaderboard", periods: "Period", you: "You", loadMore: "Load more", empty: "Nobody on the board yet.", row: "{rank}, {name}, {score}",
  up: "up {count}", down: "down {count}", same: "no change", loading: "Loading",
};

/** The 2D \`fill\`, copied: replaces \`{name}\` by the value given for it. */
export const fill = (text: string, vars: Record<string, string | number>): string =>
  text.replace(/\\{(\\w+)\\}/g, (m, k) => (k in vars ? String(vars[k]) : m));

/** The places of the podium from left to right: second, first, third (the 2D \`order\`, copied). */
export function podiumOrder<E>(top: E[]): E[] {
  return [top[1], top[0], top[2]].filter(Boolean) as E[];
}

/** The places of the podium and the rows: sorted by rank, the first three on the podium when it is shown (the 2D split, copied). */
export function splitRanks<E extends { rank: number }>(entries: E[], podium: boolean): { top: E[]; rest: E[] } {
  const sorted = [...entries].sort((a, b) => a.rank - b.rank);
  return podium ? { top: sorted.slice(0, 3), rest: sorted.slice(3) } : { top: [], rest: sorted };
}

/** The direction of a rank change: up above zero, down below, no change at zero or none (the 2D \`dir\`, copied). */
export function deltaDirection(delta: number | undefined): "up" | "down" | "same" | null {
  if (delta == null) return null;
  return delta > 0 ? "up" : delta < 0 ? "down" : "same";
}

/** The spoken text of a rank change: "up 3", "down 2" or "no change" (the 2D \`Delta\` label, copied). */
export function deltaText(delta: number | undefined, L: Pick<LeaderboardSpatialLabels, "up" | "down" | "same">): string | null {
  const dir = deltaDirection(delta);
  if (dir === null) return null;
  if (dir === "up") return fill(L.up, { count: delta as number });
  if (dir === "down") return fill(L.down, { count: -(delta as number) });
  return L.same;
}

/** The glyph and its number on the mark: "▲3", "▼2", "–" (the 2D text, copied). */
export function deltaMark(delta: number | undefined): string | null {
  const dir = deltaDirection(delta);
  if (dir === null) return null;
  if (dir === "up") return \`▲\${Math.abs(delta as number)}\`;
  if (dir === "down") return \`▼\${Math.abs(delta as number)}\`;
  return "–";
}

/** The spoken text of a row, "1, Ada, 12,450" (the 2D \`row\` label, with the score as the formatter gives it). */
export function rowText(e: { rank: number; name: string }, score: string, L: Pick<LeaderboardSpatialLabels, "row">): string {
  return fill(L.row, { rank: e.rank, name: e.name, score: score.replace(/\\s+/g, " ") });
}

/** The initial that stands for an entry with no avatar: its first letter, upper case (the 2D \`Face\`, copied). */
export const initialOf = (name: string): string => name.charAt(0).toUpperCase();

/** \`.gz-ranks__row\`: at least 56px tall, padding 6px on the block and --gz-space-3 across, the gap --gz-space-3. */
export const LEADERBOARD_ROW = { minHeight: 56, padY: 6, gap: 3 } as const;
`;export{e as default};