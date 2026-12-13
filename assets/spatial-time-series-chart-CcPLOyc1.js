var e=`// The kit's time-series chart with real depth (.gz-chart in components.css, drawn in 2D by
// src/components/ui/time-series-chart.tsx): a card board whose head carries the title and the legend pills,
// and a sunken plot where the grid, the thresholds, the series and the scrubber are painted on one canvas by
// the painter of the package (../chart-paint), every colour of the rules read through the theme's read. The
// legend pills are controls on the mirror (buttons that select their series, through the SelectionProvider the
// 2D chart shares); the plot reads as its 2D role="img" and scrubs by its arrow keys and by the pointer, with
// the scrub tooltip standing at the plot's top right as the 2D one does.
import * as React from "react";
import * as THREE from "three";
import { useOptionalSelection } from "@/components/ui/selection-core";
import type { ChartThreshold, TimeSeries } from "@/components/ui/time-series-chart";
import {
  CHART,
  CHART_PLOT_W,
  chartBounds,
  chartLegendLayout,
  chartScrubIndex,
  chartScrubRatio,
  chartSvgFit,
  chartTimes,
  chartToneOf,
  chartXOf,
  chartYOf,
  chartYTicks,
  reduceChartScrub,
  type ChartSeriesTone,
} from "../chart-state";
import {
  CHART_PILL,
  CHART_PAINT,
  CHART_STATE,
  chartPillSize,
  chartSeriesPaint,
  chartTooltipSize,
  paintChartBoardBorder,
  paintChartPill,
  paintChartPillBorder,
  paintChartPillFace,
  paintChartPlot,
  paintChartStateBorder,
  paintChartTooltip,
} from "../chart-paint";
import { paintBackground } from "../gradient";
import { useOptionalSpatialContext, useSpatialControl } from "../input";
import { GLASS_INSET } from "../paint";
import { scaledSpatialFeedback, type GoozzSpatialMaterial } from "../material";
import { SpatialUnlitMaterial } from "../materials";
import { SpatialPaint } from "../paint-plane";
import { SpatialLoop } from "../pose-group";
import { SpatialSurface, useSpatialFrame, useSpatialPlacement, type SpatialBox, type SpatialSurfacePointerEvent } from "../surface";
import { SpatialText, useSpatialMeasure } from "../text";
import { makeSpinnerTexture } from "../texture";
import { useGoozzSpatialTheme } from "../theme";
import { useSpatialFontsReady } from "../fonts";

export type SpatialTimeSeriesChartProps = {
  /** Stable id for SpatialA11yMirror: automatic when omitted. */
  id?: string;
  series: TimeSeries[];
  thresholds?: ChartThreshold[];
  /** The title of the head. The 2D component takes any node; this board sets one line of the kit's type. */
  title?: string;
  unit?: string;
  /** Fixed y-axis range; auto-computed from series + thresholds if omitted, as the 2D chart computes it. */
  min?: number;
  max?: number;
  /** The height of the plot box, in design px: 220, the 2D chart's own default. */
  height?: number;
  /** Controlled selected series/entity id; falls back to SelectionProvider. */
  selectedId?: string | null;
  onSelectSeries?: (id: string) => void;
  formatTime?: (t: number) => string;
  formatValue?: (v: number) => string;
  pending?: boolean;
  error?: string | boolean;
  emptyText?: string;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /** Physical width in scene units (meters). Default: the 2D chart's own 560px plot with the padding and border of its board. Not read when \`box\` places the board. */
  width?: number;
  /** Where the board stands in the frame around it (useSpatialFrame: a board, a window that scrolls), in design px. \`width\` and \`position\` are then not read. */
  box?: SpatialBox;
  /** How far the board stands off the face it is on, in design px, when \`box\` places it. */
  lift?: number;
};

/** .gz-chart__legend keeps 6px between its pills; .gz-chart__spinner is a 16px ring of the .gz-spinner. */
const LEGEND_GAP = 6;
const SPINNER_PX = 16;
/** A selected pill stands 3px on the outline it throws under itself (.gz-chart__pill[data-selected]: box-shadow 0 3px 0 var(--gz-outline)). */
const PILL_SELECTED_DROP = 3;

/** The two default formats of the 2D chart, as it writes them: the time of day past epoch, else whole seconds. */
function defaultFormatTime(t: number): string {
  if (t > 1_000_000_000_000) {
    const d = new Date(t);
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  }
  return \`\${Math.round(t)}s\`;
}

/** One legend pill of the head, measured: the label, the latest value when the series has one, and the tone it draws with. */
type ChartPillSpec = {
  id: string;
  label: string;
  value: string | null;
  tone: ChartSeriesTone;
  width: number;
  height: number;
};

/** A legend pill (.gz-chart__pill): a small key on the board, its 10px swatch, label and value painted on its face. */
function ChartPill({ id, pill, box, material, selected, onSelect }: { id: string; pill: ChartPillSpec; box: SpatialBox; material: GoozzSpatialMaterial | undefined; selected: boolean; onSelect: () => void }) {
  const { tokens, px, colors, read } = useGoozzSpatialTheme(material);
  const glass = colors.isGlass;
  const { state, pointerHandlers } = useSpatialControl({ id, label: pill.value ? \`\${pill.label}: \${pill.value}\` : pill.label, onPress: onSelect });
  const placed = useSpatialPlacement(box, 0, [0, 0, 0], px(1));
  // .gz-chart__pill:hover and [data-selected="true"] both set border-color: var(--gz-outline); at rest the border is --gz-outline-soft.
  const strong = selected || state.phase === "hovered";
  const paint = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      paintChartPillFace(ctx, ctx.canvas.width, ctx.canvas.height, read);
      paintChartPillBorder(ctx, k, ctx.canvas.width, ctx.canvas.height, read, strong);
      paintChartPill(ctx, k, ctx.canvas.width, ctx.canvas.height, pill.label, pill.value, pill.tone, read, tokens.font.family);
    },
    [strong, pill, read, tokens.font.family],
  );
  return (
    <SpatialSurface
      size={placed.size ?? [px(pill.width), px(pill.height)]}
      position={placed.at}
      tone="surface"
      state={state.phase === "pressed" ? "pressed" : state.phase === "hovered" ? "hover" : "rest"}
      material={material}
      relief="raised"
      // .gz-chart__pill: background var(--gz-surface-top), and no box-shadow at rest: the colour alone, with no
      // satin dome and no rim, which a button's finish wears. In plastic the surface paints nothing and the pill
      // paints its own face. Under Liquid Glass the capsule is glass, as a toggle's is: glass.css names no
      // .gz-chart__pill rule, and the kit's pieces are glass there all the same.
      finish={glass ? "plastic" : "none"}
      band={0}
      wall={colors.outline}
      border={tokens.border.thin}
      radius={tokens.radius.full}
      // .gz-chart__pill:hover { translate: 0 -1px } and [data-selected] { box-shadow: 0 3px 0 var(--gz-outline) }: the pill stands 1px proud while hovered, 3px while selected. The rule gives no :active look, and no filter in any state.
      depth={selected ? PILL_SELECTED_DROP : state.phase === "hovered" ? CHART_PILL.hoverRise : 0}
      animate
      feedback={scaledSpatialFeedback(1)}
      // Selected, the surface draws the rule's own ring round the pill (box-shadow 0 0 0 3px var(--gz-ring)); focused, the ring of the page's :focus-visible.
      selected={selected}
      focus={state.focused}
      handlers={pointerHandlers}
      hitPadding={tokens.space["1"]}
      paint={paint}
      name={id}
    />
  );
}

/** The pending ring of the head (.gz-spinner at .gz-chart__spinner's 16px), turning gz-spin as long as it shows. */
function ChartSpinner({ box, material }: { box: SpatialBox; material: GoozzSpatialMaterial | undefined }) {
  const frame = useSpatialFrame();
  const { tokens, px, colors, scale } = useGoozzSpatialTheme(material);
  const texture = React.useMemo(() => makeSpinnerTexture(SPINNER_PX, tokens.border.thick, Math.PI * 1.5, colors.text, scale), [tokens.border.thick, colors.text, scale]);
  React.useEffect(() => () => texture?.dispose(), [texture]);
  if (!frame) return null;
  return (
    <group position={frame.place(box)}>
      <SpatialLoop animation="gz-spin 0.8s linear infinite" unit={px(1)}>
        <mesh>
          <planeGeometry args={[box.width * px(1), box.height * px(1)]} />
          <SpatialUnlitMaterial map={texture} depthWrite={false} />
        </mesh>
      </SpatialLoop>
    </group>
  );
}

/**
 * The 2D svg, standing in the well's own frame where its fit puts it (chartSvgFit). It is the well's frame and not
 * the board's: read in the board's, the frame of the surface that holds the well, the plot stood where the board's
 * own top left would put it, a quarter of the well too high, its top tick over the head.
 */
function PlotSvg({ box, paint, unit }: { box: SpatialBox; paint: (ctx: CanvasRenderingContext2D, k: number) => void; unit: number }) {
  const frame = useSpatialFrame();
  if (!frame) return null;
  return (
    <group position={frame.place(box)}>
      <SpatialPaint size={{ width: box.width, height: box.height }} paint={paint} unit={unit} />
    </group>
  );
}

/**
 * The scrub tooltip (.gz-chart__tooltip: absolute, a --gz-space-2 from the top and the right of the well's padding
 * box): the tag face of the kit, its rows painted on it, in the well's own frame. It takes no pointer, as
 * pointer-events: none does.
 */
function PlotTooltip({ box, material, paint }: { box: SpatialBox; material: GoozzSpatialMaterial | undefined; paint: (ctx: CanvasRenderingContext2D, k: number) => void }) {
  const frame = useSpatialFrame();
  const { tokens, px } = useGoozzSpatialTheme(material);
  if (!frame) return null;
  return (
    <group position={frame.place(box)}>
      <SpatialSurface size={[box.width * px(1), box.height * px(1)]} tone="surface" finish="tag" material={material} radius={tokens.radius.sm} depth={4} animate={false} paint={paint} />
    </group>
  );
}

/** The board's content, laid out in the board face's own frame: the head, the pills, the plot well and the states. */
function BoardFace({
  chartId,
  title,
  showTitle,
  hasHead,
  titleBox,
  pending,
  spinnerBox,
  pillBoxes,
  material,
  selectedId,
  onSelect,
  plotBox,
  plotRef,
  plotHandlers,
  plotFocused,
  plotBorder,
  plotPad,
  plotRadius,
  glassShade,
  svgBox,
  unit,
  plot,
  tooltip,
  stateBox,
  stateText,
  stateError,
  paintState,
  family,
}: {
  chartId: string;
  title: string;
  showTitle: boolean;
  hasHead: boolean;
  titleBox: SpatialBox;
  pending: boolean;
  spinnerBox: SpatialBox;
  pillBoxes: { pill: ChartPillSpec; box: SpatialBox }[];
  material: GoozzSpatialMaterial | undefined;
  selectedId: string | null;
  onSelect: (id: string) => void;
  plotBox: SpatialBox;
  plotRef: React.RefObject<THREE.Group | null>;
  plotHandlers: Record<string, (event: SpatialSurfacePointerEvent) => void>;
  plotFocused: boolean;
  plotBorder: number;
  plotPad: number;
  plotRadius: number;
  glassShade: number;
  svgBox: SpatialBox;
  unit: number;
  plot: (ctx: CanvasRenderingContext2D, k: number) => void;
  tooltip: { time: string; rows: { label: string; value: string; tone: ChartSeriesTone }[]; size: { width: number; height: number } } | null;
  stateBox: SpatialBox;
  stateText: string | null;
  stateError: boolean;
  paintState: (ctx: CanvasRenderingContext2D, k: number) => void;
  /** The family the tooltip's rows are written in: the kit's own, once its face has loaded. */
  family: string;
}) {
  const frame = useSpatialFrame();
  const { read } = useGoozzSpatialTheme(material);
  const paintTooltip = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      if (!tooltip) return;
      paintChartTooltip(ctx, k, ctx.canvas.width, ctx.canvas.height, tooltip.time, tooltip.rows, read, family);
    },
    [tooltip, read, family],
  );
  if (!frame) return null;
  return (
    <>
      {showTitle && (
        <SpatialText variant="strong" box={titleBox}>
          {title}
        </SpatialText>
      )}
      {/* The 2D head draws the spinner while it is drawn at all (a title or any series), whether a title stands in it or not. */}
      {pending && hasHead && <ChartSpinner box={spinnerBox} material={material} />}
      {pillBoxes.map(({ pill, box }) => (
        <ChartPill key={pill.id} id={\`\${chartId}-pill-\${pill.id}\`} pill={pill} box={box} material={material} selected={selectedId === pill.id} onSelect={() => onSelect(pill.id)} />
      ))}
      {stateText ? (
        <>
          <group position={frame.place(stateBox)}>
            <SpatialPaint size={{ width: stateBox.width, height: stateBox.height }} paint={paintState} unit={unit} />
          </group>
          <SpatialText variant="small" tone={stateError ? "danger" : "muted"} align="center" box={stateBox}>
            {stateText}
          </SpatialText>
        </>
      ) : (
        <group ref={plotRef} position={frame.place(plotBox)}>
          <SpatialSurface
            size={[plotBox.width * unit, plotBox.height * unit]}
            tone="sunken"
            material={material}
            relief={glassShade ? "flat" : "sunken"}
            finish="plain"
            // glass.css names no .gz-chart rule: the well wears the kit's tray shade under Liquid Glass, as the sunken trays do.
            glassShade={glassShade}
            radius={plotRadius}
            border={plotBorder}
            band={0}
            animate={false}
            // The plot takes a tab stop on the mirror, where its arrow keys scrub and its focus ring shows.
            focus={plotFocused}
            handlers={plotHandlers}
            hitPadding={plotPad}
          >
            {/* Both stand in the well's own frame. Placed by the board's, as they were, the plot stood a quarter of the
                well too high (the board is taller than the well): its top tick hung over the head. */}
            <PlotSvg box={svgBox} paint={plot} unit={unit} />
            {tooltip && <PlotTooltip box={{ x: plotBox.width - plotBorder - plotPad - tooltip.size.width, y: plotBorder + plotPad, width: tooltip.size.width, height: tooltip.size.height }} material={material} paint={paintTooltip} />}
          </SpatialSurface>
        </group>
      )}
    </>
  );
}

/**
 * 3D time-series chart, the .gz-chart of the kit with real depth: a card board with the title and the
 * legend pills of the 2D head, and the 2D plot's own 560 x 200 viewBox painted in its sunken well — the grid,
 * the dashed thresholds, the lines, areas and end dots of the series, the scrubber and the 10px labels — with
 * the scrub tooltip at the plot's top right. Select a series by pressing its pill; scrub by hovering or
 * pressing the plot, or by the arrow keys of its mirror node.
 */
function SpatialTimeSeriesChart({
  id,
  series,
  thresholds,
  title,
  unit,
  min,
  max,
  height = 220,
  selectedId: selectedIdProp,
  onSelectSeries,
  formatTime = defaultFormatTime,
  formatValue = (v) => String(Math.round(v * 100) / 100),
  pending = false,
  error = false,
  emptyText = "No telemetry samples yet.",
  material,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  width,
  box,
  lift = 0,
}: SpatialTimeSeriesChartProps) {
  const chartId = id ?? \`spatial-chart-\${React.useId()}\`;
  const { tokens, px, colors, read } = useGoozzSpatialTheme(material);
  const each = px(1);
  const family = tokens.font.family;
  const placed = useSpatialPlacement(box, lift, position, each);
  const fontsReady = useSpatialFontsReady(family, [tokens.font.weightRegular, tokens.font.weightStrong]);
  const measure = useSpatialMeasure();
  const sel = useOptionalSelection();
  const spatial = useOptionalSpatialContext();

  const [hover, setHover] = React.useState<number | null>(null);
  const [plotFocused, setPlotFocused] = React.useState(false);
  const hasError = Boolean(error);

  // The ranges, the ticks and the times, as the 2D chart computes them (../chart-state).
  const times = React.useMemo(() => chartTimes(series), [series]);
  const bounds = React.useMemo(() => chartBounds(series, thresholds, min, max), [series, thresholds, min, max]);
  const yTicks = React.useMemo(() => chartYTicks(bounds), [bounds]);
  const sampleCount = times.length;
  const hasSamples = series.some((s) => s.points.length > 0);
  const stateText = hasError ? (typeof error === "string" ? error : "Failed to load chart data.") : !hasSamples ? emptyText : null;

  const selectRef = React.useRef<(id: string) => void>(() => {});
  selectRef.current = (seriesId: string) => {
    sel?.select(seriesId);
    onSelectSeries?.(seriesId);
  };

  const step = React.useCallback(
    (by: 1 | -1) => setHover((current) => reduceChartScrub(current, { type: "step", by, count: sampleCount })),
    [sampleCount],
  );

  /* ------------------------------------------------------------------ the board and its head, in design px */

  const pad = tokens.space["4"]; // .gz-chart padding
  const gap = tokens.space["3"]; // .gz-chart grid gap
  const border = tokens.border.thick; // .gz-chart border
  const headGap = tokens.space["2"]; // .gz-chart__head gap
  const plotPad = tokens.space["2"]; // .gz-chart__plot padding
  const plotBorder = tokens.border.thin; // .gz-chart__plot border

  const boardW = (placed.size ? placed.size[0] : (width ?? px(CHART.width + 2 * pad + 2 * border))) / each;
  const innerW = boardW - 2 * pad - 2 * border;

  const titleBlock = title != null ? measure(title, "strong") : null;
  const titlesHeight = titleBlock ? titleBlock.height : 0;
  const titlesWidth = (titleBlock ? titleBlock.width : 0) + (pending ? headGap + SPINNER_PX : 0);
  // The 2D head is drawn while there is a title or any series at all; the spinner shows in it while pending.
  const hasHead = title != null || series.length > 0;

  const pills = React.useMemo<ChartPillSpec[]>(
    () =>
      series.map((s, idx) => {
        const latest = s.points[s.points.length - 1];
        const suffix = s.unit ?? unit ? \` \${s.unit ?? unit}\` : "";
        const value = latest ? \`\${formatValue(latest.value)}\${suffix}\` : null;
        return { id: s.id, label: s.label, value, tone: chartToneOf(s.tone, idx), ...chartPillSize(s.label, value, family) };
      }),
    // fontsReady re-measures the pills once the kit's face has loaded
    [series, unit, formatValue, family, fontsReady],
  );
  const pillHeight = chartPillSize("", null, family).height;
  const legend = React.useMemo(
    () => chartLegendLayout(innerW, titlesWidth, pills.map((pill) => pill.width), pillHeight, headGap, LEGEND_GAP),
    [innerW, titlesWidth, pills, pillHeight, headGap],
  );

  const headHeight = !legend.rows.length
    ? hasHead
      ? titlesHeight
      : 0
    : hasHead
      ? legend.sharesTitles
        ? Math.max(pillHeight, titlesHeight)
        : titlesHeight + headGap + legend.legendHeight
      : legend.legendHeight;

  const stateHeight = CHART_STATE.minHeight;
  const contentH = headHeight + gap + (stateText ? stateHeight : height);
  const boardH = 2 * (border + pad) + contentH;

  const contentX = border + pad;
  const headY = border + pad;
  const bodyY = headY + headHeight + gap;
  const titlesY = legend.sharesTitles ? headY + (headHeight - titlesHeight) / 2 : headY;
  const legendY = legend.sharesTitles ? headY + (headHeight - legend.legendHeight) / 2 : headY + titlesHeight + headGap;
  const spinnerBox: SpatialBox = { x: contentX + (titleBlock ? titleBlock.width : 0) + headGap, y: titlesY + (titlesHeight - SPINNER_PX) / 2, width: SPINNER_PX, height: SPINNER_PX };
  const stateBox: SpatialBox = { x: contentX, y: bodyY, width: innerW, height: stateHeight };
  const plotBox: SpatialBox = { x: contentX, y: bodyY, width: innerW, height };

  /* ------------------------------------------------------------------ the plot, in the viewBox units of the 2D svg */

  const faceW = innerW - 2 * plotBorder;
  const faceH = height - 2 * plotBorder;
  const svgW = faceW - 2 * plotPad;
  const svgH = faceH - 2 * plotPad;
  const fit = React.useMemo(() => chartSvgFit(svgW, svgH), [svgW, svgH]);
  const svgBox: SpatialBox = { x: plotBorder + plotPad + fit.offsetX, y: plotBorder + plotPad + fit.offsetY, width: CHART.width * fit.scale, height: CHART.height * fit.scale };

  const activeSelected = selectedIdProp !== undefined ? selectedIdProp : sel?.selectedId ?? null;
  const hasSelectionMatch = Boolean(activeSelected && series.some((s) => s.id === activeSelected));

  const seriesPaint = React.useMemo(
    () =>
      series.flatMap((s, idx) => {
        if (!s.points.length) return [];
        const isSelected = activeSelected === s.id;
        return [chartSeriesPaint(s.points, bounds, chartToneOf(s.tone, idx), isSelected, hasSelectionMatch && !isSelected)];
      }),
    [series, bounds, activeSelected, hasSelectionMatch],
  );

  const activeTime = hover != null && hover < times.length ? times[hover] : null;
  const scrubValue = activeTime != null ? formatTime(activeTime) : null;

  const cursor = React.useMemo(() => {
    if (activeTime == null) return null;
    const dots = series.flatMap((s, idx) => {
      const pt = s.points.find((p) => p.t === activeTime);
      return pt ? [{ x: chartXOf(bounds, pt.t), y: chartYOf(bounds, pt.value), tone: chartToneOf(s.tone, idx) }] : [];
    });
    return { x: chartXOf(bounds, activeTime), dots };
  }, [activeTime, bounds, series]);

  const labels = React.useMemo(() => {
    const out: { text: string; x: number; y: number; align: "left" | "center" | "right" }[] = yTicks.map((tick) => ({
      text: formatValue(tick.v),
      x: CHART.padL - CHART.tickLabelOut,
      y: tick.y,
      align: "right",
    }));
    if (times.length > 0) {
      out.push({ text: formatTime(bounds.tMin), x: CHART.padL, y: CHART.height - CHART.timeLabelUp, align: "left" as const });
      if (times.length > 2) {
        out.push({ text: formatTime(bounds.tMin + (bounds.tMax - bounds.tMin) / 2), x: CHART.padL + CHART_PLOT_W / 2, y: CHART.height - CHART.timeLabelUp, align: "center" as const });
      }
      out.push({ text: formatTime(bounds.tMax), x: CHART.width - CHART.padR, y: CHART.height - CHART.timeLabelUp, align: "right" as const });
    }
    return out;
  }, [yTicks, formatValue, formatTime, bounds, times]);

  const paintPlot = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      // The canvas is as large as the fitted svg is; from here everything is in the viewBox units of the 2D plot.
      const u = k * fit.scale;
      ctx.setTransform(u, 0, 0, u, 0, 0);
      paintChartPlot(ctx, bounds, yTicks, thresholds ?? [], seriesPaint, cursor, labels, read, family);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    },
    [fit.scale, bounds, yTicks, thresholds, seriesPaint, cursor, labels, read, family],
  );

  const tooltip = React.useMemo(() => {
    if (activeTime == null) return null;
    const rows = series.flatMap((s, idx) => {
      const pt = s.points.find((p) => p.t === activeTime);
      if (!pt) return [];
      const suffix = s.unit ?? unit ? \` \${s.unit ?? unit}\` : "";
      return [{ label: s.label, value: \`\${formatValue(pt.value)}\${suffix}\`, tone: chartToneOf(s.tone, idx) }];
    });
    return { time: formatTime(activeTime), rows, size: chartTooltipSize(formatTime(activeTime), rows, family) };
    // fontsReady re-measures the tooltip once the kit's face has loaded
  }, [activeTime, series, unit, formatValue, formatTime, family, fontsReady]);

  /* ------------------------------------------------------------------ painting the board, and the states */

  const glass = colors.isGlass;
  const paintBoard = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      if (glass) return;
      // .gz-chart's own background, over the padding box of the card face.
      paintBackground(ctx, CHART_PAINT.background, read, { x: border * k, y: border * k, w: ctx.canvas.width - 2 * border * k, h: ctx.canvas.height - 2 * border * k }, k);
      // .gz-chart[data-error="true"]: the border is the danger.
      if (hasError) paintChartBoardBorder(ctx, k, ctx.canvas.width, ctx.canvas.height, read, true);
    },
    [glass, read, border, hasError],
  );

  const paintState = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      paintChartStateBorder(ctx, k, ctx.canvas.width, ctx.canvas.height, read, hasError);
    },
    [read, hasError],
  );

  /* ------------------------------------------------------------------ the scrubber: pointer, keys and mirror */

  const plotRef = React.useRef<THREE.Group>(null);
  const hit = React.useMemo(() => new THREE.Vector3(), []);
  const scrubFrom = React.useCallback(
    (event: SpatialSurfacePointerEvent) => {
      const root = plotRef.current;
      if (!root || !event.point || !sampleCount) return;
      hit.set(event.point.x, event.point.y, event.point.z);
      const local = root.worldToLocal(hit);
      // Design px from the plot box's left edge, into the box the fitted svg stands in.
      const intoSvg = local.x / each + innerW / 2 - plotBorder - plotPad;
      setHover(chartScrubIndex(times, bounds, chartScrubRatio(intoSvg, svgW, svgH)));
    },
    [hit, each, innerW, plotBorder, plotPad, svgW, svgH, sampleCount, times, bounds],
  );

  const plotHandlers = React.useMemo(
    () => ({
      onPointerOver: (event: SpatialSurfacePointerEvent) => {
        event.stopPropagation();
        scrubFrom(event);
      },
      onPointerMove: (event: SpatialSurfacePointerEvent) => {
        event.stopPropagation();
        scrubFrom(event);
      },
      onPointerDown: (event: SpatialSurfacePointerEvent) => {
        event.stopPropagation();
        scrubFrom(event);
      },
      onPointerOut: (event: SpatialSurfacePointerEvent) => {
        event.stopPropagation();
        setHover(null);
      },
      onPointerCancel: () => setHover(null),
    }),
    [scrubFrom],
  );

  const plotLabel = typeof title === "string" ? \`\${title} time series chart\` : "Time series chart";
  React.useEffect(() => {
    const register = spatial?.registerMirror;
    const unregister = spatial?.unregisterMirror;
    // The 2D chart draws the state box instead of the plot, which then has no role="img" to read.
    if (!register || !unregister || stateText) return;
    const plotId = \`\${chartId}-plot\`;
    register({
      id: plotId,
      kind: "chart",
      label: plotLabel,
      value: scrubValue,
      pending,
      invalid: hasError,
      onKey: (key) => {
        if (key === "escape") setHover(null);
        else step(key === "right" ? 1 : -1);
      },
      onFocusChange: (focused) => {
        setPlotFocused(focused);
        if (!focused) setHover(null);
      },
    });
    return () => unregister(plotId);
  }, [spatial, chartId, plotLabel, scrubValue, pending, hasError, stateText, step]);

  return (
    <group position={placed.at} rotation={rotation} scale={scale} name={chartId} userData={{ spatialLabel: plotLabel }}>
      <SpatialSurface
        size={[boardW * each, boardH * each]}
        tone="surface"
        finish="card"
        material={material}
        depth={tokens.depth.liftSm}
        animate={false}
        paint={paintBoard}
      >
        <BoardFace
          chartId={chartId}
          title={title ?? ""}
          showTitle={title != null}
          hasHead={hasHead}
          titleBox={{ x: contentX, y: titlesY, width: titleBlock ? titleBlock.width : 0, height: titlesHeight }}
          pending={pending}
          spinnerBox={spinnerBox}
          pillBoxes={legend.rows.flatMap((row) =>
            row.pills.map((slot) => {
              const pill = pills[slot.index];
              return { pill, box: { x: slot.x - pill.width / 2, y: legendY + row.y, width: pill.width, height: pill.height } };
            }),
          )}
          material={material}
          selectedId={activeSelected}
          onSelect={(seriesId) => selectRef.current(seriesId)}
          plotBox={plotBox}
          plotRef={plotRef}
          plotHandlers={plotHandlers}
          plotFocused={plotFocused}
          plotBorder={plotBorder}
          plotPad={plotPad}
          plotRadius={tokens.radius.md}
          glassShade={glass ? GLASS_INSET.tray : 0}
          svgBox={svgBox}
          unit={each}
          plot={paintPlot}
          tooltip={tooltip}
          stateBox={stateBox}
          stateText={stateText}
          stateError={hasError}
          paintState={paintState}
          family={family}
        />
      </SpatialSurface>
    </group>
  );
}

export { SpatialTimeSeriesChart };
`;export{e as default};