// The kit's time-series chart (chart-state.ts, chart-paint.ts) held against the rule that draws it (.gz-chart)
// and the 2D component that fills it (src/components/ui/time-series-chart.tsx): its viewBox and its board, the
// ranges and the scrubber, the series painted from the rule's own words, the pill and the tooltip at the rule's
// sizes, the legend as the head lays it out, and the mirror node the plot reads as.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { cssColor, cssColorString } from "../src/spatial/css.ts";
import { glass, plastic, theme } from "./kit-css.mjs";
import { CHART_LOOK, CHART_PAINT, CHART_PILL, CHART_STATE, CHART_TOOLTIP, chartLineColor, chartPillSize, chartSeriesPaint, chartTooltipSize, paintChartCursor, paintChartDot, paintChartGrid, paintChartLabel, paintChartPill, paintChartPillBorder, paintChartPillFace, paintChartSeries, paintChartStateBorder, paintChartThresholds, paintChartTooltip } from "../src/spatial/chart-paint.ts";
import { CHART, CHART_PLOT_H, CHART_PLOT_W, chartAreaPath, chartBounds, chartLegendLayout, chartLinePath, chartScrubIndex, chartScrubRatio, chartSvgFit, chartTimes, chartToneOf, chartXOf, chartYOf, chartYTicks, reduceChartScrub } from "../src/spatial/chart-state.ts";
import { SPATIAL_DEFAULT_PALETTE as palette } from "../src/spatial/tokens.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const twoDee = source("../src/components/ui/time-series-chart.tsx");
const spatial = source("../src/spatial/components/spatial-time-series-chart.tsx");
const mirror = source("../src/spatial/input.tsx");

// The canvas reads a path's `d` itself; under node there is no Path2D, so one is stood in that keeps the string
// and records the ops a painter traces onto one.
globalThis.Path2D = class {
  constructor(d) {
    this.d = d;
    this.ops = [];
  }
  moveTo(x, y) {
    this.ops.push(["moveTo", x, y]);
  }
  lineTo(x, y) {
    this.ops.push(["lineTo", x, y]);
  }
  arc(x, y, r) {
    this.ops.push(["arc", x, y, r]);
  }
  arcTo() {}
  closePath() {}
};

/** A canvas context that records every call made on it and every property put on it. */
function recorder() {
  const calls = [];
  const ctx = new Proxy(
    {},
    {
      get: (_, key) => (...args) => {
        calls.push([key, ...args]);
        return key === "createLinearGradient" ? { addColorStop: (at, color) => calls.push(["stop", at, color]) } : undefined;
      },
      set: (_, key, value) => {
        calls.push([`=${String(key)}`, value]);
        return true;
      },
    },
  );
  return { ctx, calls };
}

/** Every radius a filled or stroked Path2D was drawn with, once per path. */
const arcRadii = (calls) => {
  const seen = new Set();
  const out = [];
  for (const [call, path] of calls) {
    if ((call !== "fill" && call !== "stroke") || !(path instanceof Path2D) || path.d || seen.has(path)) continue;
    seen.add(path);
    for (const [op, , , radius] of path.ops) if (op === "arc") out.push(radius);
  }
  return out;
};

/** Every `d` a Path2D was constructed from and then filled or stroked. */
const strokedPaths = (calls) =>
  calls.filter(([call]) => call === "fill" || call === "stroke").flatMap(([, path]) => (path instanceof Path2D && path.d ? [path.d] : []));

const SERIES = [
  { id: "a", label: "Valve A", tone: "info", points: [{ t: 0, value: 3.1 }, { t: 5, value: 3.4 }, { t: 10, value: 3.3 }] },
  { id: "b", label: "Valve B", points: [{ t: 0, value: 5.2 }, { t: 5, value: 6.4 }] },
];

