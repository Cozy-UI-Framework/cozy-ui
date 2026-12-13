var e=`import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * The clock that frame-driven pieces read, in seconds. Inside a GoozzFrame it is the frame's time, so a video
 * renderer (Remotion, a canvas capture, a server render) gets the same picture for the same frame. Outside one it
 * is a live clock that starts when the component mounts.
 */
const GoozzTimeContext = React.createContext<number | null>(null);

type GoozzFrameProps = React.ComponentProps<"div"> & {
  /** The time to draw, in seconds: in Remotion, \`useCurrentFrame() / fps\`. */
  time: number;
  /** Goozz palette to paint with (data-palette). */
  palette?: "village" | "meadow" | "lotus" | "river" | "lantern";
};

/**
 * Draws its children at one moment. Sets the clock for useGoozzTime and turns off the kit's own CSS transitions and
 * keyframe animations below it (data-gz-motion="frame"), which run on the wall clock and would differ from frame to
 * frame of a render. Everything that moves inside it moves from \`time\`.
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

/** Seconds since the first render with a live clock, every animation frame while \`running\`. */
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
 * The current time in seconds: the GoozzFrame's time inside one, else a live clock from mount. Pass \`paused\` to stop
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
`;export{e as default};