# Game Moments

Short, loud pieces of a game or a video: a cut-in banner, a combo counter, a skill charge, a victory banner with confetti. Each is a pure function of a clock: inside a GoozzFrame the same time always draws the same picture, and outside one they run live.

Docs: https://www.goozz.io/docs/components/game-moments/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/moment-core`

### Usage

```tsx
import { GoozzFrame, useGoozzTime } from "@/components/ui/goozz-frame"
import { CutIn } from "@/components/ui/cut-in"
import { VictoryBanner } from "@/components/ui/victory-banner"
import { useCurrentFrame } from "remotion"

// In a Remotion composition: the same frame always draws the same picture
const time = useCurrentFrame() / 30

<div className="relative aspect-[9/16] overflow-hidden">
  <GoozzFrame time={time} className="absolute inset-0">
    <Scene />
  </GoozzFrame>
</div>

function Scene() {
  return (
    <>
      <CutIn at={1.2} title="PETAL BURST!" />
      <VictoryBanner at={6} text="LEVEL UP!" scale={0.55} />
    </>
  )
}

// Live (no GoozzFrame): each piece starts its clock when it mounts
<div className="relative aspect-[4/3] overflow-hidden">
  <CutIn title="MOON DASH" side="right" tone="info" />
</div>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| at | `number` | `0` | Clock time in seconds a moment starts. Default 0: mount time live, clock zero inside a GoozzFrame. |
| scale | `number` | `1` | Multiplies the size unit (1% of the moment's width). 1 suits a phone-width stage; use smaller values for longer text or tall video. |
| changedAt | `number` | – | ComboCounter and Scoreboard sides: clock time in seconds the value last changed. Pass it inside a GoozzFrame; live, it is noticed on its own. |
| useMoment({ at?, rest? }) | `hook` | `at 0, rest 1` | Returns `{ t, at, frame, reduced }`: the clock in seconds, the start time, whether you are in a GoozzFrame, and whether reduced motion applies. `rest` is the end-state time used under reduced motion. |
| useChangedAt | `hook` | – | Returns the clock time a value last changed: the given `changedAt` in a frame, or noticed live. |
| momentStyle | `function` | – | Builds the style for a moment root from `scale`, setting the size unit used by its container-unit sizes. |
| cutInState | `function (@/lib/moments)` | – | Pure: a cut-in's visibility, phase, slide-in and slide-out progress, and offsets at time t. |
| letterState | `function (@/lib/moments)` | – | Pure: one letter's scale, rise, rotation and bob for a banner. |
| chargeState | `function (@/lib/moments)` | – | Pure: a skill charge's open and close progress, power percent, ready flag and shake. |
| shakeOffset / shakeAmount | `functions (@/lib/moments)` | – | Pure: the shake offset for a charge at time t, and how strong it is for a given charge. |
| counterScale / bumpScale | `functions (@/lib/moments)` | – | Pure: the pop of a counter and the bump of a score after it changes. |
| flashOpacity | `function (@/lib/moments)` | – | Pure: the opacity of a screen flash at time t, for one time or several. |
| speedLinesRadial / speedLinesStreak | `functions (@/lib/particles)` | – | Pure: the geometry of radial and streak action lines at time t. |
| confettiBits / confettiAt | `functions (@/lib/particles)` | – | Pure: the paper bits of a confetti burst, and where each one is since it launched. |

Inside a GoozzFrame every piece is a function of the frame time; use it in Remotion with `time = frame / fps`.

Live pieces start their clock when they mount.

Under `prefers-reduced-motion` a live piece shows its end state with no movement; GoozzFrame ignores the setting so renders stay identical.

Moments fill the nearest positioned parent and size themselves in container units; give them a `relative` box with a fixed aspect ratio.

Wait for fonts before the first frame (see Goozz Frame).

Characters, names and moves in the demos are original.

### Example

```tsx
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { ComboCounter } from "@/components/ui/combo-counter";
import { useGoozzTime } from "@/components/ui/goozz-frame";
import { CharacterPortrait } from "@/components/ui/character-portrait";
import { CutIn } from "@/components/ui/cut-in";
import { ScreenFlash } from "@/components/ui/screen-flash";
import { Scoreboard } from "@/components/ui/scoreboard";
import { SkillCharge } from "@/components/ui/skill-charge";
import { VictoryBanner } from "@/components/ui/victory-banner";
import { ScrubStage } from "./moment-stage";

