var e=`// The arithmetic of the kit's season calendar (.gz-cal in components.css, glass.css; drawn in 2D by SeasonCalendar in
// src/components/ui/day-clock.tsx): the board's padding, gaps and width, the day cell's size (its min-height and its
// aspect ratio), the marks, the list under the grid, and the pure functions of the 2D file (the cells of the month grid,
// the kind of an event, the spoken name of a day), copied and held to the 2D source by tests/spatial-season-calendar.test.mjs.

export type SeasonCalendarSpatialKind = "festival" | "birthday" | "market" | "other";
export type SeasonCalendarSpatialLabels = {
  calendar: string;
  day: string;
  today: string;
  empty: string;
  events: string;
};

/** The built-in English strings, as the 2D file gives them. */
export const SEASON_CALENDAR_LABELS: SeasonCalendarSpatialLabels = {
  calendar: "Season calendar", day: "Day {day}", today: "Today", empty: "Nothing planned.", events: "Events on day {day}",
};

/** The 7 column headings the 2D component shows by default. */
export const SEASON_CALENDAR_WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** \`.gz-cal\`: width max 440px, padding 12px, gap 10px, a border of --gz-border-thick, radius --gz-radius-lg. */
export const SEASON_CALENDAR_BOARD = { maxWidth: 440, pad: 12, gap: 10, weekday: { fontRem: 0.72, padY: 2 } } as const;
/** \`.gz-cal__grid\` gap 4px, \`.gz-cal__row\` gap 4px. */
export const SEASON_CALENDAR_GRID = { gap: 4, columns: 7, days: 28 } as const;
/** \`.gz-cal__day\`: min-height 48px, aspect-ratio 1 / 1.05, padding 4px 2px 3px, space-between, gap 1px. */
export const SEASON_CALENDAR_DAY = { minHeight: 48, aspectW: 1, aspectH: 1.05, padTop: 4, padX: 2, padBottom: 3, gap: 1 } as const;
/** \`.gz-cal__num\`: 0.9rem, weight 800, line 1.1. */
export const SEASON_CALENDAR_NUM = { fontRem: 0.9, weight: 800, lineHeight: 1.1 } as const;
/** \`.gz-cal__mark\`: 16px, border 2px, a coloured disc; \`.gz-cal__more\` 0.65rem; at most two marks shown. */
export const SEASON_CALENDAR_MARK = { side: 16, border: 2, moreFontRem: 0.65, shown: 2, minHeight: 16 } as const;
/** \`.gz-cal__head\`: gap 8px; \`.gz-cal__season\` 32px; \`.gz-cal__title\` --gz-font-size-lg. */
export const SEASON_CALENDAR_HEAD = { gap: 8, season: 32 } as const;
/** \`.gz-cal__list\`: padding 8px 10px, gap 6px, radius --gz-radius-md. \`.gz-cal__item\`: padding 4px 8px, gap 8px, border-left 4px; \`.gz-cal__itemicon\` 22px. */
export const SEASON_CALENDAR_LIST = { padY: 8, padX: 10, gap: 6, itemPadY: 4, itemPadX: 8, itemGap: 8, itemBorderLeft: 4, itemIcon: 22, itemGapList: 4 } as const;

/** The colour of a mark and an item by its kind: \`--k\` of the rule (festival reward, birthday primary, market info, else success). */
export const SEASON_CALENDAR_KIND_TONE: Record<SeasonCalendarSpatialKind, "reward" | "primary" | "info" | "success"> = {
  festival: "reward", birthday: "primary", market: "info", other: "success",
};

/** Any kind the 2D file names as one of its three is kept; any other string is "other" (the 2D data-kind rule, copied). */
export function calendarKindOf(kind: string | undefined): SeasonCalendarSpatialKind {
  return ["festival", "birthday", "market"].includes(kind ?? "") ? (kind as SeasonCalendarSpatialKind) : "other";
}

/** The cells of the month grid: \`startWeekday\` blank cells, then the days, then blanks to fill the last week (the 2D rows, copied). */
export function calendarCells(daysInSeason: number, startWeekday: number): (number | null)[] {
  const offset = ((startWeekday % 7) + 7) % 7;
  const cells: (number | null)[] = [...Array<null>(offset).fill(null), ...Array.from({ length: daysInSeason }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);
  return cells;
}

/** The rows of the grid: the cells in weeks of seven (the 2D \`rows\`, copied). */
export function calendarRows(daysInSeason: number, startWeekday: number): (number | null)[][] {
  const cells = calendarCells(daysInSeason, startWeekday);
  return Array.from({ length: cells.length / 7 }, (_, r) => cells.slice(r * 7, r * 7 + 7));
}

/** The 2D \`fill\`, copied: replaces \`{name}\` by the value given for it. */
export const fill = (text: string, vars: Record<string, string | number>): string =>
  text.replace(/\\{(\\w+)\\}/g, (m, k) => (k in vars ? String(vars[k]) : m));

/** The spoken name of a day cell: "Day 12, Today, Lantern festival" (the 2D cell's aria-label, copied). */
export function calendarDayName(d: number, today: number, eventLabels: string[], L: Pick<SeasonCalendarSpatialLabels, "day" | "today">): string {
  return [fill(L.day, { day: d }), d === today ? L.today : null, ...eventLabels].filter(Boolean).join(", ");
}

/** The heading of the list under the grid: "Day 12 · Today" on today, "Day 12" otherwise (copied). */
export function calendarListHead(selected: number, today: number, L: Pick<SeasonCalendarSpatialLabels, "day" | "today">): string {
  return \`\${fill(L.day, { day: selected })}\${selected === today ? \` · \${L.today}\` : ""}\`;
}

/** The side of a day cell in design px, for a board of the given width: its column less the gaps, the aspect of the rule. */
export function calendarCellSize(boardWidth: number): { width: number; height: number } {
  const inner = boardWidth - 2 * SEASON_CALENDAR_BOARD.pad;
  const width = (inner - (SEASON_CALENDAR_GRID.columns - 1) * SEASON_CALENDAR_GRID.gap) / SEASON_CALENDAR_GRID.columns;
  const height = Math.max(SEASON_CALENDAR_DAY.minHeight, (width * SEASON_CALENDAR_DAY.aspectH) / SEASON_CALENDAR_DAY.aspectW);
  return { width, height };
}
`;export{e as default};