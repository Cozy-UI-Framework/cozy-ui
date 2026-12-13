# Knob

Tactile 3D rotary dial for throttle, pump speed, frequency or mix controls. Supports vertical pointer/touch drag, mouse wheel, keyboard arrows and standardized pending, error and disabled states.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/knob/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/knob`

### Usage

```tsx
import { Knob } from "@/components/ui/knob"

<Knob
  value={speed}
  min={0}
  max={100}
  step={5}
  unit="%"
  label="Pump speed"
  onValueChange={setSpeed}
  onValueCommit={(v) => sendCommand({ speed: v })}
/>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| value / defaultValue | `number` | `min` | Controlled or uncontrolled dial value. |
| min / max / step | `number` | `0 / 100 / 1` | Scale bounds and snap increment. |
| ticks | `number` | `11` | Number of collar tick marks (0 hides ticks). |
| unit / label | `string / ReactNode` | – | Unit appended to the numeric readout and label beneath the dial. |
| size / tone | `"sm" \| "md" \| "lg" / "primary" \| "reward" \| "success" \| "info"` | `"md" / "reward"` | Dial diameter and active arc/pointer accent. |
| pending / error / disabled | `boolean / boolean \| string / boolean` | `false` | Standardized control states shared with Button, Switch and Slider. |
| entityId | `string` | – | Syncs selection highlight with SelectionProvider. |
| onValueChange / onValueCommit | `(value: number) => void` | – | Live drag callback and final commit callback. |

### Example

```tsx
import * as React from "react";
import { Knob } from "@/components/ui/knob";
import { Button } from "@/components/ui/button";

export default function Demo() {
  const [speed, setSpeed] = React.useState(65);
  const [pressure, setPressure] = React.useState(4.2);
  const [mode, setMode] = React.useState<"normal" | "pending" | "error" | "disabled">("normal");
  const [log, setLog] = React.useState("Drag vertically, scroll or press arrow keys.");

  return (
    <div className="grid w-full gap-4">
      <div className="flex flex-wrap items-end justify-center gap-6">
        <Knob
          value={speed}
          min={0}
          max={100}
          step={5}
          unit="%"
          label="Pump speed"
          tone="reward"
          pending={mode === "pending"}
          error={mode === "error" ? "Over-torque fault" : false}
          disabled={mode === "disabled"}
          onValueChange={(v) => {
            setSpeed(v);
            setLog(`onValueChange(speed = ${v}%)`);
          }}
          onValueCommit={(v) => setLog(`onValueCommit(speed = ${v}%)`)}
        />
        <Knob
          value={pressure}
          min={0}
          max={10}
          step={0.2}
          unit="bar"
          label="Target head"
          tone="primary"
          size="lg"
          pending={mode === "pending"}
          error={mode === "error"}
          disabled={mode === "disabled"}
          onValueChange={(v) => {
            setPressure(v);
            setLog(`onValueChange(head = ${v} bar)`);
          }}
          onValueCommit={(v) => setLog(`onValueCommit(head = ${v} bar)`)}
        />
        <Knob defaultValue={40} min={0} max={100} unit="Hz" label="Inverter" tone="info" size="sm" />
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {(["normal", "pending", "error", "disabled"] as const).map((m) => (
          <Button key={m} size="sm" variant={mode === m ? "default" : "outline"} onClick={() => setMode(m)}>
            {m}
          </Button>
        ))}
      </div>
      <p className="text-center text-xs text-[var(--gz-text-muted)]" aria-live="polite">{log}</p>
    </div>
  );
}
```

### Source (components/ui/knob.tsx)

