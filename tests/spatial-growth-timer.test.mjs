// The kit's growth timer (growth-timer-state.ts) held against its rules (.gz-timer* in components.css, glass.css), the 2D
// component (src/components/ui/growth-timer.tsx) and its clock text (game-time.ts, the copy of formatDuration). Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { glass, plastic } from "./kit-css.mjs";
import {
  GROWTH_TIMER_BAR, GROWTH_TIMER_CHIP, GROWTH_TIMER_DIAL, GROWTH_TIMER_PAUSED_DASH, GROWTH_TIMER_RING, GROWTH_TIMER_RULE, GROWTH_TIMER_SVG,
  barFraction, growthTimerChipPx, growthTimerRingPx, stepCompletion, timerDone, timerLeft, timerNow, timerProgress, timerSpoken,
} from "../src/spatial/growth-timer-state.ts";
import { formatDuration } from "../src/spatial/game-time.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const timer = source("../src/components/ui/growth-timer.tsx");
const component = source("../src/spatial/components/spatial-growth-timer.tsx");

test("the lengths are the rule's, in plastic and under Liquid Glass", () => {
  plastic.declares(".gz-timer", "--ring: 72px", "gap: 6px");
  plastic.declares('.gz-timer[data-size="sm"]', "--ring: 56px");
  plastic.declares('.gz-timer[data-size="lg"]', "--ring: 104px");
  plastic.declares(".gz-timer__time", "font-weight: 800", "line-height: 1.1");
  plastic.declares(".gz-timer__label", "font-size: var(--gz-font-size-sm)", "font-weight: 800");
  plastic.declares(".gz-timer__ring circle", "stroke-width: 5");
  plastic.declares(".gz-timer__track", "stroke: color-mix(in srgb, var(--gz-text) 14%, transparent)");
  plastic.declares(".gz-timer__arc", "stroke: var(--gz-success)", "stroke-linecap: round");
  plastic.declares(".gz-timer[data-done] .gz-timer__arc", "stroke: var(--gz-reward)");
  plastic.declares(".gz-timer[data-paused] .gz-timer__arc", "stroke-dasharray: 4 3.2");
  plastic.declares(".gz-timer__bar", "height: 14px", "border-radius: var(--gz-radius-full)");
  plastic.declares('.gz-timer[data-size="sm"] .gz-timer__bar', "height: 10px");
  plastic.declares('.gz-timer[data-size="lg"] .gz-timer__bar', "height: 20px");
  plastic.declares('.gz-timer[data-variant="chip"]', "min-height: 36px", "padding: 3px 10px 3px 8px", "gap: 8px");
  plastic.declares('.gz-timer[data-variant="chip"][data-size="sm"]', "min-height: 30px");
  plastic.declares('.gz-timer[data-variant="chip"][data-size="lg"]', "min-height: 44px");
  plastic.declares(".gz-timer__icon", "width: 22px", "height: 22px");
  glass.declares(".gz-timer__fill", "background: var(--gz-glass-sheen), color-mix(in srgb, var(--gz-success) var(--gz-glass-tint), transparent)");
  assert.deepEqual([GROWTH_TIMER_RING.sm, GROWTH_TIMER_RING.md, GROWTH_TIMER_RING.lg], [56, 72, 104]);
  assert.deepEqual([GROWTH_TIMER_SVG.view, GROWTH_TIMER_SVG.radius, GROWTH_TIMER_SVG.stroke, GROWTH_TIMER_SVG.pathLength], [44, 18, 5, 100]);
  assert.deepEqual(GROWTH_TIMER_PAUSED_DASH, [4, 3.2]);
  assert.deepEqual([GROWTH_TIMER_BAR.sm, GROWTH_TIMER_BAR.md, GROWTH_TIMER_BAR.lg], [10, 14, 20]);
  assert.deepEqual([GROWTH_TIMER_CHIP.sm, GROWTH_TIMER_CHIP.md, GROWTH_TIMER_CHIP.lg], [30, 36, 44]);
  assert.deepEqual([GROWTH_TIMER_DIAL.timeShare, GROWTH_TIMER_DIAL.iconShare, GROWTH_TIMER_DIAL.insetShare], [0.2, 0.26, 0.14]);
  assert.equal(GROWTH_TIMER_RULE.arcWords, "var(--gz-success)");
  assert.equal(growthTimerRingPx("md"), 72);
  assert.equal(growthTimerChipPx("lg"), 44);
});

