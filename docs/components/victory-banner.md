# Victory banner

A victory banner: big letters that rise, pop and bob in one after another, alternating cream and gold faces, with a confetti burst behind them and a slot under them for a result card. Confetti is also exported on its own: a burst of outlined paper bits that flies up and falls off the box. Use them for a level up, a round clear or a win screen.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/victory-banner/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/victory-banner`

### Usage

```tsx
import { VictoryBanner, Confetti } from "@/components/ui/victory-banner"
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card"

<div className="relative aspect-video overflow-hidden">
  <VictoryBanner at={0.2} text="LEVEL UP!" scale={0.55}>
    <Card className="px-4 py-2">
      <CardContent className="flex flex-col items-center gap-2 p-0">
        <CardTitle>Round clear!</CardTitle>
        <CardDescription>Petal Burst → Moon Dash → Sun Blaze</CardDescription>
      </CardContent>
    </Card>
  </VictoryBanner>
</div>

<Confetti at={0.6} origin="bottom" count={60} />
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| VictoryBanner: text | `string` | `"WIN!"` | The word or phrase, one letter at a time. Spaces keep their place but do not bounce. Letters do not wrap. |
| VictoryBanner: at | `number` | `0` | Clock time in seconds the letters start. |
| VictoryBanner: stagger | `number` | `0.06` | Seconds between one letter starting and the next. |
| VictoryBanner: confetti | `boolean \| number` | `true` | true bursts 90 bits; a number sets the count; false shows none. |
| VictoryBanner: children | `ReactNode` | – | A slot under the letters, usually a Card. It pops in 0.45 s after `at`. |
| VictoryBanner: scale | `number` | `1` | Multiplies the size. About 0.55 fits a longer phrase such as LEVEL UP!. |
| VictoryBanner: className / style | `string / CSSProperties` | – | Added to the root. Any other div attribute is passed through. |
| Confetti: at | `number` | `0` | Clock time in seconds the burst launches. Nothing is drawn before it. |
| Confetti: count | `number` | `90` | How many paper bits. |
| Confetti: origin | `"corners" \| "bottom"` | `"corners"` | Launch from the two top corners, or from the bottom edge. |
| Confetti: colors | `readonly string[]` | `six palette roles` | CSS colours the bits cycle through. The default is primary, reward, info, success-bright, surface-top and secondary. |
| Confetti: scale | `number` | `1` | Multiplies the size. |

Every bit's position is a function of the clock, so the same frame always draws the same confetti.

`at` is the clock time in seconds the letters start; each letter follows `stagger` seconds later.

Under `prefers-reduced-motion` a live banner shows the letters settled and the confetti at rest. A GoozzFrame ignores the setting so renders stay identical.

Letters do not wrap: reduce `scale` for long words.

The banner fills the nearest positioned parent; give it a GoozzFrame or a `relative` box. Confetti does the same and takes no pointer events.

### Example

```tsx
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { VictoryBanner } from "@/components/ui/victory-banner";
import { ReplayStage } from "./moment-stage";

export default function VictoryBannerDemo() {
  return (
    <ReplayStage className="aspect-[4/3]">
      <VictoryBanner at={0.2} text="LEVEL UP!" scale={0.55}>
        <Card className="px-4 py-2">
          <CardContent className="flex flex-col items-center gap-2 p-0">
            <CardTitle>Round clear!</CardTitle>
            <CardDescription>Petal Burst → Moon Dash → Sun Blaze</CardDescription>
            <div className="flex gap-2">
              <Badge variant="secondary">COMBO ×3</Badge>
              <Badge variant="success">+300</Badge>
            </div>
          </CardContent>
        </Card>
      </VictoryBanner>
    </ReplayStage>
  );
}
```

### Source (components/ui/victory-banner.tsx)

