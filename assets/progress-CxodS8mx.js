var e=`import * as React from "react";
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
      className={cn("gz-progress", resolvedTone !== "reward" && \`gz-progress--\${resolvedTone}\`, size === "sm" && "gz-progress--sm", className)}
      {...props}
    >
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        className="gz-progress__fill"
        style={pending ? undefined : { transform: \`translateX(-\${100 - pct}%)\` }}
      />
    </ProgressPrimitive.Root>
  );
}

export { Progress };
`;export{e as default};