test("the plot is the 2D chart's own viewBox, and the board is the rule's", () => {
  // The 2D component keeps its viewBox and its padding as bare numbers; the state module keeps the same ones.
  for (const line of ["const W = 560;", "const H = 200;", "const padL = 44;", "const padR = 16;", "const padT = 14;", "const padB = 26;"]) {
    assert.ok(twoDee.includes(line), `the 2D chart no longer says "${line}"`);
  }
  assert.deepEqual([CHART.width, CHART.height, CHART.padL, CHART.padR, CHART.padT, CHART.padB], [560, 200, 44, 16, 14, 26]);
  assert.deepEqual([CHART_PLOT_W, CHART_PLOT_H], [500, 160]);
  assert.deepEqual(CHART.ticks, [0, 0.25, 0.5, 0.75, 1]);
  // Where the 2D component stands its labels, in the viewBox: 8 left of the plot, 6 above the bottom, 4 in and 5 up for a threshold.
  assert.ok(twoDee.includes("x={padL - 8}") && twoDee.includes("y={H - 6}") && twoDee.includes("x={W - padR - 4}") && twoDee.includes("y={y - 5}"), "the 2D labels have moved");
  assert.deepEqual([CHART.tickLabelOut, CHART.timeLabelUp, CHART.thresholdLabel.out, CHART.thresholdLabel.up], [8, 6, 4, 5]);

  // The board is the rule's: a card with the chart's own gradient, in the thick border and the lg radius.
  plastic.declares(
    ".gz-chart",
    "gap: var(--gz-space-3)",
    "padding: var(--gz-space-4)",
    "border: var(--gz-border-thick) solid var(--gz-outline)",
    "border-radius: var(--gz-radius-lg)",
    `background: ${CHART_PAINT.background}`,
  );
  plastic.declares('.gz-chart[data-error="true"]', "border-color: var(--gz-danger)");
  // The well the plot stands in, and the state box that stands in for it.
  plastic.declares(
    ".gz-chart__plot",
    "padding: var(--gz-space-2)",
    "border: var(--gz-border-thin) solid var(--gz-outline)",
    "border-radius: var(--gz-radius-md)",
    "background: var(--gz-surface-sunken)",
    "box-shadow: var(--gz-shadow-well)",
  );
  plastic.declares(".gz-chart__plot:focus-visible", "outline: 1px solid var(--gz-text)", "outline-offset: 2px");
  plastic.declares(".gz-chart__state", "min-height: 150px", "padding: var(--gz-space-4)", "border: var(--gz-border-thin) dashed var(--gz-outline-soft)", "border-radius: var(--gz-radius-md)", "font-size: var(--gz-font-size-sm)");
  plastic.declares(".gz-chart__state--error", "border-color: var(--gz-danger)", "color: var(--gz-danger-ink)");
  assert.equal(CHART_STATE.minHeight, 150);

  // glass.css names no .gz-chart rule but the tooltip's, which it dresses with the status pill.
  glass.declares(".gz-chart__tooltip", "border-width: 0", "background: var(--gz-glass-sheen), color-mix(in srgb, var(--gz-surface) var(--gz-glass-board), transparent)", "box-shadow: var(--gz-glass-rim), var(--gz-glass-float)");
  // The component paints the rule's own background (plastic alone) and overpaints a danger border in error.
  assert.ok(spatial.includes("paintBackground(ctx, CHART_PAINT.background, read,"), "the board paints the rule's own background");
  assert.ok(spatial.includes("if (glass) return;"), "under Liquid Glass the board keeps the glass card face");
  assert.ok(spatial.includes("paintChartBoardBorder(ctx, k, ctx.canvas.width, ctx.canvas.height, read, true)"), "the board's border is overpainted with the danger in error");
});

test("the tones, the strokes and the labels are the ones the rules write", () => {
  // --line of every tone class, as each rule sets it.
  const tones = {
    primary: "var(--gz-primary)",
    success: "var(--gz-success-bright)",
    reward: "var(--gz-reward)",
    warning: "var(--gz-reward)",
    danger: "var(--gz-danger)",
    info: "var(--gz-info)",
  };
  for (const [tone, line] of Object.entries(tones)) plastic.declares(`.gz-chart__tone--${tone}`, `--line: ${line}`);
  assert.deepEqual(CHART_LOOK.tones, tones);

  // The strokes of the plot, as .gz-chart__grid, __threshold-line, __line, __area, __dot and __cursor-line write them.
  plastic.declares(".gz-chart__grid", "stroke: color-mix(in srgb, var(--gz-outline) 14%, transparent)", "stroke-width: 1");
  assert.deepEqual([CHART_LOOK.grid.line, CHART_LOOK.grid.width], ["color-mix(in srgb, var(--gz-outline) 14%, transparent)", 1]);
  plastic.declares(".gz-chart__threshold-line", "stroke: var(--line)", "stroke-width: 1.8", "stroke-dasharray: 5 4");
  assert.deepEqual([CHART_LOOK.threshold.width, [...CHART_LOOK.threshold.dash]], [1.8, [5, 4]]);
  plastic.declares(".gz-chart__line", "stroke: var(--line)", "stroke-width: 3", "stroke-linecap: round", "stroke-linejoin: round");
  plastic.declares('.gz-chart__series[data-selected="true"] .gz-chart__line', "stroke-width: 4");
  assert.deepEqual([CHART_LOOK.line.width, CHART_LOOK.line.widthSelected], [3, 4]);
  plastic.declares(".gz-chart__area", "fill: var(--line)", "opacity: 0.16");
  assert.equal(CHART_LOOK.areaAlpha, 0.16);
  plastic.declares(".gz-chart__dot", "stroke: var(--gz-outline)", "stroke-width: 2");
  assert.deepEqual([CHART_LOOK.dot.ring, CHART_LOOK.dot.ringWidth], ["var(--gz-outline)", 2]);
  plastic.declares(".gz-chart__cursor-line", "stroke: var(--gz-outline)", "stroke-width: 1.5", "stroke-dasharray: 3 3");
  assert.deepEqual([CHART_LOOK.cursor.line, CHART_LOOK.cursor.width, [...CHART_LOOK.cursor.dash]], ["var(--gz-outline)", 1.5, [3, 3]]);
  plastic.declares('.gz-chart__series[data-dimmed="true"]', "opacity: 0.32");
  assert.equal(CHART_LOOK.dimmedAlpha, 0.32);
  // The two 10px labels.
  plastic.declares(".gz-chart__axis", "fill: var(--gz-text-muted)", "font-size: 10px");
  assert.deepEqual([CHART_LOOK.axis.ink, CHART_LOOK.axis.size, CHART_LOOK.axis.weight], ["var(--gz-text-muted)", 10, 400]);
  plastic.declares(".gz-chart__threshold-label", "fill: var(--gz-text)", "font-size: 10px", "font-weight: 700");
  assert.deepEqual([CHART_LOOK.thresholdLabel.ink, CHART_LOOK.thresholdLabel.size, CHART_LOOK.thresholdLabel.weight], ["var(--gz-text)", 10, 700]);
  // The dots' radii are the 2D component's own: r 4, r 5 selected, r 5.5 under the scrubber.
  assert.ok(twoDee.includes("r={isSelected ? 5 : 4}") && twoDee.includes("r={5.5}"), "the 2D dots have moved");
  assert.deepEqual([CHART_LOOK.dot.radius, CHART_LOOK.dot.radiusSelected, CHART_LOOK.dot.radiusActive], [4, 5, 5.5]);

  // A tone reads as its palette colour: the word of the rule through the theme's read.
  assert.deepEqual(cssColor("var(--gz-primary)", theme), [176, 74, 44, 1]);
  for (const tone of Object.keys(tones)) {
    const colour = cssColor(CHART_LOOK.tones[tone], theme);
    assert.ok(colour, `${tone} reads`);
    assert.equal(chartLineColor(theme, tone), cssColorString(colour), `${tone} is the colour the theme reads`);
  }
  assert.equal(chartLineColor(theme, "primary"), palette.primary.toLowerCase());
  assert.equal(chartLineColor(theme, "success"), palette.successBright.toLowerCase());
  // The rule's faint grid line: the outline carried at 14% of itself.
  assert.deepEqual(cssColor(CHART_LOOK.grid.line, theme)[3], 0.14);
});

