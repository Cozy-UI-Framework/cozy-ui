// The kit's calendar (calendar-state.ts, calendar-paint.ts, components/spatial-calendar.tsx) held against the
// 2D one (src/components/ui/calendar.tsx) and the rules that draw it (.gz-calendar and its days, in
// components.css and glass.css): the lengths the board and its days are cut by, the month grid, the choice of
// a day in single and range modes, the states one day stands in, the keyboard step of the 2D grid, and the
// jelly a chosen day plays. Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { glass, kitPlays, plastic, theme } from "./kit-css.mjs";
import { cssColor, cssPx } from "../src/spatial/css.ts";
import {
  CALENDAR,
  CALENDAR_ANIMATION,
  CALENDAR_BOARD,
  CALENDAR_COLUMNS,
  CALENDAR_HEAD_GAP,
  CALENDAR_HEAD_ITEM_GAP,
  CALENDAR_PADDING,
  CALENDAR_WEEKS,
  addCalendarDays,
  addCalendarMonths,
  calendarDayFlags,
  calendarFocusStep,
  calendarKey,
  chooseCalendarDay,
  monthWeeks,
  sameCalendarDay,
} from "../src/spatial/calendar-state.ts";
import { SPATIAL_TOKEN_DEFAULTS as tokens } from "../src/spatial/tokens.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const twoD = source("../src/components/ui/calendar.tsx");

/** A day in local time, as the 2D component works in dates. */
const day = (text) => {
  const [y, m, d] = text.split("-").map(Number);
  return new Date(y, m - 1, d);
};

test("the lengths the board and its days are cut by are the ones the rules write, in plastic and under Liquid Glass", () => {
  // .gz-calendar: --gz-space-4 of padding, --gz-space-3 between the head and the grid; the head keeps
  // --gz-space-2 between the two nav buttons and the title.
  plastic.declares(".gz-calendar", "gap: var(--gz-space-3)", "padding: var(--gz-space-4)");
  plastic.declares(".gz-calendar__head", "gap: var(--gz-space-2)");
  assert.equal(cssPx(CALENDAR_PADDING, theme), tokens.space["4"]);
  assert.equal(cssPx(CALENDAR_HEAD_GAP, theme), tokens.space["3"]);
  assert.equal(cssPx(CALENDAR_HEAD_ITEM_GAP, theme), tokens.space["2"]);
  // The grid: 4px between its rows, seven columns of 40px, a header row 28px tall, cells 44px tall.
  plastic.declares(".gz-calendar__grid", "gap: 4px");
  plastic.declares(".gz-calendar__row", "grid-template-columns: repeat(7, 40px)");
  plastic.declares(".gz-calendar__weekday", "height: 28px");
  plastic.declares(".gz-calendar__cell", "height: 44px");
  assert.equal(cssPx(CALENDAR.gridGap, theme), 4);
  assert.equal(cssPx(CALENDAR.column, theme), 40);
  assert.equal(cssPx(CALENDAR.weekdayHeight, theme), 28);
  assert.equal(cssPx(CALENDAR.cellHeight, theme), tokens.size.touch);
  // The nav buttons: a --gz-size-control-sm square, a 16px chevron, 3px kept below for the drop it stands on
  // (glass.css stands it flush: margin-bottom 0).
  plastic.declares(".gz-calendar__nav", "width: 36px", "height: 36px", "margin-bottom: 3px");
  plastic.declares(".gz-calendar__nav svg", "width: 16px", "height: 16px");
  glass.declares(".gz-calendar__nav", "margin-bottom: 0");
  assert.equal(cssPx(CALENDAR.navSize, theme), tokens.size.controlSm);
  assert.equal(cssPx(CALENDAR.navMargin, theme), 3);
  assert.equal(cssPx(CALENDAR.navGlyph, theme), 16);
  // The days: a --gz-size-control-sm square on a 10px radius (a number the kit has no token for: the rule's own).
  plastic.declares(".gz-calendar__day", "width: 36px", "height: 36px", "border-radius: 10px", "font-size: var(--gz-font-size-sm)", "font-variant-numeric: tabular-nums");
  assert.equal(cssPx(CALENDAR.daySize, theme), tokens.size.controlSm);
  assert.equal(cssPx(CALENDAR.dayRadius, theme), 10);
  // The cells of a range round their ends by --gz-radius-md.
  plastic.declares(".gz-calendar__cell[data-range-start]", "border-radius: 12px 0 0 12px");
  plastic.declares(".gz-calendar__cell[data-range-end]", "border-radius: 0 12px 12px 0");
  assert.equal(cssPx(CALENDAR.cellRadius, theme), tokens.radius.md);
  // The dot of a marked day: 6px, 3px up from the bottom edge, in --gz-success on a 1.5px ring of the face it
  // sits on; chosen, the ring is --gz-reward.
  plastic.declares(".gz-calendar__day[data-marked]::after", "width: 6px", "height: 6px", "bottom: 3px", "background: var(--gz-success)", "box-shadow: 0 0 0 1.5px var(--gz-surface)");
  plastic.declares(".gz-calendar__day[data-selected][data-marked]::after", "box-shadow: 0 0 0 1.5px var(--gz-reward)");
  assert.equal(cssPx(CALENDAR.markDot, theme), 6);
  assert.equal(cssPx(CALENDAR.markBottom, theme), 3);
  assert.equal(cssPx(CALENDAR.markRing, theme), 1.5);
  assert.ok(cssColor(CALENDAR.markColour, theme), "the dot's colour reads through the theme");
  assert.ok(cssColor(CALENDAR.markRingColour, theme), "the ring's colour reads through the theme");
  assert.ok(cssColor(CALENDAR.markSelectedRingColour, theme), "the chosen ring's colour reads through the theme");
});

