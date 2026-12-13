// The plot grid's state (src/spatial/plot-grid-state.ts) held against the rule that draws it (.gz-plot in components.css
// and glass.css) and the 2D component it copies (src/components/ui/plot-grid.tsx): the declarations and numbers, the
// growth and the states, the layout, the keys, the names and the paint stroke.
// Run: node --import ./tests/resolve-ts.mjs --test tests/spatial-plot-grid.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { glass, plastic } from "./kit-css.mjs";
import {
  PLOT,
  PLOT_FACE,
  PLOT_GRID_LABELS,
  PLOT_RULE,
  PLOT_WATERED,
  canUse,
  effectiveState,
  fill,
  gridSize,
  gridSlot,
  growScale,
  isStroke,
  plotAriaLabel,
  plotName,
  plotProgress,
  stageIndex,
  stepIndex,
  strokeAdd,
  tileWidth,
} from "../src/spatial/plot-grid-state.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const twoD = source("../src/components/ui/plot-grid.tsx");
const css = source("../src/styles/components.css");
const spatial = source("../src/spatial/components/spatial-plot-grid.tsx");

test("the grid and its tiles are drawn with the declarations of .gz-plot, as the stylesheet writes them", () => {
  plastic.declares(".gz-plot__grid", ...PLOT_RULE.grid);
  plastic.declares(".gz-plot__tile", ...PLOT_RULE.tile);
  plastic.declares('.gz-plot__tile[data-state="tilled"]', ...PLOT_RULE.tilled);
  plastic.declares('.gz-plot__tile[data-state="withered"]', ...PLOT_RULE.worn);
  plastic.declares('.gz-plot__tile[data-state="locked"]', ...PLOT_RULE.locked);
  plastic.declares('.gz-plot__tile:hover:not([data-state="locked"])', PLOT_RULE.hover);
  plastic.declares('.gz-plot__tile[data-selected]', PLOT_RULE.selected);
  plastic.declares('.gz-plot__tile[data-drop]', ...PLOT_RULE.drop);
  plastic.declares(".gz-plot__ring", ...PLOT_RULE.ring);
  plastic.declares(".gz-plot__ring-fg", ...PLOT_RULE.ringArc);
  assert.ok(css.includes(".gz-plot__tile:is([data-state=\"tilled\"], [data-state=\"planted\"], [data-state=\"growing\"], [data-state=\"ready\"]) { --face: #8A5B3C; --wall: #4F3322; }"), "the planted faces are no longer the rule's");
  assert.ok(css.includes("[data-watered] { --face: #5E3B27; --wall: #35210F; }"), "the watered face is no longer the rule's");
});

test("the glass half keeps the locked tile dashed and the ring as glass, as glass.css writes them", () => {
  glass.declares('.gz-plot__tile[data-state="locked"]', "border-color: color-mix(in srgb, var(--gz-outline) 40%, transparent)");
  glass.declares(".gz-plot__ring", "border-color: color-mix(in srgb, var(--gz-outline) 35%, transparent)");
});

test("the numbers are the rule's, in design px", () => {
  assert.equal(PLOT.tile, 72);
  assert.equal(PLOT.columns, 4);
  assert.equal(PLOT.gapX, 8);
  assert.equal(PLOT.gapY, 12);
  assert.equal(PLOT.padTop, 12);
  assert.equal(PLOT.padBottom, 16);
  assert.equal(PLOT.lift, 4);
  assert.equal(PLOT.ring, 26);
  assert.equal(PLOT.bounceMs, 1700);
  assert.equal(PLOT.popMs, 700);
  assert.equal(PLOT.growStart, 0.45);
  assert.equal(PLOT.dropScale, 1.08);
});

test("the labels are the 2D defaults, word for word", () => {
  for (const text of ["Farm plots", "Plot {n}", "Locked", "Empty", "Tilled", "Planted", "Growing", "Ready", "Withered", "Watered", "Fertilised", "{percent}%", "{time} left", "Harvested {name}"]) {
    assert.ok(twoD.includes(`"${text}"`), `the 2D default "${text}" is gone`);
  }
  assert.equal(PLOT_GRID_LABELS.help, "Arrow keys move between plots. Enter or Space uses the tool.");
});

test("fill is the 2D helper, and a name it does not hold stays", () => {
  assert.ok(twoD.includes("const fill = (text: string, vars: Record<string, string | number>) => text.replace(/\\{(\\w+)\\}/g, (m, k) => (k in vars ? String(vars[k]) : m));"), "fill is no longer the 2D fill");
  assert.equal(fill("Plot {n}", { n: 3 }), "Plot 3");
  assert.equal(fill("{missing}", {}), "{missing}");
});