test("the ranges, the ticks and the scrubber are the 2D chart's own arithmetic", () => {
  const near = (actual, expected, what) => assert.ok(Math.abs(actual - expected) < 1e-9, `${what}: ${actual} is not ${expected}`);
  // The values of the series and of the thresholds, padded 12% each way (never less than 1), floored and
  // ceiled above zero; the times from the first to the last.
  for (const line of ["const pad = Math.max(1, (rawMax - rawMin) * 0.12);", "const yMin = minProp ?? Math.floor(Math.max(0, rawMin - pad));", "const yMax = maxProp ?? Math.ceil(rawMax + pad);"]) {
    assert.ok(twoDee.includes(line), `the 2D chart no longer says "${line}"`);
  }
  const bounds = chartBounds(SERIES, [{ value: 8.5 }]);
  // rawMin 3.1, rawMax 8.5, pad 1 → 2..10, over t 0..10.
  assert.deepEqual([bounds.yMin, bounds.yMax, bounds.tMin, bounds.tMax], [2, 10, 0, 10]);
  // No samples: the 2D defaults read 0..100, padded 12% each way, over one second — a range no plot is drawn in, since an empty chart shows its empty state.
  assert.deepEqual(chartBounds([]), { yMin: 0, yMax: 112, tMin: 0, tMax: 1 });
  // A fixed range is kept as it is given, even past the values.
  assert.deepEqual(chartBounds(SERIES, undefined, -2, 4), { yMin: -2, yMax: 4, tMin: 0, tMax: 10 });
  // One sample: a range of one value padded, over the one second after it.
  assert.deepEqual(chartBounds([{ id: "x", label: "X", points: [{ t: 7, value: 5 }] }]), { yMin: 4, yMax: 6, tMin: 7, tMax: 8 });

  // Where a time and a value land, as the 2D xOf and yOf land them.
  assert.ok(twoDee.includes("const xOf = (t: number) => padL + ((t - bounds.tMin) / (bounds.tMax - bounds.tMin || 1)) * plotW;"), "the 2D xOf has moved");
  assert.ok(twoDee.includes("const yOf = (v: number) => padT + (1 - (v - bounds.yMin) / (bounds.yMax - bounds.yMin || 1)) * plotH;"), "the 2D yOf has moved");
  // These land over the series' own range (chartBounds(SERIES): 2..8, over t 0..10).
  const seriesBounds = chartBounds(SERIES);
  assert.deepEqual([seriesBounds.yMin, seriesBounds.yMax], [2, 8]);
  near(chartXOf(seriesBounds, 5), 294, "t 5 is halfway across the plot");
  near(chartYOf(seriesBounds, 5), 94, "value 5 is halfway down the plot");
  near(chartYOf(seriesBounds, 2), 174, "the bottom of the range stands on the bottom of the plot");
  // The five grid lines, at the values they stand for.
  assert.deepEqual(
    chartYTicks(seriesBounds).map((tick) => [tick.v, tick.y]),
    [
      [2, 174],
      [3.5, 134],
      [5, 94],
      [6.5, 54],
      [8, 14],
    ],
  );

  // The scrubber: the share of the plot a pointer is at, held to 0..1, then the nearest time, first of equals.
  assert.ok(twoDee.includes("const targetT = bounds.tMin + ratio * (bounds.tMax - bounds.tMin);"), "the 2D scrub has moved");
  const fit = chartSvgFit(540, 200);
  assert.deepEqual([fit.scale, fit.offsetX], [27 / 28, 0]);
  near(fit.offsetY, (200 - 200 * (27 / 28)) / 2, "the plot is centred in its box");
  near(chartScrubRatio(0, 540, 200), 0, "the plot's left edge scrubs to the first sample");
  near(chartScrubRatio(540, 540, 200), 1, "its right edge to the last");
  near(chartScrubRatio((44 + 250) * (27 / 28), 540, 200), 0.5, "halfway across the plot is halfway along the times");
  near(chartScrubRatio(-40, 540, 200), 0, "past either end the scrubber stops");
  const times = chartTimes(SERIES);
  assert.deepEqual(times, [0, 5, 10]);
  assert.equal(chartScrubIndex(times, bounds, 0.5), 1);
  assert.equal(chartScrubIndex(times, bounds, 0.24), 0, "nearest, and the first of equals");

  // The keys: from nothing either arrow takes the last sample; past an end it stops; Escape takes it away.
  const step = (hover, by, count = 3) => reduceChartScrub(hover, { type: "step", by, count });
  assert.deepEqual([step(null, 1), step(null, -1), step(0, -1), step(2, 1), step(1, 1), reduceChartScrub(1, { type: "clear" }), step(0, 1, 0)], [2, 2, 0, 2, 2, null, null]);
  // The 2D plot scrubs with the same three keys.
  for (const line of ["if (e.key === \"ArrowRight\") {", "if (e.key === \"ArrowLeft\") {", "} else if (e.key === \"Escape\") {"]) {
    assert.ok(twoDee.includes(line), `the 2D plot no longer scrubs with ${line}`);
  }
});