test("the board paints itself from the rule's own words, read whole", () => {
  // .gz-calendar in plastic: the surface gradient, the light along its top edge, and the drops of a block
  // standing on its wall inside a thick outline band.
  plastic.declares(
    ".gz-calendar",
    "border: var(--gz-border-thick) solid var(--gz-outline)",
    "border-radius: var(--gz-radius-lg)",
    "background: linear-gradient(180deg, var(--gz-surface-top) 0%, var(--gz-surface) 40%, var(--gz-surface-bottom) 100%)",
    "box-shadow: inset 0 3px 0 color-mix(in srgb, var(--gz-surface-top) 80%, transparent), 0 var(--gz-depth-lift) 0 var(--gz-surface-wall), 0 var(--gz-depth-lift) 0 var(--gz-border-thick) var(--gz-outline)",
  );
  assert.equal(CALENDAR_BOARD.background, plastic.declaration(".gz-calendar", "background"));
  assert.equal(
    `${CALENDAR_BOARD.topLight}, 0 var(--gz-depth-lift) 0 var(--gz-surface-wall), 0 var(--gz-depth-lift) 0 var(--gz-border-thick) var(--gz-outline)`,
    plastic.declaration(".gz-calendar", "box-shadow"),
  );
  // Under Liquid Glass the board is a clear slab of the surface, and no plastic gradient is painted over it.
  glass.declares(
    ".gz-calendar",
    "border-width: 0",
    "background: var(--gz-glass-sheen), color-mix(in srgb, var(--tone, var(--gz-surface)) var(--gz-glass-board), transparent)",
    "box-shadow: var(--gz-glass-rim), 0 18px 36px -16px rgb(0 0 0 / 0.3), 0 2px 6px rgb(0 0 0 / 0.06)",
  );
  // The states of a day: the hover lifts it 2px on a 3px drop, active sinks it a press and squashes it, and a
  // chosen day stands lifted too, on its own wall.
  plastic.declares(
    ".gz-calendar__day:hover:not(:disabled)",
    "border-color: var(--gz-outline)",
    "background: var(--gz-shadow-plastic), var(--gz-surface-top)",
    "box-shadow: var(--gz-shadow-rim), 0 3px 0 var(--gz-outline)",
    "translate: 0 -2px",
  );
  plastic.declares(".gz-calendar__day:active:not(:disabled)", "translate: 0 1px", "scale: 1.04 0.94", "box-shadow: var(--gz-shadow-well)", "transition-duration: var(--gz-motion-instant)");
  plastic.declares(
    ".gz-calendar__day[data-selected]",
    "border: var(--gz-border-thin) solid var(--gz-outline)",
    "background: var(--gz-shadow-plastic), var(--gz-reward)",
    "color: var(--gz-reward-text)",
    "box-shadow: var(--gz-shadow-rim), var(--gz-shadow-bevel), 0 3px 0 var(--gz-reward-wall), 0 3px 0 var(--gz-border-thin) var(--gz-outline)",
    "translate: 0 -2px",
  );
  plastic.declares(".gz-calendar__day[data-today]", "border-color: var(--gz-outline)", "box-shadow: inset 0 0 0 2px var(--gz-surface-top)");
  plastic.declares(".gz-calendar__day[data-outside]", "color: color-mix(in srgb, var(--gz-text-muted) 70%, transparent)");
  plastic.declares(".gz-calendar__day:disabled", "color: color-mix(in srgb, var(--gz-text-muted) 55%, transparent)", "text-decoration: line-through");
  assert.equal(CALENDAR.dayHoverRise, 2);
  assert.deepEqual(CALENDAR.dayPressScale, { x: 1.04, y: 0.94 });
  // The drops and the well are the rule's own words, read through the theme: the hovered day stands 3px on its
  // outline, and active wears the well where the rim stood.
  const drop = plastic.declaration(".gz-calendar__day:hover:not(:disabled)", "box-shadow").split(", ")[1];
  assert.equal(drop, CALENDAR.dayDrop);
  assert.equal(CALENDAR.dayWell, plastic.declaration(".gz-calendar__day:active:not(:disabled)", "box-shadow"));
  // The cells of a range: --gz-reward at 28% in plastic, 22% under Liquid Glass.
  plastic.declares(".gz-calendar__cell[data-in-range]", "background: color-mix(in srgb, var(--gz-reward) 28%, transparent)");
  glass.declares(".gz-calendar__cell[data-in-range]", "background: color-mix(in srgb, var(--gz-reward) 22%, transparent)");
  assert.equal(CALENDAR.cellInRange, plastic.declaration(".gz-calendar__cell[data-in-range]", "background"));
  // Under Liquid Glass a day hovers as a clear pill, a chosen one is a clear drop of reward at 62% with a soft
  // shadow under it, and today keeps only a half-washed border.
  glass.declares(".gz-calendar__day:hover:not(:disabled)", "border-radius: var(--gz-radius-full)", "background: var(--gz-glass-fill-hover)", "box-shadow: var(--gz-glass-rim)", "translate: 0 0");
  glass.declares(
    ".gz-calendar__day[data-selected]",
    "border-width: 0",
    "border-radius: var(--gz-radius-full)",
    "background: var(--gz-glass-sheen), color-mix(in srgb, var(--gz-reward) 62%, transparent)",
    "box-shadow: var(--gz-glass-rim), 0 4px 10px -3px color-mix(in srgb, var(--gz-reward) 60%, transparent)",
  );
  glass.declares(".gz-calendar__day[data-today]", "border-color: color-mix(in srgb, var(--gz-outline) 45%, transparent)", "box-shadow: none");
  assert.equal(CALENDAR.dayGlassSelectedAlpha, 0.62);
  assert.ok(cssColor(CALENDAR.dayGlassTodayBorder, theme), "today's glass border reads through the theme");
  // The 2D grid answers the keys its own way; the map is written once, in the state module.
  for (const key of ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown"]) {
    assert.ok(twoD.includes(`${key}: () =>`), `the 2D grid answers ${key}`);
  }
});

