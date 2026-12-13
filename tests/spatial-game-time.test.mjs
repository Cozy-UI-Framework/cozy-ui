// The Goozz Spatial copy of the game clock text (src/spatial/game-time.ts) agrees with the 2D one: the test slices
// formatDuration out of src/components/ui/game-core.tsx (a module that loads React, so it cannot be imported), strips
// its types and runs it. Run: node --import ./tests/resolve-ts.mjs --test tests/spatial-game-time.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import { formatDuration } from "../src/spatial/game-time.ts";

/** The source of `export function name` from a 2D module: from its first line to the `}` that closes it at column 0. */
function functionSource(path, name) {
  const text = readFileSync(new URL(path, import.meta.url), "utf8");
  const start = text.indexOf(`export function ${name}(`);
  assert.ok(start >= 0, `${path} has no export function ${name}`);
  const end = text.indexOf("\n}\n", start);
  return text.slice(start, end + 2).replace(/^export /, "");
}
const twoDee = new Function(`${stripTypeScriptTypes(functionSource("../src/components/ui/game-core.tsx", "formatDuration"))}; return formatDuration;`)();

const MS = [-5000, 0, 1, 999, 1000, 1001, 45_000, 59_000, 60_000, 61_000, 272_000, 599_000, 600_000, 3_599_000, 3_600_000, 3_909_000, 7_500_000, 86_399_000, 86_400_000, 100_800_000, 188_000_000];

test("the 2D function ran from its own source answers what the 2D docs say", () => {
  // If the slicing broke, every test below would compare a thing with itself: pin the 2D answers first.
  assert.equal(twoDee(45_000), "0:45");
  assert.equal(twoDee(272_000), "4:32");
  assert.equal(twoDee(3_909_000), "1:05:09");
  assert.equal(twoDee(100_800_000, "short"), "1d 4h");
});

test("the copy answers as the 2D function does, in both styles, over every length the rule branches on", () => {
  for (const ms of MS) {
    for (const style of ["clock", "short"]) assert.equal(formatDuration(ms, style), twoDee(ms, style), `${ms}ms ${style}`);
  }
});

test("negative: a copy that rounds down instead of up would read 1.5 s as 0:01, where the 2D clock says 0:02", () => {
  assert.equal(formatDuration(1500), "0:02");
  assert.equal(formatDuration(1500, "short"), "2s");
  assert.equal(twoDee(1500), "0:02");
});