test("a series' paths are the d strings the 2D component writes", () => {
  // The 2D component joins "M x y L x y" at two decimals, and closes the area at the bottom of the plot.
  assert.ok(twoDee.includes('`${i === 0 ? "M" : "L"} ${xOf(p.t).toFixed(2)} ${yOf(p.value).toFixed(2)}`'), "the 2D line path has moved");
  const bounds = chartBounds(SERIES);
  const line = chartLinePath(SERIES[0].points, bounds);
  assert.equal(line, "M 44.00 144.67 L 294.00 136.67 L 544.00 139.33");
  assert.equal(chartAreaPath(SERIES[0].points, bounds), `${line} L 544.00 174.00 L 44.00 174.00 Z`);
  // A series with no points draws nothing.
  assert.equal(chartLinePath([], bounds), "");
  assert.equal(chartAreaPath([], bounds), "");
  // What the plot draws for one series: its line, its area and its last point.
  const drawn = chartSeriesPaint(SERIES[0].points, bounds, "info", true, false);
  assert.deepEqual([drawn.line, drawn.area, drawn.tone, drawn.selected, drawn.dimmed], [line, `${line} L 544.00 174.00 L 44.00 174.00 Z`, "info", true, false]);
  assert.deepEqual(drawn.last, { t: 10, value: 3.3 });
  // The tone a series without one draws with: the round-robin of the 2D component, by its place.
  assert.deepEqual([0, 1, 2, 3, 4, 5].map((i) => chartToneOf(undefined, i)), ["primary", "info", "success", "reward", "danger", "primary"]);
});

