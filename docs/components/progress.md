# Progress

A rounded tube that fills with a springy ease and rolling stripes. It glints when full.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/progress/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/progress`

### Usage

```tsx
import { Progress } from "@/components/ui/progress"

<Progress value={64} tone="success" />
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| value | `number` | – | Current value, 0 to max. |
| tone | `"reward" \| "success" \| "primary"` | `"reward"` | Fill colour. |
| size | `"default" \| "sm"` | `"default"` | Small is 14 px tall. |

### Example

```tsx
import { useEffect, useState } from "react";
import { Progress } from "@/components/ui/progress";

export default function ProgressDemo() {
  const [value, setValue] = useState(18);
  useEffect(() => {
    const id = setInterval(() => setValue((v) => (v >= 100 ? 12 : Math.min(100, v + 22))), 1200);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="grid w-full max-w-sm gap-1">
      <span className="text-sm">Experience · {value}%</span>
      <Progress value={value} aria-label="Experience" />
    </div>
  );
}
```

### Source (components/ui/progress.tsx)

```tsx
import * as React from "react";
import { Progress as ProgressPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";

type ProgressProps = React.ComponentProps<typeof ProgressPrimitive.Root> & {
  tone?: "reward" | "success" | "primary" | "danger";
  size?: "default" | "sm";
  /** Indeterminate pending pulse while awaiting telemetry or an async job. */
  pending?: boolean;
  /** Marks the progress bar in an error state (switches to danger tone + danger rim). */
  error?: boolean;
};

function Progress({ className, value, max = 100, tone = "reward", size = "default", pending = false, error = false, ...props }: ProgressProps) {
  const pct = Math.min(100, Math.max(0, ((value ?? 0) / max) * 100));
  const resolvedTone = error ? "danger" : tone;
  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      data-complete={!pending && pct >= 100 ? true : undefined}
      data-pending={pending || undefined}
      data-error={error || undefined}
      aria-busy={pending || undefined}
      aria-invalid={error || undefined}
      value={pending ? null : value == null ? value : Math.min(max, Math.max(0, value))}
      max={max}
      className={cn("gz-progress", resolvedTone !== "reward" && `gz-progress--${resolvedTone}`, size === "sm" && "gz-progress--sm", className)}
      {...props}
    >
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        className="gz-progress__fill"
        style={pending ? undefined : { transform: `translateX(-${100 - pct}%)` }}
      />
    </ProgressPrimitive.Root>
  );
}

export { Progress };
```

npm: `import { Progress } from "@0xtrou/goozz-ui"` (after `npm install @0xtrou/goozz-ui`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).
