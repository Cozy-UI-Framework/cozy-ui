// The kit's day clock (day-clock-state.ts) held against its rules (.gz-clock* in components.css, glass.css) and the 2D
// component (src/components/ui/day-clock.tsx): every copied function is a line of that source, and the component's
// wiring is read from its text. Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { glass, plastic } from "./kit-css.mjs";
import {
  DAY_CLOCK_CHIP, DAY_CLOCK_LABELS, DAY_CLOCK_SKY, DAY_CLOCK_TAG, DAY_CLOCK_TIME_REM, DAY_CLOCK_WIDTH, SKY_KEYS, WEATHER_TINT,
  dayClockChipIcon, dayClockSkyHeight, dayClockTimePx, dayClockWidth, daylight, daySpoken, fill, formatTime, isNight, skyColors, wrapMinutes,
} from "../src/spatial/day-clock-state.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const dial = source("../src/components/ui/day-clock.tsx");
const component = source("../src/spatial/components/spatial-day-clock.tsx");

test("the lengths are the rule's, in plastic and under Liquid Glass", () => {
  plastic.declares(".gz-clock", "--w: 240px", "display: grid", "gap: 10px", "width: min(100%, var(--w))");
  plastic.declares('.gz-clock[data-size="sm"]', "--w: 180px");
  plastic.declares('.gz-clock[data-size="lg"]', "--w: 320px");
  plastic.declares(".gz-clock__sky", "aspect-ratio: 5 / 3", "border: var(--gz-border-thick) solid var(--gz-outline)", "border-radius: var(--gz-radius-lg)", "box-shadow: var(--gz-shadow-well), 0 3px 0 var(--gz-outline)");
  plastic.declares(".gz-clock__time", "font-size: 1.9rem", "font-weight: 800", "line-height: 1");
  plastic.declares('.gz-clock[data-size="sm"] .gz-clock__time', "font-size: 1.5rem");
  plastic.declares('.gz-clock[data-size="lg"] .gz-clock__time', "font-size: 2.4rem");
  plastic.declares(".gz-clock__readout", "gap: 4px", "text-align: center");
  plastic.declares(".gz-clock__line", "gap: 2px 10px", "font-size: var(--gz-font-size-sm)");
  plastic.declares(".gz-clock__tags", "gap: 6px");
  plastic.declares(".gz-clock__tag", "min-height: 30px", "padding: 2px 10px 2px 5px", "border: var(--gz-border-thin) solid var(--gz-outline)", "border-radius: var(--gz-radius-full)", "background: var(--gz-surface-top)", "box-shadow: 0 2px 0 var(--gz-outline)", "font-size: 0.85rem");
  plastic.declares(".gz-clock__tag svg", "width: 22px", "height: 22px");
  plastic.declares('.gz-clock[data-variant="chip"]', "min-height: 44px", "padding: 4px 14px 4px 8px", "gap: 10px");
  plastic.declares(".gz-clock__icon", "width: 30px", "height: 30px");
  glass.declares(".gz-clock__sky", "box-shadow: var(--gz-glass-rim), var(--gz-glass-float)");
  assert.deepEqual(
    [DAY_CLOCK_WIDTH.sm, DAY_CLOCK_WIDTH.md, DAY_CLOCK_WIDTH.lg, DAY_CLOCK_TIME_REM.sm, DAY_CLOCK_TIME_REM.md, DAY_CLOCK_TIME_REM.lg],
    [180, 240, 320, 1.5, 1.9, 2.4],
  );
  assert.deepEqual([DAY_CLOCK_SKY.aspectW, DAY_CLOCK_SKY.aspectH, DAY_CLOCK_SKY.viewW, DAY_CLOCK_SKY.viewH], [5, 3, 200, 120]);
  assert.deepEqual([DAY_CLOCK_TAG.minHeight, DAY_CLOCK_TAG.icon, DAY_CLOCK_TAG.fontRem], [30, 22, 0.85]);
  assert.deepEqual([DAY_CLOCK_CHIP.minHeight, DAY_CLOCK_CHIP.icon, DAY_CLOCK_CHIP.iconSm, DAY_CLOCK_CHIP.iconLg], [44, 30, 24, 38]);
});

test("the sky is 5 by 3 at every size, and the time text is the rule's size", () => {
  assert.equal(dayClockSkyHeight("md"), 144);
  assert.equal(dayClockSkyHeight("sm"), 108);
  assert.equal(dayClockSkyHeight("lg"), 192);
  assert.equal(dayClockWidth("sm"), 180);
  assert.equal(dayClockTimePx("md"), 30.4);
  assert.ok(Math.abs(dayClockTimePx("lg", 10) - 24) < 1e-9);
  assert.equal(dayClockChipIcon("md"), 30);
});

