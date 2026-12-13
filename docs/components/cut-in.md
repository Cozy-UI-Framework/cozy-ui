# Cut-in

A diagonal manga-style banner for a game moment: a tilted band with a wall under it, a portrait in a ring at one end, a row of badges and a big title. It slides in from one side, holds, and slides out. Use it for a combo, a skill name or a level-up call-out.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/cut-in/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/cut-in`

### Usage

```tsx
import { CutIn } from "@/components/ui/cut-in"
import { CharacterPortrait } from "@/components/ui/character-portrait"
import { Badge } from "@/components/ui/badge"

<div className="relative aspect-video overflow-hidden">
  <CutIn
    at={0.3}
    title="PETAL BURST!"
    badges={<Badge variant="secondary">COMBO ×1</Badge>}
    portrait={<CharacterPortrait framed size="100%" mood="focus" topper="sprout" label="Hero with a sprout" />}
  />
</div>

<CutIn at={1.8} side="right" tone="info" title="MOON DASH" />
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| title | `ReactNode` | – | The big lettering, a DisplayText. It does not wrap, so keep it short. |
| badges | `ReactNode` | – | A row of Badge elements above the title. |
| portrait | `ReactNode` | – | Usually a CharacterPortrait with framed and size="100%". |
| tone | `"primary" \| "secondary" \| "success" \| "info" \| "reward" \| "danger"` | `"primary"` | The colour of the band and its wall. |
| side | `"left" \| "right"` | `"left"` | The edge the band slides in from. The right side mirrors the content. |
| y | `number` | `76` | Centre of the band, in percent from the top of the parent. |
| at | `number` | `0` | Clock time in seconds at which the cut-in starts. |
| hold | `number` | `1.05` | Seconds from `at` until the cut-in starts to leave. |
| slideIn | `number` | `0.22` | Seconds the band takes to slide in. |
| slideOut | `number` | `0.25` | Seconds the band takes to slide out. |
| scale | `number` | `1` | Multiplies the size. A phone-width stage fits at 1; use about 0.6 for a 1920 px wide video and 0.9 for a tall 1080 px wide video. |
| className / style | `string / CSSProperties` | – | Added to the root. Any other div attribute is passed through. |

`at` is the clock time in seconds the cut-in starts; it slides in over `slideIn`, holds, and leaves at `at + hold`.

Inside a GoozzFrame it is drawn from the frame time. Live, it runs from mount and removes itself after leaving.

Under `prefers-reduced-motion` a live cut-in stays on screen, held. A GoozzFrame ignores the setting so renders stay identical.

It fills the nearest positioned parent and sizes itself in container units, so the parent must be `position: relative` (a GoozzFrame is).

Titles do not wrap: keep them short.

### Example

```tsx
import { Badge } from "@/components/ui/badge";
import { CharacterPortrait } from "@/components/ui/character-portrait";
import { CutIn } from "@/components/ui/cut-in";
import { ReplayStage } from "./moment-stage";

export default function CutInDemo() {
  return (
    <ReplayStage>
      <CutIn
        at={0.3}
        tone="primary"
        title="PETAL BURST!"
        badges={
          <>
            <Badge variant="secondary">COMBO ×1</Badge>
            <Badge variant="outline">Round 1</Badge>
          </>
        }
        portrait={<CharacterPortrait framed size="100%" mood="focus" topper="sprout" label="Hero with a sprout" />}
      />
      <CutIn
        at={1.8}
        side="right"
        tone="info"
        title="MOON DASH"
        badges={
          <>
            <Badge variant="secondary">COMBO ×2</Badge>
            <Badge variant="outline">Round 2</Badge>
          </>
        }
        portrait={<CharacterPortrait framed size="100%" mood="focus" topper="ears" label="Hero with ears" />}
      />
    </ReplayStage>
  );
}
```

### Source (components/ui/cut-in.tsx)

```tsx
import * as React from "react";
import { cn } from "@/lib/utils";
import { cutInState } from "@/lib/moments";
import { momentStyle, useMoment, type MomentProps } from "@/components/ui/moment-core";
import { SpeedLines } from "@/components/ui/speed-lines";
import { DisplayText } from "@/components/ui/display-text";

export type CutInTone = "primary" | "secondary" | "success" | "info" | "reward" | "danger";

export type CutInProps = Omit<React.ComponentProps<"div">, "title"> &
  MomentProps & {
    /** The big lettering, a short title such as "PETAL BURST!". It does not wrap. */
    title: React.ReactNode;
    /** A row of `<Badge />` above the title. */
    badges?: React.ReactNode;
    /** Usually `<CharacterPortrait framed size="100%" />`. */
    portrait?: React.ReactNode;
    /** Colour of the band. Default `primary`. */
    tone?: CutInTone;
    /** The edge the band slides in from. Default `left`. */
    side?: "left" | "right";
    /** Centre of the band, in % from the top of the parent. Default 76. */
    y?: number;
    /** Clock time in seconds at which the cut-in starts. Default 0. */
    at?: number;
    /** Seconds from `at` until the cut-in starts to leave. Default 1.05. */
    hold?: number;
    /** Seconds the band takes to slide in. Default 0.22. */
    slideIn?: number;
    /** Seconds the band takes to slide out. Default 0.25. */
    slideOut?: number;
    /** Multiplies the size unit. Default 1. */
    scale?: number;
  };

/**
 * A diagonal manga-style banner: a tilted band with a wall under it, a portrait in a ring at one end, badges and a
 * big title. It slides in from one side, holds, and slides out. It fills the nearest positioned parent, which must be
 * `position: relative` (a GoozzFrame is). Inside a GoozzFrame it is a pure function of the frame time.
 */
export function CutIn({
  title,
  badges,
  portrait,
  tone = "primary",
  side = "left",
  y = 76,
  at = 0,
  hold = 1.05,
  slideIn = 0.22,
  slideOut = 0.25,
  scale,
  className,
  style,
  ...props
}: CutInProps) {
  const { t, frame } = useMoment({ at, rest: slideIn + (hold - slideIn) / 2 });
  const s = cutInState(t, { at, hold, slideIn, slideOut }, side);
  if (!s.visible) return null;
  return (
    <div
      data-slot="cut-in"
      data-tone={tone}
      data-side={side}
      role={frame ? undefined : "status"}
      aria-hidden={frame ? true : undefined}
      className={cn("gz-cutin", className)}
      style={momentStyle(scale, style)}
      {...props}
    >
      <div className="gz-cutin__band" style={{ top: `${y}%`, translate: `${(s.offset * 100).toFixed(3)}cqw 0` }}>
        <div className="gz-cutin__bg">
          <SpeedLines kind="streak" at={at} />
        </div>
        <div className="gz-cutin__content">
          {portrait && (
            <div className="gz-cutin__portrait" style={{ rotate: `${s.portraitTilt}deg` }}>
              {portrait}
            </div>
          )}
          <div className="gz-cutin__text">
            {badges && <div className="gz-cutin__badges">{badges}</div>}
            <DisplayText
              className="gz-cutin__title"
              style={{ translate: `calc(${s.titleShift} * ${side === "left" ? 8 : -8} * var(--gz-moment-u)) 0` }}
            >
              {title}
            </DisplayText>
          </div>
        </div>
      </div>
    </div>
  );
}
```

npm: `import { CutIn } from "@0xtrou/goozz-ui"` (after `npm install @0xtrou/goozz-ui`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).

Types: `import type { CutInTone } from "@0xtrou/goozz-ui"`
