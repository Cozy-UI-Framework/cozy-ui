// The kit's achievements (achievements-state.ts) held against the 2D component (src/components/ui/achievements.tsx) and the
// rules it names (.gz-ach* in components.css and glass.css). Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { plastic } from "./kit-css.mjs";
import {
  ACHIEVEMENTS_LABELS, badgeSpoken, countText, fill, isUnlocked, pointsOf, progressFraction, progressText, shownBy, stateText,
} from "../src/spatial/achievements-state.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const board = source("../src/components/ui/achievements.tsx");
const component = source("../src/spatial/components/spatial-achievements.tsx");

test("the rules the badges name are in the stylesheet", () => {
  plastic.declares(".gz-ach__badge", "min-height: 128px", "padding: 12px 8px 10px", "border-radius: var(--gz-radius-lg)");
  plastic.declares(".gz-ach__prog", "height: 7px", "width: 78%", "border-radius: 99px");
});

test("the 2D file's lines this file copies", () => {
  for (const line of [
    "  const unlocked = achievements.filter(isUnlocked);",
    "  const points = unlocked.reduce((s, a) => s + (a.points ?? 0), 0);",
    "  const totalPoints = achievements.reduce((s, a) => s + (a.points ?? 0), 0);",
    "  const shown = achievements.filter((a) => (filter === \"all\" ? true : filter === \"unlocked\" ? isUnlocked(a) : !isUnlocked(a)));",
    "            const f = a.progress && a.progress.target > 0 ? Math.max(0, Math.min(1, a.progress.current / a.progress.target)) : 0;",
    "const isUnlocked = (a: Achievement<any>) => a.unlockedAt != null;",
    "  filter: \"Show\", hiddenName: \"???\", hiddenDescription: \"Keep playing to find out.\", unlockedOn: \"Unlocked {date}\", locked: \"Locked\",",
    "                  aria-label={`${name}, ${state}${!open && a.progress && !mystery ? `, ${fill(L.progress, { current: a.progress.current, target: a.progress.target })}` : \"\"}`}",
  ]) {
    assert.ok(board.includes(line), `the 2D source has no line: ${line}`);
  }
  assert.equal(ACHIEVEMENTS_LABELS.hint, "Select a badge for details.");
});

test("what is unlocked, the points, the filter and the progress", () => {
  const list = [
    { id: "a", unlockedAt: 1, points: 10 },
    { id: "b", points: 5, progress: { current: 7, target: 10 } },
    { id: "c", unlockedAt: 2, points: 20 },
  ];
  assert.equal(isUnlocked(list[0]), true);
  assert.equal(isUnlocked(list[1]), false);
  assert.deepEqual(shownBy(list, "all").map((a) => a.id), ["a", "b", "c"]);
  assert.deepEqual(shownBy(list, "unlocked").map((a) => a.id), ["a", "c"]);
  assert.deepEqual(shownBy(list, "locked").map((a) => a.id), ["b"]);
  assert.deepEqual(pointsOf(list), { points: 30, total: 35 });
  assert.equal(progressFraction({ current: 7, target: 10 }), 0.7);
  assert.equal(progressFraction({ current: 12, target: 10 }), 1, "clamped to one");
  assert.equal(progressFraction(undefined), 0);
  assert.equal(progressText({ current: 7, target: 10 }, ACHIEVEMENTS_LABELS), "7 / 10");
  assert.equal(stateText(true, "3 May 2026", ACHIEVEMENTS_LABELS), "Unlocked 3 May 2026");
  assert.equal(stateText(false, undefined, ACHIEVEMENTS_LABELS), "Locked");
  assert.equal(badgeSpoken("Rain", "Locked", { current: 7, target: 10 }, false, false, ACHIEVEMENTS_LABELS), "Rain, Locked, 7 / 10");
  assert.equal(badgeSpoken("Rain", "Unlocked", undefined, false, true, ACHIEVEMENTS_LABELS), "Rain, Unlocked");
  assert.equal(countText(1, 3, ACHIEVEMENTS_LABELS), "1 of 3 unlocked");
  assert.equal(fill("{points} pts", { points: 10 }), "10 pts");
});

test("negative: a locked badge is not in the unlocked filter", () => {
  assert.equal(shownBy([{ id: "x" }], "unlocked").length, 0);
});

test("the component is the badge grid in a list, the filter and the progress on the kit's parts", () => {
  assert.ok(component.includes("export { SpatialAchievements };"), "one export");
  assert.ok(component.includes("<SpatialToggleGroup") && component.includes("<SpatialToggleGroupItem"), "the filter is a toggle group");
  assert.ok(component.includes("<SpatialProgress"), "the meter is a SpatialProgress");
  assert.ok(component.includes("<SpatialList") && component.includes("<SpatialScroller"), "the badges are a list in a scroller");
  assert.ok(component.includes("shownBy("), "the filter is the copied rule");
  assert.ok(component.includes("\"listitem\""), "a badge is a listitem");
});
