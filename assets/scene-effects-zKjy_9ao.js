var e=`import * as React from "react";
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
`;export{e as default};