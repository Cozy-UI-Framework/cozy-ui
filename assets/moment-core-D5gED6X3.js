var e=`import * as React from "react";
import { useGoozzTime, useIsGoozzFrame } from "@/components/ui/goozz-frame";

/* The clock behind every game moment (speed lines, screen flash, cut-ins, charge meters...). A moment is drawn from
   a clock in seconds, so it can be replayed, scrubbed and captured one frame at a time. */

export type MomentProps = { at?: number; scale?: number };

/** Reads \`(prefers-reduced-motion: reduce)\`, live. For a moment that must show something else (a fade) when motion is reduced. */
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
 * The clock for one moment. \`at\` is the clock time in seconds at which the moment starts; the default 0 means the
 * moment starts at mount time when live, and at clock zero inside a GoozzFrame. \`t\` is the clock now.
 *
 * Inside a GoozzFrame the time always comes from the frame, so the same time draws the same picture. Outside one the
 * clock runs live. Under reduced motion a live moment shows its end state (\`t = at + rest\`) and the clock stops;
 * a GoozzFrame ignores the setting so renders stay identical. \`reduced\` is true only when the end state is shown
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
 * The clock time a value last changed: \`given\` in a GoozzFrame (the component has no memory between frames), else
 * noticed live when \`value\` changes. \`initial\` is the live value before any change.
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

/** Adds the \`--gz-moment-scale\` custom property for a moment's \`scale\` prop, with any caller style on top. */
export function momentStyle(scale?: number, style: React.CSSProperties = {}): React.CSSProperties {
  return scale === undefined ? style : ({ ["--gz-moment-scale" as string]: scale, ...style } as React.CSSProperties);
}
`;export{e as default};