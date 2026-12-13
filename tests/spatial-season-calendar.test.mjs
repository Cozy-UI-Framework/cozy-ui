// The kit's season calendar (season-calendar-state.ts) held against its rules (.gz-cal* in components.css, glass.css) and
// the 2D component (SeasonCalendar in src/components/ui/day-clock.tsx): every copied function is a line of that source,
// and the component's wiring is read from its text. Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { glass, plastic } from "./kit-css.mjs";
import {
  SEASON_CALENDAR_BOARD, SEASON_CALENDAR_DAY, SEASON_CALENDAR_GRID, SEASON_CALENDAR_KIND_TONE, SEASON_CALENDAR_LABELS, SEASON_CALENDAR_LIST, SEASON_CALENDAR_MARK,
  SEASON_CALENDAR_NUM, SEASON_CALENDAR_WEEKDAYS, calendarCellSize, calendarCells, calendarDayName, calendarKindOf, calendarListHead, calendarRows,
} from "../src/spatial/season-calendar-state.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const dial = source("../src/components/ui/day-clock.tsx");
const component = source("../src/spatial/components/spatial-season-calendar.tsx");

test("the lengths are the rule's, in plastic and under Liquid Glass", () => {
  plastic.declares(".gz-cal", "max-width: 440px", "padding: 12px", "gap: 10px", "border: var(--gz-border-thick) solid var(--gz-outline)", "border-radius: var(--gz-radius-lg)");
  plastic.declares(".gz-cal__grid", "gap: 4px");
  plastic.declares(".gz-cal__row", "gap: 4px", "grid-template-columns: repeat(7, minmax(0, 1fr))");
  plastic.declares(".gz-cal__weekday", "font-size: 0.72rem", "font-weight: 800");
  plastic.declares(".gz-cal__day", "min-height: 48px", "aspect-ratio: 1 / 1.05", "padding: 4px 2px 3px", "border-radius: var(--gz-radius-md)", "background: var(--gz-surface-sunken)");
  plastic.declares('.gz-cal__day[data-past]', "background: transparent", "color: var(--gz-text-muted)", "border-style: dashed");
  plastic.declares('.gz-cal__day[data-today]', "box-shadow: 0 3px 0 var(--gz-outline)");
  plastic.declares(".gz-cal__num", "font-size: 0.9rem", "font-weight: 800", "line-height: 1.1");
  plastic.declares(".gz-cal__mark", "width: 16px", "height: 16px", "border: 2px solid var(--gz-outline)", "border-radius: 50%");
  plastic.declares('.gz-cal__mark[data-kind="festival"]', "--k: var(--gz-reward)");
  plastic.declares('.gz-cal__mark[data-kind="birthday"]', "--k: var(--gz-primary)");
  plastic.declares('.gz-cal__mark[data-kind="market"]', "--k: var(--gz-info)");
  plastic.declares(".gz-cal__more", "font-size: 0.65rem");
  plastic.declares(".gz-cal__list", "gap: 6px", "padding: 8px 10px", "border-radius: var(--gz-radius-md)", "background: var(--gz-surface-sunken)");
  plastic.declares(".gz-cal__item", "padding: 4px 8px", "gap: 8px", "border-left: 4px solid var(--k)");
  plastic.declares(".gz-cal__itemicon", "width: 22px", "height: 22px");
  plastic.declares(".gz-cal__season", "width: 32px", "height: 32px");
  glass.declares(".gz-cal", "box-shadow: var(--gz-glass-rim), var(--gz-glass-float)");
  assert.deepEqual([SEASON_CALENDAR_BOARD.maxWidth, SEASON_CALENDAR_BOARD.pad, SEASON_CALENDAR_BOARD.gap], [440, 12, 10]);
  assert.deepEqual([SEASON_CALENDAR_GRID.gap, SEASON_CALENDAR_GRID.columns], [4, 7]);
  assert.deepEqual([SEASON_CALENDAR_DAY.minHeight, SEASON_CALENDAR_DAY.aspectH], [48, 1.05]);
  assert.deepEqual([SEASON_CALENDAR_NUM.fontRem, SEASON_CALENDAR_NUM.weight], [0.9, 800]);
  assert.deepEqual([SEASON_CALENDAR_MARK.side, SEASON_CALENDAR_MARK.border, SEASON_CALENDAR_MARK.shown], [16, 2, 2]);
  assert.deepEqual([SEASON_CALENDAR_LIST.padY, SEASON_CALENDAR_LIST.padX, SEASON_CALENDAR_LIST.gap, SEASON_CALENDAR_LIST.itemBorderLeft], [8, 10, 6, 4]);
});