test("a month is always six weeks, whatever it needs, and the first week is the row of weekday headers", () => {
  assert.equal(CALENDAR_WEEKS, 6);
  assert.equal(CALENDAR_COLUMNS, 7);
  // December 2024 begins on a Sunday: on a Monday-first grid its first week begins six days earlier, and the
  // six weeks run to the 5th of January.
  const weeks = monthWeeks(day("2024-12-15"), 1);
  assert.equal(weeks.length, 6);
  for (const week of weeks) {
    assert.equal(week.length, 7);
    assert.equal(week[0].getDay(), 1, "a Monday-first week begins on a Monday");
  }
  assert.deepEqual([weeks[0][0].getFullYear(), weeks[0][0].getMonth(), weeks[0][0].getDate()], [2024, 10, 25]);
  assert.deepEqual([weeks[5][6].getFullYear(), weeks[5][6].getMonth(), weeks[5][6].getDate()], [2025, 0, 5]);
  // On a Sunday-first grid the 1st is the first day of the first week.
  const sundayFirst = monthWeeks(day("2024-12-15"), 0);
  assert.deepEqual([sundayFirst[0][0].getMonth(), sundayFirst[0][0].getDate()], [11, 1]);
  assert.equal(sundayFirst[0][0].getDay(), 0);
  // Every day of the grid is one day after the one before it, weeks included.
  const flat = monthWeeks(day("2025-02-15"), 1).flat();
  for (let i = 1; i < flat.length; i++) {
    assert.equal(flat[i].getTime() - flat[i - 1].getTime(), 24 * 60 * 60 * 1000, `${calendarKey(flat[i])} follows ${calendarKey(flat[i - 1])}`);
  }
  assert.equal(calendarKey(day("2024-12-25")), "2024-11-25");
  // A month asked for by any day of it is laid out the same, first day and all.
  const fromEnd = monthWeeks(day("2024-12-31"), 1);
  assert.equal(calendarKey(fromEnd[0][0]), calendarKey(weeks[0][0]));
});

