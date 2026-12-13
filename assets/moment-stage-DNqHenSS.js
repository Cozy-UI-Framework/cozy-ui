var e=`import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { GoozzFrame } from "@/components/ui/goozz-frame";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";

/* Stages for the moment demos: a 16:9 box with a border, a replay button or a time slider under it. */

const STAGE =
  "relative aspect-video w-full overflow-hidden rounded-[var(--gz-radius-lg)] border-2 border-[var(--gz-outline)] bg-[var(--gz-page-sky,var(--gz-surface-sunken))]";

/** Seconds a live moment is left alone after it has finished before the stage plays it again. */
const LOOP_REST = 1.2;

/**
 * A live moment. A moment's clock starts when it mounts and the moment ends and leaves an empty stage, so a stage
 * that mounted it at page load (below the fold, or while the painter was busy) was already empty by the time anyone
 * looked at it, in every material. The moment is therefore mounted only while the stage is on screen, and is played
 * again \`duration\` seconds (plus a short rest) after it started, for as long as the stage stays in view.
 * Replay remounts its children, so the clock starts again from zero. Reduced motion shows the moment's end state and
 * does not loop.
 */
export function ReplayStage({ children, className, duration = 5 }: { children: React.ReactNode; className?: string; duration?: number }) {
  const [run, setRun] = React.useState(0);
  const [live, setLive] = React.useState(false);
  const stage = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const el = stage.current;
    if (!el || typeof IntersectionObserver === "undefined") return setLive(true);
    const io = new IntersectionObserver(([e]) => setLive(e.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  React.useEffect(() => {
    if (!live || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setTimeout(() => setRun((r) => r + 1), (duration + LOOP_REST) * 1000);
    return () => window.clearTimeout(id);
  }, [live, run, duration]);

  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-3">
      <div ref={stage} className={cn(STAGE, className)}>
        {live && <React.Fragment key={run}>{children}</React.Fragment>}
      </div>
      <Button size="sm" variant="secondary" onClick={() => setRun((r) => r + 1)}>
        Replay
      </Button>
    </div>
  );
}

/** A moment drawn one frame at a time: the slider sets the GoozzFrame's time, so any point can be inspected. */
export function ScrubStage({
  duration,
  initial,
  className,
  playable = false,
  children,
}: {
  duration: number;
  initial?: number;
  className?: string;
  playable?: boolean;
  children: React.ReactNode;
}) {
  const [time, setTime] = React.useState(initial ?? duration * 0.6);
  const [playing, setPlaying] = React.useState(false);

  // Play advances the clock at real speed from the current value, one animation frame at a time.
  React.useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    let id = 0;
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setTime((v) => Math.min(duration, v + dt));
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [playing, duration]);

  // Stop at the end of the timeline.
  React.useEffect(() => {
    if (playing && time >= duration) setPlaying(false);
  }, [playing, time, duration]);

  const readout = <Badge variant="outline">t = {time.toFixed(2)} s</Badge>;
  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-3">
      <GoozzFrame time={time} className={cn(STAGE, className)}>
        {children}
      </GoozzFrame>
      <Slider aria-label="Time" min={0} max={duration} step={0.01} value={[time]} onValueChange={([v]) => setTime(v)} />
      {playable ? (
        <div className="flex items-center gap-2">
          {readout}
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              if (time >= duration) setTime(0);
              setPlaying((p) => !p);
            }}
          >
            {playing ? "Pause" : "Play"}
          </Button>
        </div>
      ) : (
        readout
      )}
    </div>
  );
}
`;export{e as default};