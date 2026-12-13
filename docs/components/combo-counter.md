# Combo counter

A badge that pops each time a combo count rises: it swells, then settles at normal size. It shows COMBO ×3 in the primary colour from 3 up, and nothing at 0. Use it for a hit streak, a chain or a multiplier.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/combo-counter/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/combo-counter`

### Usage

```tsx
import { ComboCounter } from "@/components/ui/combo-counter"

<ComboCounter count={combo} live />

// In a GoozzFrame, pass the time the count last changed
<ComboCounter count={3} changedAt={2.2} />
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| count | `number` | – | The combo count. |
| changedAt | `number` | – | Clock time in seconds the count last changed. Pass it in a GoozzFrame. |
| label | `string` | `"COMBO"` | The word before the count. |
| tone | `BadgeVariant \| (count: number) => BadgeVariant` | `(n) => (n >= 3 ? "primary" : "secondary")` | The badge colour, or a function of the count. |
| showZero | `boolean` | `false` | Show the badge at 0. Off renders nothing at 0. |
| live | `boolean` | `false` | Announce each change as a polite live region, so a screen reader hears it. Leave it off in video. |
| className / style | `string / CSSProperties` | – | Added to the root. Any other div attribute is passed through. |

In a GoozzFrame pass `changedAt`: the clock time in seconds the value last changed; the component draws a pure function of the frame time.

Live, the change is noticed when `count` changes, so you do not need to pass `changedAt`.

`live` makes a polite live region, so a screen reader hears each change; leave it off in video.

Under `prefers-reduced-motion` the pop is skipped and the badge sits at full size.

### Example

```tsx
import * as React from "react";
import { Button } from "@/components/ui/button";
import { ComboCounter } from "@/components/ui/combo-counter";

export default function ComboCounterDemo() {
  const [count, setCount] = React.useState(0);
  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-4">
      <div className="flex h-16 items-center justify-center">
        <ComboCounter count={count} live />
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button onClick={() => setCount((c) => c + 1)}>Hit</Button>
        <Button variant="secondary" onClick={() => setCount(0)}>
          Reset
        </Button>
      </div>
      <p className="text-center text-sm text-[var(--gz-text-muted)]">Press Hit: the badge pops on each increase.</p>
    </div>
  );
}
```

### Source (components/ui/combo-counter.tsx)

```tsx
import * as React from "react";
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
 * GoozzFrame it is a pure function of the frame time and `changedAt`; live it notices the change itself.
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
```

npm: `import { ComboCounter } from "@0xtrou/goozz-ui"` (after `npm install @0xtrou/goozz-ui`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).

Types: `import type { ComboTone } from "@0xtrou/goozz-ui"`
