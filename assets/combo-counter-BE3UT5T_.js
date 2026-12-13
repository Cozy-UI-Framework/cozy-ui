var e=`import * as React from "react";
import { cn } from "@/lib/utils";
import { counterScale } from "@/lib/moments";
import { useChangedAt, useMoment } from "@/components/ui/moment-core";
import { Badge } from "@/components/ui/badge";

export type ComboTone = NonNullable<React.ComponentProps<typeof Badge>["variant"]>;

export type ComboCounterProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** The combo count. */
  count: number;
  /** Clock time in seconds the count last changed. Pass it in a GoozzFrame; live it is noticed on its own. */
  changedAt?: number;
  /** The word before the count. Default "COMBO". */
  label?: string;
  /** Badge colour: a variant, or a function of the count. Default: primary from 3 up, else secondary. */
  tone?: ComboTone | ((count: number) => ComboTone);
  /** Whether to show the badge at 0. Default false: it renders nothing at 0. */
  showZero?: boolean;
  /** Announce each change to screen readers as a polite live region. Live use only. Default false. */
  live?: boolean;
};

/**
 * A badge that pops each time the count rises: it swells from 40% to full size over a third of a second. Inside a
 * GoozzFrame it is a pure function of the frame time and \`changedAt\`; live it notices the change itself.
 */
export function ComboCounter({
  count,
  changedAt: changedAtProp,
  label = "COMBO",
  tone,
  showZero = false,
  live = false,
  className,
  ...props
}: ComboCounterProps) {
  const { t, frame, reduced } = useMoment();
  const changedAt = useChangedAt(count, { t, frame, given: changedAtProp, initial: 0 });
  const scale = reduced ? 1 : counterScale(t, changedAt);
  const variant: ComboTone = typeof tone === "function" ? tone(count) : (tone ?? (count >= 3 ? "primary" : "secondary"));
  const announce = live && !frame;
  return (
    <div
      data-slot="combo-counter"
      data-count={count}
      role={announce ? "status" : undefined}
      aria-live={announce ? "polite" : undefined}
      className={cn("gz-combo", className)}
      {...props}
    >
      {(count > 0 || showZero) && (
        <span className="gz-combo__pop" style={{ scale }}>
          <Badge variant={variant} className="gz-combo__badge">
            {label} ×{count}
          </Badge>
        </span>
      )}
    </div>
  );
}
`;export{e as default};