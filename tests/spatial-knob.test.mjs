// The arithmetic of the kit's rotary knob (knob-state.ts), held against the rule that draws it (.gz-knob) and the
// 2D component that turns it (src/components/ui/knob.tsx); and the strokes a dial and a chart are drawn with
// (paint.ts): an arc, a segment, a polyline. Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  KNOB,
  KNOB_ANIMATION,
  KNOB_PAINT,
  knobAngle,
  knobArc,
  knobDragValue,
  knobFraction,
  knobKeyValue,
  knobPoint,
  knobSnapped,
  knobTickAngles,
  knobTickLit,
  knobWheelValue,
} from "../src/spatial/knob-state.ts";
import { SPATIAL_TOKEN_DEFAULTS as tokens } from "../src/spatial/tokens.ts";
import { paintArc, paintPolyline, paintSegment } from "../src/spatial/paint.ts";
import { glass, kitPlays, plastic } from "./kit-css.mjs";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const css = source("../src/styles/components.css");
const knob = source("../src/components/ui/knob.tsx");
const spatial = source("../src/spatial/components/spatial-knob.tsx");
const foundation = source("../src/spatial/state.ts");
const near = (actual, expected, what) => assert.ok(Math.abs(actual - expected) < 1e-9, `${what}: ${actual} is not ${expected}`);

test("the numbers are the ones .gz-knob and the 2D knob are drawn with", () => {
  for (const declaration of [
    ".gz-knob--sm { --knob-size: 68px; }",
    ".gz-knob--lg { --knob-size: 108px; }",
    "stroke: var(--gz-surface-sunken); stroke-width: 7; stroke-linecap: round;",
    "stroke: var(--tone); stroke-width: 7; stroke-linecap: round;",
    ".gz-knob__tick { stroke: var(--gz-outline-soft); stroke-width: 2; stroke-linecap: round; }",
    "top: 6px;\n    left: 50%;\n    width: 6px;\n    height: 15px;",
  ]) {
    assert.ok(css.includes(declaration), `.gz-knob no longer says "${declaration}".`);
  }
  const size = css.match(/\.gz-knob \{\s*--tone: var\(--gz-reward\);\s*--knob-size: (\d+)px;/);
  assert.ok(size, ".gz-knob sets --knob-size");
  assert.equal(Number(size[1]), KNOB.sizePx);
  assert.match(css.match(/\.gz-knob__cap \{[^}]*\}/)[0], new RegExp(`width: ${KNOB.capShare * 100}%;\\s*height: ${KNOB.capShare * 100}%;`));
  // The 2D knob: where the dial starts and how far it sweeps, how a drag and its ring are read.
  for (const line of ["const START_DEG = -135;", "const SWEEP_DEG = 270;", "const sensitivity = e.shiftKey ? 360 : 160;", "arcPath(50, 50, 42, START_DEG, angle)", "polar(50, 50, 46, deg)", "polar(50, 50, 49, deg)", "ratio > 0.002 &&", "const span = Math.max(0.01, endDeg - startDeg);", "const lit = deg <= angle + 0.5;"]) {
    assert.ok(knob.includes(line), `the 2D knob no longer says "${line}"`);
  }
  assert.deepEqual([KNOB.startDeg, KNOB.sweepDeg, KNOB.dragPx, KNOB.fineDragPx, KNOB.ring, KNOB.stroke, KNOB.tickFrom, KNOB.tickTo, KNOB.tickStroke, KNOB.arcFrom], [-135, 270, 160, 360, 42, 7, 46, 49, 2, 0.002]);
});

test("the value turns the dial from 135 degrees round to the left of the top, clockwise, over 270 degrees", () => {
  assert.deepEqual([knobAngle(0, 0, 100), knobAngle(50, 0, 100), knobAngle(100, 0, 100)], [-135, 0, 135]);
  // A value past either end turns the dial no further than that end.
  assert.deepEqual([knobAngle(-20, 0, 100), knobAngle(140, 0, 100)], [-135, 135]);
  assert.equal(knobAngle(3, 3, 3), -135, "a range with no width is its own minimum");
  assert.deepEqual([knobFraction(25, 0, 100), knobFraction(7, 3, 3), knobFraction(-3, 0, 10)], [0.25, 0, 0]);

  // The arc is left out under 0.2% of the range, and from there runs to where the value stands.
  assert.equal(knobArc(0.1, 0, 100), null);
  near(knobArc(0.3, 0, 100).to, -135 + 0.003 * 270, "the arc runs to where the value stands");
  assert.deepEqual(knobArc(50, 0, 100), { from: -135, to: 0 });
  assert.deepEqual(knobArc(100, 0, 100), { from: -135, to: 135 });
});