```tsx
import * as React from "react";
import { cn } from "@/lib/utils";
import { useOptionalSelection } from "./selection-core";
import { useOptionalGoozzSound } from "./sound";

export type KnobSize = "sm" | "md" | "lg";

export type KnobProps = Omit<React.ComponentProps<"div">, "onChange" | "defaultValue"> & {
  value?: number;
  defaultValue?: number;
  min?: number;
  max?: number;
  step?: number;
  /** Number of tick marks drawn around the collar (0 hides ticks). */
  ticks?: number;
  /** Label shown beneath the dial. */
  label?: React.ReactNode;
  /** Unit appended to the numeric readout, e.g. "%", "bar", "RPM". */
  unit?: string;
  /** Custom value formatter for readout and aria-valuetext. */
  formatValue?: (value: number) => string;
  size?: KnobSize;
  tone?: "primary" | "reward" | "success" | "info";
  /** Optional entity id to sync highlight with SelectionProvider. */
  entityId?: string;
  selected?: boolean;
  pending?: boolean;
  error?: boolean | string;
  disabled?: boolean;
  sound?: boolean;
  onValueChange?: (value: number) => void;
  onValueCommit?: (value: number) => void;
  "aria-label"?: string;
};

const START_DEG = -135;
const SWEEP_DEG = 270;

function clampSnap(val: number, min: number, max: number, step: number): number {
  const clamped = Math.min(max, Math.max(min, val));
  const snapped = Math.round((clamped - min) / step) * step + min;
  const decimals = String(step).includes(".") ? String(step).split(".")[1].length : 0;
  return Number(Math.min(max, Math.max(min, snapped)).toFixed(decimals));
}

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

/** Tactile 3D rotary dial: drag vertically, scroll with wheel or use arrow keys. */
function Knob({
  value: controlledValue,
  defaultValue,
  min = 0,
  max = 100,
  step = 1,
  ticks = 11,
  label,
  unit,
  formatValue,
  size = "md",
  tone = "reward",
  entityId,
  selected: selectedProp,
  pending = false,
  error = false,
  disabled = false,
  sound = true,
  onValueChange,
  onValueCommit,
  className,
  "aria-label": ariaLabel,
  ...props
}: KnobProps) {
  const sel = useOptionalSelection();
  const sfx = useOptionalGoozzSound();
  const lastTick = React.useRef(0);
  const isSelected = selectedProp ?? (entityId ? sel?.isSelected(entityId) : false);
  const [inner, setInner] = React.useState<number>(() => clampSnap(defaultValue ?? min, min, max, step));
  const value = controlledValue !== undefined ? clampSnap(controlledValue, min, max, step) : inner;
  const valueRef = React.useRef(value);
  valueRef.current = value;

  const [dragging, setDragging] = React.useState(false);
  const dragRef = React.useRef<{ startY: number; startVal: number; pointerId: number } | null>(null);
  const blocked = disabled || pending;
  const hasError = Boolean(error);

  const commit = React.useCallback(
    (next: number, isFinal: boolean) => {
      const snapped = clampSnap(next, min, max, step);
      if (snapped !== valueRef.current) {
        if (controlledValue === undefined) setInner(snapped);
        if (sound && sfx) {
          const now = Date.now();
          if (now - lastTick.current > 40) {
            lastTick.current = now;
            sfx.play("tick");
          }
        }
        onValueChange?.(snapped);
      }
      if (isFinal) onValueCommit?.(snapped);
    },
    [controlledValue, max, min, onValueChange, onValueCommit, sfx, sound, step],
  );

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (blocked) return;
    if (entityId && sel) sel.select(entityId);
    e.currentTarget.focus();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { startY: e.clientY, startVal: valueRef.current, pointerId: e.pointerId };
    setDragging(true);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || blocked) return;
    const dy = drag.startY - e.clientY;
    const range = max - min || 1;
    const sensitivity = e.shiftKey ? 360 : 160;
    const next = drag.startVal + (dy / sensitivity) * range;
    commit(next, false);
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    dragRef.current = null;
    setDragging(false);
    try {
      if (e.currentTarget.hasPointerCapture(drag.pointerId)) e.currentTarget.releasePointerCapture(drag.pointerId);
    } catch {
      // ignore
    }
    onValueCommit?.(valueRef.current);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (blocked) return;
    const big = step * 10;
    let next: number | null = null;
    if (e.key === "ArrowUp" || e.key === "ArrowRight") next = value + step;
    else if (e.key === "ArrowDown" || e.key === "ArrowLeft") next = value - step;
    else if (e.key === "PageUp") next = value + big;
    else if (e.key === "PageDown") next = value - big;
    else if (e.key === "Home") next = min;
    else if (e.key === "End") next = max;
    if (next !== null) {
      e.preventDefault();
      commit(next, true);
    }
  };

  const onWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (blocked) return;
    e.preventDefault();
    const dir = e.deltaY < 0 ? 1 : -1;
    commit(value + dir * step, true);
  };

  const ratio = max === min ? 0 : (value - min) / (max - min);
  const angle = START_DEG + ratio * SWEEP_DEG;
  const formatted = formatValue ? formatValue(value) : `${value}${unit ? ` ${unit}` : ""}`;
  const labelText = ariaLabel ?? (typeof label === "string" ? label : "Rotary knob");
  const tickCount = Math.max(0, ticks);
  const tickAngles = React.useMemo(
    () => Array.from({ length: tickCount }, (_, i) => START_DEG + (tickCount > 1 ? (i / (tickCount - 1)) * SWEEP_DEG : 0)),
    [tickCount],
  );

  return (
    <div
      data-slot="knob"
      data-size={size}
      data-tone={tone}
      data-selected={isSelected || undefined}
      data-dragging={dragging || undefined}
      data-pending={pending || undefined}
      data-error={hasError || undefined}
      data-disabled={disabled || undefined}
      title={typeof error === "string" ? error : props.title}
      className={cn("gz-knob", `gz-knob--${size}`, `gz-knob--${tone}`, className)}
      {...props}
    >
      <div
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-label={labelText}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={formatted}
        aria-disabled={disabled || undefined}
        aria-busy={pending || undefined}
        aria-invalid={hasError || undefined}
        className="gz-knob__dial"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onKeyDown={onKeyDown}
        onWheel={onWheel}
      >
        <svg className="gz-knob__ring" viewBox="0 0 100 100" aria-hidden>
          <path d={arcPath(50, 50, 42, START_DEG, START_DEG + SWEEP_DEG)} className="gz-knob__track" />
          {ratio > 0.002 && (
            <path d={arcPath(50, 50, 42, START_DEG, angle)} className="gz-knob__arc" />
          )}
          {tickAngles.map((deg, i) => {
            const p1 = polar(50, 50, 46, deg);
            const p2 = polar(50, 50, 49, deg);
            const lit = deg <= angle + 0.5;
            return (
              <line
                key={i}
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                className={cn("gz-knob__tick", lit && "gz-knob__tick--lit")}
              />
            );
          })}
        </svg>
        <div className="gz-knob__cap" style={{ rotate: `${angle}deg` }}>
          <span className="gz-knob__pointer" aria-hidden />
        </div>
        {pending && <span className="gz-spinner gz-knob__spinner" aria-hidden />}
      </div>
      <div className="gz-knob__meta">
        <span className="gz-knob__value">{formatted}</span>
        {label != null && <span className="gz-knob__label">{label}</span>}
      </div>
    </div>
  );
}

export { Knob };
```

npm: `import { Knob } from "@0xtrou/goozz-ui"` (after `npm install @0xtrou/goozz-ui`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).

Types: `import type { KnobSize } from "@0xtrou/goozz-ui"`