/* One 7.5 s combo: two cut-ins, a combo counter that climbs, a skill charge, a flash and a victory banner. */
function Scene() {
  const t = useGoozzTime();
  const combo = t >= 3.4 ? 3 : t >= 2.0 ? 2 : t >= 0.6 ? 1 : 0;
  const comboAt = [undefined, 0.6, 2.0, 3.4][combo];
  return (
    <>
      <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, var(--gz-page-sky, var(--gz-surface-sunken)) 0 62%, var(--gz-success) 62% 100%)" }} />
      <div className="absolute left-1/2 top-[4%] flex -translate-x-1/2 items-center gap-2">
        <Scoreboard home={{ name: "Sun", score: t >= 6.0 ? 1 : 0, changedAt: 6.0 }} away={{ name: "Moon", score: 0, tone: "info" }} style={{ fontSize: "0.7rem" }} />
        <ComboCounter count={combo} changedAt={comboAt} style={{ fontSize: "0.7rem" }} />
      </div>
      <CutIn
        at={0.6}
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
        at={2.0}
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
      <SkillCharge
        at={3.4}
        from={3.7}
        to={5.3}
        until={5.7}
        name={["SUN", "BLAZE!!"]}
        portrait={<CharacterPortrait framed size="100%" mood="focus" topper="ears" label="Hero with ears" />}
      />
      <ScreenFlash at={[5.7, 6.0]} />
      <VictoryBanner at={6.0} text="LEVEL UP!" scale={0.55}>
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
    </>
  );
}

export default function MomentsCombo() {
  return (
    <ScrubStage duration={7.5} initial={4.4} playable className="aspect-[4/5]">
      <Scene />
    </ScrubStage>
  );
}
```

### Source (components/ui/moment-core.tsx)

```tsx
import * as React from "react";
import { useGoozzTime, useIsGoozzFrame } from "@/components/ui/goozz-frame";

/* The clock behind every game moment (speed lines, screen flash, cut-ins, charge meters...). A moment is drawn from
   a clock in seconds, so it can be replayed, scrubbed and captured one frame at a time. */

export type MomentProps = { at?: number; scale?: number };

/** Reads `(prefers-reduced-motion: reduce)`, live. For a moment that must show something else (a fade) when motion is reduced. */
export function useReducedMotion(): boolean {
  // Hydrate the server snapshot first so visibility and inert attributes reconcile.
  return React.useSyncExternalStore(subscribeMotion, readMotion, () => false);
}

function readMotion() {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
}

function subscribeMotion(onChange: () => void) {
  const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
  mq?.addEventListener("change", onChange);
  return () => mq?.removeEventListener("change", onChange);
}

/**
 * The clock for one moment. `at` is the clock time in seconds at which the moment starts; the default 0 means the
 * moment starts at mount time when live, and at clock zero inside a GoozzFrame. `t` is the clock now.
 *
 * Inside a GoozzFrame the time always comes from the frame, so the same time draws the same picture. Outside one the
 * clock runs live. Under reduced motion a live moment shows its end state (`t = at + rest`) and the clock stops;
 * a GoozzFrame ignores the setting so renders stay identical. `reduced` is true only when the end state is shown
 * because of reduced motion.
 */
export function useMoment({ at = 0, rest = 1 }: { at?: number; rest?: number } = {}): { t: number; at: number; frame: boolean; reduced: boolean } {
  const frame = useIsGoozzFrame();
  const media = useReducedMotion();
  const pinned = media && !frame; // determinism wins inside a GoozzFrame
  const clock = useGoozzTime({ paused: pinned });
  return { t: pinned ? at + rest : clock, at, frame, reduced: pinned };
}

/**
 * The clock time a value last changed: `given` in a GoozzFrame (the component has no memory between frames), else
 * noticed live when `value` changes. `initial` is the live value before any change.
 */
export function useChangedAt(value: unknown, { t, frame, given, initial }: { t: number; frame: boolean; given?: number; initial?: number }): number | undefined {
  const previous = React.useRef(value);
  const [live, setLive] = React.useState<number | undefined>(initial);
  React.useEffect(() => {
    if (previous.current !== value) {
      previous.current = value;
      setLive(t);
    }
  }, [value]);
  return frame ? given : live;
}

/** Adds the `--gz-moment-scale` custom property for a moment's `scale` prop, with any caller style on top. */
export function momentStyle(scale?: number, style: React.CSSProperties = {}): React.CSSProperties {
  return scale === undefined ? style : ({ ["--gz-moment-scale" as string]: scale, ...style } as React.CSSProperties);
}
```

npm: `import { useReducedMotion, useMoment, useChangedAt, momentStyle } from "@goozz-ui/ui"` (after `npm install @goozz-ui/ui`, `import "@goozz-ui/ui/fonts.css"` and `import "@goozz-ui/ui/styles.css"`, or `"@goozz-ui/ui/goozz.css"` on Tailwind CSS v4).
