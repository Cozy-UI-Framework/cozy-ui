var e=`// What the wallet bar paints that no other piece of the kit does: the thin bar under a capped amount
// (.gz-currency__cap and its fill). Dependency-free painter, as paint.ts is: the colours are handed in, read by the
// component from the rule's words through the theme. pnpm test.
import { drawRoundedRect } from "./paint";

export type CapColours = { outline: string; track: string; fill: string };

/**
 * One cap bar in canvas px, \`width\` by \`height\` design px at \`k\` canvas px each: the outline as its border (the rule's
 * 1.5px), the track inside it, and the fill as far as \`fraction\` of the inside, its ends as round as the bar's own
 * (border-radius: inherit) and cut to the track (overflow: hidden).
 */
export function paintCap(ctx: CanvasRenderingContext2D, k: number, size: { width: number; height: number }, border: number, fraction: number, colours: CapColours) {
  const w = size.width * k;
  const h = size.height * k;
  const b = border * k;
  drawRoundedRect(ctx, 0, 0, w, h, h / 2);
  ctx.fillStyle = colours.outline;
  ctx.fill();
  const innerW = w - 2 * b;
  const innerH = h - 2 * b;
  if (innerW <= 0 || innerH <= 0) return;
  drawRoundedRect(ctx, b, b, innerW, innerH, innerH / 2);
  ctx.fillStyle = colours.track;
  ctx.fill();
  const filled = innerW * Math.max(0, Math.min(1, fraction));
  if (filled <= 0) return;
  ctx.save();
  drawRoundedRect(ctx, b, b, innerW, innerH, innerH / 2);
  ctx.clip();
  drawRoundedRect(ctx, b, b, filled, innerH, innerH / 2);
  ctx.fillStyle = colours.fill;
  ctx.fill();
  ctx.restore();
}
`;export{e as default};