test("the 2D component runs the same arithmetic: progress, time left, the paused clock and the speed-up", () => {
  for (const line of [
    "  const total = Math.max(1, endsAt - startedAt);",
    "  const left = Math.max(0, endsAt - now);",
    "  const done = left <= 0;",
    "  const progress = Math.max(0, Math.min(1, (now - startedAt) / total));",
    "  const now = paused && pausedAt != null ? pausedAt : live;",
    "      <circle className=\"gz-timer__arc\" cx=\"22\" cy=\"22\" r=\"18\" pathLength=\"100\" strokeDasharray=\"100\" strokeDashoffset={100 - 100 * p} />",
    "    if (t && done && !t.wasDone && !t.fired) { t.fired = true; setPopped(endsAt); onCompleteRef.current?.(); }",
    "  const timeText = done ? L.ready : format ? format(left) : formatDuration(left, \"clock\");",
    "  ready: \"Ready!\", timeLeft: \"{time} left\", paused: \"{time} left, paused\", speedUp: \"Speed up\", announce: \"{label} is ready\",",
  ]) {
    assert.ok(timer.includes(line), `the 2D source has no line: ${line}`);
  }
});

test("progress, time left, done and the paused clock", () => {
  assert.equal(timerProgress(0, 100, 50), 0.5);
  assert.equal(timerProgress(0, 100, 250), 1, "past the end is full");
  assert.equal(timerProgress(0, 100, -5), 0, "before the start is empty");
  assert.equal(timerLeft(100, 150), 0);
  assert.equal(timerLeft(100, 40), 60);
  assert.equal(timerDone(100, 100), true);
  assert.equal(timerDone(100, 99), false);
  assert.equal(timerNow(true, 42, 99), 42, "a paused timer freezes at the moment it was paused");
  assert.equal(timerNow(false, 42, 99), 99);
  assert.equal(barFraction(0.3, false), 0.3);
  assert.equal(barFraction(0.3, true), 1);
  assert.equal(formatDuration(272_000), "4:32");
});

test("the spoken name: a timer, its time left, paused, or ready", () => {
  const words = { ready: "Ready!", timeLeft: "{time} left", pausedText: "{time} left, paused" };
  assert.equal(timerSpoken("Rice paddy", { done: false, time: "4:32", paused: false, ...words }), "Rice paddy: 4:32 left");
  assert.equal(timerSpoken("Rice paddy", { done: false, time: "4:32", paused: true, ...words }), "Rice paddy: 4:32 left, paused");
  assert.equal(timerSpoken("Rice paddy", { done: true, time: "0:00", paused: false, ...words }), "Rice paddy: Ready!");
  assert.equal(timerSpoken(undefined, { done: false, time: "0:45", paused: false, ...words }), "0:45 left");
});

test("onComplete fires once per end time, and not for a timer already over when first shown", () => {
  let step = stepCompletion(null, 100, false);
  assert.equal(step.fire, false, "still running");
  step = stepCompletion(step.track, 100, true);
  assert.equal(step.fire, true, "it ends: fire once");
  step = stepCompletion(step.track, 100, true);
  assert.equal(step.fire, false, "not again for the same end time");
  step = stepCompletion(step.track, 200, false);
  assert.equal(step.fire, false, "a new end time starts a new track");
  step = stepCompletion(step.track, 200, true);
  assert.equal(step.fire, true, "and fires for it");
});

test("negative: a timer that was already over when first shown does not fire onComplete", () => {
  const first = stepCompletion(null, 100, true);
  assert.equal(first.fire, false, "it was over at the first look: it does not complete now");
  assert.equal(stepCompletion(first.track, 100, true).fire, false);
});

test("the component is a timer on the mirror with its speed-up button and the kit's ring", () => {
  assert.ok(component.includes("export { SpatialGrowthTimer };"), "one export");
  assert.ok(component.includes("useSpatialGroup(") && component.includes("\"timer\""), "a timer group on the mirror");
  assert.ok(component.includes("<SpatialButton"), "the speed-up is a SpatialButton");
  assert.ok(component.includes("<SpatialPriceTag"), "with its price");
  assert.ok(component.includes("<SpatialProgress"), "the bar is a SpatialProgress");
  assert.ok(component.includes("<TimerDial") || component.includes("TimerDial"), "the ring is the kit's timer dial");
  assert.ok(component.includes("stepCompletion("), "onComplete runs the 2D track step");
});
