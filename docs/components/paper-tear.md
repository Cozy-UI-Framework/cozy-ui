# Paper Tear

A scene change that rips the paper. The outgoing scene is clipped along a ragged edge that travels across the screen, with a torn rim and a shadow along it, and the next scene shows through behind. It is a function of the clock (or of a progress you pass), so a GoozzFrame draws it exactly. Under reduced motion it becomes a fade.

Docs: https://www.goozz.io/docs/components/paper-tear/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/paper-tear`

### Usage

```tsx
import { PaperTear, usePaperTear } from "@/components/ui/paper-tear"

// On a clock (a GoozzFrame, a video): starts at 1 s, takes 0.6 s
<PaperTear at={1} duration={0.6} from={<SceneA />} to={<SceneB />} />

// Or started by a button
const tear = usePaperTear(0.8)
<PaperTear progress={tear.progress} direction="down" seed={3} from={<SceneA />} to={<SceneB />} />
<Button onClick={tear.play}>Next scene</Button>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| from | `ReactNode` | `required` | The scene that is torn away. |
| to | `ReactNode` | `required` | The scene underneath, revealed as the paper rips. It stays mounted, so its own state is kept. |
| at | `number` | `0` | Clock time in seconds at which the tear starts. Outside a GoozzFrame the clock starts when the component mounts. |
| duration | `number` | `0.6` | Seconds the tear takes to cross the scene. |
| progress | `number` | – | Drive the tear yourself, 0 (nothing torn) to 1 (all torn). It replaces the clock: at and duration are not used. |
| direction | `"right" \| "left" \| "down" \| "up"` | `"right"` | The way the tear travels. right rips from the left edge to the right. |
| seed | `number` | `5` | Another seed is another ragged line. The same seed draws the same edge. |
| className / style | `string / CSSProperties` | – | Added to the box, 16:9 by default; size it like any block. Any other div attribute is passed through. |
| usePaperTear(duration) | `() => { progress, playing, play, reset }` | `0.6` | A tear you start yourself: play() runs progress from 0 to 1 on the live clock and leaves it at 1 until reset(). |

The edge is drawn in `--gz-surface-top` with a fibre line and a shadow from `--gz-outline`, so it follows the palette and the material (it reads as a pale torn rim in light palettes and a dim one in Lantern).

Under `prefers-reduced-motion` a live tear becomes a fade of the outgoing scene, over the same time. A GoozzFrame ignores the setting so renders stay identical.

While the paper is whole the incoming scene is hidden from assistive technology; once torn the outgoing scene is removed.

The ragged edge is `tearEdge` and `tearClipPath`: pure, seeded and exported, for a canvas, a video or a test.

### Example

```tsx
import { Button } from "@/components/ui/button";
import { PaperTear, usePaperTear } from "@/components/ui/paper-tear";
import { stageOf, Village } from "@/docs/art/parallax";

const castle = stageOf(1050, 470);

/** Tear from the wide view to the castle. usePaperTear runs the progress on the live clock; Tear again rewinds it. */
export default function PaperTearDemo() {
  const tear = usePaperTear(0.8);
  return (
    <div className="flex w-full max-w-2xl flex-col items-center gap-3">
      <PaperTear
        className="overflow-hidden rounded-[var(--gz-radius-lg)] border-2 border-[var(--gz-outline)]"
        progress={tear.progress}
        from={<Village />}
        to={<Village camera={{ x: castle.x, y: castle.y, z: 2.4 }} />}
      />
      <Button size="sm" variant="secondary" onClick={tear.play} disabled={tear.playing}>
        {tear.progress >= 1 ? "Tear again" : "Tear the page"}
      </Button>
    </div>
  );
}
```

### Source (components/ui/paper-tear.tsx)

```tsx
import * as React from "react";
import { cn } from "@/lib/utils";
import { ease } from "@/lib/timeline";
import { tearClipPath, tearEdge, tearFade, tearProgress, type TearDirection } from "@/lib/camera";
import { useGoozzTime, useIsGoozzFrame } from "@/components/ui/goozz-frame";
import { useReducedMotion } from "@/components/ui/moment-core";