test("the painter paints the plot from the rule's own words, read through the theme", () => {
  const bounds = chartBounds(SERIES);
  const ticks = chartYTicks(bounds);
  const drawn = chartSeriesPaint(SERIES[0].points, bounds, "info", false, true);
  const info = cssColorString(cssColor(CHART_LOOK.tones.info, theme));

  // The grid: one 1px line per tick, across the plot, in the rule's faint outline.
  const grid = recorder();
  assert.ok(paintChartGrid(grid.ctx, ticks, theme));
  assert.deepEqual(grid.calls[0], ["=lineWidth", 1]);
  assert.equal(grid.calls[1][1], cssColorString(cssColor(CHART_LOOK.grid.line, theme)));
  const strokes = grid.calls.filter(([call]) => call === "stroke").map(([, path]) => path.ops);
  assert.deepEqual(
    strokes,
    ticks.map((tick) => [
      ["moveTo", 44, tick.y],
      ["lineTo", 544, tick.y],
    ]),
  );
  // Nothing is guessed: a read that answers nothing draws nothing.
  const nothing = recorder();
  assert.equal(paintChartGrid(nothing.ctx, ticks, () => undefined), false);
  assert.deepEqual(nothing.calls, []);

  // The series: its area first, at 16% of the tone; the line over it; the dot on the last point; dimmed at 32%.
  const series = recorder();
  assert.ok(paintChartSeries(series.ctx, [drawn], bounds, theme));
  assert.equal(series.calls[0][0], "save");
  assert.deepEqual(series.calls[1], ["=globalAlpha", 0.32]);
  assert.deepEqual(strokedPaths(series.calls)[0], "M 44.00 144.67 L 294.00 136.67 L 544.00 139.33 L 544.00 174.00 L 44.00 174.00 Z", "the area is the closed d string");
  const fills = series.calls.filter(([call]) => call === "fill").length;
  assert.equal(fills, 2, "the area, then the end dot");
  const lineWidths = series.calls.filter(([call]) => call === "=lineWidth").map(([, width]) => width);
  assert.deepEqual(lineWidths, [3, 2], "the 3px line, then the dot's 2px ring");
  const strokeStyles = series.calls.filter(([call]) => call === "=strokeStyle").map(([, colour]) => colour);
  assert.equal(strokeStyles[0], info, "the line is the tone the rule sets");
  assert.equal(strokeStyles.at(-1), palette.outline.toLowerCase(), "the dot is ringed of the outline");
  assert.equal(series.calls.at(-1)[0], "restore", "the dimming is undone");

  // A selected series draws a 4px line and a 5px dot; an unselected one 3px and 4px.
  const selected = recorder();
  paintChartSeries(selected.ctx, [chartSeriesPaint(SERIES[1].points, bounds, "primary", true, false)], bounds, theme);
  assert.ok(selected.calls.some(([call, width]) => call === "=lineWidth" && width === 4), "the selected line is 4px");
  assert.deepEqual(arcRadii(selected.calls), [5], "the selected dot is 5px");
  const plain = recorder();
  paintChartSeries(plain.ctx, [chartSeriesPaint(SERIES[1].points, bounds, "primary", false, false)], bounds, theme);
  assert.deepEqual(arcRadii(plain.calls), [4], "the plain dot is 4px");

  // The thresholds: dashed 5 4 at 1.8px in the tone, the 10px strong label above the line at the right end.
  const limits = recorder();
  assert.ok(paintChartThresholds(limits.ctx, [{ value: 5, label: "Limit 5 bar", tone: "danger" }], bounds, theme, "Goozz Paper"));
  assert.deepEqual(limits.calls.filter(([call, dash]) => call === "setLineDash" && dash.length).at(-1), ["setLineDash", [5, 4]]);
  assert.ok(limits.calls.some(([call, width]) => call === "=lineWidth" && width === 1.8), "the threshold line is 1.8px");
  assert.deepEqual(
    limits.calls.filter(([call]) => call === "fillText").map(([, text, x, y]) => [text, x, y]),
    [["Limit 5 bar", 540, 89]],
  );
  assert.deepEqual(limits.calls.filter(([call]) => call === "=font").at(-1), ["=font", "700 10px Goozz Paper"]);

  // The scrubber: its dashed 1.5px cursor, and the 5.5px dots of the series that have a sample at its time.
  const cursor = recorder();
  assert.ok(paintChartCursor(cursor.ctx, 294, [{ x: 294, y: 94, tone: "primary" }], theme));
  assert.deepEqual(cursor.calls.filter(([call, dash]) => call === "setLineDash" && dash.length).at(-1), ["setLineDash", [3, 3]]);
  assert.ok(cursor.calls.some(([call, width]) => call === "=lineWidth" && width === 1.5), "the cursor is 1.5px");
  assert.deepEqual(arcRadii(cursor.calls), [5.5], "the scrubber's dot is 5.5px");

  // A dot is the tone ringed 2px of the outline, and a label is set in the 10px the rule asks.
  const dot = recorder();
  assert.ok(paintChartDot(dot.ctx, 10, 20, 4, "var(--gz-primary)", theme));
  assert.deepEqual(arcRadii(dot.calls), [4]);
  assert.equal(dot.calls.filter(([call]) => call === "=strokeStyle").at(-1)[1], palette.outline.toLowerCase());
  const label = recorder();
  assert.ok(paintChartLabel(label.ctx, "Goozz Paper", theme, "3.9", 36, 94, "right"));
  assert.deepEqual(label.calls.filter(([call]) => call === "=font").at(-1), ["=font", "400 10px Goozz Paper"]);
  assert.deepEqual(label.calls.filter(([call]) => call === "=textAlign").at(-1), ["=textAlign", "right"]);
  assert.deepEqual(label.calls.filter(([call]) => call === "=fillStyle").at(-1), ["=fillStyle", palette.textMuted.toLowerCase()]);
});

