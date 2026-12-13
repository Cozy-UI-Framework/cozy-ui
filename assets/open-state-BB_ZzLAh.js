var e=`// Where a floating layer stands between closed and open. Pure state, as control-state.ts: the 2D overlays are
// on stage while they animate in and out (Radix data-state="open" | "closed"), and so is a Goozz Spatial layer.
// Dependency-free: the PR workflow runs the tests without node_modules.

/** "enter" and "exit" are the two animations the kit plays on a layer as it opens and closes. */
export type SpatialOpenPhase = "closed" | "enter" | "open" | "exit";

export type SpatialOpenState = {
  open: boolean;
  phase: SpatialOpenPhase;
  /** How far the animation has run, in ms. */
  elapsed: number;
};

export type SpatialOpenEvent = { type: "set"; open: boolean } | { type: "tick"; ms: number };

/** How long the layer takes to come in, and to go out, in ms. Both 0 when nothing moves (prefers-reduced-motion). */
export type SpatialOpenTiming = { enterMs: number; exitMs: number };

/** A layer is on stage while it animates too: from the moment it is told to open until its exit has run. */
export function spatialLayerMounted(state: SpatialOpenState): boolean {
  return state.phase !== "closed";
}

/**
 * What an ask turns a board to, from what it is now: null when it changes nothing. The ask is a function of the
 * board's state — an event of its own state module — or the state itself, as a layer's onOpenChange gives it.
 */
export function askedOpen<S extends { open: boolean }>(now: boolean, ask: ((state: S) => S) | S): S | null {
  const after = typeof ask === "function" ? ask({ open: now } as S) : ask;
  return after.open === now ? null : after;
}

/** Ends an animation that has run its course: a layer that finished opening is open, one that finished closing is gone. */
function settled(state: SpatialOpenState, timing: SpatialOpenTiming): SpatialOpenState {
  if (state.phase === "enter" && state.elapsed >= timing.enterMs) return { open: true, phase: "open", elapsed: 0 };
  if (state.phase === "exit" && state.elapsed >= timing.exitMs) return { open: false, phase: "closed", elapsed: 0 };
  return state;
}

/** The state of a layer that is told \`open\` the moment it appears: one that opens starts animating in at once; one that starts closed is simply not there. */
export function createSpatialOpenState(open: boolean, timing: SpatialOpenTiming): SpatialOpenState {
  return open ? settled({ open, phase: "enter", elapsed: 0 }, timing) : { open: false, phase: "closed", elapsed: 0 };
}

/**
 * Tells a layer to open or to close, and moves its animation along.
 * - set: opening starts the entrance, closing the exit, each from the first frame. A layer that is already on
 *   its way the same way is left alone; one that is told the other way turns around at once (a quick tap on the
 *   trigger closes a popover that is still popping in).
 * - tick: the animation runs for \`ms\`. A duration of 0 ends it at once, so nothing moves for someone who asked
 *   for less motion.
 */
export function reduceSpatialOpen(state: SpatialOpenState, event: SpatialOpenEvent, timing: SpatialOpenTiming): SpatialOpenState {
  if (event.type === "set") {
    if (event.open === state.open) return state;
    return settled({ open: event.open, phase: event.open ? "enter" : "exit", elapsed: 0 }, timing);
  }
  if (state.phase !== "enter" && state.phase !== "exit") return state;
  return settled({ ...state, elapsed: state.elapsed + Math.max(0, event.ms) }, timing);
}
`;export{e as default};