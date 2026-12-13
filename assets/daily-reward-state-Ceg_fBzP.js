var e=`// The daily reward calendar's rule words and arithmetic (.gz-daily in components.css, its Liquid Glass half in glass.css, drawn
// in 2D by src/components/ui/daily-reward.tsx). Dependency-free: the labels, the tile states, the grid's auto-placement of
// its cells (a big day spans two columns), the column count, and the countdown's words.
import { formatDuration } from "./game-time";

/** The 2D component's strings (DEFAULT_LABELS); \`{day}\`, \`{count}\` and \`{time}\` are filled. */
export type DailyRewardLabels = {
  title: string;
  day: string;
  claim: string;
  claimDay: string;
  claimed: string;
  missed: string;
  today: string;
  upcoming: string;
  streak: string;
  next: string;
  ready: string;
  allClaimed: string;
  calendar: string;
};

export const DEFAULT_DAILY_LABELS: DailyRewardLabels = {
  title: "Daily rewards",
  day: "Day {day}",
  claim: "Claim",
  claimDay: "Claim day {day}",
  claimed: "Claimed",
  missed: "Missed",
  today: "Today",
  upcoming: "Upcoming",
  streak: "{count} day streak",
  next: "Next reward in {time}",
  ready: "Your reward is ready!",
  allClaimed: "All rewards claimed",
  calendar: "Reward calendar",
};

/** Fills \`{key}\` of a template from \`vars\`, a key it does not have left as it is: the 2D \`fill\`. */
export const fillDailyText = (text: string, vars: Record<string, string | number>): string =>
  text.replace(/\\{(\\w+)\\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));

export type DailyTileState = "claimed" | "today" | "missed" | "upcoming";

/** The state of a day: claimed, today (unclaimed and the current day), missed (unclaimed and before today), or upcoming. */
export function dailyTileState(day: number, claimed: ReadonlySet<number>, currentDay: number | null): DailyTileState {
  if (claimed.has(day)) return "claimed";
  if (day === currentDay) return "today";
  if (currentDay != null && day < currentDay) return "missed";
  return "upcoming";
}

/** A day is big when it says so, or, unsaid, when it is the last of the calendar (the 2D \`big ?? last\`). */
export function isBigDay(index: number, count: number, big?: boolean): boolean {
  return big ?? index === count - 1;
}

/** The columns of the calendar: as given; else one row of every slot from a 560 px box (the container query), 4 on a narrower one. */
export function dailyColumns(slots: number, boxWidth: number, columns?: number): number {
  if (columns != null) return Math.max(1, Math.floor(columns));
  return boxWidth >= DAILY_RULE.oneRowWidth ? slots : DAILY_RULE.narrowColumns;
}

export type DailyCell = { column: number; row: number; span: number };

/**
 * The grid's auto-placement: each cell takes the next free place of its span in the row it is in; a two-column cell that does
 * not fit the rest of a row starts the next row, as CSS grid's auto-placement does.
 */
export function placeDailyCells(spans: readonly number[], columns: number): DailyCell[] {
  const cells: DailyCell[] = [];
  let row = 0;
  let column = 0;
  for (const raw of spans) {
    const span = Math.min(columns, Math.max(1, raw));
    if (column + span > columns) {
      row += 1;
      column = 0;
    }
    cells.push({ column, row, span });
    column += span;
    if (column >= columns) {
      row += 1;
      column = 0;
    }
  }
  return cells;
}

/** The countdown's words: the time left to the next reward, in the 2D clock form. */
export function nextClaimText(labels: DailyRewardLabels, leftMs: number): string {
  return fillDailyText(labels.next, { time: formatDuration(Math.max(0, leftMs), "clock") });
}

/** .gz-daily and its parts, the numbers the rule writes (px). */
export const DAILY_RULE = {
  /** .gz-daily: padding 16px, gap 14px; its container query at 560px puts every day in one row. */
  padding: 16,
  gap: 14,
  oneRowWidth: 560,
  narrowColumns: 4,
  /** .gz-daily__grid: gap 10px. */
  gridGap: 10,
  /** .gz-daily__tile: min-height 108px (132px in the container query), padding 8px 6px, gap 6px. */
  tileMinHeight: 108,
  tileMinHeightWide: 132,
  tilePadY: 8,
  tilePadX: 6,
  tileGap: 6,
  /** --rwd-icon: 36px on a day, 52px on a big one. */
  icon: 36,
  iconBig: 52,
  /** .gz-daily__day: 12.5px, weight 800, line-height 1.2. */
  dayPx: 12.5,
  dayWeight: 800,
  dayLineHeight: 1.2,
  /** .gz-daily__title: 20px, weight 800, line-height 1.2. */
  titlePx: 20,
  titleWeight: 800,
  titleLineHeight: 1.2,
  /** .gz-daily__streak: padding 3px 12px 3px 8px, gap 6px, 14px; its flame 20px. */
  streakPadY: 3,
  streakPadRight: 12,
  streakPadLeft: 8,
  streakGap: 6,
  streakPx: 14,
  streakFlame: 20,
  /** .gz-daily__done: 24px, its check 14px. */
  done: 24,
  doneCheck: 14,
  /** .gz-daily__pill: padding 1px 12px, 12.5px, weight 800. */
  pillPadY: 1,
  pillPadX: 12,
  pillPx: 12.5,
  pillWeight: 800,
  /** .gz-daily__miss: 12px, weight 800. */
  missPx: 12,
  missWeight: 800,
  /** .gz-daily__status: 15px, weight 800. */
  statusPx: 15,
  statusWeight: 800,
  /** .gz-daily__bar: gap 10px 14px; its button min-height 44px. */
  barGapY: 10,
  barGapX: 14,
  barButton: 44,
  /** button.gz-daily__tile:active travels 2px. */
  press: 2,
  /** button.gz-daily__tile[data-state="today"] bounces 5px in 1.6 s, paused on hover. */
  bounce: 5,
  bounceSeconds: 1.6,
  /** The tile's ring around today: 4px. */
  todayRing: 4,
} as const;

/** The rule's words: the animation the today tile plays (kitPlays reads it) and the tile's two drops. */
export const DAILY_ANIMATION = {
  bounce: "gz-daily-bounce 1.6s ease-in-out infinite",
} as const;

/** The per-day layout arithmetic: a tile's box in the grid, given the column count, the gap and the row heights. */
export function dailyTileBox(cell: DailyCell, columns: number, width: number, gap: number, rowTops: readonly number[], rowHeights: readonly number[]): { x: number; y: number; width: number; height: number } {
  const cellW = (width - (columns - 1) * gap) / columns;
  const x = cell.column * (cellW + gap);
  const w = cell.span * cellW + (cell.span - 1) * gap;
  return { x, y: rowTops[cell.row] ?? 0, width: w, height: rowHeights[cell.row] ?? 0 };
}

/** The tops of each row of cells, from the heights of their rows and the gap between them. */
export function dailyRowTops(rowHeights: readonly number[], gap: number): number[] {
  const tops: number[] = [];
  let y = 0;
  for (const h of rowHeights) {
    tops.push(y);
    y += h + gap;
  }
  return tops;
}
`;export{e as default};