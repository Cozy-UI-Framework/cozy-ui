var e=`// The flat pieces the kit's data table paints itself (.gz-dt__facet, .gz-dt__select-bar, .gz-dt__state in
// components.css): the dashed facet button, the tinted selection bar and the dashed box of the empty and error
// states. The colours are the rules' own words, read whole by the kit's reader (\`read\`); this only lays them on
// the canvases. Dependency-free: the PR workflow runs the tests without node_modules.
import { cssColor, cssColorString, type CssRead } from "./css";

/** The dash and gap of a dashed border, as multiples of its width: the kit's own dashed idiom, which the surface paints a disabled block's border with. */
export const DASHED = { dash: 1.8, gap: 1.2 } as const;

/** What one face of a facet button wears (.gz-dt__facet): the words of its face and border, and whether the border is the rule's dashed one. */
export type FacetSkin = {
  face: string;
  border: string;
  dashed: boolean;
};

/**
 * .gz-dt__facet: the surface face inside its thin border — dashed at rest, solid on the rule's :hover and
 * [data-active] — rounded to --gz-radius-md. The 3px drop of [data-active] is SpatialCast's, on the plane
 * behind the button.
 */
export function paintFacetFace(ctx: CanvasRenderingContext2D, k: number, width: number, height: number, radius: number, skin: FacetSkin, read: CssRead): void {
  const face = cssColor(skin.face, read);
  if (face) {
    roundedPath(ctx, width * k, height * k, radius * k);
    ctx.fillStyle = cssColorString(face);
    ctx.fill();
  }
  const border = cssColor(skin.border, read);
  if (border) {
    const wide = Math.max(1, Math.min(2 * k, (width * k) / 2, (height * k) / 2));
    roundedPath(ctx, width * k - wide, height * k - wide, Math.max(0, radius * k - wide / 2), wide / 2, wide / 2);
    ctx.lineWidth = wide;
    ctx.strokeStyle = cssColorString(border);
    ctx.setLineDash(skin.dashed ? [DASHED.dash * wide, DASHED.gap * wide] : []);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

/** What the selection bar wears (.gz-dt__select-bar): the reward tint over the face, and the 2px outline rule along its foot. */
export function paintSelectBar(ctx: CanvasRenderingContext2D, k: number, width: number, height: number, background: string, rule: string, read: CssRead): void {
  const face = cssColor(background, read);
  if (face) {
    ctx.fillStyle = cssColorString(face);
    ctx.fillRect(0, 0, width * k, height * k);
  }
  const line = cssColor(rule, read);
  if (line) {
    const deep = Math.min(2 * k, height * k);
    ctx.fillStyle = cssColorString(line);
    ctx.fillRect(0, height * k - deep, width * k, deep);
  }
}

/**
 * What a facet option rests in (.gz-dt__pop-item:hover: background color-mix(in srgb, var(--gz-secondary) 35%,
 * transparent)), on the row's own corners (.gz-dt__pop-item: border-radius var(--gz-radius-sm)); w, h in design px.
 */
export function paintPopItemHover(ctx: CanvasRenderingContext2D, k: number, width: number, height: number, radius: number, background: string, read: CssRead): void {
  const tint = cssColor(background, read);
  if (!tint) return;
  roundedPath(ctx, width * k, height * k, radius * k);
  ctx.fillStyle = cssColorString(tint);
  ctx.fill();
}

/** What an empty or error state stands in (.gz-dt__state): the dashed thin border of the rule, rounded --gz-radius-md, over nothing. */
export function paintStateBox(ctx: CanvasRenderingContext2D, k: number, width: number, height: number, radius: number, border: string, read: CssRead): void {
  const line = cssColor(border, read);
  if (!line) return;
  const wide = Math.max(1, Math.min(2 * k, (width * k) / 2, (height * k) / 2));
  roundedPath(ctx, width * k - wide, height * k - wide, Math.max(0, radius * k - wide / 2), wide / 2, wide / 2);
  ctx.lineWidth = wide;
  ctx.strokeStyle = cssColorString(line);
  ctx.setLineDash([DASHED.dash * wide, DASHED.gap * wide]);
  ctx.stroke();
  ctx.setLineDash([]);
}

/** A rounded rectangle's path, at \`at\` in from the top-left corner when the stroke runs inside it. */
function roundedPath(ctx: CanvasRenderingContext2D, width: number, height: number, radius: number, at = 0, down = 0): void {
  const w = Math.max(0, width);
  const h = Math.max(0, height);
  const r = Math.max(0, Math.min(radius, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(at + r, at + down);
  ctx.arcTo(at + w, at + down, at + w, at + down + h, r);
  ctx.arcTo(at + w, at + down + h, at, at + down + h, r);
  ctx.arcTo(at, at + down + h, at, at + down, r);
  ctx.arcTo(at, at + down, at + w, at + down, r);
  ctx.closePath();
}
`;export{e as default};