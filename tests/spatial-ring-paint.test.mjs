// The ring of a buff (.gz-buffs__ring) and of a timer (.gz-timer__ring) as src/spatial/ring-paint.ts paints it, held
// against their rules and the 2D components that draw them, and the clock hook of a countdown held against game-core's.
// Run: node --import ./tests/resolve-ts.mjs --test tests/spatial-ring-paint.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { plastic } from "./kit-css.mjs";
import { paintRing, ringGeometry } from "../src/spatial/ring-paint.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const near = (a, b, what) => assert.ok(Math.abs(a - b) < 1e-9, `${what}: ${a} is not ${b}`);

/** A canvas context that records every call and every property put on it. */
function recorder() {
  const calls = [];
  const ctx = new Proxy({}, { get: (_, key) => (...args) => void calls.push([key, ...args]), set: (_, key, value) => (calls.push([`=${String(key)}`, value]), true) });
  return { ctx, calls };
}
const BUFF = { side: 52, view: 40, radius: 17, stroke: 4.5, fraction: 0.25, track: "T", arc: "A" };

test("the rings are the circles the 2D components draw, in the units of their viewBox", () => {
  assert.ok(source("../src/components/ui/buff-bar.tsx").includes('viewBox="0 0 40 40"') && source("../src/components/ui/buff-bar.tsx").includes('r="17"'));
  assert.ok(source("../src/components/ui/growth-timer.tsx").includes('viewBox="0 0 44 44"') && source("../src/components/ui/growth-timer.tsx").includes('r="18"'));
  plastic.declares(".gz-buffs__ring circle", "fill: none", "stroke-width: 4.5");
  plastic.declares(".gz-timer__ring circle", "fill: none", "stroke-width: 5");
  plastic.declares(".gz-buffs__arc", "stroke: var(--tone)", "stroke-linecap: round");
  plastic.declares(".gz-timer__arc", "stroke: var(--gz-success)", "stroke-linecap: round");
  plastic.declares('.gz-buffs__buff[data-permanent] .gz-buffs__arc', "stroke-dasharray: 3 4.5");
  plastic.declares('.gz-timer[data-paused] .gz-timer__arc', "stroke-dasharray: 4 3.2");
  plastic.declares(".gz-buffs__ring", "rotate: -90deg");
  plastic.declares(".gz-timer__ring", "rotate: -90deg");
});

test("a ring scales with the element it fills", () => {
  const g = ringGeometry(BUFF, 2);
  near(g.unit, (52 / 40) * 2, "canvas px per viewBox unit");
  near(g.centre, 52, "centre");
  near(g.radius, 17 * 2.6, "radius");
  near(g.width, 4.5 * 2.6, "stroke");
  near(g.circumference, 2 * Math.PI * 17 * 2.6, "circumference");
});

test("the track is a full circle, the arc starts at the top and runs clockwise for its fraction", () => {
  const { ctx, calls } = recorder();
  paintRing(ctx, 1, BUFF);
  const arcs = calls.filter(([name]) => name === "arc");
  assert.equal(arcs.length, 2);
  assert.deepEqual(arcs[0].slice(4), [0, 2 * Math.PI], "the track");
  assert.deepEqual(arcs[1].slice(4), [-Math.PI / 2, 0], "a quarter: from the top to three o'clock");
  const caps = calls.filter(([name]) => name === "=lineCap").map(([, value]) => value);
  assert.deepEqual(caps, ["butt", "round"], "square track, round arc");
  const styles = calls.filter(([name]) => name === "=strokeStyle").map(([, value]) => value);
  assert.deepEqual(styles, ["T", "A"]);
});

test("an arc of nothing draws only the track, a full one a whole circle, and a fraction is held to 0..1", () => {
  for (const [fraction, arcs] of [[0, 1], [1, 2], [5, 2], [-1, 1]]) {
    const { ctx, calls } = recorder();
    paintRing(ctx, 1, { ...BUFF, fraction });
    assert.equal(calls.filter(([name]) => name === "arc").length, arcs, `fraction ${fraction}`);
  }
  const { ctx, calls } = recorder();
  paintRing(ctx, 1, { ...BUFF, fraction: 7 });
  assert.deepEqual(calls.filter(([name]) => name === "arc")[1].slice(4), [-Math.PI / 2, (3 * Math.PI) / 2]);
});

test("a dash given by the rule runs all the way round in the path's own 0..100 units, shifted by the offset", () => {
  const { ctx, calls } = recorder();
  paintRing(ctx, 1, { ...BUFF, fraction: 1, dash: [3, 4.5] });
  const piece = (2 * Math.PI * 17 * 1.3) / 100;
  const dash = calls.find(([name]) => name === "setLineDash")[1];
  near(dash[0], 3 * piece, "dash");
  near(dash[1], 4.5 * piece, "gap");
  assert.equal(calls.find(([name]) => name === "=lineDashOffset")[1], 0, "a full ring has no offset");
  const half = recorder();
  paintRing(half.ctx, 1, { ...BUFF, fraction: 0.5, dash: [4, 3.2] });
  near(half.calls.find(([name]) => name === "=lineDashOffset")[1], 50 * piece, "half: the pattern starts 50 units in");
  assert.equal(half.calls.filter(([name]) => name === "arc")[1].slice(4)[1], (3 * Math.PI) / 2, "the dashed arc is the whole circle, as the 2D rule's dasharray makes it");
});

test("negative: a ring painted from the wrong side would not start at the top", () => {
  const { ctx, calls } = recorder();
  paintRing(ctx, 1, BUFF);
  assert.notEqual(calls.filter(([name]) => name === "arc")[1][4], 0, "an arc that began at three o'clock would be rotated 90 degrees off");
});

test("the clock hook of a countdown is game-core's useNow: the same interval and the same Date.now()", () => {
  const core = source("../src/components/ui/game-core.tsx");
  const hook = source("../src/spatial/use-now.ts");
  assert.ok(core.includes("export function useNow(intervalMs = 1000, enabled = true): number {"));
  assert.ok(hook.includes("export function useSpatialNow(intervalMs = 1000, enabled = true): number {"));
  for (const line of ["React.useState(() => Date.now())", "setNow(Date.now());", "}, [intervalMs, enabled]);"]) assert.ok(core.includes(line) && hook.includes(line), line);
  assert.ok(hook.includes("window.setInterval(() => setNow(Date.now()), intervalMs)"));
});
