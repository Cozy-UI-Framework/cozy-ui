var e=`import * as React from "react";
import { cn } from "@/lib/utils";
import { useOptionalSelection } from "./selection-core";

export type GaugeTone = "success" | "warning" | "danger" | "info" | "primary";

export type GaugeZone = {
  from: number;
  to: number;
  tone: GaugeTone;
};

export type GaugeVariant = "arc" | "semi" | "linear";

export type GaugeProps = Omit<React.ComponentProps<"div">, "children"> & {
  value: number;
  min?: number;
  max?: number;
  unit?: string;
  label?: React.ReactNode;
  variant?: GaugeVariant;
  zones?: GaugeZone[];
  /** Number of major tick marks along the scale. */
  ticks?: number;
  formatValue?: (value: number) => string;
  /** Optional entity id to sync highlight with SelectionProvider. */
  entityId?: string;
  selected?: boolean;
  pending?: boolean;
  error?: boolean | string;
};

function polar(cx: number, cy: number, r: number, deg: number) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function arcPath(cx: number, cy: number, r: number, startDeg: number, endDeg: number): string {
  const span = Math.max(0.01, endDeg - startDeg);
  const s = polar(cx, cy, r, startDeg);
  const e = polar(cx, cy, r, startDeg + span);
  const large = span > 180 ? 1 : 0;
  return \`M \${s.x.toFixed(2)} \${s.y.toFixed(2)} A \${r} \${r} 0 \${large} 1 \${e.x.toFixed(2)} \${e.y.toFixed(2)}\`;
}

function activeTone(value: number, zones?: GaugeZone[]): GaugeTone | undefined {
  if (!zones?.length) return undefined;
  return zones.find((z) => value >= z.from && value <= z.to)?.tone;
}

/** Chunky 3D gauge meter with scale ticks, threshold zones, spring needle and high-contrast numeric readout. */
function Gauge({
  value,
  min = 0,
  max = 100,
  unit,
  label,
  variant = "arc",
  zones,
  ticks = 5,
  formatValue,
  entityId,
  selected: selectedProp,
  pending = false,
  error = false,
  className,
  onClick,
  ...props
}: GaugeProps) {
  const sel = useOptionalSelection();
  const isSelected = selectedProp ?? (entityId ? sel?.isSelected(entityId) : false);
  const clamped = Math.min(max, Math.max(min, value));
  const ratio = max === min ? 0 : (clamped - min) / (max - min);
  const zoneTone = error ? "danger" : activeTone(clamped, zones);
  const displayValue = formatValue ? formatValue(clamped) : String(Math.round(clamped * 10) / 10);
  const ariaValueText = \`\${displayValue}\${unit ? \` \${unit}\` : ""}\`;
  const hasError = Boolean(error);

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (entityId && sel) sel.select(entityId);
    onClick?.(e);
  };

  if (variant === "linear") {
    return (
      <div
        data-slot="gauge"
        data-variant="linear"
        data-tone={zoneTone}
        data-selected={isSelected || undefined}
        data-pending={pending || undefined}
        data-error={hasError || undefined}
        role="meter"
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={clamped}
        aria-valuetext={ariaValueText}
        aria-label={typeof label === "string" ? label : "Gauge"}
        aria-busy={pending || undefined}
        aria-invalid={hasError || undefined}
        title={typeof error === "string" ? error : props.title}
        className={cn("gz-gauge gz-gauge--linear", className)}
        onClick={handleClick}
        {...props}
      >
        <div className="gz-gauge__head">
          {label != null && <span className="gz-gauge__label">{label}</span>}
          <span className="gz-gauge__readout">
            <strong>{displayValue}</strong>
            {unit && <span className="gz-gauge__unit">{unit}</span>}
          </span>
        </div>
        <div className="gz-gauge__bar">
          {zones?.map((z, i) => {
            const left = ((Math.max(min, z.from) - min) / (max - min || 1)) * 100;
            const width = ((Math.min(max, z.to) - Math.max(min, z.from)) / (max - min || 1)) * 100;
            return (
              <span
                key={i}
                className={cn("gz-gauge__zone-bar", \`gz-gauge__tone--\${z.tone}\`)}
                style={{ left: \`\${left}%\`, width: \`\${Math.max(0, width)}%\` }}
                aria-hidden
              />
            );
          })}
          <span className="gz-gauge__bar-fill" style={{ width: \`\${ratio * 100}%\` }} aria-hidden />
          <span className="gz-gauge__bar-marker" style={{ left: \`\${ratio * 100}%\` }} aria-hidden />
        </div>
        <div className="gz-gauge__bounds" aria-hidden>
          <span>{min}</span>
          <span>{max}{unit ? \` \${unit}\` : ""}</span>
        </div>
      </div>
    );
  }

  const startDeg = variant === "semi" ? -90 : -135;
  const sweepDeg = variant === "semi" ? 180 : 270;
  const needleDeg = startDeg + ratio * sweepDeg;
  const cx = 100;
  const cy = variant === "semi" ? 104 : 96;
  const r = 72;
  const vb = variant === "semi" ? "0 0 200 126" : "0 0 200 176";
  const tickCount = Math.max(2, ticks);
  const tickItems = Array.from({ length: tickCount }, (_, i) => {
    const t = i / (tickCount - 1);
    const deg = startDeg + t * sweepDeg;
    const val = Math.round((min + t * (max - min)) * 10) / 10;
    return { deg, val };
  });

  return (
    <div
      data-slot="gauge"
      data-variant={variant}
      data-tone={zoneTone}
      data-selected={isSelected || undefined}
      data-pending={pending || undefined}
      data-error={hasError || undefined}
      role="meter"
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={clamped}
      aria-valuetext={ariaValueText}
      aria-label={typeof label === "string" ? label : "Gauge"}
      aria-busy={pending || undefined}
      aria-invalid={hasError || undefined}
      title={typeof error === "string" ? error : props.title}
      className={cn("gz-gauge", \`gz-gauge--\${variant}\`, className)}
      onClick={handleClick}
      {...props}
    >
      <svg className="gz-gauge__svg" viewBox={vb} aria-hidden>
        <path d={arcPath(cx, cy, r, startDeg, startDeg + sweepDeg)} className="gz-gauge__track" />
        {zones?.map((z, i) => {
          const zStart = startDeg + ((Math.max(min, z.from) - min) / (max - min || 1)) * sweepDeg;
          const zEnd = startDeg + ((Math.min(max, z.to) - min) / (max - min || 1)) * sweepDeg;
          if (zEnd <= zStart) return null;
          return (
            <path
              key={i}
              d={arcPath(cx, cy, r, zStart, zEnd)}
              className={cn("gz-gauge__zone", \`gz-gauge__tone--\${z.tone}\`)}
            />
          );
        })}
        {ratio > 0.002 && (
          <path d={arcPath(cx, cy, r, startDeg, needleDeg)} className="gz-gauge__value-arc" />
        )}
        {tickItems.map(({ deg, val }, i) => {
          const p1 = polar(cx, cy, r - 11, deg);
          const p2 = polar(cx, cy, r - 3, deg);
          const pt = polar(cx, cy, r - 22, deg);
          return (
            <g key={i}>
              <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} className="gz-gauge__tick" />
              <text x={pt.x} y={pt.y} className="gz-gauge__tick-text" textAnchor="middle" dominantBaseline="central">
                {val}
              </text>
            </g>
          );
        })}
        <g
          className="gz-gauge__needle"
          style={{
            transformOrigin: \`\${cx}px \${cy}px\`,
            rotate: \`\${needleDeg}deg\`,
          }}
        >
          <polygon points={\`\${cx - 4},\${cy + 8} \${cx + 4},\${cy + 8} \${cx},\${cy - r + 10}\`} className="gz-gauge__needle-blade" />
          <circle cx={cx} cy={cy} r="9" className="gz-gauge__hub" />
          <circle cx={cx} cy={cy} r="3.5" className="gz-gauge__hub-dot" />
        </g>
      </svg>
      <div className="gz-gauge__foot">
        <div className="gz-gauge__readout">
          {pending && <span className="gz-spinner gz-gauge__spinner" aria-hidden />}
          <strong>{displayValue}</strong>
          {unit && <span className="gz-gauge__unit">{unit}</span>}
        </div>
        {label != null && <div className="gz-gauge__label">{label}</div>}
      </div>
    </div>
  );
}

export { Gauge };
`;export{e as default};