test("a drag turns the value by how far the pointer rose, a wheel by a step, a key as a slider's", () => {
  assert.equal(knobDragValue(50, 80, 0, 100), 100, "80px up is half the range");
  assert.equal(knobDragValue(50, -40, 0, 100), 25, "40px down is a quarter of the range, down");
  assert.equal(knobDragValue(50, 160, 0, 100), 150, "not brought into the range: the dial can be dragged past its own size");
  assert.equal(knobDragValue(50, 180, 0, 100, true), 100, "with Shift held a drag of 360px crosses the range");
  assert.equal(knobDragValue(3, 160, 3, 3), 4, "a range with no width is one wide to a drag");

  assert.deepEqual([knobWheelValue(50, -1, 2), knobWheelValue(50, 3, 2), knobWheelValue(50, 0, 2)], [52, 48, 48], "a wheel that turns up raises the value");

  assert.deepEqual(
    [
      knobKeyValue(50, "increment", 0, 100, 2),
      knobKeyValue(50, "decrement", 0, 100, 2),
      knobKeyValue(50, "pageUp", 0, 100, 2),
      knobKeyValue(50, "pageDown", 0, 100, 2),
      knobKeyValue(50, "min", 0, 100, 2),
      knobKeyValue(50, "max", 0, 100, 2),
    ],
    [52, 48, 70, 30, 0, 100],
  );
});

test("a value lands on a step of its range, with no more decimals than the step has", () => {
  assert.equal(knobSnapped(123.456, 0, 100, 1), 100);
  assert.equal(knobSnapped(-5, 0, 100, 1), 0);
  assert.equal(knobSnapped(47.6, 0, 100, 5), 50);
  assert.equal(knobSnapped(0.1 + 0.2, 0, 1, 0.1), 0.3, "not 0.30000000000000004");
  assert.equal(knobSnapped(2.345, 0, 5, 0.01), 2.35);
  assert.equal(knobSnapped(99, 0, 100, 0), 99, "a step of 0 is a step of 1");
});

test("ticks spread over the dial, lit up to where the value stands, and points on the ring", () => {
  assert.deepEqual(knobTickAngles(5), [-135, -67.5, 0, 67.5, 135]);
  assert.deepEqual(knobTickAngles(1), [-135]);
  assert.deepEqual(knobTickAngles(0), []);
  const angle = knobAngle(50, 0, 100);
  assert.deepEqual(knobTickAngles(5).map((deg) => knobTickLit(deg, angle)), [true, true, true, false, false]);
  assert.equal(knobTickLit(0.4, 0), true, "half a degree of slop, as the 2D knob gives it");
  assert.equal(knobTickLit(0.6, 0), false);

  const top = knobPoint(50, 50, 42, 0);
  near(top.x, 50, "the top of the ring, x");
  near(top.y, 8, "the top of the ring, y");
  const right = knobPoint(50, 50, 42, 90);
  near(right.x, 92, "the right of the ring, x");
  near(right.y, 50, "the right of the ring, y");
  // The track starts at half past six on the left and ends at half past six on the right, as the 2D ring does.
  const start = knobPoint(50, 50, 42, -135);
  near(start.x, 50 - 42 * Math.SQRT1_2, "the start of the track, x");
  near(start.y, 50 + 42 * Math.SQRT1_2, "the start of the track, y");
  const end = knobPoint(50, 50, 42, 135);
  near(end.x, 50 + 42 * Math.SQRT1_2, "the end of the track, x");
  near(end.y, 50 + 42 * Math.SQRT1_2, "the end of the track, y");
});