test("the pill and the tooltip are painted at the rule's sizes, and the state box is dashed", () => {
  // The pill: 32px tall, 10px of side padding, the 10px swatch 6px from the words, --gz-font-size-xs.
  plastic.declares(".gz-chart__pill", "min-height: 32px", "padding: 2px 10px", "font-size: var(--gz-font-size-xs)", "font: inherit");
  plastic.declares(".gz-chart__legend", "gap: 6px");
  plastic.declares(".gz-chart__swatch", "width: 10px", "height: 10px", "border: 1.5px solid var(--gz-outline)");
  plastic.declares('.gz-chart__pill[data-selected="true"]', "border-color: var(--gz-outline)", "box-shadow: 0 3px 0 var(--gz-outline), 0 0 0 3px var(--gz-ring)");
  assert.equal(CHART_PILL.size, 12);
  assert.equal(CHART_TOOLTIP.size, 12);
  // Under node the canvas measures no text: the fallback is 0.6 of a size per letter, which both sides of the
  // width run through, so the layout is exact either way.
  const family = "Goozz Paper";
  const pill = chartPillSize("V-101", "3.9 bar", family);
  assert.deepEqual([pill.width, pill.height], [2 * 10 + 10 + 6 + 5 * 7.2 + 6 + 7 * 7.2, 32]);

  // Painted: the swatch disc of the tone, ringed 1.5px of the outline, then the 400 label and the 700 value.
  const painted = recorder();
  assert.ok(paintChartPill(painted.ctx, 1, pill.width, pill.height, "V-101", "3.9 bar", "primary", theme, family));
  const [swatch] = painted.calls.filter(([call]) => call === "fill").map(([, path]) => path);
  assert.deepEqual(swatch.ops, [["arc", 15, 16, 5]], "the 10px swatch, centred in the row");
  assert.deepEqual(painted.calls.filter(([call]) => call === "=lineWidth").at(-1), ["=lineWidth", 1.5]);
  assert.deepEqual(painted.calls.filter(([call]) => call === "=font").map(([, font]) => font), ["400 12px Goozz Paper", "700 12px Goozz Paper"]);
  assert.deepEqual(painted.calls.filter(([call]) => call === "fillText").map(([, text]) => text), ["V-101", "3.9 bar"]);

  // The tooltip: 6px 10px of padding, 3px between its rows, its swatch 6px from the words.
  plastic.declares(".gz-chart__tooltip", "top: var(--gz-space-2)", "right: var(--gz-space-2)", "gap: 3px", "padding: 6px 10px", "font-size: var(--gz-font-size-xs)");
  const box = chartTooltipSize("12:00", [{ label: "A", value: "3.90 bar" }], family);
  const lineHeight = 12 * 1.45;
  assert.deepEqual([box.width, box.height], [20 + Math.max(5 * 7.2, 10 + 6 + 7.2 + 6 + 8 * 7.2), 12 + lineHeight + 3 + lineHeight]);

  const rows = recorder();
  assert.ok(paintChartTooltip(rows.ctx, 1, box.width, box.height, "12:00", [{ label: "A", value: "3.90 bar", tone: "info" }], theme, family));
  assert.deepEqual(
    rows.calls.filter(([call]) => call === "fillText").map(([, text]) => text),
    ["12:00", "A", "3.90 bar"],
  );
  assert.deepEqual(rows.calls.filter(([call]) => call === "=fillStyle").map(([, colour]) => colour)[0], palette.textMuted.toLowerCase(), "the time is the muted ink");
  const [rowSwatch] = rows.calls.filter(([call]) => call === "fill").map(([, path]) => path);
  assert.deepEqual(
    rowSwatch.ops.map(([op, x, y, radius]) => [op, x, Math.round(y * 100) / 100, radius]),
    [["arc", 15, 35.1, 5]],
    "the row's swatch stands before the words",
  );

  // The state box: dashed as a CSS border is dashed, danger when the chart is in error.
  const state = recorder();
  assert.ok(paintChartStateBorder(state.ctx, 1, 300, 150, theme, false));
  assert.deepEqual(state.calls.filter(([call]) => call === "=strokeStyle").at(-1), ["=strokeStyle", palette.outlineSoft.toLowerCase()]);
  assert.deepEqual(state.calls.filter(([call, dash]) => call === "setLineDash" && dash.length).at(-1), ["setLineDash", [3.6, 2.4]], "1.8 of the border, then 1.2 of it clear");
  const inError = recorder();
  assert.ok(paintChartStateBorder(inError.ctx, 1, 300, 150, theme, true));
  assert.deepEqual(inError.calls.filter(([call]) => call === "=strokeStyle").at(-1), ["=strokeStyle", palette.danger.toLowerCase()]);
});