test("a growing plot whose end has come is ready; progress runs from the planting to the end, held to 0..1", () => {
  assert.equal(effectiveState({ state: "growing", endsAt: 100 }, 99), "growing");
  assert.equal(effectiveState({ state: "growing", endsAt: 100 }, 100), "ready");
  assert.equal(effectiveState({ state: "tilled" }, 1e12), "tilled");
  assert.equal(plotProgress({ plantedAt: 0, endsAt: 100 }, 50), 0.5);
  assert.equal(plotProgress({ plantedAt: 0, endsAt: 100 }, 500), 1);
  assert.equal(plotProgress({ plantedAt: 0, endsAt: 100 }, -5), 0);
  assert.equal(plotProgress({}, 50), 0);
  assert.equal(stageIndex(0.5, 4), 2);
  assert.equal(stageIndex(1, 4), 3, "ripe shows the last stage");
  assert.equal(stageIndex(0.2, 0), -1);
  assert.equal(growScale(0), 0.45);
  assert.equal(growScale(1), 1);
});

test("the states and the watered face are the rule's words", () => {
  assert.equal(PLOT_FACE.tilled.face, "#94623F");
  assert.equal(PLOT_FACE.withered.face, "#8C7A66");
  assert.equal(PLOT_WATERED.face, "#5E3B27");
  assert.equal(canUse("locked"), false);
  assert.equal(canUse("tilled"), true);
});

test("the layout: tiles stand four to a row, shrink to fit a narrow width, and the grid is sized by its padding", () => {
  assert.deepEqual(gridSlot(5, 4), { row: 1, column: 1 });
  assert.equal(tileWidth(72, 4, null), 72);
  assert.equal(tileWidth(72, 4, 1000), 72, "a wide grid keeps the tile size");
  assert.equal(tileWidth(72, 4, 200), (200 - 8 * 3 - 24) / 4, "a narrow grid shrinks the tiles");
  assert.deepEqual(gridSize(5, 4, 72), { width: 4 * 72 + 8 * 3 + 24, height: 2 * 72 + 12 + 12 + 16, rows: 2 });
});

test("the keys move one plot, a row, the row's ends, or the grid's ends, as the 2D grid does", () => {
  assert.equal(stepIndex(5, "ArrowRight", 4, 10), 6);
  assert.equal(stepIndex(9, "ArrowRight", 4, 10), 9, "the last plot stays");
  assert.equal(stepIndex(5, "ArrowDown", 4, 10), 9);
  assert.equal(stepIndex(1, "ArrowUp", 4, 10), 0, "up clamps to the first plot");
  assert.equal(stepIndex(6, "Home", 4, 10), 4, "Home goes to the row's first plot");
  assert.equal(stepIndex(6, "End", 4, 10), 7, "End goes to the row's last plot");
  assert.equal(stepIndex(6, "Home", 4, 10, true), 0, "Ctrl and Home go to the first plot");
  assert.equal(stepIndex(6, "End", 4, 10, true), 9, "Ctrl and End go to the last plot");
  assert.equal(stepIndex(6, "a", 4, 10), null);
});

test("a plot is named as the 2D aria label names it", () => {
  const now = 50;
  const timeText = (ms) => `${Math.round(ms / 1000)} s`;
  assert.equal(plotName({}, 2), "Plot 3");
  assert.equal(plotName({ label: "Plot B2" }, 2), "Plot B2");
  assert.equal(plotAriaLabel({ state: "empty" }, 0, now, timeText), "Plot 1, Empty");
  assert.equal(plotAriaLabel({ state: "growing", crop: { name: "Rice" }, plantedAt: 0, endsAt: 100, watered: true }, 0, now, timeText), "Plot 1, Rice, Growing, 50%, 0 s left, Watered");
  assert.equal(plotAriaLabel({ state: "growing", crop: { name: "Rice" }, plantedAt: 0, endsAt: 100 }, 1, 200, timeText), "Plot 2, Rice, Ready");
  assert.equal(plotAriaLabel({ state: "locked" }, 3, now, timeText), "Plot 4, Locked");
});

test("a paint stroke takes each plot once and never a locked one; a single plot is a press, not a stroke", () => {
  let touched = ["a"];
  touched = strokeAdd(touched, "b", "tilled");
  touched = strokeAdd(touched, "b", "tilled");
  touched = strokeAdd(touched, "c", "locked");
  assert.deepEqual(touched, ["a", "b"]);
  assert.equal(isStroke(["a"], true), false, "one plot is a press");
  assert.equal(isStroke(["a", "b"], false), false, "a stroke with no move is a press");
  assert.equal(isStroke(["a", "b"], true), true);
});

test("the component is wired through the kit: a grid on the mirror, each plot a control, the rule's watered and tile faces", () => {
  assert.ok(spatial.includes("useSpatialGroup") && spatial.includes('"group"'), "the plots are not in a group on the mirror, as the 2D grid is");
  assert.ok(spatial.includes("useSpatialControl"), "the plots are not controls");
  assert.ok(spatial.includes("effectiveState") && spatial.includes("plotAriaLabel") && spatial.includes("stepIndex"), "a plot's state, name or keys are not the state module's");
  assert.ok(!/rgb\(|rgba\(|#[0-9a-f]{3,8}\b|getContext\(/i.test(spatial), "the component holds a colour literal or a canvas");
});

test("one negative: the tile's lift changed by one unit is named by the stylesheet", () => {
  assert.throws(() => plastic.declares(".gz-plot__tile", "--lift: 5px"), /--lift/);
});
