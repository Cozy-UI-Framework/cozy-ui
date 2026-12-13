var e=`// The painters of the calendar's days and of the band a range lays under them: the parts of a day tile the
// foundation's finishes do not paint (the outline of a transparent face, the ring of today, the dot of a
// marked day), and the cells of a week with their corners rounded into the range. Everything they draw is a
// colour or a length the component read from the .gz-calendar rules; the canvas paths live here, a foundation
// module, so the components stay free of them (PLAYBOOK section 2).
// Dependency-free: the PR workflow runs the tests without node_modules.
import { drawRoundedRect } from "./paint";

/** A box in canvas px. */
type Box = { x: number; y: number; w: number; h: number };

/**
 * Clips to a rounded box (a face's padding box, inside its border) and paints there, as a browser paints a
 * background and its inset shadows inside the rounded corners of the piece. \`box\` and \`radius\` are canvas px.
 */
export function paintInRoundedBox(ctx: CanvasRenderingContext2D, box: Box, radius: number, paint: () => void) {
  ctx.save();
  drawRoundedRect(ctx, box.x, box.y, box.w, box.h, Math.max(0, radius));
  ctx.clip();
  paint();
  ctx.restore();
}

/**
 * A rounded rectangle whose four corners are rounded each its own way, as \`.gz-calendar__cell[data-range-start]\`
 * (12px 0 0 12px) and \`[data-range-end]\` (0 12px 12px 0) are.
 */
function roundCorners(ctx: CanvasRenderingContext2D, box: Box, radius: number, corners: readonly [number, number, number, number]) {
  const r = (share: number) => Math.max(0, Math.min(radius * share, box.w / 2, box.h / 2));
  const [tl, tr, br, bl] = corners;
  ctx.beginPath();
  ctx.moveTo(box.x + r(tl), box.y);
  ctx.arcTo(box.x + box.w, box.y, box.x + box.w, box.y + box.h, r(tr));
  ctx.arcTo(box.x + box.w, box.y + box.h, box.x, box.y + box.h, r(br));
  ctx.arcTo(box.x, box.y + box.h, box.x, box.y, r(bl));
  ctx.arcTo(box.x, box.y, box.x + box.w, box.y, r(tl));
  ctx.closePath();
}

/**
 * The border of a day tile drawn on a transparent face, as the stroke of the 2D button's border is: a line
 * \`border\` design px wide, run just inside the face, in \`colour\`. \`size\` and \`radius\` are design px.
 */
export function paintDayOutline(ctx: CanvasRenderingContext2D, k: number, size: number, radius: number, border: number, colour: string) {
  if (!(border > 0)) return;
  const w = size * k;
  const inset = (border / 2) * k;
  drawRoundedRect(ctx, inset, inset, w - 2 * inset, w - 2 * inset, radius * k - inset);
  ctx.lineWidth = border * k;
  ctx.strokeStyle = colour;
  ctx.stroke();
}

/**
 * The dot of a marked day (.gz-calendar__day[data-marked]::after): \`dot\` design px across, \`bottom\` up from the
 * bottom edge, centred, in \`colour\`, on a ring \`ring\` wide of the face it sits on — \`ringColour\`, --gz-reward
 * where the day is chosen. The ring is the dot's \`0 0 0 ring\` box-shadow: it lies outside the dot, from its
 * edge out.
 */
export function paintMarkedDot(ctx: CanvasRenderingContext2D, k: number, size: number, dot: number, bottom: number, ring: number, colour: string, ringColour: string) {
  const cx = (size / 2) * k;
  const cy = (size - bottom - dot / 2) * k;
  const r = (dot / 2) * k;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = colour;
  ctx.fill();
  if (!(ring > 0)) return;
  ctx.beginPath();
  ctx.arc(cx, cy, r + (ring / 2) * k, 0, Math.PI * 2);
  ctx.lineWidth = ring * k;
  ctx.strokeStyle = ringColour;
  ctx.stroke();
}

/**
 * The band a range lays under the days of one week (.gz-calendar__cell[data-in-range], [data-range-start],
 * [data-range-end]): one rectangle \`column\` design px wide and \`height\` tall for each cell in the range, at
 * \`x\`, its corners rounded each its own way (\`corners\`, in shares of \`radius\`: a cell at the start of the
 * range rounds the corners that face into it, one at the end the others). The whole band is \`colour\`.
 */
export function paintRangeBand(
  ctx: CanvasRenderingContext2D,
  k: number,
  column: number,
  height: number,
  radius: number,
  cells: readonly { x: number; corners: readonly [number, number, number, number] }[],
  colour: string,
) {
  if (!cells.length) return;
  ctx.fillStyle = colour;
  for (const cell of cells) {
    roundCorners(ctx, { x: cell.x * k, y: 0, w: column * k, h: height * k }, radius * k, cell.corners);
    ctx.fill();
  }
}
`;export{e as default};