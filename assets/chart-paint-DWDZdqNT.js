var e=`// Canvas painting for the kit's time-series chart (.gz-chart): its grid, its thresholds, its series and the
// scrubber, its axis and threshold labels, and the row of a legend pill and of the scrub tooltip, exactly as
// .gz-chart__plot draws them inside the 560 x 200 viewBox of the 2D svg. Every colour is the rule's own word,
// read through the theme's read (cssColor); every width, dash and size is the rule's own, kept once in
// CHART_LOOK. Dependency-free: pnpm test.
import {
  CHART,
  chartAreaPath,
  chartLinePath,
  chartSortedPoints,
  chartThresholdToneOf,
  chartXOf,
  chartYOf,
  type ChartBounds,
  type ChartPoint,
  type ChartSeriesTone,
  type ChartThreshold,
} from "./chart-state";
import { cssColor, cssColorString, cssPx, type CssRead } from "./css";
import { colorWithAlpha } from "./material";
import { measureCanvasText } from "./paint";

/** The line-height the pill and the tooltip words are set on: neither rule says one, so the kit's --gz-font-line-height is theirs. */
const LINE = 1.45;

/**
 * What the rules of .gz-chart paint with, as they write it: the tones' --line, the strokes of the grid and the
 * cursor, the widths and dashes of every line, the alphas of an area and of a dimmed series, and the sizes of
 * the two 10px labels. Nothing here is designed in 3D; tests/spatial-time-series-chart.test.mjs holds each
 * entry against the sheet.
 */
export const CHART_LOOK = {
  /** .gz-chart__grid: stroke: color-mix(in srgb, var(--gz-outline) 14%, transparent); stroke-width: 1. */
  grid: { line: "color-mix(in srgb, var(--gz-outline) 14%, transparent)", width: 1 },
  /** .gz-chart__threshold-line: stroke: var(--line); stroke-width: 1.8; stroke-dasharray: 5 4. */
  threshold: { width: 1.8, dash: [5, 4] as const },
  /** .gz-chart__threshold-label: fill: var(--gz-text); font-size: 10px; font-weight: 700. */
  thresholdLabel: { ink: "var(--gz-text)", size: 10, weight: 700 },
  /** .gz-chart__line: stroke-width: 3 (4 selected), round cap and join. */
  line: { width: 3, widthSelected: 4 },
  /** .gz-chart__area: fill: var(--line); opacity: 0.16. */
  areaAlpha: 0.16,
  /** .gz-chart__dot: r 4 (5 selected) from the 2D component, stroke: var(--gz-outline); stroke-width: 2. The scrubber's active dot is r 5.5. */
  dot: { radius: 4, radiusSelected: 5, radiusActive: 5.5, ring: "var(--gz-outline)", ringWidth: 2 },
  /** .gz-chart__cursor-line: stroke: var(--gz-outline); stroke-width: 1.5; stroke-dasharray: 3 3. */
  cursor: { line: "var(--gz-outline)", width: 1.5, dash: [3, 3] as const },
  /** .gz-chart__series[data-dimmed="true"]: opacity: 0.32. */
  dimmedAlpha: 0.32,
  /** .gz-chart__axis: fill: var(--gz-text-muted); font-size: 10px (weight 400, what the svg text inherits). */
  axis: { ink: "var(--gz-text-muted)", size: 10, weight: 400 },
  /** --line of every .gz-chart__tone--*, as each rule sets it. */
  tones: {
    primary: "var(--gz-primary)",
    success: "var(--gz-success-bright)",
    reward: "var(--gz-reward)",
    warning: "var(--gz-reward)",
    danger: "var(--gz-danger)",
    info: "var(--gz-info)",
  } as Record<ChartSeriesTone | "warning", string>,
} as const;

/** The background of .gz-chart, as its rule writes it: painted over the face of the board by paintBackground. */
export const CHART_PAINT = {
  background: "linear-gradient(180deg, var(--gz-surface-top) 0%, var(--gz-surface) 45%, var(--gz-surface-bottom) 100%)",
  /** .gz-chart__pill: background var(--gz-surface-top) — the colour alone: the rule puts no satin dome and no rim on the pill. */
  pillFace: "var(--gz-surface-top)",
} as const;

/** .gz-chart__pill: 32px tall at least, 10px of side padding, its 10px swatch 6px from the words; --gz-font-size-xs; hovered it rises 1px (translate: 0 -1px). */
export const CHART_PILL = { height: 32, padX: 10, gap: 6, swatch: 10, swatchRing: 1.5, size: 12, hoverRise: 1 } as const;

/** .gz-chart__tooltip: 6px 10px of padding, 3px between its rows, its swatch 6px from the words; --gz-font-size-xs. */
export const CHART_TOOLTIP = { padX: 10, padY: 6, gap: 3, swatchGap: 6, size: 12 } as const;

/** The colour the canvas reads a rule's word as, or null when it cannot be read (never a guess). */
function paintColour(read: CssRead, words: string): string | null {
  const colour = cssColor(words, read);
  return colour ? cssColorString(colour) : null;
}

/** A colour of the chart resolved for the canvas: the tone's --line, as the tone class sets it. */
export function chartLineColor(read: CssRead, tone: ChartSeriesTone | "warning"): string | null {
  return paintColour(read, CHART_LOOK.tones[tone]);
}

/** One drawn series: its path strings, its tone and whether it is selected or dimmed. */
export type ChartSeriesPaint = {
  line: string;
  area: string | null;
  tone: ChartSeriesTone;
  selected: boolean;
  dimmed: boolean;
  /** The last point, where the series wears its dot. */
  last: ChartPoint;
};

/** What the plot draws for one series, as the 2D <g> draws it. */
export function chartSeriesPaint(points: readonly ChartPoint[], bounds: ChartBounds, tone: ChartSeriesTone, selected: boolean, dimmed: boolean): ChartSeriesPaint {
  const sorted = chartSortedPoints(points);
  return {
    line: chartLinePath(points, bounds),
    area: sorted.length ? chartAreaPath(points, bounds) : null,
    tone,
    selected,
    dimmed,
    last: sorted[sorted.length - 1],
  };
}

/**
 * The grid: one 1px line of the rule's faint outline at every tick, across the plot, in the viewBox units the
 * painter is set to (the caller scales the context by k, canvas px to a viewBox unit). False when the rule's
 * colour cannot be read.
 */
export function paintChartGrid(ctx: CanvasRenderingContext2D, ticks: readonly { y: number }[], read: CssRead): boolean {
  const colour = paintColour(read, CHART_LOOK.grid.line);
  if (!colour) return false;
  ctx.lineWidth = CHART_LOOK.grid.width;
  ctx.strokeStyle = colour;
  for (const tick of ticks) {
    const path = new Path2D();
    path.moveTo(CHART.padL, tick.y);
    path.lineTo(CHART.width - CHART.padR, tick.y);
    ctx.stroke(path);
  }
  return true;
}

/**
 * One label of the plot, anchored as the 2D <text> is: the axis labels (.gz-chart__axis, 10px of
 * --gz-text-muted) and the threshold labels (.gz-chart__threshold-label, 10px strong of --gz-text). False when
 * the ink cannot be read.
 */
export function paintChartLabel(
  ctx: CanvasRenderingContext2D,
  family: string,
  read: CssRead,
  text: string,
  x: number,
  y: number,
  align: "left" | "center" | "right",
  what: "axis" | "threshold" = "axis",
): boolean {
  const style = what === "axis" ? CHART_LOOK.axis : CHART_LOOK.thresholdLabel;
  const colour = paintColour(read, style.ink);
  if (!colour) return false;
  ctx.font = \`\${style.weight} \${style.size}px \${family}\`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillStyle = colour;
  ctx.fillText(text, x, y);
  return true;
}

/** One dot of a series, \`radius\` wide, filled with \`tone\` and ringed 2px of the outline (.gz-chart__dot). */
export function paintChartDot(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, tone: string, read: CssRead): boolean {
  const fill = paintColour(read, tone);
  const ring = paintColour(read, CHART_LOOK.dot.ring);
  if (!fill || !ring) return false;
  const path = new Path2D();
  path.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill(path);
  ctx.lineWidth = CHART_LOOK.dot.ringWidth;
  ctx.strokeStyle = ring;
  ctx.stroke(path);
  return true;
}

/**
 * The series, in the order the 2D svg draws them: each its area first (the tone at 16%), its 3px line over it
 * (4px selected), and its dot on the last point. A dimmed series draws at 32% of itself
 * (.gz-chart__series[data-dimmed]).
 */
export function paintChartSeries(ctx: CanvasRenderingContext2D, series: readonly ChartSeriesPaint[], bounds: ChartBounds, read: CssRead): boolean {
  let painted = false;
  for (const s of series) {
    const tone = chartLineColor(read, s.tone);
    if (!tone) continue;
    ctx.save();
    if (s.dimmed) ctx.globalAlpha = CHART_LOOK.dimmedAlpha;
    if (s.area) {
      const path = new Path2D(s.area);
      ctx.fillStyle = colorWithAlpha(tone, CHART_LOOK.areaAlpha);
      ctx.fill(path);
      painted = true;
    }
    if (s.line) {
      const path = new Path2D(s.line);
      ctx.lineWidth = s.selected ? CHART_LOOK.line.widthSelected : CHART_LOOK.line.width;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = tone;
      ctx.stroke(path);
      painted = true;
    }
    if (paintChartDot(ctx, chartXOf(bounds, s.last.t), chartYOf(bounds, s.last.value), s.selected ? CHART_LOOK.dot.radiusSelected : CHART_LOOK.dot.radius, CHART_LOOK.tones[s.tone], read)) painted = true;
    ctx.restore();
  }
  return painted;
}

/** The thresholds: each its dashed 1.8px line in its tone, and its label above the line at the right end, as the 2D <g> draws them. */
export function paintChartThresholds(ctx: CanvasRenderingContext2D, thresholds: readonly ChartThreshold[], bounds: ChartBounds, read: CssRead, family: string): boolean {
  let painted = false;
  for (const th of thresholds) {
    const line = chartLineColor(read, chartThresholdToneOf(th.tone));
    const y = chartYOf(bounds, th.value);
    if (line) {
      const path = new Path2D();
      path.moveTo(CHART.padL, y);
      path.lineTo(CHART.width - CHART.padR, y);
      ctx.lineWidth = CHART_LOOK.threshold.width;
      ctx.strokeStyle = line;
      ctx.setLineDash([...CHART_LOOK.threshold.dash]);
      ctx.stroke(path);
      ctx.setLineDash([]);
      painted = true;
    }
    if (th.label && paintChartLabel(ctx, family, read, th.label, CHART.width - CHART.padR - CHART.thresholdLabel.out, y - CHART.thresholdLabel.up, "right", "threshold")) painted = true;
  }
  return painted;
}

/** The scrubber: its dashed 1.5px cursor line across the plot, and the r 5.5 dot of every series that has a sample at its time. */
export function paintChartCursor(ctx: CanvasRenderingContext2D, x: number, dots: readonly { x: number; y: number; tone: ChartSeriesTone }[], read: CssRead): boolean {
  let painted = false;
  const line = paintColour(read, CHART_LOOK.cursor.line);
  if (line) {
    const path = new Path2D();
    path.moveTo(x, CHART.padT);
    path.lineTo(x, CHART.height - CHART.padB);
    ctx.lineWidth = CHART_LOOK.cursor.width;
    ctx.strokeStyle = line;
    ctx.setLineDash([...CHART_LOOK.cursor.dash]);
    ctx.stroke(path);
    ctx.setLineDash([]);
    painted = true;
  }
  for (const dot of dots) {
    if (paintChartDot(ctx, dot.x, dot.y, CHART_LOOK.dot.radiusActive, CHART_LOOK.tones[dot.tone], read)) painted = true;
  }
  return painted;
}

/** How wide a pill is drawn (its swatch, 6px, the label, 6px, the value, 10px each side), and how tall (32px, its min-height). */
export function chartPillSize(label: string, value: string | null, family: string): { width: number; height: number } {
  const words = 2 * CHART_PILL.padX + CHART_PILL.swatch + CHART_PILL.gap + measureCanvasText(\`400 \${CHART_PILL.size}px \${family}\`, label) + (value ? CHART_PILL.gap + measureCanvasText(\`700 \${CHART_PILL.size}px \${family}\`, value) : 0);
  return { width: words, height: Math.max(CHART_PILL.height, CHART_PILL.size * LINE) };
}

/**
 * A pill's row, centred in the face the surface gives (w, h in canvas px, k canvas px to a design px): the
 * 10px swatch of --line ringed 1.5px of the outline, then 6px, the label, then 6px and the value in the strong
 * weight, at --gz-font-size-xs, as .gz-chart__pill lays them out. False when a colour cannot be read.
 */
export function paintChartPill(ctx: CanvasRenderingContext2D, k: number, w: number, h: number, label: string, value: string | null, tone: ChartSeriesTone, read: CssRead, family: string): boolean {
  const line = chartLineColor(read, tone);
  const ink = paintColour(read, "var(--gz-text)");
  const ring = paintColour(read, "var(--gz-outline)");
  if (!line || !ink || !ring) return false;
  const size = CHART_PILL.size * k;
  const regular = \`400 \${size}px \${family}\`;
  const strong = \`700 \${size}px \${family}\`;
  const swatch = CHART_PILL.swatch * k;
  const labelWidth = measureCanvasText(regular, label);
  const rowWidth = swatch + CHART_PILL.gap * k + labelWidth + (value ? CHART_PILL.gap * k + measureCanvasText(strong, value) : 0);
  let x = (w - rowWidth) / 2;
  const y = h / 2;
  // The swatch: a 10px disc of --line, ringed 1.5px of the outline (.gz-chart__swatch).
  const path = new Path2D();
  path.arc(x + swatch / 2, y, swatch / 2, 0, Math.PI * 2);
  ctx.fillStyle = line;
  ctx.fill(path);
  ctx.lineWidth = CHART_PILL.swatchRing * k;
  ctx.strokeStyle = ring;
  ctx.stroke(path);
  x += swatch + CHART_PILL.gap * k;
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillStyle = ink;
  ctx.font = regular;
  ctx.fillText(label, x, y);
  if (value) {
    ctx.font = strong;
    ctx.fillText(value, x + labelWidth + CHART_PILL.gap * k, y);
  }
  return true;
}

/** .gz-chart__state: 150px tall at least, --gz-space-4 of padding round one line of --gz-font-size-sm. */
export const CHART_STATE = { minHeight: 150, pad: 16 } as const;

/** How a CSS dashed border is dashed on the canvas, as the surface dashes a disabled block's: 1.8 of the width, then 1.2 of it clear. */
const DASHED = { dash: 1.8, gap: 1.2 } as const;

/**
 * The dashed border of a state box (.gz-chart__state): a rounded rectangle of --gz-radius-md, ringed
 * --gz-border-thin of --gz-outline-soft (of --gz-danger with its error class), dashed as a CSS border is.
 * False when a colour or a length cannot be read.
 */
export function paintChartStateBorder(ctx: CanvasRenderingContext2D, k: number, w: number, h: number, read: CssRead, error: boolean): boolean {
  const ink = paintColour(read, error ? "var(--gz-danger)" : "var(--gz-outline-soft)");
  const border = cssPx("var(--gz-border-thin)", read);
  const radius = cssPx("var(--gz-radius-md)", read);
  if (!ink || border === null || radius === null) return false;
  ctx.lineWidth = border * k;
  ctx.setLineDash([DASHED.dash * border * k, DASHED.gap * border * k]);
  ctx.strokeStyle = ink;
  const path = new Path2D();
  const inset = (border * k) / 2;
  traceRoundedRectPath(path, inset, inset, w - 2 * inset, h - 2 * inset, radius * k);
  ctx.stroke(path);
  ctx.setLineDash([]);
  return true;
}

/**
 * The face of a legend pill (.gz-chart__pill: background var(--gz-surface-top)): the colour alone, on a flat
 * capsule. The rule puts no satin dome and no rim on the pill, where a button's finish wears both, so in plastic
 * the surface paints nothing and this paints the face, before its border and its row (w, h in canvas px). A
 * capsule (--gz-radius-full): its corners are as round as half the face is. False when the colour cannot be read.
 */
export function paintChartPillFace(ctx: CanvasRenderingContext2D, w: number, h: number, read: CssRead): boolean {
  const face = paintColour(read, CHART_PAINT.pillFace);
  if (!face) return false;
  const path = new Path2D();
  traceRoundedRectPath(path, 0, 0, w, h, h / 2);
  ctx.fillStyle = face;
  ctx.fill(path);
  return true;
}

/**
 * The border of a legend pill (.gz-chart__pill: border: var(--gz-border-thin) solid var(--gz-outline-soft)),
 * stroked over the face's own border in the rule's colours: --gz-outline-soft at rest, --gz-outline while
 * hovered or selected (:hover and [data-selected] set border-color: var(--gz-outline)). A capsule
 * (--gz-radius-full): its corners are as round as half the face is. False when a colour or a length cannot be
 * read.
 */
export function paintChartPillBorder(ctx: CanvasRenderingContext2D, k: number, w: number, h: number, read: CssRead, strong: boolean): boolean {
  const ink = paintColour(read, strong ? "var(--gz-outline)" : "var(--gz-outline-soft)");
  const border = cssPx("var(--gz-border-thin)", read);
  const radius = cssPx("var(--gz-radius-full)", read);
  if (!ink || border === null || radius === null) return false;
  ctx.lineWidth = border * k;
  ctx.strokeStyle = ink;
  const path = new Path2D();
  const inset = (border * k) / 2;
  traceRoundedRectPath(path, inset, inset, w - 2 * inset, h - 2 * inset, radius * k);
  ctx.stroke(path);
  return true;
}

/** A rounded rectangle traced onto a Path2D, where the canvas's own roundRect is not there. */
function traceRoundedRectPath(path: Path2D, x: number, y: number, w: number, h: number, r: number): void {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  path.moveTo(x + rr, y);
  path.arcTo(x + w, y, x + w, y + h, rr);
  path.arcTo(x + w, y + h, x, y + h, rr);
  path.arcTo(x, y + h, x, y, rr);
  path.arcTo(x, y, x + w, y, rr);
  path.closePath();
}

/**
 * The board's border when it is in error (.gz-chart[data-error="true"]: border-color: var(--gz-danger)): the
 * border band of the face, stroked over the card border the surface painted. False when a colour or a length
 * cannot be read.
 */
export function paintChartBoardBorder(ctx: CanvasRenderingContext2D, k: number, w: number, h: number, read: CssRead, error: boolean): boolean {
  if (!error) return false;
  const ink = paintColour(read, "var(--gz-danger)");
  const border = cssPx("var(--gz-border-thick)", read);
  const radius = cssPx("var(--gz-radius-lg)", read);
  if (!ink || border === null || radius === null) return false;
  ctx.lineWidth = border * k;
  ctx.strokeStyle = ink;
  const path = new Path2D();
  const inset = (border * k) / 2;
  traceRoundedRectPath(path, inset, inset, w - 2 * inset, h - 2 * inset, radius * k);
  ctx.stroke(path);
  return true;
}

/** How wide and tall the scrub tooltip is drawn: its time, then a row per series (swatch, 6px, label, 6px, value), 3px apart, 6px 10px of padding. */
export function chartTooltipSize(time: string, rows: readonly { label: string; value: string }[], family: string): { width: number; height: number } {
  const regular = \`400 \${CHART_TOOLTIP.size}px \${family}\`;
  const strong = \`700 \${CHART_TOOLTIP.size}px \${family}\`;
  const line = CHART_TOOLTIP.size * LINE;
  let width = measureCanvasText(regular, time);
  let height = (time ? line + CHART_TOOLTIP.gap : 0) + rows.length * line + Math.max(0, rows.length - 1) * CHART_TOOLTIP.gap;
  for (const row of rows) {
    width = Math.max(width, CHART_PILL.swatch + CHART_TOOLTIP.swatchGap + measureCanvasText(regular, row.label) + CHART_TOOLTIP.swatchGap + measureCanvasText(strong, row.value));
  }
  return { width: width + 2 * CHART_TOOLTIP.padX, height: height + 2 * CHART_TOOLTIP.padY };
}

/**
 * The scrub tooltip's content, in the face the surface gives: the time in --gz-text-muted, then one row per
 * series, its 10px swatch of --line 6px from the words, the label and the strong value, at --gz-font-size-xs,
 * 3px between rows, as .gz-chart__tooltip lays them out. False when a colour cannot be read.
 */
export function paintChartTooltip(ctx: CanvasRenderingContext2D, k: number, w: number, h: number, time: string, rows: readonly { label: string; value: string; tone: ChartSeriesTone }[], read: CssRead, family: string): boolean {
  const muted = paintColour(read, CHART_LOOK.axis.ink);
  const ink = paintColour(read, "var(--gz-text)");
  if (!muted || !ink) return false;
  const size = CHART_TOOLTIP.size * k;
  const regular = \`400 \${size}px \${family}\`;
  const strong = \`700 \${size}px \${family}\`;
  const line = CHART_TOOLTIP.size * LINE * k;
  const gap = CHART_TOOLTIP.gap * k;
  const content = (time ? line + gap : 0) + rows.length * line + Math.max(0, rows.length - 1) * gap;
  let y = (h - content) / 2;
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  if (time) {
    ctx.font = regular;
    ctx.fillStyle = muted;
    ctx.fillText(time, CHART_TOOLTIP.padX * k, y + line / 2);
    y += line + gap;
  }
  for (const row of rows) {
    const tone = chartLineColor(read, row.tone);
    const labelWidth = measureCanvasText(regular, row.label);
    const rowWidth = CHART_PILL.swatch * k + CHART_TOOLTIP.swatchGap * k + labelWidth + CHART_TOOLTIP.swatchGap * k + measureCanvasText(strong, row.value);
    let x = (w - rowWidth) / 2;
    if (tone) {
      const path = new Path2D();
      path.arc(x + (CHART_PILL.swatch * k) / 2, y + line / 2, (CHART_PILL.swatch * k) / 2, 0, Math.PI * 2);
      ctx.fillStyle = tone;
      ctx.fill(path);
    }
    x += CHART_PILL.swatch * k + CHART_TOOLTIP.swatchGap * k;
    ctx.font = regular;
    ctx.fillStyle = ink;
    ctx.fillText(row.label, x, y + line / 2);
    ctx.font = strong;
    ctx.fillText(row.value, x + labelWidth + CHART_TOOLTIP.swatchGap * k, y + line / 2);
    y += line + gap;
  }
  return true;
}

/**
 * The whole plot, as the 2D svg draws it, in its own viewBox units: the caller has scaled the context by
 * k * fit (canvas px to a viewBox unit), so every number here is the 2D component's own.
 */
export function paintChartPlot(
  ctx: CanvasRenderingContext2D,
  bounds: ChartBounds,
  grid: readonly { y: number }[],
  thresholds: readonly ChartThreshold[],
  series: readonly ChartSeriesPaint[],
  cursor: { x: number; dots: readonly { x: number; y: number; tone: ChartSeriesTone }[] } | null,
  labels: readonly { text: string; x: number; y: number; align: "left" | "center" | "right" }[],
  read: CssRead,
  family: string,
): boolean {
  let painted = false;
  if (paintChartGrid(ctx, grid, read)) painted = true;
  if (paintChartThresholds(ctx, thresholds, bounds, read, family)) painted = true;
  if (paintChartSeries(ctx, series, bounds, read)) painted = true;
  if (cursor && paintChartCursor(ctx, cursor.x, cursor.dots, read)) painted = true;
  for (const label of labels) {
    if (paintChartLabel(ctx, family, read, label.text, label.x, label.y, label.align)) painted = true;
  }
  return painted;
}
`;export{e as default};