```tsx
import * as React from "react";
import { cn } from "@/lib/utils";
import { letterState } from "@/lib/moments";
import { confettiAt, confettiBits, type ConfettiOrigin } from "@/lib/particles";
import { pop } from "@/lib/timeline";
import { momentStyle, useMoment } from "@/components/ui/moment-core";
import { DisplayText } from "@/components/ui/display-text";

export type ConfettiProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** Clock time in seconds the burst launches. Default 0. */
  at?: number;
  /** How many paper bits. Default 90. */
  count?: number;
  /** Where the bits launch from: both top corners, or the bottom edge. Default `corners`. */
  origin?: ConfettiOrigin;
  /** CSS colours the bits cycle through. Default: six palette roles. */
  colors?: readonly string[];
  /** Multiplies the size unit. Default 1. */
  scale?: number;
};

const CONFETTI_COLOURS: readonly string[] = [
  "var(--gz-primary)",
  "var(--gz-reward)",
  "var(--gz-info)",
  "var(--gz-success-bright)",
  "var(--gz-surface-top)",
  "var(--gz-secondary)",
];

/**
 * A burst of outlined paper bits that flies up and falls off the box. It fills the nearest positioned parent and is
 * drawn from the clock, so the same time always draws the same pieces. It draws nothing before `at`, and nothing
 * pointer-sensitive: it never takes a click.
 */
export function Confetti({ at = 0, count = 90, origin = "corners", colors = CONFETTI_COLOURS, scale, className, style, ...props }: ConfettiProps) {
  const { t } = useMoment({ at, rest: 1.2 });
  const bits = React.useMemo(() => confettiBits(count, origin), [count, origin]);
  const since = t - at;
  if (since < 0) return null;
  return (
    <div data-slot="confetti" aria-hidden="true" className={cn("gz-confetti", className)} style={momentStyle(scale, style)} {...props}>
      <div className="gz-confetti__field">
        {bits.map((bit, i) => {
          const p = confettiAt(bit, since, origin);
          if (!p.visible) return null;
          return (
            <span
              key={i}
              className="gz-confetti__bit"
              style={{
                left: `${p.x * 100}%`,
                top: `${p.y * 100}%`,
                width: `calc(var(--gz-confetti-u) * ${bit.w * 100})`,
                height: `calc(var(--gz-confetti-u) * ${bit.h * 100})`,
                background: colors[bit.color % colors.length],
                rotate: `${p.rotation}deg`,
              }}
            />
          );
        })}
      </div>
    </div>
  );
}

export type VictoryBannerProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** The word or phrase, one letter at a time. Default "WIN!". Spaces keep their place but do not bounce. */
  text?: string;
  /** Clock time in seconds the letters start. Default 0. */
  at?: number;
  /** Seconds between one letter starting and the next. Default 0.06. */
  stagger?: number;
  /** `true` bursts 90 bits; a number sets the count; `false` shows no confetti. Default `true`. */
  confetti?: boolean | number;
  /** A slot under the letters, usually a `<Card />`. It pops in 0.45 s after `at`. */
  children?: React.ReactNode;
  /** Multiplies the size unit. Use about 0.55 for a longer phrase such as "LEVEL UP!". Default 1. */
  scale?: number;
};

/**
 * A victory banner: big letters that rise, pop and bob in one after another, alternating cream and gold faces, with a
 * confetti burst behind them and an optional slot under them for a result card. It fills the nearest positioned
 * parent. Inside a GoozzFrame it is a pure function of the frame time; a live banner announces its text once, and under
 * reduced motion it shows the letters settled and the confetti at rest.
 */
export function VictoryBanner({
  text = "WIN!",
  at = 0,
  stagger = 0.06,
  confetti = true,
  children,
  scale,
  className,
  style,
  ...props
}: VictoryBannerProps) {
  const { t, frame } = useMoment({ at, rest: 1.5 });
  const letters = Array.from(text);
  return (
    <div
      data-slot="victory-banner"
      role={frame ? undefined : "status"}
      className={cn("gz-banner", className)}
      style={momentStyle(scale, style)}
      {...props}
    >
      {confetti !== false && <Confetti at={at} count={typeof confetti === "number" ? confetti : 90} />}
      <div className="gz-banner__inner">
        <div className="gz-banner__letters" role="img" aria-label={text}>
          {letters.map((ch, i) => {
            if (ch === " ") return <span key={i} className="gz-banner__space" />;
            const s = letterState(t, at, i, letters.length, { stagger });
            return (
              <span
                key={i}
                className="gz-banner__letter"
                aria-hidden="true"
                style={{
                  translate: `0 calc((${s.rise} * 0.9 + ${s.bob} * 0.04) * 1em)`,
                  scale: s.scale,
                  rotate: `${s.rotate}deg`,
                }}
              >
                <DisplayText tone={i % 2 ? "reward" : "surface"} className="gz-banner__text">
                  {ch}
                </DisplayText>
              </span>
            );
          })}
        </div>
        {children && (
          <div className="gz-banner__slot" style={{ scale: pop(t, at + 0.45, 0.45) }}>
            {children}
          </div>
        )}
      </div>
    </div>
  );
}
```

npm: `import { Confetti, VictoryBanner } from "@0xtrou/goozz-ui"` (after `npm install @0xtrou/goozz-ui`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).
