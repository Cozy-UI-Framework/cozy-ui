var e=`import * as React from "react";
import { cn } from "@/lib/utils";
import { speedLinesRadial, speedLinesStreak } from "@/lib/particles";
import { useMoment } from "@/components/ui/moment-core";

export type SpeedLinesProps = Omit<React.ComponentProps<"svg">, "color"> & {
  /** Lines fanning out from the centre, or horizontal streaks moving across. */
  kind?: "radial" | "streak";
  /** How many lines. Default 64 for radial, 26 for streak. */
  count?: number;
  /** Speed multiplier. Default 1. */
  speed?: number;
  /** Line colour (any CSS colour). Default: the colour set by the stylesheet. */
  color?: string;
  /** Clock time in seconds at which the lines start. */
  at?: number;
};

/**
 * Action lines for a moment. Fills the nearest positioned ancestor. Radial lines fan out from the centre; streaks run
 * across. The same time always draws the same lines inside a GoozzFrame. Under reduced motion they hold still.
 */
export function SpeedLines({ kind = "radial", count, speed, color, at, className, style, ...props }: SpeedLinesProps) {
  const m = useMoment({ at, rest: 0.5 });
  const time = m.t - m.at;
  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden="true"
      data-slot="speed-lines"
      className={cn("gz-speed-lines", className)}
      style={color ? { color, ...style } : style}
      {...props}
    >
      {kind === "radial"
        ? speedLinesRadial(count ?? 64, time, speed).map((l, i) => {
            const R = 100;
            const cx = 50;
            const cy = 50;
            const a = l.angle;
            const hw = l.halfWidth;
            const points = [
              [cx + Math.cos(a - hw) * R, cy + Math.sin(a - hw) * R],
              [cx + Math.cos(a) * R * l.inner, cy + Math.sin(a) * R * l.inner],
              [cx + Math.cos(a + hw) * R, cy + Math.sin(a + hw) * R],
            ]
              .map(([x, y]) => \`\${x} \${y}\`)
              .join(" ");
            return <polygon key={i} points={points} />;
          })
        : speedLinesStreak(count ?? 26, time, speed).map((l, i) => (
            <rect key={i} x={l.x * 100} y={l.y * 100} width={l.length * 100} height={l.thickness * 100} rx="0.6" />
          ))}
    </svg>
  );
}
`;export{e as default};