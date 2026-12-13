import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * The clock that frame-driven pieces read, in seconds. Inside a CozyFrame it is the frame's time, so a video
 * renderer (Remotion, a canvas capture, a server render) gets the same picture for the same frame. Outside one it
 * is a live clock that starts when the component mounts.
 */
const CozyTimeContext = React.createContext<number | null>(null);

type CozyFrameProps = React.ComponentProps<"div"> & {
  /** The time to draw, in seconds: in Remotion, `useCurrentFrame() / fps`. */
  time: number;
  /** Cozy palette to paint with (data-palette). */
  palette?: "village" | "meadow" | "lotus" | "river" | "lantern";
};

/**
 * Draws its children at one moment. Sets the clock for useCozyTime and turns off the kit's own CSS transitions and
 * keyframe animations below it (data-cz-motion="frame"), which run on the wall clock and would differ from frame to
 * frame of a render. Everything that moves inside it moves from `time`.
 */
function CozyFrame({ time, palette, className, children, ...props }: CozyFrameProps) {
  return (
    <CozyTimeContext.Provider value={time}>
      <div data-slot="cozy-frame" data-cz-motion="frame" data-palette={palette} className={cn("cz-frame", className)} {...props}>
        {children}
      </div>
    </CozyTimeContext.Provider>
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
 * The current time in seconds: the CozyFrame's time inside one, else a live clock from mount. Pass `paused` to stop
 * the live clock (it then reads 0), for example under reduced motion.
 */
function useCozyTime({ paused = false }: { paused?: boolean } = {}): number {
  const frame = React.useContext(CozyTimeContext);
  const live = useLiveSeconds(frame === null && !paused);
  return frame ?? live;
}

/** Whether the caller is inside a CozyFrame, i.e. drawn one frame at a time. */
function useIsCozyFrame(): boolean {
  return React.useContext(CozyTimeContext) !== null;
}

export { CozyFrame, useCozyTime, useIsCozyFrame };
export type { CozyFrameProps };
