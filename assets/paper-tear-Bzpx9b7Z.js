var e=`import * as React from "react";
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
  /** Drive the tear yourself, 0 (nothing torn) to 1 (all torn). It replaces the clock: \`at\` and \`duration\` are not used. */
  progress?: number;
  /** The way the tear travels. Default \`right\`: it rips from the left edge to the right. */
  direction?: TearDirection;
  /** Another seed is another ragged line. Default 5. */
  seed?: number;
};

/**
 * A scene change that rips the paper: \`from\` is clipped along a ragged edge that travels across, revealing \`to\`, with a
 * torn rim and a shadow along the edge. It is a pure function of the clock (or of \`progress\`), so a GoozzFrame draws it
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
  const line = (pts: readonly (readonly [number, number])[]) => \`M\${pts.map(([x, y]) => \`\${x.toFixed(2)} \${y.toFixed(2)}\`).join(" L")}\`;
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
 * A tear you start yourself: \`play()\` runs \`progress\` from 0 to 1 over \`duration\` seconds on the live clock, and
 * \`progress\` stays at 1 until \`reset()\`. Hand \`progress\` to \`<PaperTear progress>\`. Live only; a GoozzFrame uses \`at\`.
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
`;export{e as default};