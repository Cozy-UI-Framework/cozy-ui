var e=`// The arithmetic of the kit's popover (src/components/ui/popover.tsx, on Radix, drawn by .gz-popover): when
// the board opens and when it closes. Pure state, as tooltip-state.ts and dialog-state.ts: SpatialPopover
// reads it, and the tests hold it against the 2D component and the rule.
// Dependency-free: the PR workflow runs the tests without node_modules.

export type PopoverState = { open: boolean };

/** A closed popover. */
export const POPOVER_CLOSED: PopoverState = { open: false };

/** What happens to a popover, as the 2D one is told by its trigger and its content (Radix Popover). */
export type PopoverEvent =
  /** The trigger was pressed: a closed popover opens, an open one closes. */
  | { type: "trigger" }
  /** Escape was struck, or something outside the board was pressed. */
  | { type: "close" };

/**
 * Where a popover stands after what happened to it, as the 2D one does (Radix Popover):
 * - The trigger toggles it, as the 2D trigger's click does: a press on the trigger of an open board closes it
 *   again, whoever is using the board.
 * - Whatever asks it to close closes it, whoever opened it. Escape and a press outside arrive as a close from
 *   the floating layer and the DOM mirror, which carry them (LAYER_RULE.popover, dismissible, role dialog).
 * What changes nothing returns the state it was given.
 */
export function reducePopoverOpen(state: PopoverState, event: PopoverEvent): PopoverState {
  switch (event.type) {
    case "trigger":
      return state.open ? POPOVER_CLOSED : { open: true };
    case "close":
      return POPOVER_CLOSED;
  }
}
`;export{e as default};