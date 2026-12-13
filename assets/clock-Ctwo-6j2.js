var e=`// The time a prop or the camera is drawn at, in seconds. A piece takes it from its \`t\` prop; failing that
// from the nearest <SpatialClock time={…}>, which a scene sets once (from a video frame, from a slider); failing
// that from the kit's own clock (useGoozzTime: live, from mount). React context does not cross an R3F <Canvas>, so a
// GoozzFrame outside the canvas cannot reach a piece inside it: give the piece \`t\`, or wrap it in <SpatialClock>.
// Under prefers-reduced-motion a piece with no time given shows its settled state, \`rest\`.
import * as React from "react";
import { useGoozzTime } from "@/components/ui/goozz-frame";
import { prefersReducedMotion } from "./material";

const SpatialClockContext = React.createContext<number | null>(null);

export type SpatialClockProps = { time: number; children?: React.ReactNode };

/** Sets the time of every piece below it that is not given a \`t\` of its own. */
function SpatialClock({ time, children }: SpatialClockProps) {
  return <SpatialClockContext.Provider value={time}>{children}</SpatialClockContext.Provider>;
}

export type SpatialTimeOptions = {
  /** The time to show when the clock would run and the user prefers reduced motion: the piece's settled state. Default 0. */
  rest?: number;
  /** false when the piece needs no time at all (a tree that does not sway): the live clock then never starts. Default true. */
  active?: boolean;
};

/** The time to draw at: \`t\`, else the SpatialClock's, else the live clock; \`rest\` when reduced motion or not \`active\`. */
function useSpatialTime(t?: number, { rest = 0, active = true }: SpatialTimeOptions = {}): number {
  const clock = React.useContext(SpatialClockContext);
  const given = t ?? clock ?? undefined;
  const still = prefersReducedMotion() || !active;
  const live = useGoozzTime({ paused: given !== undefined || still });
  if (given !== undefined) return given;
  return still ? rest : live;
}

export { SpatialClock, useSpatialTime };
`;export{e as default};