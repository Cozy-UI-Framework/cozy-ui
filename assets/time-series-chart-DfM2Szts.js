var e=`import * as React from "react";
import { cn } from "@/lib/utils";
import { useOptionalSelection } from "./selection-core";

export type TimeSeriesPoint = {
  /** Timestamp (epoch ms or relative seconds). */
  t: number;
  value: number;
};

export type TimeSeriesTone = "primary" | "success" | "reward" | "danger" | "info";

export type TimeSeries = {
  id: string;
  label: string;
  unit?: string;
  tone?: TimeSeriesTone;
  points: TimeSeriesPoint[];
  area?: boolean;
};

export type ChartThreshold = {
  value: number;
  label?: string;
  tone?: "warning" | "danger" | "info" | "success";
};

export type TimeSeriesChartProps = Omit<React.ComponentProps<"div">, "title"> & {
  series: TimeSeries[];
  thresholds?: ChartThreshold[];
  title?: React.ReactNode;
  unit?: string;
  /** Fixed y-axis range; auto-computed from series + thresholds if omitted. */
  min?: number;
  max?: number;
  height?: number;
  /** Controlled selected series/entity id; falls back to SelectionProvider. */
  selectedId?: string | null;
  onSelectSeries?: (id: string) => void;
  formatTime?: (t: number) => string;
  formatValue?: (v: number) => string;
  pending?: boolean;
  error?: string | boolean;
  emptyText?: React.ReactNode;
};

const TONES: TimeSeriesTone[] = ["primary", "info", "success", "reward", "danger"];

function defaultFormatTime(t: number): string {
  if (t > 1_000_000_000_000) {
    const d = new Date(t);
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  }
  return \`\${Math.round(t)}s\`;
}

/** Native SVG time-series chart with threshold bands, live streaming support, keyboard/pointer scrubbing and selectedId sync. */
function TimeSeriesChart({
  series,
  thresholds,
  title,
  unit,
  min: minProp,
  max: maxProp,
  height = 220,
  selectedId: selectedIdProp,
  onSelectSeries,
  formatTime = defaultFormatTime,
  formatValue = (v) => String(Math.round(v * 100) / 100),
  pending = false,
  error = false,
  emptyText = "No telemetry samples yet.",
  className,
  ...props
}: TimeSeriesChartProps) {
  const sel = useOptionalSelection();
  const activeSelected = selectedIdProp !== undefined ? selectedIdProp : sel?.selectedId ?? null;
  const [hoverIdx, setHoverIdx] = React.useState<number | null>(null);
  const hasError = Boolean(error);

  const allPoints = React.useMemo(() => series.flatMap((s) => s.points), [series]);
  const times = React.useMemo(
    () => [...new Set(allPoints.map((p) => p.t))].sort((a, b) => a - b),
    [allPoints],
  );

  const bounds = React.useMemo(() => {
    const vals = [
      ...allPoints.map((p) => p.value),
      ...(thresholds ?? []).map((th) => th.value),
    ];
    const rawMin = vals.length ? Math.min(...vals) : 0;
    const rawMax = vals.length ? Math.max(...vals) : 100;
    const pad = Math.max(1, (rawMax - rawMin) * 0.12);
    const yMin = minProp ?? Math.floor(Math.max(0, rawMin - pad));
    const yMax = maxProp ?? Math.ceil(rawMax + pad);
    const tMin = times.length ? times[0] : 0;
    const tMax = times.length > 1 ? times[times.length - 1] : tMin + 1;
    return { yMin, yMax: yMax === yMin ? yMin + 1 : yMax, tMin, tMax };
  }, [allPoints, thresholds, minProp, maxProp, times]);

  const W = 560;
  const H = 200;
  const padL = 44;
  const padR = 16;
  const padT = 14;
  const padB = 26;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const xOf = (t: number) => padL + ((t - bounds.tMin) / (bounds.tMax - bounds.tMin || 1)) * plotW;
  const yOf = (v: number) => padT + (1 - (v - bounds.yMin) / (bounds.yMax - bounds.yMin || 1)) * plotH;

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((k) => {
    const v = bounds.yMin + k * (bounds.yMax - bounds.yMin);
    return { v, y: yOf(v) };
  });

  const handleSelect = (id: string) => {
    sel?.select(id);
    onSelectSeries?.(id);
  };

  const scrubFromClientX = (svg: SVGSVGElement, clientX: number) => {
    if (!times.length) return;
    const rect = svg.getBoundingClientRect();
    const relX = ((clientX - rect.left) / Math.max(1, rect.width)) * W;
    const ratio = Math.min(1, Math.max(0, (relX - padL) / plotW));
    const targetT = bounds.tMin + ratio * (bounds.tMax - bounds.tMin);
    let best = 0;
    let bestDist = Infinity;
    for (let i = 0; i < times.length; i++) {
      const d = Math.abs(times[i] - targetT);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    }
    setHoverIdx(best);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!times.length) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      setHoverIdx((i) => (i == null ? times.length - 1 : Math.min(times.length - 1, i + 1)));
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      setHoverIdx((i) => (i == null ? times.length - 1 : Math.max(0, i - 1)));
    } else if (e.key === "Escape") {
      setHoverIdx(null);
    }
  };

  const activeTime = hoverIdx != null && hoverIdx < times.length ? times[hoverIdx] : null;
  const hasSelectionMatch = Boolean(activeSelected && series.some((s) => s.id === activeSelected));

  return (
    <div
      data-slot="time-series-chart"
      data-pending={pending || undefined}
      data-error={hasError || undefined}
      aria-busy={pending || undefined}
      aria-invalid={hasError || undefined}
      className={cn("gz-chart", className)}
      {...props}
    >
      {(title != null || series.length > 0) && (
        <div className="gz-chart__head">
          <div className="gz-chart__titles">
            {title != null && <h4 className="gz-chart__title">{title}</h4>}
            {pending && <span className="gz-spinner gz-chart__spinner" aria-hidden />}
          </div>
          <div className="gz-chart__legend" role="list">
            {series.map((s, idx) => {
              const tone = s.tone ?? TONES[idx % TONES.length];
              const isSelected = activeSelected === s.id;
              const latest = s.points[s.points.length - 1];
              return (
                <button
                  key={s.id}
                  type="button"
                  role="listitem"
                  data-selected={isSelected || undefined}
                  className={cn("gz-chart__pill", \`gz-chart__tone--\${tone}\`)}
                  onClick={() => handleSelect(s.id)}
                >
                  <span className="gz-chart__swatch" aria-hidden />
                  <span>{s.label}</span>
                  {latest && (
                    <strong className="gz-chart__pill-val">
                      {formatValue(latest.value)}{s.unit ?? unit ? \` \${s.unit ?? unit}\` : ""}
                    </strong>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {hasError ? (
        <div className="gz-chart__state gz-chart__state--error" role="alert">
          {typeof error === "string" ? error : "Failed to load chart data."}
        </div>
      ) : !allPoints.length ? (
        <div className="gz-chart__state">{emptyText}</div>
      ) : (
        <div
          className="gz-chart__plot"
          tabIndex={0}
          role="img"
          aria-label={typeof title === "string" ? \`\${title} time series chart\` : "Time series chart"}
          onKeyDown={onKeyDown}
          onBlur={() => setHoverIdx(null)}
          style={{ height }}
        >
          <svg
            className="gz-chart__svg"
            viewBox={\`0 0 \${W} \${H}\`}
            preserveAspectRatio="xMidYMid meet"
            onPointerMove={(e) => scrubFromClientX(e.currentTarget, e.clientX)}
            onPointerDown={(e) => scrubFromClientX(e.currentTarget, e.clientX)}
            onPointerLeave={() => setHoverIdx(null)}
          >
            {yTicks.map((tk, i) => (
              <g key={i}>
                <line x1={padL} y1={tk.y} x2={W - padR} y2={tk.y} className="gz-chart__grid" />
                <text x={padL - 8} y={tk.y} className="gz-chart__axis" textAnchor="end" dominantBaseline="central">
                  {formatValue(tk.v)}
                </text>
              </g>
            ))}

            {thresholds?.map((th, i) => {
              const y = yOf(th.value);
              return (
                <g key={i} className={cn("gz-chart__threshold", \`gz-chart__tone--\${th.tone ?? "warning"}\`)}>
                  <line x1={padL} y1={y} x2={W - padR} y2={y} className="gz-chart__threshold-line" />
                  {th.label && (
                    <text x={W - padR - 4} y={y - 5} className="gz-chart__threshold-label" textAnchor="end">
                      {th.label}
                    </text>
                  )}
                </g>
              );
            })}

            {series.map((s, idx) => {
              if (!s.points.length) return null;
              const tone = s.tone ?? TONES[idx % TONES.length];
              const isSelected = activeSelected === s.id;
              const dimmed = hasSelectionMatch && !isSelected;
              const pts = [...s.points].sort((a, b) => a.t - b.t);
              const line = pts.map((p, i) => \`\${i === 0 ? "M" : "L"} \${xOf(p.t).toFixed(2)} \${yOf(p.value).toFixed(2)}\`).join(" ");
              const area = \`\${line} L \${xOf(pts[pts.length - 1].t).toFixed(2)} \${(H - padB).toFixed(2)} L \${xOf(pts[0].t).toFixed(2)} \${(H - padB).toFixed(2)} Z\`;
              const last = pts[pts.length - 1];
              return (
                <g
                  key={s.id}
                  data-selected={isSelected || undefined}
                  data-dimmed={dimmed || undefined}
                  className={cn("gz-chart__series", \`gz-chart__tone--\${tone}\`)}
                  onClick={() => handleSelect(s.id)}
                >
                  {(s.area ?? series.length === 1) && <path d={area} className="gz-chart__area" />}
                  <path d={line} className="gz-chart__line" />
                  <circle cx={xOf(last.t)} cy={yOf(last.value)} r={isSelected ? 5 : 4} className="gz-chart__dot" />
                </g>
              );
            })}

            {activeTime != null && (
              <g className="gz-chart__cursor">
                <line x1={xOf(activeTime)} y1={padT} x2={xOf(activeTime)} y2={H - padB} className="gz-chart__cursor-line" />
                {series.map((s, idx) => {
                  const pt = s.points.find((p) => p.t === activeTime);
                  if (!pt) return null;
                  const tone = s.tone ?? TONES[idx % TONES.length];
                  return (
                    <circle
                      key={s.id}
                      cx={xOf(pt.t)}
                      cy={yOf(pt.value)}
                      r={5.5}
                      className={cn("gz-chart__dot gz-chart__dot--active", \`gz-chart__tone--\${tone}\`)}
                    />
                  );
                })}
              </g>
            )}

            {times.length > 0 && (
              <>
                <text x={padL} y={H - 6} className="gz-chart__axis" textAnchor="start">
                  {formatTime(bounds.tMin)}
                </text>
                {times.length > 2 && (
                  <text x={padL + plotW / 2} y={H - 6} className="gz-chart__axis" textAnchor="middle">
                    {formatTime(bounds.tMin + (bounds.tMax - bounds.tMin) / 2)}
                  </text>
                )}
                <text x={W - padR} y={H - 6} className="gz-chart__axis" textAnchor="end">
                  {formatTime(bounds.tMax)}
                </text>
              </>
            )}
          </svg>

          {activeTime != null && (
            <div className="gz-chart__tooltip" role="status" aria-live="polite">
              <div className="gz-chart__tooltip-time">{formatTime(activeTime)}</div>
              {series.map((s, idx) => {
                const pt = s.points.find((p) => p.t === activeTime);
                if (!pt) return null;
                const tone = s.tone ?? TONES[idx % TONES.length];
                return (
                  <div key={s.id} className={cn("gz-chart__tooltip-row", \`gz-chart__tone--\${tone}\`)}>
                    <span className="gz-chart__swatch" aria-hidden />
                    <span>{s.label}</span>
                    <strong>
                      {formatValue(pt.value)}{s.unit ?? unit ? \` \${s.unit ?? unit}\` : ""}
                    </strong>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export { TimeSeriesChart };
`;export{e as default};