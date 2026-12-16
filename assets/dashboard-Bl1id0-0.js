var e=`import * as React from "react";
import { cn } from "@/lib/utils";
import { Button } from "./button";

export function Dashboard({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dashboard"
      className={cn("gz-dashboard", className)}
      {...props}
    />
  );
}
export type MetricCardProps = Omit<React.ComponentProps<"div">, "title"> & {
  label: React.ReactNode;
  value: React.ReactNode;
  art?: React.ReactNode;
};
export function MetricCard({
  className,
  label,
  value,
  art,
  children,
  ...props
}: MetricCardProps) {
  return (
    <div
      data-slot="metric-card"
      className={cn("gz-card gz-metric-card", className)}
      {...props}
    >
      {art && <span aria-hidden="true">{art}</span>}
      <div>
        {label}
        <strong>{value}</strong>
      </div>
      {children}
    </div>
  );
}
export function EmptyState({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-state"
      className={cn("gz-empty-state", className)}
      {...props}
    />
  );
}
export type ChartProps = {
  label: string;
  data: readonly { label: string; value: number }[];
  formatValue?: (n: number) => string;
  empty?: React.ReactNode;
};
export function Chart({
  label,
  data,
  formatValue = String,
  empty = "No data",
}: ChartProps) {
  const values = data.filter((d) => Number.isFinite(d.value));
  const high = values.reduce((max, d) => Math.max(max, d.value), 0);
  const low = values.reduce((min, d) => Math.min(min, d.value), 0);
  const span = high - low || 1;
  return (
    <figure className="gz-bar-chart" data-slot="chart">
      <figcaption>{label}</figcaption>
      {values.length ? (
        <ul>
          {values.map(({ label, value }, i) => (
            <li key={i}>
              <span>{label}</span>
              <span className="gz-bar-chart__track" aria-hidden="true">
                <i
                  style={{
                    insetInlineStart:
                      ((Math.min(0, value) - low) / span) * 100 + "%",
                    width: (Math.abs(value) / span) * 100 + "%",
                    background:
                      value < 0 ? "var(--gz-primary)" : "var(--gz-success)",
                  }}
                />
              </span>
              <b>{formatValue(value)}</b>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState>{empty}</EmptyState>
      )}
    </figure>
  );
}
export type NotificationCenterProps = {
  label: string;
  items: readonly {
    id: string;
    content: React.ReactNode;
    unread?: boolean;
    action?: React.ReactNode;
  }[];
  empty?: React.ReactNode;
  unreadLabel?: string;
};
export function NotificationCenter({
  label,
  items,
  empty = "All caught up",
  unreadLabel = "Unread",
}: NotificationCenterProps) {
  return (
    <section
      aria-label={label}
      className="gz-inbox"
      data-slot="notification-center"
    >
      <strong>{label}</strong>
      {items.length ? (
        <ul>
          {items.map((item) => (
            <li key={item.id}>
              {item.unread && <span role="img" aria-label={unreadLabel} />}
              <div>{item.content}</div>
              {item.action}
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState>{empty}</EmptyState>
      )}
    </section>
  );
}
export type OnboardingProps = {
  steps: readonly { title: string; content: React.ReactNode }[];
  onFinish: () => void;
  backLabel?: string;
  nextLabel?: string;
  finishLabel?: string;
};
export function Onboarding({
  steps,
  onFinish,
  backLabel = "Back",
  nextLabel = "Next",
  finishLabel = "Finish",
}: OnboardingProps) {
  const [index, set] = React.useState(0);
  if (!steps.length) return null;
  const i = Math.min(index, steps.length - 1),
    step = steps[i];
  return (
    <section className="gz-onboarding" data-slot="onboarding">
      <div aria-live="polite" aria-atomic="true">
        <strong>
          {i + 1} / {steps.length} · {step.title}
        </strong>
        <div>{step.content}</div>
      </div>
      <div>
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={!i}
          onClick={() => set(i - 1)}
        >
          {backLabel}
        </Button>
        <Button
          type="button"
          size="sm"
          onClick={() => (i + 1 === steps.length ? onFinish() : set(i + 1))}
        >
          {i + 1 === steps.length ? finishLabel : nextLabel}
        </Button>
      </div>
    </section>
  );
}
`;export{e as default};