test("the legend pill is the key its rule draws: a 1px hover rise in the soft border, the outline border when used, and no filter", () => {
  // The rule's border, its hover, its selected state, and the transition the rise runs on.
  plastic.declares(".gz-chart__pill", "border: var(--gz-border-thin) solid var(--gz-outline-soft)", "transition: translate var(--gz-motion-fast) var(--gz-motion-ease-bounce), border-color var(--gz-motion-fast)");
  plastic.declares(".gz-chart__pill:hover", "translate: 0 -1px", "border-color: var(--gz-outline)");
  assert.equal(CHART_PILL.hoverRise, 1);
  // The rule gives the pill no :active look and no filter in any state: the 3D key takes none either.
  assert.equal(plastic.declaration(".gz-chart__pill", "filter"), null);
  assert.equal(plastic.declaration(".gz-chart__pill:hover", "filter"), null);
  assert.ok(!twoDee.includes("gz-chart__pill:active"), "the 2D pill grew an :active look");
  // The component carries them: the rise and the selected drop as depths on the rule's own fast bounce, no
  // feedback, the border painted per state, and the focus ring of the page's :focus-visible.
  assert.ok(spatial.includes('depth={selected ? PILL_SELECTED_DROP : state.phase === "hovered" ? CHART_PILL.hoverRise : 0}'), "the rise is the hovered pill's depth");
  assert.ok(spatial.includes("feedback={scaledSpatialFeedback(1)}"), "no filter of its own in any state");
  assert.ok(spatial.includes("focus={state.focused}"), "the pill takes the page's :focus-visible ring");
  assert.ok(spatial.includes("paintChartPillBorder(ctx, k, ctx.canvas.width, ctx.canvas.height, read, strong)"), "the border is painted in the rule's colours");
  // The rule puts no satin dome and no rim on the pill, where a button's finish wears both: its face is
  // --gz-surface-top alone (.gz-chart__pill: background var(--gz-surface-top); no box-shadow at rest). In plastic
  // the surface paints nothing and the pill paints its own face. (glass.css names no .gz-chart__pill rule, and
  // under Liquid Glass the capsule is glass, as the kit's pieces are.)
  assert.equal(plastic.declaration(".gz-chart__pill", "background"), "var(--gz-surface-top)");
  assert.equal(plastic.declaration(".gz-chart__pill", "box-shadow"), null, "no rim and no drop at rest");
  assert.equal(CHART_PAINT.pillFace, plastic.declaration(".gz-chart__pill", "background"));
  assert.ok(spatial.includes('finish={glass ? "plastic" : "none"}'), "in plastic the surface wears no finish of a button's");
  assert.ok(spatial.includes("paintChartPillFace(ctx, ctx.canvas.width, ctx.canvas.height, read);"), "the pill paints the face of its own rule first");
  const faced = recorder();
  assert.ok(paintChartPillFace(faced.ctx, 100, 32, theme));
  assert.deepEqual(faced.calls.filter(([call]) => call === "=fillStyle").at(-1), ["=fillStyle", palette.surfaceTop.toLowerCase()], "in --gz-surface-top");
  const [facePath] = faced.calls.filter(([call]) => call === "fill").map(([, path]) => path.ops);
  assert.deepEqual(facePath[0], ["moveTo", 32 / 2, 0], "on a capsule: the corner arc starts half the face's height in, whatever --gz-radius-full says");
  // The painter strokes the band in the soft outline at rest and in the outline while hovered or selected.
  const rest = recorder();
  assert.ok(paintChartPillBorder(rest.ctx, 1, 100, 32, theme, false));
  assert.deepEqual(rest.calls.filter(([call]) => call === "=strokeStyle").at(-1), ["=strokeStyle", palette.outlineSoft.toLowerCase()]);
  assert.deepEqual(rest.calls.filter(([call]) => call === "=lineWidth").at(-1), ["=lineWidth", 2], "the band is --gz-border-thin wide");
  const used = recorder();
  assert.ok(paintChartPillBorder(used.ctx, 1, 100, 32, theme, true));
  assert.deepEqual(used.calls.filter(([call]) => call === "=strokeStyle").at(-1), ["=strokeStyle", palette.outline.toLowerCase()]);
  // A capsule: the corners clamp to half the face, whatever --gz-radius-full says, and the band runs just inside the border.
  const [capsule] = used.calls.filter(([call]) => call === "stroke").map(([, path]) => path.ops);
  assert.equal(capsule[0][0], "moveTo");
  assert.deepEqual(capsule[0][1], 1 + (32 - 2) / 2, "half a border in, then the corner arc of a capsule 30px inside the face");
});

test("the legend wraps as the 2D head lays it out", () => {
  // Beside the titles, the legend's first row ends at the right edge of the head (justify-content: space-between).
  const beside = chartLegendLayout(500, 100, [80, 90, 70], 32, 8, 6);
  assert.deepEqual([beside.sharesTitles, beside.legendHeight], [true, 32]);
  assert.deepEqual(beside.rows[0].pills.map((pill) => pill.x), [288, 379, 465]);
  assert.equal(beside.rows[0].pills.at(-1).x + 70 / 2, 500, "the last pill ends at the head's right edge");
  // Too wide for the room beside the titles: the legend goes below, wraps greedily, and starts at the left.
  const below = chartLegendLayout(200, 100, [80, 90, 70], 32, 8, 6);
  assert.equal(below.sharesTitles, false);
  assert.deepEqual(
    below.rows.map((row) => row.pills.map((pill) => [pill.index, Math.round(pill.x)])),
    [
      [
        [0, 40],
        [1, 131],
      ],
      [[2, 35]],
    ],
  );
  assert.deepEqual([below.legendWidth, below.legendHeight], [200, 70]);
  // No titles: the legend is the head, starting at the left even when it fits.
  const alone = chartLegendLayout(500, 0, [80, 90], 32, 8, 6);
  assert.equal(alone.sharesTitles, false);
  assert.equal(alone.rows[0].pills[0].x - 80 / 2, 0);
});