test("choosing a day selects it, chooses it again away, and a range is set in two taps", () => {
  const christmas = day("2025-12-25");
  const eve = day("2025-12-24");
  const boxing = day("2025-12-26");
  // Single: a day chosen, the same day again clears it, and a disabled day changes nothing.
  assert.equal(chooseCalendarDay("single", undefined, christmas, false), christmas);
  assert.equal(chooseCalendarDay("single", christmas, christmas, false), undefined);
  const other = day("2025-12-01");
  assert.equal(chooseCalendarDay("single", other, christmas, false), christmas);
  assert.equal(chooseCalendarDay("single", other, christmas, true), other);
  // Range: the first tap sets the start, the second the end, in the order they were tapped.
  assert.deepEqual(chooseCalendarDay("range", undefined, boxing, false), { from: boxing, to: undefined });
  assert.deepEqual(chooseCalendarDay("range", { from: eve, to: undefined }, boxing, false), { from: eve, to: boxing });
  // An end before its start turns the two over.
  assert.deepEqual(chooseCalendarDay("range", { from: boxing, to: undefined }, eve, false), { from: eve, to: boxing });
  // The start of a range still running, tapped again, clears the whole range; a finished range begins a new one.
  assert.deepEqual(chooseCalendarDay("range", { from: eve, to: undefined }, eve, false), { from: undefined, to: undefined });
  assert.deepEqual(chooseCalendarDay("range", { from: eve, to: boxing }, christmas, false), { from: christmas, to: undefined });
  // A disabled day never enters a range.
  assert.deepEqual(chooseCalendarDay("range", { from: eve, to: undefined }, christmas, true), { from: eve, to: undefined });
});

test("a day stands outside, chosen, in range, or at an end of the range, as the 2D component marks it", () => {
  const month = day("2025-12-01");
  const first = day("2025-12-01");
  const middle = day("2025-12-15");
  const last = day("2025-12-31");
  const november = day("2025-11-30");
  const whole = (flags) => flags;
  // Outside: the days the weeks round the month are shown for.
  assert.equal(calendarDayFlags(november, month, undefined).outside, true);
  assert.equal(calendarDayFlags(middle, month, undefined).outside, false);
  // Single: the chosen day alone is marked.
  assert.equal(calendarDayFlags(middle, month, middle).selected, true);
  assert.equal(calendarDayFlags(first, month, middle).selected, false);
  // Range: the ends are chosen, the days between them in range, the cells at the ends rounded where another
  // end stands against them.
  const range = { from: first, to: last };
  assert.deepEqual(whole(calendarDayFlags(first, month, range)), { outside: false, selected: true, inRange: false, rangeStart: true, rangeEnd: false });
  assert.deepEqual(whole(calendarDayFlags(last, month, range)), { outside: false, selected: true, inRange: false, rangeStart: false, rangeEnd: true });
  assert.deepEqual(whole(calendarDayFlags(middle, month, range)), { outside: false, selected: false, inRange: true, rangeStart: false, rangeEnd: false });
  // A range still running (only the start set) marks nothing in range yet: no end, nothing to round against.
  const running = { from: first, to: undefined };
  assert.deepEqual(whole(calendarDayFlags(first, month, running)), { outside: false, selected: true, inRange: false, rangeStart: false, rangeEnd: false });
  // The day the pointer rests on previews the end: it is marked at the end of the range, and the start rounds
  // against it; the days under the previewed band are in range.
  assert.deepEqual(whole(calendarDayFlags(middle, month, running, middle)), { outside: false, selected: false, inRange: false, rangeStart: false, rangeEnd: true });
  assert.deepEqual(whole(calendarDayFlags(first, month, running, middle)), { outside: false, selected: true, inRange: false, rangeStart: true, rangeEnd: false });
  assert.equal(calendarDayFlags(day("2025-12-10"), month, running, middle).inRange, true);
  // An end before its start is marked all the same, the band reading the two over.
  const flipped = { from: last, to: undefined };
  assert.deepEqual(whole(calendarDayFlags(middle, month, flipped, first)), { outside: false, selected: false, inRange: true, rangeStart: false, rangeEnd: false });
  assert.deepEqual(whole(calendarDayFlags(first, month, flipped, first)), { outside: false, selected: false, inRange: false, rangeStart: false, rangeEnd: true });
  // A single-day range (the end previewed where the start stands) rounds its one cell at the start only.
  assert.deepEqual(whole(calendarDayFlags(first, month, running, first)), { outside: false, selected: true, inRange: false, rangeStart: true, rangeEnd: false });
  // The 2D component marks the very same things, on the cell and on the button.
  for (const mark of ["data-in-range", "data-range-start", "data-range-end", "data-selected", "data-outside", "data-today", "data-marked"]) {
    assert.ok(twoD.includes(mark), `the 2D component marks ${mark}`);
  }
});