/** A canvas context that records the path and the stroke it is asked for. */
function recorder() {
  const calls = [];
  const ctx = {
    calls,
    get strokeStyle() {
      return calls.filter((call) => call[0] === "strokeStyle").at(-1)?.[1];
    },
    set strokeStyle(value) {
      calls.push(["strokeStyle", value]);
    },
  };
  for (const name of ["beginPath", "arc", "moveTo", "lineTo", "stroke", "setLineDash"]) ctx[name] = (...args) => calls.push([name, ...args]);
  for (const name of ["lineWidth", "lineCap", "lineJoin"]) Object.defineProperty(ctx, name, { get: () => calls.filter((call) => call[0] === name).at(-1)?.[1], set: (value) => calls.push([name, value]) });
  return { ctx, calls };
}
const deg = (rad) => (rad * 180) / Math.PI;

test("an arc is stroked clockwise from the top, a segment from end to end, a polyline through its points", () => {
  const track = recorder();
  assert.equal(paintArc(track.ctx, 50, 50, 42, -135, 135, 7, "#aaaaaa"), true);
  const arc = track.calls.find((call) => call[0] === "arc");
  assert.deepEqual(arc.slice(1, 4), [50, 50, 42]);
  near(deg(arc[4]), -225, "135 degrees round to the left of the top");
  near(deg(arc[5]), 45, "135 degrees round to its right");
  assert.equal(arc[6], false, "clockwise");
  assert.deepEqual([track.ctx.lineWidth, track.ctx.lineCap, track.ctx.strokeStyle], [7, "round", "#aaaaaa"]);
  assert.equal(track.calls.at(-1)[0], "stroke");
  assert.equal(paintArc(track.ctx, 50, 50, 42, 10, 10, 7, "#aaaaaa"), false, "an arc with no length draws nothing");

  const tick = recorder();
  paintSegment(tick.ctx, 20.3, 20.3, 15.4, 15.4, 2, "#333333");
  assert.deepEqual(tick.calls.filter((call) => call[0] === "moveTo" || call[0] === "lineTo").map((call) => call.slice(0, 3)), [["moveTo", 20.3, 20.3], ["lineTo", 15.4, 15.4]]);
  assert.deepEqual([tick.ctx.lineWidth, tick.ctx.lineCap], [2, "round"]);

  const line = recorder();
  assert.equal(paintPolyline(line.ctx, [{ x: 0, y: 10 }, { x: 5, y: 2 }, { x: 9, y: 6 }], 1.5, "#ff8800"), true);
  assert.deepEqual(line.calls.filter((call) => call[0] === "moveTo" || call[0] === "lineTo").map((call) => call.slice(0, 3)), [["moveTo", 0, 10], ["lineTo", 5, 2], ["lineTo", 9, 6]]);
  assert.deepEqual([line.ctx.lineWidth, line.ctx.lineCap, line.ctx.lineJoin, line.ctx.strokeStyle], [1.5, "round", "round", "#ff8800"]);
  assert.deepEqual(line.calls.filter((call) => call[0] === "setLineDash").map((call) => call[1]), [[], []], "a solid line sets no dash, and leaves none behind");
  paintPolyline(line.ctx, [{ x: 0, y: 0 }, { x: 4, y: 0 }], 1, "#000000", { dash: [2, 12], cap: "butt", join: "miter" });
  assert.deepEqual(line.calls.filter((call) => call[0] === "setLineDash").map((call) => call[1]), [[], [], [2, 12], []]);
  assert.deepEqual([line.ctx.lineCap, line.ctx.lineJoin], ["butt", "miter"]);
  assert.equal(paintPolyline(line.ctx, [{ x: 0, y: 0 }], 1, "#000000"), false, "a line of one point draws nothing");
});

