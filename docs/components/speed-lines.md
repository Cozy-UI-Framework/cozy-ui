# Speed Lines

Action lines for a game moment: radial lines that fan out from the centre, or horizontal streaks that run across. They fill the nearest positioned parent and are drawn from a clock, so a GoozzFrame can render any moment exactly.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/speed-lines/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/speed-lines`

### Usage

```tsx
import { SpeedLines } from "@/components/ui/speed-lines"

<div className="relative aspect-square overflow-hidden">
  <div className="absolute inset-0 bg-[var(--gz-primary)]" />
  <SpeedLines kind="radial" />
</div>

<SpeedLines kind="streak" count={30} color="var(--gz-reward)" at={1.2} />
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| kind | `"radial" \| "streak"` | `"radial"` | Lines fanning out from the centre, or horizontal streaks moving right to left. |
| count | `number` | `64 radial, 26 streak` | How many lines. |
| speed | `number` | `1` | Speed multiplier for how fast the lines move. |
| color | `string` | – | Line colour, any CSS colour. Without it the stylesheet colour is used. |
| at | `number` | `0` | Clock time in seconds at which the lines start. |
| className / style | `string / CSSProperties` | – | Added to the SVG. Any other SVG attribute is passed through. |

`at` is the clock time in seconds a moment starts. Outside a GoozzFrame the clock starts when the component mounts, so the default `at={0}` means now.

Inside a GoozzFrame the same time always draws the same picture.

Under `prefers-reduced-motion` a live ScreenFlash draws nothing and SpeedLines holds still; a GoozzFrame ignores the setting so renders stay identical.

Both fill the nearest positioned ancestor.

### Example

```tsx
import { SpeedLines } from "@/components/ui/speed-lines";

export default function SpeedLinesDemo() {
  return (
    <div className="grid w-full max-w-xl grid-cols-2 gap-3">
      <div className="relative aspect-square w-full overflow-hidden rounded-[var(--gz-radius-lg)] border-2 border-[var(--gz-outline)] bg-[var(--gz-page-sky,var(--gz-surface-sunken))]">
        <div className="absolute inset-0" style={{ background: "radial-gradient(circle at 50% 48%, var(--gz-reward), var(--gz-primary))" }} />
        <SpeedLines kind="radial" />
      </div>
      <div className="relative aspect-square w-full overflow-hidden rounded-[var(--gz-radius-lg)] border-2 border-[var(--gz-outline)] bg-[var(--gz-page-sky,var(--gz-surface-sunken))]">
        <div className="absolute inset-0 bg-[var(--gz-primary)]" />
        <SpeedLines kind="streak" />
      </div>
    </div>
  );
}
```

### Source (components/ui/speed-lines.tsx)

```tsx
import * as React from "react";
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
              .map(([x, y]) => `${x} ${y}`)
              .join(" ");
            return <polygon key={i} points={points} />;
          })
        : speedLinesStreak(count ?? 26, time, speed).map((l, i) => (
            <rect key={i} x={l.x * 100} y={l.y * 100} width={l.length * 100} height={l.thickness * 100} rx="0.6" />
          ))}
    </svg>
  );
}
```

npm: `import { SpeedLines } from "@0xtrou/goozz-ui"` (after `npm install @0xtrou/goozz-ui`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).
