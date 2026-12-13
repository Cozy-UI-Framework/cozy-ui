var e=`import * as React from "react";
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
      className={cn("gz-status", \`gz-status--\${status}\`, \`gz-status--\${variant}\`, className)}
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
`;export{e as default};