test("the cap, the pointer and the states are drawn with the rule's own numbers, in plastic and under glass", () => {
  plastic.declares(".gz-knob", "--tone: var(--gz-reward)", "--knob-size: 86px", "gap: var(--gz-space-2)");
  plastic.declares(".gz-knob--sm", "--knob-size: 68px");
  plastic.declares(".gz-knob--lg", "--knob-size: 108px");
  plastic.declares(".gz-knob--primary", "--tone: var(--gz-primary)");
  plastic.declares(".gz-knob--success", "--tone: var(--gz-success-bright)");
  plastic.declares(".gz-knob--info", "--tone: var(--gz-info)");
  plastic.declares(".gz-knob__dial", "width: var(--knob-size)", "height: var(--knob-size)", "border-radius: var(--gz-radius-full)", "cursor: grab");
  plastic.declares('.gz-knob[data-dragging="true"] .gz-knob__dial', "cursor: grabbing");
  plastic.declares(".gz-knob__dial:focus-visible", "outline: 1px solid var(--gz-text)", "outline-offset: 4px");
  plastic.declares('.gz-knob[data-selected="true"] .gz-knob__dial', "box-shadow: 0 0 0 4px var(--gz-ring)");
  plastic.declares('.gz-knob[data-disabled="true"]', "opacity: 0.55");
  plastic.declares('.gz-knob[data-pending="true"] .gz-knob__dial', "cursor: progress");
  plastic.declares(
    '.gz-knob[data-error="true"] .gz-knob__dial',
    "box-shadow: 0 0 0 3px color-mix(in srgb, var(--gz-danger) 42%, transparent)",
    `animation: ${KNOB_ANIMATION.shake}`,
  );
  plastic.declares(
    ".gz-knob__cap",
    "width: 64%",
    "height: 64%",
    "border: var(--gz-border-thick) solid var(--gz-outline)",
    "border-radius: var(--gz-radius-full)",
    `background: ${KNOB_PAINT.catchlight}, var(--gz-shadow-plastic), var(--gz-surface)`,
    "box-shadow: var(--gz-shadow-rim), var(--gz-shadow-bevel), 0 5px 0 var(--gz-surface-wall), 0 5px 0 var(--gz-border-thick) var(--gz-outline), 0 12px 18px -6px var(--gz-contact)",
    "transition: scale var(--gz-motion-fast) var(--gz-motion-ease-bounce)",
  );
  plastic.declares('.gz-knob__dial:hover .gz-knob__cap', "scale: 1.04");
  plastic.declares('.gz-knob[data-dragging="true"] .gz-knob__cap', "scale: 0.96");
  plastic.declares(
    ".gz-knob__pointer",
    "top: 6px",
    "left: 50%",
    "width: 6px",
    "height: 15px",
    "translate: -50% 0",
    "border: 1.5px solid var(--gz-outline)",
    "border-radius: var(--gz-radius-full)",
    "background: var(--tone)",
  );
  plastic.declares(".gz-knob__spinner", "width: 20px", "height: 20px", "color: var(--gz-text)");
  plastic.declares(".gz-knob__meta", "gap: 1px", "line-height: 1.25");
  plastic.declares(".gz-knob__value", "font-size: var(--gz-font-size-sm)", "font-weight: 700", "color: var(--gz-text)");
  plastic.declares(".gz-knob__label", "font-size: var(--gz-font-size-xs)", "color: var(--gz-text-muted)");
  // glass.css says nothing of the knob: under Liquid Glass its rules are the plastic ones, followed as the material goes.
  assert.ok(!glass.text.includes("gz-knob"), "glass.css keeps its hands off the knob");

  // The table keeps the appended numbers, and the ring of an error is read from the rule's own words.
  assert.deepEqual([KNOB.capWall, KNOB.capLip, KNOB.capLipAlpha, KNOB.pointerStroke, KNOB.errorRing, KNOB.errorAlpha, KNOB.spin, KNOB.metaGap], [5, 4, 0.18, 1.5, 3, 0.42, 20, 1]);
  const ring = plastic.declaration('.gz-knob[data-error="true"] .gz-knob__dial', "box-shadow").match(/0 0 0 (\d+)px color-mix\(in srgb, var\(--gz-danger\) (\d+)%, transparent\)/);
  assert.ok(ring, ".gz-knob[data-error] throws a ring of danger");
  assert.deepEqual([Number(ring[1]), Number(ring[2]) / 100], [KNOB.errorRing, KNOB.errorAlpha]);
  // The dark lip of the cap is the bevel's flat part, as the kit's lips are.
  assert.match(tokens.shadow.bevel, /inset 0 -4px 0 rgb\(0 0 0 \/ 0\.18\)/);
  assert.equal(KNOB.capLipAlpha, 0.18);
  assert.ok(foundation.includes("export const DISABLED = { control: 0.55"), "the rule's 55% is the kit's dimmed control (DISABLED.control)");
});