test("the keyboard step is the 2D grid's own map", () => {
  const wednesday = day("2025-12-03"); // a Wednesday, two days into a Monday-first week
  const step = (key, shift) => calendarKey(calendarFocusStep(wednesday, key, 1, shift));
  assert.equal(step("ArrowLeft"), "2025-11-2");
  assert.equal(step("ArrowRight"), "2025-11-4");
  assert.equal(step("ArrowUp"), "2025-10-26");
  assert.equal(step("ArrowDown"), "2025-11-10");
  assert.equal(step("Home"), "2025-11-1");
  assert.equal(step("End"), "2025-11-7");
  // A month back and on, a year with Shift; the day is clamped into the month it lands in.
  assert.equal(step("PageUp"), "2025-10-3");
  assert.equal(step("PageDown"), "2026-0-3");
  assert.equal(step("PageUp", true), "2024-11-3");
  assert.equal(step("PageDown", true), "2026-11-3");
  assert.equal(calendarKey(calendarFocusStep(day("2025-01-31"), "PageDown", 1)), "2025-1-28");
  assert.equal(calendarKey(calendarFocusStep(day("2024-01-31"), "PageDown", 1)), "2024-1-29");
  // A Sunday-first week moves Home and End to its own ends.
  assert.equal(calendarKey(calendarFocusStep(wednesday, "Home", 0)), "2025-10-30");
  assert.equal(calendarKey(calendarFocusStep(wednesday, "End", 0)), "2025-11-6");
  // The step keeps the whole day: a week down from Wednesday is the next Wednesday.
  const to = calendarFocusStep(wednesday, "ArrowDown", 1);
  assert.equal(sameCalendarDay(to, addCalendarDays(wednesday, 7)), true);
  assert.equal(calendarKey(addCalendarMonths(day("2024-03-31"), 1)), "2024-3-30");
});

test("a chosen day is carried by the rule's own jelly, whichever material the kit is drawn in", () => {
  plastic.declares(".gz-calendar__day[data-selected]", "animation: gz-jelly 420ms var(--gz-motion-ease-out)");
  assert.equal(CALENDAR_ANIMATION.select, plastic.declaration(".gz-calendar__day[data-selected]", "animation"));
  for (const material of ["plastic", "glass"]) {
    const jelly = kitPlays(CALENDAR_ANIMATION.select, { material });
    assert.equal(jelly.durationMs, 420);
  }
});

