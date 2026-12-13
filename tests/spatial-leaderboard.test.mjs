// The kit's leaderboard (leaderboard-state.ts) held against the 2D component (src/components/ui/leaderboard.tsx) and the
// rules it names (.gz-ranks* in components.css and glass.css). Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { plastic } from "./kit-css.mjs";
import {
  LEADERBOARD_LABELS, LEADERBOARD_ROW, deltaDirection, deltaMark, deltaText, fill, initialOf, podiumOrder, rowText, splitRanks,
} from "../src/spatial/leaderboard-state.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const board = source("../src/components/ui/leaderboard.tsx");
const component = source("../src/spatial/components/spatial-leaderboard.tsx");

test("the rules the board names are in the stylesheet", () => {
  plastic.declares(".gz-ranks__row", "min-height: 56px", "padding: 6px var(--gz-space-3)", "border: var(--gz-border-thin) solid var(--gz-outline)", "border-radius: var(--gz-radius-lg)");
  plastic.declares(".gz-ranks__delta", "display: inline-flex", "color: var(--gz-text-muted)");
  plastic.declares('.gz-ranks__delta[data-dir="down"]', "color: var(--gz-danger-ink)");
});

test("the 2D file's lines this file copies", () => {
  for (const line of [
    "  const order = [top[1], top[0], top[2]].filter(Boolean) as LeaderboardEntry<T>[];",
    "  const sorted = React.useMemo(() => [...entries].sort((a, b) => a.rank - b.rank), [entries]);",
    "  const top = podium ? sorted.slice(0, 3) : [];",
    "  const rest = podium ? sorted.slice(3) : sorted;",
    "  const dir = delta > 0 ? \"up\" : delta < 0 ? \"down\" : \"same\";",
    "  const text = dir === \"up\" ? fill(L.up, { count: delta }) : dir === \"down\" ? fill(L.down, { count: -delta }) : L.same;",
    "  const text = (e: LeaderboardEntry<T>) => fill(L.row, { rank: e.rank, name: e.name, score: String(formatScore(e.score)).replace(/\\s+/g, \" \") });",
    "const defaultScore = (n: number) => new Intl.NumberFormat(\"en\").format(n);",
  ]) {
    assert.ok(board.includes(line), `the 2D source has no line: ${line}`);
  }
  assert.equal(LEADERBOARD_LABELS.empty, "Nobody on the board yet.");
  assert.deepEqual([LEADERBOARD_ROW.minHeight, LEADERBOARD_ROW.padY], [56, 6]);
});

test("the podium is 2, 1, 3; the rows start after the third place", () => {
  assert.deepEqual(podiumOrder(["a", "b", "c"]), ["b", "a", "c"]);
  assert.deepEqual(podiumOrder(["a"]), ["a"]);
  const entries = [{ rank: 5, name: "e" }, { rank: 2, name: "b" }, { rank: 1, name: "a" }, { rank: 3, name: "c" }, { rank: 4, name: "d" }];
  const { top, rest } = splitRanks(entries, true);
  assert.deepEqual(top.map((e) => e.rank), [1, 2, 3]);
  assert.deepEqual(rest.map((e) => e.rank), [4, 5]);
  assert.equal(splitRanks(entries, false).top.length, 0);
  assert.equal(splitRanks(entries, false).rest.length, 5);
});

test("the rank change and the row's words", () => {
  assert.equal(deltaDirection(3), "up");
  assert.equal(deltaDirection(-2), "down");
  assert.equal(deltaDirection(0), "same");
  assert.equal(deltaDirection(undefined), null);
  assert.equal(deltaText(3, LEADERBOARD_LABELS), "up 3");
  assert.equal(deltaText(-2, LEADERBOARD_LABELS), "down 2");
  assert.equal(deltaText(0, LEADERBOARD_LABELS), "no change");
  assert.equal(deltaMark(-2), "▼2");
  assert.equal(deltaMark(0), "–");
  assert.equal(rowText({ rank: 1, name: "Ada" }, "12,450", LEADERBOARD_LABELS), "1, Ada, 12,450");
  assert.equal(fill("Page {n}", { n: 2 }), "Page 2");
  assert.equal(initialOf("ada"), "A");
});

test("negative: a delta of zero is no change, not up", () => {
  assert.notEqual(deltaDirection(0), "up");
});

test("the component is the 2D board on the kit's parts: period tabs, a podium, a list of rows, load more", () => {
  assert.ok(component.includes("export { SpatialLeaderboard };"), "one export");
  assert.ok(component.includes("<SpatialTabs"), "the periods are tabs");
  assert.ok(component.includes("<SpatialList"), "the rows are a SpatialList");
  assert.ok(component.includes("<SpatialScroller"), "in a SpatialScroller");
  assert.ok(component.includes("<SpatialButton"), "load more is a button");
  assert.ok(component.includes("\"list\"") && component.includes("\"listitem\""), "a list of listitems on the mirror");
  assert.ok(component.includes("splitRanks("), "the podium and the rows are split by the copied rule");
});
