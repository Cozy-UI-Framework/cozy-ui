var e=`// The piece of the kit's menu that a component paints once: the dot of a radio row. The 2D component draws it
// as an inline span — "block size-3 rounded-full border-2 border-[var(--gz-outline)] bg-[var(--gz-success-bright)]"
// — a 12px disc of --gz-success-bright with a 2px ring of --gz-outline, identical in plastic and under Liquid
// Glass (glass.css restyles no rule of it). Dependency-free: the PR workflow runs the tests without node_modules.

/** The dot of a radio row of the menu, as the 2D component draws it. */
export const MENU_RADIO_DOT = {
  /** size-3: 12px square. */
  side: 12,
  /** border-2: a ring 2px wide. */
  ring: 2,
} as const;

/**
 * Paints the dot of a radio row onto the canvas SpatialPaint gives: the whole box in \`disc\`, with \`ring\` wide
 * of \`wall\` round it, the way a CSS border stands half in and half out. \`k\` is canvas px to a design px.
 */
export function paintRadioDot(ctx: CanvasRenderingContext2D, k: number, disc: string, wall: string): void {
  const side = MENU_RADIO_DOT.side * k;
  ctx.fillStyle = disc;
  ctx.fillRect(0, 0, side, side);
  ctx.beginPath();
  ctx.arc(side / 2, side / 2, (side - MENU_RADIO_DOT.ring * k) / 2, 0, Math.PI * 2);
  ctx.lineWidth = MENU_RADIO_DOT.ring * k;
  ctx.strokeStyle = wall;
  ctx.stroke();
}
`;export{e as default};