test("the 2D source has the lines this file copies", () => {
  for (const line of [
    "  const offset = ((startWeekday % 7) + 7) % 7;",
    "  const cells: (number | null)[] = [...Array<null>(offset).fill(null), ...Array.from({ length: daysInSeason }, (_, i) => i + 1)];",
    "  while (cells.length % 7) cells.push(null);",
    "  const rows = Array.from({ length: cells.length / 7 }, (_, r) => cells.slice(r * 7, r * 7 + 7));",
    "const WEEKDAYS = [\"Mon\", \"Tue\", \"Wed\", \"Thu\", \"Fri\", \"Sat\", \"Sun\"];",
    "const CAL_LABELS: SeasonCalendarLabels = { calendar: \"Season calendar\", day: \"Day {day}\", today: \"Today\", empty: \"Nothing planned.\", events: \"Events on day {day}\" };",
    "const fill = (text: string, vars: Record<string, string | number>) => text.replace(/\\{(\\w+)\\}/g, (m, k) => (k in vars ? String(vars[k]) : m));",
    "              const name = [fill(L.day, { day: d }), isToday ? L.today : null, ...list.map((e) => e.label)].filter(Boolean).join(\", \");",
    "          <strong className=\"gz-cal__listhead\">{fill(L.day, { day: selected })}{selected === day ? ` · ${L.today}` : \"\"}</strong>",
    "                          <span key={i} className=\"gz-cal__mark\" data-kind={[\"festival\", \"birthday\", \"market\"].includes(e.kind ?? \"\") ? e.kind : \"other\"}>",
  ]) {
    assert.ok(dial.includes(line), `the 2D source has no line: ${line}`);
  }
  assert.deepEqual(SEASON_CALENDAR_WEEKDAYS, ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]);
  assert.equal(SEASON_CALENDAR_LABELS.events, "Events on day {day}");
});

test("the cells, the rows and the names are the 2D component's", () => {
  assert.equal(calendarCells(28, 0).length, 28);
  assert.equal(calendarCells(28, 2).length, 35, "two blank cells before day 1, the last week filled");
  assert.deepEqual(calendarCells(3, 0), [1, 2, 3, null, null, null, null]);
  const rows = calendarRows(28, 2);
  assert.equal(rows.length, 5);
  assert.equal(rows[0][0], null);
  assert.equal(rows[0][2], 1);
  assert.equal(rows[4][6], null);
  assert.equal(calendarRows(28, 9)[0][2], 1, "startWeekday wraps round the week");
  assert.equal(calendarKindOf("festival"), "festival");
  assert.equal(calendarKindOf("night-market"), "other", "any other kind is other");
  assert.equal(calendarKindOf(undefined), "other");
  assert.equal(calendarDayName(12, 12, ["Lantern festival"], SEASON_CALENDAR_LABELS), "Day 12, Today, Lantern festival");
  assert.equal(calendarDayName(3, 12, [], SEASON_CALENDAR_LABELS), "Day 3");
  assert.equal(calendarListHead(12, 12, SEASON_CALENDAR_LABELS), "Day 12 · Today");
  assert.equal(calendarListHead(3, 12, SEASON_CALENDAR_LABELS), "Day 3");
  assert.equal(SEASON_CALENDAR_KIND_TONE.festival, "reward");
  const cell = calendarCellSize(440);
  assert.equal(cell.width, 56);
  assert.ok(Math.abs(cell.height - 58.8) < 1e-9, "a day is its column times 1.05");
});

test("the component is the 2D grid on the kit's parts: a grid of days, the events of the day in a list", () => {
  assert.ok(component.includes("export { SpatialSeasonCalendar };"), "one export");
  assert.ok(component.includes("useSpatialGroup(") && component.includes("\"grid\""), "the grid is a grid on the mirror");
  assert.ok(component.includes("\"region\""), "the list is a region on the mirror");
  assert.ok(component.includes("<SpatialList"), "the events are a SpatialList");
  assert.ok(component.includes("<SpatialScroller"), "in a SpatialScroller");
  assert.ok(component.includes("<SeasonIcon"), "the season glyph of the heading is the 2D one");
  assert.ok(component.includes("calendarDayName("), "each day is named as the 2D cell is");
  assert.ok(component.includes("useSpatialControl("), "a day is a control");
});

test("negative: a board that is not seven columns would not be the 2D grid", () => {
  assert.notEqual(calendarRows(28, 0).length, 7, "28 days in weeks of seven are four rows, not seven");
  assert.equal(calendarRows(28, 0).every((row) => row.length === 7), true);
});