export type PaperTearProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** The scene that is torn away. */
  from: React.ReactNode;
  /** The scene underneath, revealed as the paper rips. */
  to: React.ReactNode;
  /** Clock time in seconds at which the tear starts. Outside a GoozzFrame the clock starts at mount. Default 0. */
  at?: number;
  /** Seconds the tear takes to cross the scene. Default 0.6. */
  duration?: number;
  /** Drive the tear yourself, 0 (nothing torn) to 1 (all torn). It replaces the clock: `at` and `duration` are not used. */
  progress?: number;
  /** The way the tear travels. Default `right`: it rips from the left edge to the right. */
  direction?: TearDirection;
  /** Another seed is another ragged line. Default 5. */
  seed?: number;
};

/**
 * A scene change that rips the paper: `from` is clipped along a ragged edge that travels across, revealing `to`, with a
 * torn rim and a shadow along the edge. It is a pure function of the clock (or of `progress`), so a GoozzFrame draws it
 * exactly. Under reduced motion, live, the tear becomes a fade.
 */
export function PaperTear({ progress, ...props }: PaperTearProps) {
  return progress === undefined ? <ClockedTear {...props} /> : <Tear {...props} p={progress} />;
}

function ClockedTear({ at = 0, duration = 0.6, ...props }: Omit<PaperTearProps, "progress">) {
  const t = useGoozzTime();
  return <Tear {...props} p={tearProgress(t, at, duration)} />;
}

function Tear({ from, to, p, direction = "right", seed = 5, at: _at, duration: _duration, className, ...props }: Omit<PaperTearProps, "progress"> & { p: number }) {
  const frame = useIsGoozzFrame();
  const fade = useReducedMotion() && !frame;
  const torn = p >= 1;
  const waiting = p <= 0;
  const points = React.useMemo(() => (fade || torn || waiting ? [] : tearEdge(p, { seed, direction })), [fade, torn, waiting, p, seed, direction]);
  const shadow = React.useMemo(() => (points.length ? tearEdge(p, { seed, direction, offset: 0.8 }) : []), [points, p, seed, direction]);
  const line = (pts: readonly (readonly [number, number])[]) => `M${pts.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join(" L")}`;
  return (
    <div data-slot="paper-tear" data-state={waiting ? "waiting" : torn ? "torn" : "tearing"} className={cn("gz-paper-tear", className)} {...props}>
      <div className="gz-paper-tear__scene" aria-hidden={!torn || undefined}>
        {to}
      </div>
      {!torn && (
        <div
          className="gz-paper-tear__scene gz-paper-tear__out"
          aria-hidden={!waiting || undefined}
          style={fade ? { opacity: tearFade(p) } : points.length ? { clipPath: tearClipPath(points, direction) } : undefined}
        >
          {from}
        </div>
      )}
      {points.length > 0 && (
        <svg className="gz-paper-tear__edge" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path className="gz-paper-tear__shadow" d={line(shadow)} />
          <path className="gz-paper-tear__rim" d={line(points)} />
          <path className="gz-paper-tear__fibre" d={line(points)} />
        </svg>
      )}
    </div>
  );
}

/**
 * A tear you start yourself: `play()` runs `progress` from 0 to 1 over `duration` seconds on the live clock, and
 * `progress` stays at 1 until `reset()`. Hand `progress` to `<PaperTear progress>`. Live only; a GoozzFrame uses `at`.
 */
export function usePaperTear(duration = 0.6): { progress: number; playing: boolean; play: () => void; reset: () => void } {
  const [progress, setProgress] = React.useState(0);
  const [playing, setPlaying] = React.useState(false);
  const run = React.useRef(0);
  React.useEffect(() => () => cancelAnimationFrame(run.current), []);
  const play = React.useCallback(() => {
    cancelAnimationFrame(run.current);
    const start = performance.now();
    setPlaying(true);
    const tick = (now: number) => {
      const k = Math.min(1, (now - start) / (duration * 1000));
      setProgress(ease.linear(k));
      if (k < 1) run.current = requestAnimationFrame(tick);
      else setPlaying(false);
    };
    setProgress(0);
    run.current = requestAnimationFrame(tick);
  }, [duration]);
  const reset = React.useCallback(() => {
    cancelAnimationFrame(run.current);
    setPlaying(false);
    setProgress(0);
  }, []);
  return { progress, playing, play, reset };
}
```

npm: `import { PaperTear, usePaperTear } from "@goozz-ui/ui"` (after `npm install @goozz-ui/ui`, `import "@goozz-ui/ui/fonts.css"` and `import "@goozz-ui/ui/styles.css"`, or `"@goozz-ui/ui/goozz.css"` on Tailwind CSS v4).
