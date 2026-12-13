# Status Indicator

Glowing jewel status lamp and pill for live telemetry, valves, servers and simulation nodes. Uses distinct shapes alongside colour so states never rely on hue alone.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/status-indicator/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/status-indicator`

### Usage

```tsx
import { StatusIndicator } from "@/components/ui/status-indicator"

<StatusIndicator status="online" label="Pump A running" />
<StatusIndicator status="pending" label="Testing valve" />
<StatusIndicator status="warning" label="High pressure" />
<StatusIndicator status="error" label="Seal fault" />
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| status | `"online" \| "idle" \| "pending" \| "warning" \| "error" \| "offline"` | – | State hue, lamp geometry (circle, diamond, square, spinner) and default label. |
| label | `ReactNode` | `status label` | Custom text next to the lamp. |
| variant | `"pill" \| "inline" \| "dot"` | `"pill"` | Framed Goozz pill, bare inline row or compact status lamp. |
| pulse | `boolean` | `auto` | Subtle ambient ring pulse on active states (stops under prefers-reduced-motion). |
| entityId / selected | `string / boolean` | – | Highlights when matching SelectionProvider's selectedId. |

### Example

```tsx
import * as React from "react";
import { StatusIndicator } from "@/components/ui/status-indicator";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Progress } from "@/components/ui/progress";

export default function Demo() {
  const [state, setState] = React.useState<"ready" | "pending" | "error" | "disabled">("ready");
  const [bypass, setBypass] = React.useState(true);
  const [throttle, setThrottle] = React.useState([64]);

  return (
    <div className="grid w-full gap-5">
      <div className="flex flex-wrap items-center gap-2">
        <StatusIndicator status="online" label="Pump running" />
        <StatusIndicator status="idle" label="Standby" />
        <StatusIndicator status="pending" label="Testing valve" />
        <StatusIndicator status="warning" label="High head" />
        <StatusIndicator status="error" label="Seal fault" />
        <StatusIndicator status="offline" label="Offline" />
      </div>

      <div className="flex flex-wrap items-center gap-4 text-sm">
        <StatusIndicator variant="inline" status="online" label="Inline lamp" />
        <StatusIndicator variant="inline" status="warning" label="Caution" />
        <StatusIndicator variant="dot" status="online" label="Dot only" />
        <StatusIndicator variant="dot" status="error" label="Error dot" />
      </div>

      <div className="grid gap-3 rounded-2xl border-2 border-[var(--gz-outline-soft)] bg-[var(--gz-surface-sunken)] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <strong className="text-sm">Standardized control states</strong>
          <div className="flex flex-wrap gap-1.5">
            {(["ready", "pending", "error", "disabled"] as const).map((s) => (
              <Button key={s} size="sm" variant={state === s ? "default" : "outline"} onClick={() => setState(s)}>
                {s}
              </Button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <Button
            variant="reward"
            pending={state === "pending"}
            error={state === "error" ? "Command rejected" : false}
            disabled={state === "disabled"}
          >
            Test valve
          </Button>
          <Switch
            checked={bypass}
            onCheckedChange={setBypass}
            pending={state === "pending"}
            error={state === "error" ? "Actuator jammed" : false}
            disabled={state === "disabled"}
            aria-label="Bypass valve"
          />
          <div className="min-w-[160px] flex-1">
            <Slider
              value={throttle}
              onValueChange={setThrottle}
              pending={state === "pending"}
              error={state === "error"}
              disabled={state === "disabled"}
              aria-label="Throttle"
            />
          </div>
        </div>
        <Progress value={throttle[0]} pending={state === "pending"} error={state === "error"} aria-label="Loop charge" />
      </div>
    </div>
  );
}
```

### Source (components/ui/status-indicator.tsx)

```tsx
import * as React from "react";
import { cn } from "@/lib/utils";
import { useOptionalSelection } from "./selection-core";

export type StatusKind = "online" | "idle" | "pending" | "warning" | "error" | "offline";

export type StatusIndicatorProps = React.ComponentProps<"span"> & {
  status: StatusKind;
  label?: React.ReactNode;
  variant?: "pill" | "inline" | "dot";
  /** Disable subtle ambient pulse even on active statuses. */
  pulse?: boolean;
  /** Optional entity id to highlight when matching SelectionProvider. */
  entityId?: string;
  selected?: boolean;
};

const DEFAULT_STATUS_LABELS: Record<StatusKind, string> = {
  online: "Online",
  idle: "Idle",
  pending: "Pending",
  warning: "Warning",
  error: "Error",
  offline: "Offline",
};

/** Tactile jewel status lamp + pill for machines, telemetry, servers and game states. */
function StatusIndicator({
  status,
  label,
  variant = "pill",
  pulse,
  entityId,
  selected: selectedProp,
  className,
  ...props
}: StatusIndicatorProps) {
  const sel = useOptionalSelection();
  const isSelected = selectedProp ?? (entityId ? sel?.isSelected(entityId) : false);
  const shouldPulse = pulse ?? (status === "online" || status === "pending" || status === "warning" || status === "error");
  const text = label ?? DEFAULT_STATUS_LABELS[status];

  return (
    <span
      data-slot="status-indicator"
      data-status={status}
      data-variant={variant}
      data-pulse={shouldPulse || undefined}
      data-selected={isSelected || undefined}
      role="status"
      aria-label={variant === "dot" && typeof text === "string" ? text : undefined}
      className={cn("gz-status", `gz-status--${status}`, `gz-status--${variant}`, className)}
      {...props}
    >
      <span className="gz-status__lamp" aria-hidden>
        {status === "pending" && <span className="gz-status__spin" />}
      </span>
      {variant !== "dot" && <span className="gz-status__label">{text}</span>}
    </span>
  );
}

export { StatusIndicator, DEFAULT_STATUS_LABELS };
```

npm: `import { StatusIndicator, DEFAULT_STATUS_LABELS } from "@0xtrou/goozz-ui"` (after `npm install @0xtrou/goozz-ui`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).

Types: `import type { StatusKind } from "@0xtrou/goozz-ui"`
