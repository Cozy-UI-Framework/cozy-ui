var e=`// The canvas painter of the torn sheet: the part of the paper that has not been torn away yet, with the torn rim along its
// ragged edge, as the 2D rule draws it (a shadow, a pale rim and a dashed fibre line). The sheet and the edge are given as
// colours (strings) and as points in % of the sheet; a painter draws nothing else. Dependency-free but for the canvas.

import { tearOutgoing, type TearDirection } from "./cam";
import { TEAR_EDGE } from "./paper-tear-state";

export type TornSheetColours = { sheet: string; shadow: string; rim: string; fibre: string };

/** Paints the sheet in canvas px, \`k\` canvas px to a design px, \`width\` by \`height\` design px. Whole when \`edge\` is empty. */
export function paintTornSheet(
  ctx: CanvasRenderingContext2D,
  k: number,
  width: number,
  height: number,
  edge: readonly (readonly [number, number])[],
  shadow: readonly (readonly [number, number])[],
  direction: TearDirection,
  colours: TornSheetColours,
  opacity = 1,
) {
  const sx = (width * k) / 100;
  const sy = (height * k) / 100;
  const trace = (points: readonly (readonly [number, number])[], close: boolean) => {
    ctx.beginPath();
    points.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x * sx, y * sy) : ctx.lineTo(x * sx, y * sy)));
    if (close) ctx.closePath();
  };
  ctx.globalAlpha = opacity;
  ctx.fillStyle = colours.sheet;
  if (!edge.length) {
    ctx.fillRect(0, 0, width * k, height * k);
    ctx.globalAlpha = 1;
    return;
  }
  trace(tearOutgoing(edge, direction), true);
  ctx.fill();
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.setLineDash([]);
  trace(shadow, false);
  ctx.strokeStyle = colours.shadow;
  ctx.lineWidth = TEAR_EDGE.shadow.width * k;
  ctx.stroke();
  trace(edge, false);
  ctx.strokeStyle = colours.rim;
  ctx.lineWidth = TEAR_EDGE.rim.width * k;
  ctx.stroke();
  ctx.strokeStyle = colours.fibre;
  ctx.lineWidth = TEAR_EDGE.fibre.width * k;
  ctx.setLineDash(TEAR_EDGE.fibre.dash.map((d) => d * k));
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.globalAlpha = 1;
}
`;export{e as default};