# Goozz Frame

Draws the kit one frame at a time, for video and capture (Remotion, a canvas recorder, a server render). It gives every piece inside one clock in seconds and switches off the kit's wall-clock transitions and animations, so the same frame always draws the same picture.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/goozz-frame/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/goozz-frame`

### Usage

```tsx
import { GoozzFrame, useGoozzTime } from "@/components/ui/goozz-frame"
import { pop, progress, ease } from "@/lib/timeline"

// In a Remotion composition
const time = useCurrentFrame() / fps

<GoozzFrame time={time} palette="village">
  <Scene />
</GoozzFrame>

function Scene() {
  const t = useGoozzTime()
  return <DisplayText style={{ scale: pop(t, 1.2) }}>LEVEL UP!</DisplayText>
}
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| time | `number` | – | The moment to draw, in seconds. |
| palette | `"village" \| "meadow" \| "lotus" \| "river" \| "lantern"` | – | Sets data-palette on the frame. |
| useGoozzTime({ paused? }) | `() => number` | – | The frame's time inside a GoozzFrame, else seconds since mount on a live clock. |
| useIsGoozzFrame() | `() => boolean` | – | Whether the caller is drawn one frame at a time. |
| @/lib/timeline | `progress, pop, pulse, keyframes, ease, lerp, within` | – | Pure helpers that turn a time into a number: eased progress between two times, a springy pop, a pulse, keyframed numbers and tuples. |
| @/lib/palette | `goozzColors(palette), goozzColor(role, palette)` | – | Palette colours as plain strings, from tokens.json, for canvas, three.js and SVG code. |

Inside a GoozzFrame, every transition and keyframe animation of the kit is off (`data-gz-motion="frame"`). Hover, press and open states still apply; only their motion is gone.

Wait for the fonts before the first frame (in Remotion: delayRender until `document.fonts.ready`), or the first frames draw in the fallback font.

### Example

```tsx
import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { GoozzFrame, useGoozzTime } from "@/components/ui/goozz-frame";
import { DisplayText } from "@/components/ui/display-text";
import { Progress } from "@/components/ui/progress";
import { Slider } from "@/components/ui/slider";
import { ease, pop, progress } from "@/lib/timeline";

/** Everything here is a function of the frame's time: the same time always draws the same picture. */
function Moment() {
  const t = useGoozzTime();
  const power = progress(t, 0.2, 1.6, ease.inOut);
  return (
    <div className="flex flex-col items-center gap-3">
      <div style={{ scale: String(pop(t, 1.7, 0.45)) }}>
        <DisplayText size="lg" tone="reward">
          LEVEL UP!
        </DisplayText>
      </div>
      <div className="flex w-full max-w-xs items-center gap-2">
        <Badge variant="reward">Power</Badge>
        <Progress value={Math.round(power * 100)} tone="reward" />
      </div>
      <Badge variant={t >= 1.7 ? "success" : "outline"}>t = {t.toFixed(2)} s</Badge>
    </div>
  );
}

export default function GoozzFrameDemo() {
  const [time, setTime] = React.useState(1.9);
  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-5 py-2">
      <GoozzFrame time={time} className="flex h-44 w-full items-center justify-center">
        <Moment />
      </GoozzFrame>
      <Slider aria-label="Time" min={0} max={2.5} step={0.01} value={[time]} onValueChange={([v]) => setTime(v)} />
    </div>
  );
}
```

### Source (components/ui/goozz-frame.tsx)

```tsx
import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * The clock that frame-driven pieces read, in seconds. Inside a GoozzFrame it is the frame's time, so a video
 * renderer (Remotion, a canvas capture, a server render) gets the same picture for the same frame. Outside one it
 * is a live clock that starts when the component mounts.
 */
const GoozzTimeContext = React.createContext<number | null>(null);

type GoozzFrameProps = React.ComponentProps<"div"> & {
  /** The time to draw, in seconds: in Remotion, `useCurrentFrame() / fps`. */
  time: number;
  /** Goozz palette to paint with (data-palette). */
  palette?: "village" | "meadow" | "lotus" | "river" | "lantern";
};

/**
 * Draws its children at one moment. Sets the clock for useGoozzTime and turns off the kit's own CSS transitions and
 * keyframe animations below it (data-gz-motion="frame"), which run on the wall clock and would differ from frame to
 * frame of a render. Everything that moves inside it moves from `time`.
 */
function GoozzFrame({ time, palette, className, children, ...props }: GoozzFrameProps) {
  return (
    <GoozzTimeContext.Provider value={time}>
      <div data-slot="goozz-frame" data-gz-motion="frame" data-palette={palette} className={cn("gz-frame", className)} {...props}>
        {children}
      </div>
    </GoozzTimeContext.Provider>
  );
}

/** Seconds since the first render with a live clock, every animation frame while `running`. */
function useLiveSeconds(running: boolean): number {
  const [now, setNow] = React.useState(0);
  React.useEffect(() => {
    if (!running) return;
    const start = performance.now();
    let id = 0;
    const tick = () => {
      setNow((performance.now() - start) / 1000);
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [running]);
  return now;
}

/**
 * The current time in seconds: the GoozzFrame's time inside one, else a live clock from mount. Pass `paused` to stop
 * the live clock (it then reads 0), for example under reduced motion.
 */
function useGoozzTime({ paused = false }: { paused?: boolean } = {}): number {
  const frame = React.useContext(GoozzTimeContext);
  const live = useLiveSeconds(frame === null && !paused);
  return frame ?? live;
}

/** Whether the caller is inside a GoozzFrame, i.e. drawn one frame at a time. */
function useIsGoozzFrame(): boolean {
  return React.useContext(GoozzTimeContext) !== null;
}

export { GoozzFrame, useGoozzTime, useIsGoozzFrame };
export type { GoozzFrameProps };
```

npm: `import { GoozzFrame, useGoozzTime, useIsGoozzFrame } from "@0xtrou/goozz-ui"` (after `npm install @0xtrou/goozz-ui`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).
