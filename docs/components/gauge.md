# Gauge

Native SVG Goozz meter (270° arc, 180° semi-circle or linear bar) with scale ticks, threshold colour zones, spring needle, numeric readout and SelectionProvider highlight.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/gauge/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/gauge`

### Usage

```tsx
import { Gauge, type GaugeZone } from "@/components/ui/gauge"

const zones: GaugeZone[] = [
  { from: 0, to: 6, tone: "success" },
  { from: 6, to: 8.5, tone: "warning" },
  { from: 8.5, to: 10, tone: "danger" },
]

<Gauge value={pressure} min={0} max={10} unit="bar" label="Line pressure" zones={zones} />
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| value / min / max | `number` | `0 / 100` | Current reading and meter range. |
| variant | `"arc" \| "semi" \| "linear"` | `"arc"` | 270° dial, 180° semi-circle or linear bar. |
| zones | `GaugeZone[]` | – | { from, to, tone } threshold bands rendered along the scale. |
| ticks | `number` | `5` | Number of major scale ticks with labels. |
| unit / label | `string / ReactNode` | – | Unit and caption shown under the readout. |
| entityId / selected | `string / boolean` | – | Highlights the gauge when matching SelectionProvider's selectedId. |
| pending / error | `boolean / boolean \| string` | `false` | Shows a busy spinner or danger error border. |

### Example

```tsx
import * as React from "react";
import { Gauge, type GaugeZone } from "@/components/ui/gauge";
import { Knob } from "@/components/ui/knob";
import { Button } from "@/components/ui/button";

const ZONES: GaugeZone[] = [
  { from: 0, to: 6, tone: "success" },
  { from: 6, to: 8.2, tone: "warning" },
  { from: 8.2, to: 10, tone: "danger" },
];

export default function Demo() {
  const [pressure, setPressure] = React.useState(5.4);
  const [testing, setTesting] = React.useState(false);

  const runTest = () => {
    setTesting(true);
    window.setTimeout(() => {
      setPressure(7.6);
      setTesting(false);
    }, 650);
  };

  return (
    <div className="grid w-full gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Gauge value={pressure} min={0} max={10} unit="bar" label="Discharge pressure" zones={ZONES} pending={testing} />
        <Gauge value={pressure * 14} min={0} max={140} unit="L/m" label="Flow rate" variant="semi" zones={[
          { from: 0, to: 90, tone: "info" },
          { from: 90, to: 120, tone: "warning" },
          { from: 120, to: 140, tone: "danger" },
        ]} />
      </div>
      <Gauge value={pressure} min={0} max={10} unit="bar" label="Manifold load (linear)" variant="linear" zones={ZONES} />
      <div className="flex flex-wrap items-center justify-center gap-4">
        <Knob value={pressure} min={0} max={10} step={0.2} unit="bar" label="Simulated pressure" size="sm" onValueChange={setPressure} />
        <Button variant="reward" pending={testing} onClick={runTest}>
          {testing ? "Testing…" : "Run pressure test"}
        </Button>
      </div>
    </div>
  );
}
```

### Source (components/ui/gauge.tsx)

```tsx
import * as React from "react";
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
  return `M ${s.x.toFixed(2)} ${s.y.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${e.x.toFixed(2)} ${e.y.toFixed(2)}`;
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
  const ariaValueText = `${displayValue}${unit ? ` ${unit}` : ""}`;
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
                className={cn("gz-gauge__zone-bar", `gz-gauge__tone--${z.tone}`)}
                style={{ left: `${left}%`, width: `${Math.max(0, width)}%` }}
                aria-hidden
              />
            );
          })}
          <span className="gz-gauge__bar-fill" style={{ width: `${ratio * 100}%` }} aria-hidden />
          <span className="gz-gauge__bar-marker" style={{ left: `${ratio * 100}%` }} aria-hidden />
        </div>
        <div className="gz-gauge__bounds" aria-hidden>
          <span>{min}</span>
          <span>{max}{unit ? ` ${unit}` : ""}</span>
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
      className={cn("gz-gauge", `gz-gauge--${variant}`, className)}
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
              className={cn("gz-gauge__zone", `gz-gauge__tone--${z.tone}`)}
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
            transformOrigin: `${cx}px ${cy}px`,
            rotate: `${needleDeg}deg`,
          }}
        >
          <polygon points={`${cx - 4},${cy + 8} ${cx + 4},${cy + 8} ${cx},${cy - r + 10}`} className="gz-gauge__needle-blade" />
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
```

npm: `import { Gauge } from "@0xtrou/goozz-ui"` (after `npm install @0xtrou/goozz-ui`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).

Types: `import type { GaugeTone, GaugeZone, GaugeVariant } from "@0xtrou/goozz-ui"`