test("the 2D functions this file copies are the same lines of the 2D component", () => {
  for (const line of [
    "const daylight = (m: number) => Math.max(0, Math.min(1, Math.sin((Math.PI * (m - 330)) / 780) * 2.4));",
    "const WEATHER_TINT: Record<Weather, [string, number]> = { sunny: [\"#ffffff\", 0], cloudy: [\"#8A97A6\", 0.35], rain: [\"#74818F\", 0.5], storm: [\"#4F5966\", 0.62], snow: [\"#C7D2DD\", 0.35] };",
    "  [0, \"#1B2547\", \"#2D3A66\"], [300, \"#25305A\", \"#3F4A7C\"], [360, \"#6C7BB0\", \"#F0A988\"], [450, \"#7DB4E2\", \"#F6D9A8\"],",
    "  let i = KEYS.findIndex((k) => k[0] > minutes) - 1;",
    "  if (i < 0) i = KEYS.length - 2;",
    "const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));",
    "const toHex = (rgb: string) => \"#\" + (rgb.match(/\\d+/g) ?? []).map((n) => Number(n).toString(16).padStart(2, \"0\")).join(\"\");",
    "const fill = (text: string, vars: Record<string, string | number>) => text.replace(/\\{(\\w+)\\}/g, (m, k) => (k in vars ? String(vars[k]) : m));",
    "  const m = ((Math.floor(minutes) % 1440) + 1440) % 1440;",
    "  if (use24h) return `${String(h).padStart(2, \"0\")}:${mm}`;",
    "  return `${h % 12 === 0 ? 12 : h % 12}:${mm} ${h < 12 ? L.am : L.pm}`;",
    "  const m = ((minutes % 1440) + 1440) % 1440;",
  ]) {
    assert.ok(dial.includes(line), `the 2D source has no line: ${line}`);
  }
  assert.ok(dial.includes("  const [top, bottom] = skyColors(m, weather);"), "the 2D sky is coloured by skyColors");
  assert.equal(DAY_CLOCK_LABELS.clock, "Game clock");
  assert.ok(dial.includes('clock: "Game clock", day: "Day {day}", year: "Year {year}", am: "AM", pm: "PM",'), "the built-in labels are the 2D ones");
});

test("the functions give the 2D clock's times, colours and daylight", () => {
  assert.equal(formatTime(450, false, DAY_CLOCK_LABELS), "7:30 AM");
  assert.equal(formatTime(0, false, DAY_CLOCK_LABELS), "12:00 AM");
  assert.equal(formatTime(720, false, DAY_CLOCK_LABELS), "12:00 PM");
  assert.equal(formatTime(1439, false, DAY_CLOCK_LABELS), "11:59 PM");
  assert.equal(formatTime(1000, true, DAY_CLOCK_LABELS), "16:40");
  assert.equal(formatTime(-60, true, DAY_CLOCK_LABELS), "23:00", "minutes wrap round the day");
  assert.equal(wrapMinutes(1500), 60);
  assert.equal(fill("Day {day} of {year}", { day: 12 }), "Day 12 of {year}", "a name not given stays");
  assert.equal(daylight(720), 1);
  assert.equal(daylight(0), 0);
  assert.equal(isNight(120), true);
  assert.equal(isNight(720), false);
  assert.equal(skyColors(450, "sunny")[0], "rgb(125,180,226)", "at 7:30 the top is the 2D key #7DB4E2");
  const storm = skyColors(720, "storm")[0], sunny = skyColors(720, "sunny")[0];
  assert.notEqual(storm, sunny, "weather tints the sky");
  assert.equal(WEATHER_TINT.sunny[1], 0);
  assert.equal(SKY_KEYS.length, 12);
});

test("the spoken name is the group's label, as the 2D group reads it", () => {
  const spoken = daySpoken(
    { weekday: "Mon", day: 12, season: "spring", minutes: 450, weather: "sunny", use24h: false },
    DAY_CLOCK_LABELS,
  );
  assert.equal(spoken, "Mon, Day 12, Spring, 7:30 AM, Sunny");
  assert.equal(daySpoken({ day: 3, season: "winter", year: 2, minutes: 1000, weather: "snow", use24h: true }, DAY_CLOCK_LABELS), "Day 3, Winter, Year 2, 16:40, Snow");
});

test("the component is the 2D clock's sky through SpatialIcon, its readout and its tags on the kit's parts", () => {
  assert.ok(component.includes("export { SpatialDayClock };"), "one export");
  assert.ok(component.includes('from "@/components/ui/day-clock"'), "the 2D sky is the 2D component's own svg");
  assert.ok(component.includes("<DayClock"), "the sky is drawn from the 2D DayClock");
  assert.ok(component.includes("<SpatialIcon"), "the sky goes through SpatialIcon");
  assert.ok(component.includes("height={"), "SpatialIcon is given the sky's height");
  assert.ok(component.includes("<SeasonIcon") && component.includes("<WeatherIcon"), "the tags use the 2D season and weather glyphs");
  assert.ok(component.includes("useSpatialGroup(") && component.includes("\"group\""), "a group on the mirror");
  assert.ok(component.includes("daySpoken("), "the group is named from the spoken clock");
});

test("negative: a sky that is not the rule's 5 to 3 (a square) is not the 2D sky", () => {
  assert.notEqual(dayClockSkyHeight("md"), dayClockWidth("md"), "a square sky would be 240 high");
  assert.equal(DAY_CLOCK_SKY.viewW / DAY_CLOCK_SKY.viewH, DAY_CLOCK_SKY.aspectW / DAY_CLOCK_SKY.aspectH, "the svg's viewBox is the rule's ratio");
});