test("to assistive technology the plot is an img with its arrow keys, and the pills are buttons", () => {
  // A chart node of the mirror, drawn beside the others.
  assert.ok(mirror.includes('kind: "chart";'), "the mirror knows the chart plot");
  assert.ok(mirror.includes('onKey: (key: "left" | "right" | "escape") => void;'), "the plot's keys are the 2D plot's");
  // Its node: role="img", one tab stop, the state the 2D plot wears, and the keys handed over.
  for (const line of ['role="img"', "tabIndex={m.pending ? -1 : 0}", "aria-label={m.label}", "aria-busy={m.pending || undefined}", "aria-invalid={m.invalid || undefined}", 'e.key === "ArrowLeft" ? "left"', 'e.key === "Escape" ? "escape"', "onFocus={(e) => focusCame(m, e)}", "onBlur={() => m.onFocusChange?.(false)}"]) {
    assert.ok(mirror.includes(line), `the mirror no longer says "${line}"`);
  }
  const node = mirror.slice(mirror.indexOf('if (m.kind === "chart") {'), mirror.indexOf('if (m.kind !== "panel") return null;'));
  assert.ok(node.includes("e.preventDefault();"), "the plot's keys are taken from the page");
  assert.ok(node.includes("m.onKey(key)"), "the keys go to the chart");

  // The component registers the plot with what it reads, and the pills as buttons that select.
  assert.ok(spatial.includes('kind: "chart",'), "the plot registers itself");
  assert.ok(spatial.includes("label: plotLabel"), "the plot's name is the 2D plot's aria-label");
  assert.ok(spatial.includes("value: scrubValue"), "the mirror reads the time the scrubber stands on");
  assert.ok(spatial.includes("if (!register || !unregister || stateText) return;"), "a state box in place of the plot leaves the mirror without it, as the 2D chart leaves out its role=\"img\"");
  assert.ok(spatial.includes("useSpatialControl({ id, label: pill.value ? `${pill.label}: ${pill.value}` : pill.label, onPress: onSelect })"), "the pills are mirror buttons that select");
  // The scrub goes through the module the tests hold: pointer to ratio, ratio to sample, keys through the reducer.
  assert.ok(spatial.includes("chartScrubRatio(intoSvg, svgW, svgH)") && spatial.includes("chartScrubIndex(times, bounds,"), "the pointer scrubs through chart-state");
  assert.ok(spatial.includes('reduceChartScrub(current, { type: "step", by, count: sampleCount })'), "the keys step through chart-state");
  // The 2D aria-label, kept.
  assert.ok(twoDee.includes('aria-label={typeof title === "string" ? `${title} time series chart` : "Time series chart"}'), "the 2D plot's aria-label has moved");
  assert.ok(spatial.includes("`${title} time series chart` : \"Time series chart\""), "the 3D plot is named as the 2D one is");
});

test("the plot's svg and its tooltip stand in the well's own frame, where the fit and the rule put them", () => {
  // .gz-chart__svg fills the plot's padding box and keeps its 560 x 200 viewBox in it (xMidYMid meet): the fit is
  // chartSvgFit's. The tooltip is absolute in the plot, a --gz-space-2 from its top and right, inside its border.
  plastic.declares(".gz-chart__svg", "width: 100%", "height: 100%");
  plastic.declares(".gz-chart__tooltip", "position: absolute", "top: var(--gz-space-2)", "right: var(--gz-space-2)");
  assert.ok(twoDee.includes('preserveAspectRatio="xMidYMid meet"'), "the 2D svg fits its viewBox into the plot, whole");
  // Both are drawn on the well, so both are placed in the well's frame. Placed by the board's — the frame of the
  // surface that holds the well — the plot stood a quarter of the well too high: its top tick hung over the head,
  // and half the well lay empty under it.
  const part = (name) => {
    const at = spatial.indexOf(`function ${name}(`);
    assert.ok(at >= 0, `${name} is a part of its own`);
    return spatial.slice(at, spatial.indexOf("\n}\n", at) + 3);
  };
  for (const name of ["PlotSvg", "PlotTooltip"]) {
    const body = part(name);
    assert.ok(body.includes("useSpatialFrame()") && body.includes("<group position={frame.place(box)}>"), `${name} is placed in the frame of the surface it is drawn on`);
  }
  assert.ok(spatial.includes("<PlotSvg box={svgBox} paint={plot} unit={unit} />"), "the svg, where its fit stands in the plot box");
  assert.ok(spatial.includes("x: plotBox.width - plotBorder - plotPad - tooltip.size.width, y: plotBorder + plotPad"), "the tooltip a --gz-space-2 in from the well's top and right");
  // The board's own face places the well, and nothing in it.
  const board = part("BoardFace");
  assert.ok(board.includes("position={frame.place(plotBox)}") && !board.includes("frame.place(svgBox)") && !board.includes("SpatialPaint size={{ width: svgBox.width"), "the board's face places the well, and not the svg in it");
});
