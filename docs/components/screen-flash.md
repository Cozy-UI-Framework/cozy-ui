# Screen Flash

A full-frame impact flash for a game moment, such as a hit, a critical or a reward. It peaks at one or more times and fades either side. It fills the nearest positioned parent and draws nothing between its peaks.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/screen-flash/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/screen-flash`

### Usage

```tsx
import { ScreenFlash } from "@/components/ui/screen-flash"

<div className="relative aspect-video overflow-hidden">
  <ScreenFlash at={0.4} />
</div>

<ScreenFlash at={[0.4, 1.1]} tone="reward" peak={0.6} width={0.15} />
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| at | `number \| number[]` | `0` | Clock time in seconds at which the flash peaks. Pass several times for several peaks. |
| width | `number` | `0.1` | Seconds the flash takes to fade in and out either side of each peak. |
| peak | `number` | `0.85` | Peak opacity, 0 to 1. |
| tone | `"surface" \| "reward"` | `"surface"` | A surface-coloured wash, or a reward-coloured one. |
| className / style | `string / CSSProperties` | – | Added to the flash element. Any other div attribute is passed through. |

`at` is the clock time in seconds a moment starts. Outside a GoozzFrame the clock starts when the component mounts, so the default `at={0}` means now.

Inside a GoozzFrame the same time always draws the same picture.

Under `prefers-reduced-motion` a live ScreenFlash draws nothing and SpeedLines holds still; a GoozzFrame ignores the setting so renders stay identical.

Both fill the nearest positioned ancestor.

### Example

```tsx
import { DisplayText } from "@/components/ui/display-text";
import { ScreenFlash } from "@/components/ui/screen-flash";
import { ReplayStage } from "./moment-stage";

export default function ScreenFlashDemo() {
  return (
    <ReplayStage>
      <div className="absolute inset-0 grid place-items-center">
        <DisplayText size="xl" tone="reward">
          PERFECT!
        </DisplayText>
      </div>
      <ScreenFlash at={[0.4, 1.1]} />
    </ReplayStage>
  );
}
```

### Source (components/ui/screen-flash.tsx)

```tsx
import * as React from "react";
import { cn } from "@/lib/utils";
import { flashOpacity } from "@/lib/moments";
import { useMoment } from "@/components/ui/moment-core";

export type ScreenFlashProps = React.ComponentProps<"div"> & {
  /** Clock time in seconds at which the flash peaks, or several times. Default 0. */
  at?: number | readonly number[];
  /** Seconds the flash takes to fade in and out either side of each peak. Default 0.1. */
  width?: number;
  /** Peak opacity, 0 to 1. Default 0.85. */
  peak?: number;
  /** `surface` washes the frame in the surface colour, `reward` in the reward colour. Default `surface`. */
  tone?: "surface" | "reward";
};

/**
 * A full-frame impact flash that fills the nearest positioned ancestor. It draws nothing between its peaks, and
 * nothing at all under reduced motion while live.
 */
export function ScreenFlash({ at, width, peak, tone = "surface", className, style, ...props }: ScreenFlashProps) {
  const { t, reduced } = useMoment({ rest: 0 });
  const o = flashOpacity(t, at ?? 0, { width, peak });
  if (reduced || o <= 0.01) return null;
  return <div data-slot="screen-flash" aria-hidden="true" data-tone={tone} className={cn("gz-flash", className)} style={{ opacity: o, ...style }} {...props} />;
}
```

npm: `import { ScreenFlash } from "@0xtrou/goozz-ui"` (after `npm install @0xtrou/goozz-ui`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).