test("the board is built from the parts of the playbook: a list of weeks in a window, surfaces, text and painters", () => {
  const spatial = source("../src/spatial/components/spatial-calendar.tsx");
  const painter = source("../src/spatial/calendar-paint.ts");
  /** A component's source without its comments: what it says is what it does. */
  const code = (text) => text.replace(/\/\/.*$/gm, "").replace(/\/\*[^]*?\*\//g, "");

  // The days are a list (PLAYBOOK section 4): week rows of a SpatialList in a SpatialScroller, from the first
  // row; the grid shows everything it holds, so the window does not move.
  assert.ok(spatial.includes("<SpatialList"), "the weeks are a SpatialList");
  assert.ok(spatial.includes("<SpatialScroller"), "in a SpatialScroller");
  assert.ok(spatial.includes('scrollable={false}'), "a window that shows all it holds does not move");
  assert.ok(spatial.includes("itemSize={cellHeight + gridGap}"), "a week row is a cell and the grid gap after it");
  assert.ok(spatial.includes('keyOf={(week) => calendarKey(week[0])}'), "a week is known by its first day");

  // The board is assembled, not built: no mesh of its own, no shape, no canvas, no gradient, and no colour.
  assert.ok(!/<mesh\b|<planeGeometry|new THREE\.|createFace|extrudeShape|getContext\(/.test(code(spatial)), "SpatialCalendar builds nothing of its own");
  assert.ok(spatial.includes("<SpatialSurface"), "the board and its days are SpatialSurfaces");
  assert.ok(spatial.includes("<SpatialText"), "its words are SpatialTexts");
  assert.ok(spatial.includes("<SpatialGlyph"), "its chevrons are the kit's glyphs");
  assert.ok(spatial.includes("<SpatialPaint"), "the band of a range is a painted piece");
  assert.ok(spatial.includes("<SpatialCast"), "the glass drops are cast, read whole");
  // The painters are a foundation module of their own, and the component hands them the colours it read.
  assert.ok(spatial.includes('from "../calendar-paint"'), "the painters are calendar-paint.ts");
  assert.ok(!/drawRoundedRect|roundRect|arc\(/.test(code(spatial)), "the component draws no canvas path itself");
  assert.ok(painter.includes('from "./paint"'), "the painters build on the kit's own paths");
});

test("the board and its days stand where the 2D rules lay them out", () => {
  const spatial = source("../src/spatial/components/spatial-calendar.tsx");
  // The rule's words are read through the theme, never retyped: the lengths of the layout come from
  // calendar-state.ts by cssPx, and a length that cannot be read is an error that names it.
  for (const line of [
    'const padding = length(CALENDAR_PADDING);',
    'const gridGap = length(CALENDAR.gridGap);',
    'const column = length(CALENDAR.column);',
    'const weekdayHeight = length(CALENDAR.weekdayHeight);',
    'const cellHeight = length(CALENDAR.cellHeight);',
    'const navSize = length(CALENDAR.navSize);',
    'const daySize = length(CALENDAR.daySize);',
    'cannot be read as a length of the calendar`',
  ]) {
    assert.ok(spatial.includes(line), `SpatialCalendar no longer says "${line}"`);
  }
  // The nav keeps 3px below it in plastic for the drop it stands on, and glass.css stands it flush.
  assert.ok(spatial.includes("const navMargin = glass ? 0 : length(CALENDAR.navMargin);"), "the head is 3px taller in plastic than under glass");
  // The states of a day stand in the order the rules cascade: chosen over held over hovered over today over
  // rest, and a disabled day keeps rest.
  const look = spatial.slice(spatial.indexOf("const look = disabled"), spatial.indexOf("const paint = React.useMemo"));
  assert.ok(look.includes("? { state: \"rest\""), "a disabled day keeps rest");
  assert.ok(look.includes("flags.selected") && look.includes('{ state: "rest" as const, finish: glass ? ("plain" as const) : ("button" as const)'), "a chosen day reads as rest and wears its own look");
  assert.ok(look.includes('finish: glass ? ("plain" as const) : ("button" as const)'), "chosen, the tile is the dome-and-rim-and-bevel button finish in plastic, the clear drop under glass");
  assert.ok(look.includes("paintPressedFace"), "held, the tile wears the well");
  // The dot of a marked day rides on the face of the tile, whatever state it stands in.
  assert.ok(spatial.includes("look.paint?.(ctx, k);") && spatial.includes("if (marked) paintMark(ctx, k);"), "the mark paints with the face");
  // The ink of a chosen tile is the one its rule writes: --gz-reward-text, from the surface's own ink.
  assert.ok(spatial.includes('tone={disabled || flags.outside ? "muted" : "auto"}'), "the day's number is the ink of its face, muted where the rule mutes it");
  // The band of a range rounds its cells where the rule does, and a chosen tile is carried by the jelly.
  assert.ok(spatial.includes("flags.rangeEnd ? [0, 1, 1, 0] : flags.rangeStart ? [1, 0, 0, 1]"), "the cells round where an end stands, the end after the start");
  assert.ok(spatial.includes("pose={jelly}"), "the chosen tile is carried by the jelly");
  // data-outside is the muted ink at the rule's 70% share, data-disabled at its 55% — the share the kit's
  // disabled controls keep (state.ts), read here from its own words.
  assert.equal(CALENDAR.outsideAlpha, 0.7);
  assert.ok(source("../src/spatial/state.ts").includes("control: 0.55"), "the disabled share is the kit's own");
  plastic.declares(".gz-calendar__day[data-outside]", "color: color-mix(in srgb, var(--gz-text-muted) 70%, transparent)");
  plastic.declares(".gz-calendar__day:disabled", "color: color-mix(in srgb, var(--gz-text-muted) 55%, transparent)");
});

test("the days speak to the mirror as the 2D grid does, as far as the mirror carries them", () => {
  const spatial = source("../src/spatial/components/spatial-calendar.tsx");
  const input = source("../src/spatial/input.tsx");
  const entry = source("../src/docs/entries/spatial-calendar.ts");

  // The board is a grid on the mirror, named by the prop or by its title; the days are its buttons, in the
  // rows of the list.
  assert.ok(spatial.includes('useSpatialGroup(groupId, gridLabel, "grid")'), "the board is a grid group");
  assert.ok(spatial.includes('const gridLabel = props["aria-label"] ?? title;'), "named by the prop, or by the month");
  assert.ok(spatial.includes('label="Previous month"') && spatial.includes('label="Next month"'), "the nav buttons say what they do");
  assert.ok(spatial.includes('fmtDay.format(d) + (markedKeys.has(calendarKey(d)) ? ", marked" : "")'), "a day is read with its date, and `, marked` where it is one");
  assert.ok(spatial.includes(`id={\`\${groupId}-day-\${calendarKey(d)}\`}`), "a day is known by its date, as the 2D one is by data-day");

  // The mirror steps a grid's rows by the list: a grid steps no options of its own.
  const group = input.slice(input.indexOf('if (m.kind === "group")'), input.indexOf('if (m.kind === "layer")'));
  assert.ok(group.includes('stepList(spatial, e.key, m.role !== "grid", true)'), "a grid steps its rows through the list");
  assert.ok(group.includes("const vertical = stepsVertically(m.role);") && group.includes("if (!vertical) return;"), "and moves no option itself");
  // What is still missing is said on the page, and nowhere else is it promised.
  assert.ok(entry.includes("the mirror carries only the row stepping, and every day is a tab stop of its own"), "the keyboard gap is written down");
  assert.ok(entry.includes("`aria-selected` has no place on the mirror's buttons yet"), "the state attribute gap is written down");
  assert.ok(entry.includes('`aria-live=\\"polite\\"` is not carried either'), "the live month is written down");
  assert.ok(entry.includes('role=\\"columnheader\\"'), "the weekday headers' roles are written down as a gap");
  assert.match(entry, /section: "Forms"/);
  assert.match(entry, /dependencies: \["three", "@react-three\/fiber"\]/);
});

test("the head is the 2D one's: the month and the year, the two navs, and the row of weekdays", () => {
  const spatial = source("../src/spatial/components/spatial-calendar.tsx");
  const style = source("../src/spatial/text-style.ts");

  // The title: --gz-font-size-md, every word capitalised, the month and year the locale names. The kit's
  // label variant is exactly that size, and the board capitalises the words itself.
  plastic.declares(".gz-calendar__title", "font-size: var(--gz-font-size-md)", "text-transform: capitalize");
  assert.ok(spatial.includes("const title = capitalized(fmtMonth.format(shown));"), "the title is the month and year, capitalised");
  assert.ok(spatial.includes('<SpatialText variant="label" align="center"'), "the title is set at the kit's size-md variant");
  assert.ok(style.includes("case \"label\":\n      return { size: f.sizeMd,"), "the label variant is --gz-font-size-md");
  assert.ok(twoD.includes('<div id={titleId} className="gz-calendar__title" aria-live="polite">{fmtMonth.format(month)}</div>'), "the 2D title is the same words, announced live");
  // The title sits between the two navs, centred on the line the head keeps for them: --gz-space-2 between,
  // a --gz-size-control-sm square either end, and the 3px the drop stands on below it.
  plastic.declares(".gz-calendar__head", "align-items: center", "justify-content: space-between");
  assert.ok(spatial.includes("const headHeight = navSize + navMargin;"), "the head is as tall as a nav and its drop room");
  assert.ok(spatial.includes('box={{ x: navSize + headItemGap, y: padding, width: gridWidth - 2 * (navSize + headItemGap), height: headHeight }}'), "the title is centred between the navs");
  assert.ok(spatial.includes('box={{ x: 0, y: padding, width: navSize, height: navSize }}') && spatial.includes('box={{ x: gridWidth - navSize, y: padding, width: navSize, height: navSize }}'), "a nav at each end of the head");

  // The navs: a thin outline on the small radius, the rim and a 3px drop in plastic — 4px and a rise of one
  // while hovered, the well and 3px down while held; under Liquid Glass a clear pill of the hover fill on the
  // rule's own soft shadow, no border. Neither state writes a filter, so the button neither brightens nor swells.
  plastic.declares(
    ".gz-calendar__nav",
    "border: var(--gz-border-thin) solid var(--gz-outline)",
    "border-radius: var(--gz-radius-sm)",
    "box-shadow: var(--gz-shadow-rim), 0 3px 0 var(--gz-outline)",
  );
  plastic.declares(".gz-calendar__nav:hover", "translate: 0 -1px", "box-shadow: var(--gz-shadow-rim), 0 4px 0 var(--gz-outline)");
  plastic.declares(".gz-calendar__nav:active", "translate: 0 3px", "box-shadow: var(--gz-shadow-well), 0 0 0 var(--gz-outline)");
  glass.declares(
    ".gz-calendar__nav",
    "border-width: 0",
    "border-radius: var(--gz-radius-full)",
    "background: var(--gz-glass-sheen), var(--gz-glass-fill-hover)",
    "box-shadow: var(--gz-glass-rim), 0 3px 8px -3px rgb(0 0 0 / 0.25)",
    "margin-bottom: 0",
  );
  assert.equal(CALENDAR.navHoverRise, 1);
  assert.equal(CALENDAR.navPressSink, 3);
  assert.equal(CALENDAR.navGlassShadow, glass.declaration(".gz-calendar__nav", "box-shadow").split(", ")[1]);
  assert.ok(spatial.includes("finish={glass ? \"plain\" : pressed ? \"well\" : \"plastic\"}"), "the dome over the face, in its well while held");
  assert.ok(spatial.includes("relief={glass ? \"raised\" : pressed ? \"flat\" : \"raised\"}"), "held, the button stands flush, as translate 0 3px is");
  assert.ok(spatial.includes("depth={glass || pressed ? undefined : hovered ? hoverDrop.y + CALENDAR.navHoverRise : restDrop.y}"), "it stands 3px on its outline, 4px and a rise while hovered");
  assert.ok(spatial.includes("veil={glass ? \"hover\" : undefined}"), "under glass it always wears the clear hover fill");
  assert.ok(spatial.includes("radius={glass ? tokens.radius.full : tokens.radius.sm}"), "a pill under glass, the small radius in plastic");
  assert.ok(spatial.includes("feedback={pressed || hovered ? NO_FILTER : undefined}"), "no filter, in either state, in either material");
  // The chevron of the kit, 16px, turned round for the month before, as the 2D one turns its glyph.
  assert.ok(spatial.includes('rotation={back ? 180 : 0}'), "the previous month's chevron is turned round");
  assert.ok(twoD.includes('<ChevronGlyph style={{ rotate: "180deg" }} />'), "as the 2D one turns its own");

  // The month before and the month after, as the 2D one steps them.
  assert.ok(spatial.includes("onPress={() => setMonth(addCalendarMonths(shown, -1))}"), "the month before");
  assert.ok(spatial.includes("onPress={() => setMonth(addCalendarMonths(shown, 1))}"), "the month after");
  assert.ok(twoD.includes("onClick={() => setMonth(addMonths(month, -1))}") && twoD.includes("onClick={() => setMonth(addMonths(month, 1))}"), "as the 2D navs step them");
  // The labels the 2D buttons give assistive technology.
  assert.ok(twoD.includes('aria-label="Previous month"') && twoD.includes('aria-label="Next month"'), "the 2D navs are named");
  assert.ok(spatial.includes('label="Previous month"') && spatial.includes('label="Next month"'), "and so are the Spatial ones");

  // The row of weekdays: the first two letters of the short name, capitalised, muted at size-sm, over the
  // month's first week — the long name said to assistive technology by the 2D one.
  plastic.declares(".gz-calendar__weekday", "color: var(--gz-text-muted)", "font-size: var(--gz-font-size-sm)", "text-transform: capitalize");
  assert.ok(spatial.includes("{capitalized(fmtWeekday.format(d).slice(0, 2))}"), "the first two letters of the short name, capitalised");
  assert.ok(twoD.includes("{fmtWeekday.format(d).slice(0, 2)}"), "as the 2D header shows it");
  assert.ok(spatial.includes('variant="small" tone="muted"'), "muted at size-sm");
  assert.ok(spatial.includes("weeks[0].map"), "the header row is the month's first week");
  assert.ok(twoD.includes('aria-label={fmtWeekdayLong.format(d)}'), "the 2D header names its weekday in full");

  // The week begins on Monday or on Sunday, as the 2D component defaults and the prop turns; the names come
  // from the locale, as the 2D formatters take it.
  assert.ok(twoD.includes("weekStartsOn = 1"), "the 2D week begins on Monday");
  assert.ok(spatial.includes("weekStartsOn = 1"), "and so does the Spatial one");
  for (const words of ['new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" })', 'new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long", year: "numeric" })', 'new Intl.DateTimeFormat(locale, { weekday: "short" })', 'new Intl.DateTimeFormat(locale, { weekday: "long" })']) {
    assert.ok(twoD.includes(words), `the 2D calendar formats with ${words}`);
    assert.ok(spatial.includes(words), `and so does the Spatial one`);
  }
});
