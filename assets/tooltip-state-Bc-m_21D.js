var e=`// The arithmetic of the kit's tooltip (src/components/ui/tooltip.tsx, on Radix): when the tag opens and when it
// closes, and the two numbers of the 2D one the board is cut by. Pure state, as open-state.ts: SpatialTooltip
// reads it, and the tests hold it against the 2D component and the .gz-tooltip rule.
// Dependency-free: the PR workflow runs the tests without node_modules.

/** What the 2D tooltip is given: TooltipProvider's delayDuration, and .gz-tooltip's max-width. */
export const TOOLTIP = {
  /** How long the pointer rests on the trigger before the tag comes in, in ms. The keyboard does not wait. */
  delay: 120,
  /** .gz-tooltip: max-width 260px. A line that fits has only its own width round it; a longer one wraps inside it. */
  maxWidth: 260,
} as const;

export type TooltipState = { open: boolean };

/** A closed tooltip. */
export const TOOLTIP_CLOSED: TooltipState = { open: false };

/** What happens to the trigger of a tooltip, as useSpatialControl reports it through SpatialTriggerContext. */
export type TooltipEvent =
  /** The pointer came to rest on the trigger, or left it. */
  | { type: "hover"; on: boolean }
  /** The keyboard focus came to the trigger, or left it. */
  | { type: "focus"; on: boolean }
  /** The trigger was pressed. */
  | { type: "press" }
  /** The pointer has rested on the trigger for \`ms\`. */
  | { type: "tick"; ms: number };

/**
 * Where a tooltip stands after what happened to its trigger, as the 2D one does (Radix):
 * - A pointer that rests on the trigger opens the tag after \`delayMs\`; it is told by a tick, once the pointer has
 *   rested that long.
 * - The keyboard opens it at once: a focus that comes opens, one that leaves closes.
 * - A pointer that leaves closes, whoever opened it, and so does a press on the trigger: what is pressed needs no
 *   explaining. What changes nothing returns the state it was given.
 */
export function reduceTooltip(state: TooltipState, event: TooltipEvent, delayMs: number = TOOLTIP.delay): TooltipState {
  switch (event.type) {
    case "hover":
      return event.on ? state : TOOLTIP_CLOSED;
    case "focus":
      return event.on ? { open: true } : TOOLTIP_CLOSED;
    case "tick":
      return !state.open && event.ms >= delayMs ? { open: true } : state;
    case "press":
      return TOOLTIP_CLOSED;
  }
}

/** A piece of a line of a tag with several lines: its text, the type it is set in (a rule's own: size, weight, line) and how strong it is drawn (opacity 0.85 on a meta line). */
export type TipPart = { text: string; style: { size: number; weight: number; lineHeight: number }; dim?: number };
/** A line of a tag: parts side by side with \`gap\` between them (the head: name, count, tag), or one text that may wrap. */
export type TipRow = { parts: TipPart[]; gap?: number };
export type TipMeasure = (text: string, style: TipPart["style"], maxWidth?: number) => { width: number; height: number };
export type TipPlaced = { text: string; style: TipPart["style"]; dim: number; x: number; y: number; width: number; height: number };

/**
 * The lines of a rich tag laid out in design px from the top-left of its content: each row's parts in a line with
 * their gap, a row of one part wrapped at \`room\`, the rows \`rowGap\` apart. The tag is as wide as its widest row (never
 * wider than \`room\`) and as tall as the rows stacked. \`measure\` is the component's own text measure, so the same
 * numbers are tested without a canvas.
 */
export function layoutTip(rows: TipRow[], measure: TipMeasure, room: number, rowGap: number): { width: number; height: number; placed: TipPlaced[] } {
  let y = 0;
  let wide = 0;
  const placed: TipPlaced[] = [];
  rows.forEach((row, at) => {
    let x = 0;
    let tall = 0;
    const single = row.parts.length === 1;
    for (const part of row.parts) {
      const block = measure(part.text, part.style, single ? room : undefined);
      placed.push({ text: part.text, style: part.style, dim: part.dim ?? 1, x, y, width: block.width, height: block.height });
      x += block.width + (row.gap ?? 0);
      tall = Math.max(tall, block.height);
    }
    wide = Math.max(wide, x - (row.gap ?? 0));
    y += tall + (at < rows.length - 1 ? rowGap : 0);
  });
  return { width: Math.min(wide, room), height: y, placed };
}
`;export{e as default};