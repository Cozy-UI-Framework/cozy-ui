var e=`// The arithmetic of the kit's time-series chart (.gz-chart in components.css, drawn in 2D by
// src/components/ui/time-series-chart.tsx): the y range the series and the thresholds set, where a time and a
// value land in the 560 x 200 viewBox of the 2D plot, the d strings of a line and its area, where a pointer or
// a key puts the scrubber, and the rows the legend wraps into. Dependency-free: pnpm test.

/** A point of a series, as the 2D component holds it: a timestamp (epoch ms or relative seconds) and a value. */
export type ChartPoint = { t: number; value: number };

/** A series of the chart. Its tone is one of the chart's own, or the round-robin the 2D component falls back to. */
export type ChartSeriesTone = "primary" | "success" | "reward" | "danger" | "info";
export type ChartSeries = {
  id: string;
  label: string;
  unit?: string;
  tone?: ChartSeriesTone;
  points: ChartPoint[];
  area?: boolean;
};

/** A horizontal dashed reference line; its tone is one of the chart's own, or warning. */
export type ChartThresholdTone = "warning" | "danger" | "info" | "success";
export type ChartThreshold = { value: number; label?: string; tone?: ChartThresholdTone };

/** The tone a series or a threshold draws with, as the 2D component reads it: the prop, or the round-robin. */
export const CHART_TONE_ROUND: ChartSeriesTone[] = ["primary", "info", "success", "reward", "danger"];

export function chartToneOf(tone: ChartSeriesTone | undefined, index: number): ChartSeriesTone {
  return tone ?? CHART_TONE_ROUND[((index % CHART_TONE_ROUND.length) + CHART_TONE_ROUND.length) % CHART_TONE_ROUND.length];
}

/** A threshold draws with the chart's reward, as its warning tone reads (--gz-chart__tone--warning). */
export function chartThresholdToneOf(tone: ChartThresholdTone | undefined): ChartSeriesTone {
  return tone === "danger" ? "danger" : tone === "info" ? "info" : tone === "success" ? "success" : "reward";
}

/** The plot the 2D component draws, in the units of its own viewBox (components/ui/time-series-chart.tsx). */
export const CHART = {
  /** viewBox="0 0 560 200". */
  width: 560,
  height: 200,
  /** Left, right, top and bottom padding of the plot inside the viewBox. */
  padL: 44,
  padR: 16,
  padT: 14,
  padB: 26,
  /** Five grid lines, at 0, a quarter, half, three quarters and all of the y range. */
  ticks: [0, 0.25, 0.5, 0.75, 1],
  /** A y tick label stands 8 left of the plot; the time labels 6 above the bottom edge; a threshold label 4 in from the plot's right and 5 above its line. */
  tickLabelOut: 8,
  timeLabelUp: 6,
  thresholdLabel: { out: 4, up: 5 },
} as const;

export const CHART_PLOT_W = CHART.width - CHART.padL - CHART.padR;
export const CHART_PLOT_H = CHART.height - CHART.padT - CHART.padB;

/** The y range and the time range the plot is drawn over. */
export type ChartBounds = { yMin: number; yMax: number; tMin: number; tMax: number };

/** Every timestamp of the chart, without a double, in order, as the 2D component collects them. */
export function chartTimes(series: readonly ChartSeries[]): number[] {
  const seen = new Set<number>();
  for (const s of series) for (const p of s.points) seen.add(p.t);
  return [...seen].sort((a, b) => a - b);
}

/**
 * The ranges the plot is drawn over, as the 2D component computes them: the values of the series and of the
 * thresholds padded 12% each way (never less than 1), floored and ceiled above zero unless \`min\`/\`max\` fix the
 * range; the times from the first to the last, or one second of a single time.
 */
export function chartBounds(series: readonly ChartSeries[], thresholds?: readonly ChartThreshold[], min?: number, max?: number): ChartBounds {
  const values: number[] = [];
  for (const s of series) for (const p of s.points) values.push(p.value);
  for (const th of thresholds ?? []) values.push(th.value);
  const rawMin = values.length ? Math.min(...values) : 0;
  const rawMax = values.length ? Math.max(...values) : 100;
  const pad = Math.max(1, (rawMax - rawMin) * 0.12);
  const yMin = min ?? Math.floor(Math.max(0, rawMin - pad));
  const yMax = max ?? Math.ceil(rawMax + pad);
  const times = chartTimes(series);
  const tMin = times.length ? times[0] : 0;
  const tMax = times.length > 1 ? times[times.length - 1] : tMin + 1;
  return { yMin, yMax: yMax === yMin ? yMin + 1 : yMax, tMin, tMax };
}

/** Where a time lands, in viewBox units from the left. */
export function chartXOf(bounds: ChartBounds, t: number): number {
  return CHART.padL + ((t - bounds.tMin) / (bounds.tMax - bounds.tMin || 1)) * CHART_PLOT_W;
}

/** Where a value lands, in viewBox units from the top. */
export function chartYOf(bounds: ChartBounds, v: number): number {
  return CHART.padT + (1 - (v - bounds.yMin) / (bounds.yMax - bounds.yMin || 1)) * CHART_PLOT_H;
}

/** The five grid lines: the value each stands for, and its y in the viewBox. */
export function chartYTicks(bounds: ChartBounds): { v: number; y: number }[] {
  return CHART.ticks.map((k) => {
    const v = bounds.yMin + k * (bounds.yMax - bounds.yMin);
    return { v, y: chartYOf(bounds, v) };
  });
}

/** A series' points in time order, as the 2D component sorts them before it draws. */
export function chartSortedPoints(points: readonly ChartPoint[]): ChartPoint[] {
  return [...points].sort((a, b) => a.t - b.t);
}

/** The \`d\` of a series line, as the 2D component writes it: "M x y L x y …", two decimals. */
export function chartLinePath(points: readonly ChartPoint[], bounds: ChartBounds): string {
  return chartSortedPoints(points)
    .map((p, i) => \`\${i === 0 ? "M" : "L"} \${chartXOf(bounds, p.t).toFixed(2)} \${chartYOf(bounds, p.value).toFixed(2)}\`)
    .join(" ");
}

/** The \`d\` of the area under a line, as the 2D component closes it down to the bottom of the plot. */
export function chartAreaPath(points: readonly ChartPoint[], bounds: ChartBounds): string {
  const line = chartLinePath(points, bounds);
  if (!line) return "";
  const sorted = chartSortedPoints(points);
  const bottom = (CHART.height - CHART.padB).toFixed(2);
  return \`\${line} L \${chartXOf(bounds, sorted[sorted.length - 1].t).toFixed(2)} \${bottom} L \${chartXOf(bounds, sorted[0].t).toFixed(2)} \${bottom} Z\`;
}

/** Where the plot stands in a box of \`boxW\` by \`boxH\`: the largest 560 x 200 that fits, centred (the 2D svg's preserveAspectRatio="xMidYMid meet"). */
export function chartSvgFit(boxW: number, boxH: number): { scale: number; offsetX: number; offsetY: number } {
  const scale = Math.min(boxW / CHART.width, boxH / CHART.height);
  return { scale, offsetX: (boxW - CHART.width * scale) / 2, offsetY: (boxH - CHART.height * scale) / 2 };
}

/** Where the scrubber goes for a pointer at \`x\` design px into the box the plot is fitted to: its share of the plot's width, held to 0..1. */
export function chartScrubRatio(x: number, boxW: number, boxH: number): number {
  const { scale, offsetX } = chartSvgFit(boxW, boxH);
  const inView = (x - offsetX) / (scale || 1);
  return Math.min(1, Math.max(0, (inView - CHART.padL) / CHART_PLOT_W));
}

/** The sample the scrubber stands on: the time nearest what the share of the plot asks for, the first of equals, as the 2D component picks it. */
export function chartScrubIndex(times: readonly number[], bounds: ChartBounds, ratio: number): number {
  const target = bounds.tMin + ratio * (bounds.tMax - bounds.tMin);
  let best = 0;
  let bestDist = Infinity;
  for (let i = 0; i < times.length; i++) {
    const d = Math.abs(times[i] - target);
    if (d < bestDist) {
      bestDist = d;
      best = i;
    }
  }
  return best;
}

export type ChartScrubEvent = { type: "step"; by: 1 | -1; count: number } | { type: "clear" };

/**
 * Where the scrubber stands, as the arrow keys of the 2D plot move it: from nothing, either arrow takes the
 * last sample; past an end it stops there; Escape takes it away.
 */
export function reduceChartScrub(hover: number | null, event: ChartScrubEvent): number | null {
  if (event.type === "clear" || event.count === 0) return null;
  if (hover === null) return event.count - 1;
  return Math.min(event.count - 1, Math.max(0, hover + event.by));
}

/**
 * The rows the legend wraps into, as .gz-chart__head and .gz-chart__legend lay them out: while there are titles
 * beside it, the legend stands at the right edge of the head (justify-content: space-between) as long as all of
 * it fits in the room that is left, and below the titles, as wide as the whole head and starting at the left,
 * when it does not; its pills wrap greedily, 6px apart, 6px between their rows. \`x\` runs from the left edge of
 * the head and \`y\` from its top.
 */
export type ChartLegendRow = { y: number; pills: { x: number; index: number }[] };

export function chartLegendLayout(
  innerWidth: number,
  titlesWidth: number,
  pillWidths: readonly number[],
  pillHeight: number,
  headGap: number,
  pillGap: number,
): { sharesTitles: boolean; legendWidth: number; legendHeight: number; rows: ChartLegendRow[] } {
  const total = pillWidths.reduce((sum, width) => sum + width, 0) + Math.max(0, pillWidths.length - 1) * pillGap;
  const sharesTitles = titlesWidth > 0 && pillWidths.length > 0 && total <= innerWidth - titlesWidth - headGap;
  const legendWidth = sharesTitles ? total : innerWidth;
  const rows: ChartLegendRow[] = [];
  let row: ChartLegendRow = { y: 0, pills: [] };
  let rowWidth = 0;
  pillWidths.forEach((width, index) => {
    const grown = rowWidth + (row.pills.length ? pillGap : 0) + width;
    if (row.pills.length && grown > legendWidth) {
      rows.push(row);
      row = { y: rows.length * (pillHeight + pillGap), pills: [] };
      rowWidth = 0;
    }
    row.pills.push({ x: rowWidth + (row.pills.length ? pillGap : 0) + width / 2, index });
    rowWidth = grown;
  });
  if (row.pills.length) rows.push(row);
  // Right of the titles the legend's first row ends at the right edge of the head; below the titles it starts at the left.
  const last = rows[0]?.pills[rows[0].pills.length - 1];
  const firstRowWidth = last ? last.x + pillWidths[last.index] / 2 : 0;
  const left = sharesTitles ? innerWidth - firstRowWidth : 0;
  for (const laid of rows) for (const pill of laid.pills) pill.x += left;
  return { sharesTitles, legendWidth, legendHeight: rows.length * pillHeight + Math.max(0, rows.length - 1) * pillGap, rows };
}
`;export{e as default};