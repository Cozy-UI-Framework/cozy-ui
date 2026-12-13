# Scoreboard

A compact HUD score card: two names and two scores. Each score bumps, swelling by about 30% and returning, when it changes. Use it for a round score, a race lap or a points tally.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/scoreboard/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/scoreboard`

### Usage

```tsx
import { Scoreboard } from "@/components/ui/scoreboard"

<Scoreboard
  live
  home={{ name: "Sun", score: homeScore }}
  away={{ name: "Moon", score: awayScore, tone: "info" }}
/>

// In a GoozzFrame, pass the time each score last changed
<Scoreboard home={{ name: "Sun", score: 1, changedAt: 1.0 }} away={{ name: "Moon", score: 0 }} />
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| home | `ScoreSide` | – | The home side: `name`, `score`, optional `changedAt` and `tone`. |
| away | `ScoreSide` | – | The away side, with the same fields. |
| separator | `string` | `"–"` | Text between the two scores. |
| live | `boolean` | `false` | Announce each change as a polite live region, so a screen reader hears the score. Leave it off in video. |
| className / style | `string / CSSProperties` | – | Added to the root. Any other div attribute is passed through. |

ScoreSide `tone` is `primary`, `info`, `success` or `reward`; the home name defaults to `primary` and the away name to `info`.

In a GoozzFrame pass `changedAt` on each side: the clock time in seconds the score last changed. The component draws a pure function of the frame time.

Live, a change is noticed when `score` changes, so you do not need to pass `changedAt`.

`live` makes a polite live region, so a screen reader hears each change; leave it off in video.

Under `prefers-reduced-motion` the bump is skipped and the scores sit at full size.

### Example

```tsx
import * as React from "react";
import { Button } from "@/components/ui/button";
import { Scoreboard } from "@/components/ui/scoreboard";

export default function ScoreboardDemo() {
  const [home, setHome] = React.useState(0);
  const [away, setAway] = React.useState(0);
  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-4">
      <div className="flex min-h-16 items-center justify-center">
        <Scoreboard live home={{ name: "Sun", score: home }} away={{ name: "Moon", score: away, tone: "info" }} />
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button onClick={() => setHome((s) => s + 1)}>Sun scores</Button>
        <Button variant="secondary" onClick={() => setAway((s) => s + 1)}>
          Moon scores
        </Button>
        <Button variant="outline" onClick={() => { setHome(0); setAway(0); }}>
          Reset
        </Button>
      </div>
    </div>
  );
}
```

### Source (components/ui/scoreboard.tsx)

```tsx
import * as React from "react";
import { cn } from "@/lib/utils";
import { bumpScale } from "@/lib/moments";
import { useChangedAt, useMoment } from "@/components/ui/moment-core";

export type ScoreSide = {
  /** The team or player name. Shown in capitals. */
  name: string;
  /** The score. */
  score: number;
  /** Clock time in seconds the score last changed. Pass it in a GoozzFrame; live it is noticed on its own. */
  changedAt?: number;
  /** Colour of the name. Default: `primary` for home, `info` for away. */
  tone?: "primary" | "info" | "success" | "reward";
};

export type ScoreboardProps = Omit<React.ComponentProps<"div">, "children"> & {
  home: ScoreSide;
  away: ScoreSide;
  /** Text between the two scores. Default "–". */
  separator?: string;
  /** Announce each change to screen readers as a polite live region. Live use only. Default false. */
  live?: boolean;
};

/**
 * A compact score card: two names and two scores, the scores bump when they change. Inside a GoozzFrame it is a pure
 * function of the frame time and each side's `changedAt`; live it notices the change itself.
 */
export function Scoreboard({ home, away, separator = "–", live = false, className, ...props }: ScoreboardProps) {
  const { t, frame, reduced } = useMoment();
  const homeChangedAt = useChangedAt(home.score, { t, frame, given: home.changedAt });
  const awayChangedAt = useChangedAt(away.score, { t, frame, given: away.changedAt });
  const homeScale = reduced ? 1 : bumpScale(t, homeChangedAt);
  const awayScale = reduced ? 1 : bumpScale(t, awayChangedAt);
  const announce = live && !frame;
  return (
    <div
      data-slot="scoreboard"
      role={announce ? "status" : undefined}
      aria-live={announce ? "polite" : undefined}
      aria-atomic={live ? true : undefined}
      className={cn("gz-scoreboard", className)}
      {...props}
    >
      <span className="gz-sr-only">{`${home.name} ${home.score}, ${away.name} ${away.score}`}</span>
      <div className="gz-scoreboard__row" aria-hidden="true">
        <span className="gz-scoreboard__name" data-tone={home.tone ?? "primary"}>
          {home.name}
        </span>
        <span className="gz-scoreboard__score">
          <span style={{ scale: homeScale }}>{home.score}</span>
          <span className="gz-scoreboard__sep">{separator}</span>
          <span style={{ scale: awayScale }}>{away.score}</span>
        </span>
        <span className="gz-scoreboard__name" data-tone={away.tone ?? "info"}>
          {away.name}
        </span>
      </div>
    </div>
  );
}
```

npm: `import { Scoreboard } from "@0xtrou/goozz-ui"` (after `npm install @0xtrou/goozz-ui`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).

Types: `import type { ScoreSide } from "@0xtrou/goozz-ui"`
