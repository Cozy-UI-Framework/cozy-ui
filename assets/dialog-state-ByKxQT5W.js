var e=`// The arithmetic of the kit's dialog and sheet (src/components/ui/dialog.tsx and sheet.tsx, both on Radix
// Dialog): when one opens and when it closes, where the close control of a board goes, and what the sheet
// keeps free at the edges of the frame and draws at its bottom edge. Pure state, as open-state.ts and
// tooltip-state.ts: SpatialDialog and SpatialSheet read it, and the tests hold it against the 2D components
// and the .gz-dialog and .gz-sheet rules.
// Dependency-free: the PR workflow runs the tests without node_modules.
import { LAYER_RULE } from "./layer-rule";

/** The numbers the two boards keep of their own, which the floating layer's rule table does not hold. */
export const BOARD = {
  /**
   * .gz-dialog__close and .gz-sheet__close: position: absolute; top: 10px; right: 10px — from the edges of the
   * border box, where the content of the board starts inside its border and the rule's padding.
   */
  close: { top: 10, right: 10 },
  /** .gz-button--icon.gz-button--sm, the close control: width var(--gz-size-touch), min-height var(--gz-size-touch). */
  closeSide: 44,
  /** .gz-button svg: width 1.15em, on the md size the button is set in. */
  closeGlyphEm: 1.15,
} as const;

/** The bar the bottom sheet draws at its top edge (.gz-sheet--bottom::before): 56 by 8, pulled 10px up into the padding, on a 2px outline. */
export const SHEET_GRABBER = { width: 56, height: 8, margin: -10, border: 2 } as const;

export type DialogState = { open: boolean };

/** A closed board. */
export const DIALOG_CLOSED: DialogState = { open: false };

/** What happens to a dialog or a sheet. */
export type DialogEvent =
  /** The control wrapped in the board was pressed: Radix's Trigger toggles the overlay. */
  | { type: "trigger" }
  /** Escape, a press outside, or the board's close control asked it to close. */
  | { type: "close" };

/**
 * Where a dialog or a sheet stands after what happened, as the 2D ones do (Radix Dialog):
 * - The trigger toggles: a press opens what is closed and closes what is open.
 * - Whatever asks it to close closes it, whoever opened it. What changes nothing returns the state it was given.
 * Escape and a press outside arrive as a close from the floating layer and the DOM mirror, which carry them.
 */
export function reduceSpatialDialog(state: DialogState, event: DialogEvent): DialogState {
  switch (event.type) {
    case "trigger":
      return state.open ? DIALOG_CLOSED : { open: true };
    case "close":
      return DIALOG_CLOSED;
  }
}

/**
 * How much of the frame the 2D sheet rule keeps free at every edge, in design px: 8px every way
 * (.gz-sheet--right: top 8px, right 8px, bottom 8px, and the same on the other sides), but the bottom sheet
 * stands flush with the bottom edge (.gz-sheet--bottom: bottom: 0). The names follow CSS: \`bottom\` is the gap
 * at the bottom edge of the view.
 */
export function sheetMargin(side: "top" | "right" | "bottom" | "left"): { top: number; right: number; bottom: number; left: number } {
  return side === "bottom" ? { ...LAYER_RULE.sheet.margin, bottom: 0 } : LAYER_RULE.sheet.margin;
}

/** A box in design px from the top-left corner of what holds it. */
export type BoardBox = { x: number; y: number; width: number; height: number };

/**
 * Where the close control of a board goes, in design px from the top-left corner of the room the rule keeps
 * for its content: \`BOARD.close\` measures from the edges of the border box — 10px inside it, where the room
 * begins — and the content starts inside the rule's padding, so the control's left edge is \`padding.left\` from
 * the room's right one and its top stands above the padding, as the 2D absolute position does. The control is
 * \`BOARD.closeSide\` across.
 */
export function boardCloseBox(roomWidth: number, padding: { top: number; left: number }, side: number = BOARD.closeSide): BoardBox {
  return { x: roomWidth - side - BOARD.close.right - padding.left, y: BOARD.close.top - padding.top, width: side, height: side };
}

/**
 * Where the bottom sheet's grabber goes, in design px from the top-left corner of the room the rule keeps for
 * its content: \`.gz-sheet--bottom::before\` is the first row of the board, centred, pulled \`SHEET_GRABBER.margin\`
 * up into the padding. It is drawn on the bottom sheet alone.
 */
export function sheetGrabberBox(contentWidth: number): BoardBox {
  return { x: (contentWidth - SHEET_GRABBER.width) / 2, y: SHEET_GRABBER.margin, width: SHEET_GRABBER.width, height: SHEET_GRABBER.height };
}

/**
 * Where each row of a board's body begins, in design px from the top of the first one: the rows stacked in the
 * order given, the kit's grid gap between two neighbours (.gz-dialog and .gz-sheet: gap var(--gz-space-4)).
 * A row of no height takes its gap still, as an empty grid row does.
 */
export function boardRows(heights: number[], gap: number): number[] {
  const tops: number[] = [];
  let at = 0;
  for (const height of heights) {
    tops.push(at);
    at += height + gap;
  }
  return tops;
}

/**
 * Where the app's own rows begin under the board's, in design px from the top of the first of them: under the
 * last of the board's rows by the same grid gap that stands between two of them — the app's rows are the grid's
 * next items (.gz-dialog and .gz-sheet: display grid, gap var(--gz-space-4)). The bug this holds: they began
 * flush under the description, the gap the rule keeps left out.
 */
export function boardRowsEnd(heights: readonly number[], gap: number): number {
  return heights.length > 0 ? heights.reduce((sum, height) => sum + height, 0) + heights.length * gap : 0;
}
`;export{e as default};