// The kit's daily reward calendar (daily-reward-state.ts) held against its rule (.gz-daily in components.css and glass.css),
// the 2D DailyReward's own source (src/components/ui/daily-reward.tsx: its labels, its fill and its tile states, sliced and run)
// and the Spatial part that draws it. Run: node --import ./tests/resolve-ts.mjs --test tests/spatial-daily-reward.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import { glass, kitPlays, plastic } from "./kit-css.mjs";
import * as local from "../src/spatial/daily-reward-state.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const twoDeeText = source("../src/components/ui/daily-reward.tsx");

/** The source of a labelled const (to the end of its object literal) or of a function (to its closing brace). */
function declaration(name) {
  const fn = twoDeeText.indexOf(`function ${name}(`);
  if (fn >= 0) return twoDeeText.slice(fn, twoDeeText.indexOf("\n}\n", fn) + 2);
  const one = twoDeeText.search(new RegExp(`const ${name}\\b[^=\\n]*=`));
  if (one < 0) throw new Error(`daily-reward.tsx has no ${name}`);
  const end = name === "DEFAULT_LABELS" ? twoDeeText.indexOf("\n};", one) + 3 : twoDeeText.indexOf("\n", one);
  return twoDeeText.slice(one, end);
}
const twoDee = new Function(`${stripTypeScriptTypes(["DEFAULT_LABELS", "fill"].map(declaration).join("\n"))}\nreturn { DEFAULT_LABELS, fill };`)();

test("the 2D labels and fill are the Spatial calendar's, word for word", () => {
  assert.deepEqual(local.DEFAULT_DAILY_LABELS, twoDee.DEFAULT_LABELS);
  for (const [text, vars] of [["Day {day}", { day: 3 }], ["{count} day streak", { count: 4 }], ["Next reward in {time}", { time: "1:02:03" }], ["{unknown} left", { day: 1 }]]) {
    assert.equal(local.fillDailyText(text, vars), twoDee.fill(text, vars), text);
  }
});

test("a day's state and its bigness follow the 2D calendar", () => {
  const claimed = new Set([1, 2]);
  assert.equal(local.dailyTileState(1, claimed, 3), "claimed");
  assert.equal(local.dailyTileState(3, claimed, 3), "today");
  assert.equal(local.dailyTileState(2, new Set(), 3), "missed", "unclaimed and before today is missed");
  assert.equal(local.dailyTileState(4, claimed, 3), "upcoming");
  assert.equal(local.dailyTileState(4, claimed, null), "upcoming");
  assert.equal(local.isBigDay(6, 7), true, "the last day is big unless said");
  assert.equal(local.isBigDay(2, 7, true), true);
  assert.equal(local.isBigDay(6, 7, false), false, "said not big stays not big");
});

test("the rule's numbers are the stylesheet's, in plastic and under Liquid Glass", () => {
  plastic.declares(".gz-daily", "padding: 16px", "gap: 14px");
  plastic.declares(".gz-daily__grid", "gap: 10px");
  plastic.declares(".gz-daily__tile", "min-height: 108px", "padding: 8px 6px", "gap: 6px");
  plastic.declares(".gz-daily__tile[data-big]", "--rwd-icon: 52px");
  plastic.declares(".gz-daily__day", "font-size: 12.5px", "font-weight: 800", "line-height: 1.2");
  plastic.declares(".gz-daily__title", "font-size: 20px", "font-weight: 800", "line-height: 1.2");
  plastic.declares(".gz-daily__streak", "padding: 3px 12px 3px 8px", "gap: 6px", "font-size: 14px");
  plastic.declares(".gz-daily__streak svg", "width: 20px", "height: 20px");
  plastic.declares(".gz-daily__done", "width: 24px", "height: 24px");
  plastic.declares(".gz-daily__done svg", "width: 14px", "height: 14px");
  plastic.declares(".gz-daily__pill", "padding: 1px 12px", "font-size: 12.5px", "font-weight: 800");
  plastic.declares(".gz-daily__miss", "font-size: 12px", "font-weight: 800");
  plastic.declares(".gz-daily__status", "font-size: 15px", "font-weight: 800");
  plastic.declares(".gz-daily__bar", "gap: 10px 14px");
  plastic.declares(".gz-daily__bar .gz-button", "min-height: 44px");
  plastic.declares('.gz-daily__tile[data-state="claimed"]', "background: var(--gz-surface-sunken)");
  plastic.declares('.gz-daily__tile[data-state="missed"]', "border-style: dashed", "background: var(--gz-surface-sunken)");
  plastic.declares('.gz-daily__tile[data-state="today"]', "box-shadow: 0 3px 0 var(--gz-outline), 0 0 0 4px color-mix(in srgb, var(--gz-reward) 55%, transparent)");
  plastic.declares('button.gz-daily__tile[data-state="today"]', `animation: ${local.DAILY_ANIMATION.bounce}`);
  assert.ok(kitPlays(local.DAILY_ANIMATION.bounce), "the bounce is a shorthand the kit plays");
  assert.deepEqual(
    [local.DAILY_RULE.padding, local.DAILY_RULE.gap, local.DAILY_RULE.gridGap, local.DAILY_RULE.tileMinHeight, local.DAILY_RULE.tilePadY, local.DAILY_RULE.tilePadX, local.DAILY_RULE.tileGap],
    [16, 14, 10, 108, 8, 6, 6],
  );
  assert.deepEqual([local.DAILY_RULE.icon, local.DAILY_RULE.iconBig, local.DAILY_RULE.done, local.DAILY_RULE.doneCheck, local.DAILY_RULE.titlePx, local.DAILY_RULE.statusPx], [36, 52, 24, 14, 20, 15]);
  assert.deepEqual([local.DAILY_RULE.oneRowWidth, local.DAILY_RULE.narrowColumns, local.DAILY_RULE.bounce, local.DAILY_RULE.bounceSeconds], [560, 4, 5, 1.6]);
});

