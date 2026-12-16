# Scene Effects

Place Atmosphere between layers for haze. SceneWeather and ParticleEmitter sample a seeded field at the current time. SceneTransition reveals the next scene while keeping a single view interactive.

Docs: https://www.goozz.io/docs/components/scene-effects/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/scene-effects`

### Usage

```tsx
import { Scene, SceneWeather, ParticleEmitter, Atmosphere } from "@goozz-ui/ui"

<Scene>
  <Atmosphere density={0.4} />
  <SceneWeather kind="snow" seed={7} wind={0.2} />
  <ParticleEmitter kind="burst" at={1} />
</Scene>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| kind | `rain \| leaves \| snow \| fireflies \| burst` | `fireflies` | SceneWeather requires one of the first three. ParticleEmitter supports all five. Burst plays once. |
| seed / count / wind | `number` | `1 / 32 / 0` | Integer seed, particle count and horizontal drift between -1 and 1. |
| quality | `low \| high` | `high` | Caps each emitter at 24 or 120 particles. |
| from / to | `ReactNode` | – | SceneTransition keeps both views mounted. Give them matching aspect ratios and unique IDs. |
| effect | `fade \| wipe \| iris` | `fade` | Transition style. Reduced motion shows the destination immediately outside GoozzFrame. |
| at / duration | `number` | `0 / preset` | Start and duration in seconds. Change the key to replay live. |

### Example

```tsx
import * as React from "react";
import { Scene, DepthLayer } from "@/components/ui/scene";
import {
  SceneTransition,
  SceneWeather,
  ParticleEmitter,
} from "@/components/ui/scene-effects";
import { Button } from "@/components/ui/button";
import { Village } from "@/docs/art/parallax";
export default function SceneEffectsDemo() {
  const [take, setTake] = React.useState(0);
  const effects = ["iris", "wipe", "fade"] as const;
  return (
    <div className="grid w-full min-w-0 gap-4">
      <SceneTransition
        key={take}
        at={0.45}
        duration={1.4}
        effect={effects[take % 3]}
        from={
          <Scene light="morning">
            <Village />
            <SceneWeather kind="rain" wind={0.7} />
          </Scene>
        }
        to={
          <Scene
            light="moonlight"
            hud={
              <>
                <ParticleEmitter />
                <ParticleEmitter kind="burst" at={1.4} />
              </>
            }
          >
            <DepthLayer>
              <Village />
            </DepthLayer>
          </Scene>
        }
      />
      <div className="flex flex-wrap justify-center gap-2">
        {effects.map((effect, i) => (
          <Button
            key={effect}
            onClick={() => setTake(take + 3 - (take % 3) + i)}
          >
            Play {effect}
          </Button>
        ))}
      </div>
    </div>
  );
}
```

### Source (components/ui/scene-effects.tsx)

```tsx
import * as React from "react";
import { cn } from "@/lib/utils";
import { sceneParticles, type ParticleOptions } from "@/lib/scene-math";
import { ease, progress } from "@/lib/timeline";
import { useMoment } from "./moment-core";

export function Atmosphere({
  density = 0.42,
  className,
  style,
  ...props
}: React.ComponentProps<"div"> & { density?: number }) {
  return (
    <div
      aria-hidden="true"
      className={cn("gz-atmosphere", className)}
      style={{ opacity: density, ...style }}
      {...props}
    />
  );
}

export type ParticleEmitterProps = ParticleOptions & {
  at?: number;
  color?: string;
  className?: string;
  style?: React.CSSProperties;
};
export function ParticleEmitter({
  at = 0,
  kind = "fireflies",
  className,
  color,
  style,
  ...options
}: ParticleEmitterProps) {
  const m = useMoment({ at, rest: 0 });
  const bits =
    m.reduced && kind === "burst"
      ? []
      : sceneParticles(m.t - at, { ...options, kind });
  return (
    <div
      data-slot="particle-emitter"
      data-kind={kind}
      aria-hidden="true"
      className={cn("gz-emitter", className)}
      style={{ color, ...style }}
    >
      {bits.map((p, i) => (
        <i
          key={i}
          style={{
            left: p.x / 10 + "%",
            top: p.y / 10 + "%",
            rotate: p.rotation + "deg",
            scale: p.size,
            opacity: p.opacity,
          }}
        />
      ))}
    </div>
  );
}

export function SceneWeather(
  props: Omit<ParticleEmitterProps, "kind"> & {
    kind: "leaves" | "rain" | "snow";
  },
) {
  return <ParticleEmitter {...props} />;
}

export type SceneTransitionProps = Omit<
  React.ComponentProps<"div">,
  "children"
> & {
  from: React.ReactNode;
  to: React.ReactNode;
  effect?: "fade" | "wipe" | "iris";
  at?: number;
  duration?: number;
};
// React 18 forwards inert as a string attribute. React 19 expects a boolean.
function inactive(value: boolean) {
  return React.version.startsWith("18.")
    ? value
      ? { inert: "" as unknown as boolean }
      : {}
    : { inert: value };
}

/** Mount both scenes for the entire shot but expose only the current scene to input. */
export function SceneTransition({
  from,
  to,
  at = 0,
  duration = 0.65,
  effect = "fade",
  className,
  ...props
}: SceneTransitionProps) {
  const span = Number.isFinite(duration) ? Math.max(0.001, duration) : 0.65;
  const m = useMoment({ at, rest: span });
  const u = m.reduced ? 1 : progress(m.t, at, at + span, ease.inOut);
  const reveal =
    effect === "fade"
      ? { opacity: u }
      : {
          clipPath:
            effect === "wipe"
              ? "inset(0 " + (100 - u * 100) + "% 0 0)"
              : "circle(" + u * 72 + "% at center)",
        };
  return (
    <div
      data-slot="scene-transition"
      className={cn("gz-scene-transition", className)}
      {...props}
    >
      <div
        {...inactive(u >= 0.5)}
        style={{ visibility: u === 1 ? "hidden" : undefined }}
      >
        {from}
      </div>
      <div
        {...inactive(u < 0.5)}
        style={{ ...reveal, visibility: u === 0 ? "hidden" : undefined }}
      >
        {to}
      </div>
    </div>
  );
}
```

npm: `import { Atmosphere, ParticleEmitter, SceneWeather, SceneTransition } from "@goozz-ui/ui"` (after `npm install @goozz-ui/ui`, `import "@goozz-ui/ui/fonts.css"` and `import "@goozz-ui/ui/styles.css"`, or `"@goozz-ui/ui/goozz.css"` on Tailwind CSS v4).