test("each animation of the knob is the rule's own shorthand, whichever material", () => {
  for (const material of ["plastic", "glass"]) {
    kitPlays(KNOB_ANIMATION.shake, { material });
    kitPlays(KNOB_ANIMATION.spin, { material });
  }
  // gz-shake: the dial is carried -6, 5, -3 and 2px across once, over 360ms, on the kit's ease-out.
  const shake = kitPlays(KNOB_ANIMATION.shake);
  assert.deepEqual([shake.durationMs, shake.ease], [360, tokens.motion.easeOut]);
  // gz-spin: the spinner turns once round in 800ms, at an even pace.
  const spin = kitPlays(KNOB_ANIMATION.spin);
  assert.deepEqual([spin.durationMs, spin.ease], [800, [0, 0, 1, 1]]);
});

test("the 3D knob is the 2D one's arithmetic and the rule's own words, with no look of its own", () => {
  // It is useSpatialSlider + the knob's own arithmetic, as the recipe says.
  for (const line of [
    "useSpatialSlider({ id: controlId, label: name, value: current, min, max, step, disabled, pending, sound, onChange: commitOnChange })",
    "knobSnapped(defaultValue ?? min, min, max, step)",
    "slider.put(knobSnapped(knobDragValue(drag.startVal, at - drag.startY, min, max, Boolean(event.nativeEvent?.shiftKey)), min, max, step))",
    "const next = knobSnapped(knobWheelValue(current, event.deltaY, step), min, max, step);",
    "const angle = knobAngle(current, min, max);",
    "const arc = knobArc(current, min, max);",
    "knobTickAngles(ticks)",
    "knobTickLit(deg, angle)",
  ]) {
    assert.ok(spatial.includes(line), `the knob no longer says "${line}"`);
  }
  // Every change lands on the slider's onChange, and one that did not come from a drag is its own final one:
  // the keys of the mirror and a step of the wheel commit as they land, a drag commits on letting the dial go.
  for (const line of [
    "if (!held.current) onValueCommit?.(next);",
    "held.current = null;",
    "slider.dispatch({ type: \"up\", pointerId: event.pointerId });",
    "onValueCommit?.(current);",
  ]) {
    assert.ok(spatial.includes(line), `the commit is no longer wired as the 2D one is: "${line}"`);
  }
  // The ring is painted in the dial's 100-unit box with the kit's own strokes.
  for (const line of ["paintArc(ctx, c, c, KNOB.ring * u, KNOB.startDeg, KNOB.startDeg + KNOB.sweepDeg, KNOB.stroke * u", "paintSegment(ctx, x0, y0, x1, y1, KNOB.tickStroke * u", "KNOB.tickFrom * u", "KNOB.tickTo * u"]) {
    assert.ok(spatial.includes(line), `the ring is not painted from the table: "${line}"`);
  }
  // The cap is the rule's own: its catchlight read by the kit's reader, its scale the hover and drag of the rule,
  // its rotate snapping with the value as the 2D `rotate` does.
  assert.ok(spatial.includes("paintGradient(ctx, KNOB_PAINT.catchlight, read"), "the catchlight is the cap's own background");
  assert.ok(spatial.includes("scaledSpatialFeedback(dragging || held.current ? 0.96 : over ? 1.04 : 1)"), "the cap scales 1.04 hovered, 0.96 dragged");
  assert.ok(spatial.includes("capTurn.current.rotation.z = (-angle * Math.PI) / 180"), "the cap's rotate snaps, as the 2D style does");
  assert.ok(spatial.includes("useKitAnimation(KNOB_ANIMATION.shake)"), "the error shake is the rule's shorthand");
  assert.ok(spatial.includes("useKitAnimation(KNOB_ANIMATION.spin)"), "the pending spin is the rule's shorthand");
  assert.ok(spatial.includes("DISABLED.control"), "a disabled knob dims to the kit's 55%");
  assert.ok(spatial.includes("glass ? colorWithAlpha(colors.surfaceSunken, tokens.glass.board) : colors.surfaceSunken"), "the track keeps the board's tint under glass, as the gauge's does");
});

test("the page of the knob stands where the 2D one does", () => {
  const entry = source("../src/docs/entries/spatial-knob.ts");
  assert.ok(entry.includes('section: "Simulation & controls"'), "the knob is a Simulation & controls page, as in the 2D sidebar");
  assert.ok(entry.includes('order: 10'), "it stands first there, as the 2D sidebar lists it");
});