test("under Liquid Glass the streak and the claim pill are glass, and a claimed or missed day is a veil", () => {
  glass.declares(".gz-daily__streak", "box-shadow: var(--gz-glass-rim)");
  glass.declares(".gz-daily__pill", "background: color-mix(in srgb, var(--gz-reward) var(--gz-glass-tint), transparent)");
  glass.declares('.gz-daily__tile[data-state="claimed"]', "border-color: transparent", "box-shadow: var(--gz-glass-rim)");
  glass.declares('.gz-daily__tile[data-state="missed"]', "border-color: color-mix(in srgb, var(--gz-outline) 35%, transparent)");
});

test("the arithmetic: the columns, the grid's auto-placement of a two-column day, and the countdown's words", () => {
  assert.equal(local.dailyColumns(7, 600), 7, "one row of every slot from 560 px");
  assert.equal(local.dailyColumns(7, 400), 4, "4 on a narrow box");
  assert.equal(local.dailyColumns(7, 400, 3), 3, "a fixed count wins");
  // Seven days, the last big: a row of four takes 1 2 3 4, then 5 6 (span 1), then the big 7 needs two of the last row's places.
  assert.deepEqual(local.placeDailyCells([1, 1, 1, 1, 1, 1, 2], 4), [
    { column: 0, row: 0, span: 1 }, { column: 1, row: 0, span: 1 }, { column: 2, row: 0, span: 1 }, { column: 3, row: 0, span: 1 },
    { column: 0, row: 1, span: 1 }, { column: 1, row: 1, span: 1 }, { column: 2, row: 1, span: 2 },
  ]);
  assert.deepEqual(local.placeDailyCells([1, 2, 1], 2), [{ column: 0, row: 0, span: 1 }, { column: 0, row: 1, span: 2 }, { column: 0, row: 2, span: 1 }], "a span that does not fit starts the next row");
  assert.equal(local.nextClaimText(local.DEFAULT_DAILY_LABELS, 3_723_000), "Next reward in 1:02:03");
  assert.equal(local.nextClaimText(local.DEFAULT_DAILY_LABELS, -5), "Next reward in 0:00", "a time past is none left, in the clock form");
});

test("the Spatial part is the 2D props on the kit's list and tiles, its claim a control; it holds no look of its own", () => {
  const part = source("../src/spatial/components/spatial-daily-reward.tsx");
  for (const prop of ["days", "claimedDays", "currentDay", "streak", "canClaim", "nextClaimAt", "onClaim", "onCountdownEnd", "currencies", "columns", "bare", "labels"]) {
    assert.ok(new RegExp(`\\b${prop}\\??:`).test(part), `SpatialDailyRewardProps has ${prop}`);
  }
  assert.ok(part.includes('"list"') && part.includes("useSpatialGroup("), "the calendar is a list on the mirror");
  assert.ok(part.includes("useSpatialNow("), "the countdown runs on the kit's clock");
  assert.ok(part.includes("<SpatialRewardChip"), "a day's reward is the kit's reward chip");
  assert.ok(!/"#[0-9a-fA-F]{3,8}"|\brgba?\(/.test(part), "no colour literal");
  assert.ok(!part.includes("getContext("), "no canvas in the component");
});

test("negative: a calendar whose big day stopped spanning two columns would place its cells differently", () => {
  assert.notDeepEqual(local.placeDailyCells([1, 1, 1, 1, 1, 1, 1], 4).map((c) => c.span), local.placeDailyCells([1, 1, 1, 1, 1, 1, 2], 4).map((c) => c.span));
  assert.equal(local.DAILY_RULE.tileMinHeight, 108, "and a tile is 108 px tall at least");
});
