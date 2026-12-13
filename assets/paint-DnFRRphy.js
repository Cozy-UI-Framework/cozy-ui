var e=`// Canvas painting for Goozz Spatial faces: the kit's gradients and inset shadows, glyphs and text. Dependency-free
// (a canvas is asked for when something is painted, three and react are never imported): the PR workflow runs the
// tests without node_modules. A canvas becomes a texture in texture.ts, and a web font is waited for in fonts.ts.
import { fontShorthand, lineHeightPx, wrapLines, type SpatialTextStyle } from "./text-style";
import { colorWithAlpha } from "./material";
import { PROGRESS } from "./progress-state";
import { pathRoundedRect, traceDisc, traceRoundedRect } from "./geometry";
import { parseLinearGradient, type GradientStop } from "./units";
import { parseInsetShadows, paintInsetShadows, premultipliedStops, type BoxShadow } from "./shadows";

/** Rounded rectangle path with circular corners. */
export function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

/** An offscreen canvas, or null where there is no 2D context (SSR, headless). */
export function createCanvas(width: number, height: number): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const ctx = canvas.getContext("2d");
  return ctx ? { canvas, ctx } : null;
}

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/**
 * A canvas gradient for a CSS linear-gradient() over \`box\`. The angle is the CSS one: 180deg runs top to
 * bottom, 90deg left to right. Returns null for a box with no extent along the gradient line. The stops are
 * handed over the way CSS interpolates them (premultipliedStops), not the way a canvas would read them.
 */
export function canvasGradient(
  ctx: CanvasRenderingContext2D,
  stops: readonly { at: number; color: string }[],
  angle: number,
  box: { x: number; y: number; w: number; h: number },
): CanvasGradient | null {
  const rad = (angle * Math.PI) / 180;
  const dx = Math.sin(rad);
  const dy = -Math.cos(rad);
  const length = Math.abs(box.w * dx) + Math.abs(box.h * dy);
  if (!(length > 0)) return null;
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h / 2;
  const gradient = ctx.createLinearGradient(cx - (dx * length) / 2, cy - (dy * length) / 2, cx + (dx * length) / 2, cy + (dy * length) / 2);
  for (const stop of premultipliedStops(stops)) gradient.addColorStop(clamp01(stop.at), stop.color);
  return gradient;
}

/**
 * Fills \`box\` with a CSS repeating-linear-gradient(), the way the kit writes one for a stripe or a hatch:
 * \`stops\` is one round of it, each a colour and where it stands from the start of the round in px
 * (.gz-progress__fill: transparent 0 8px, rgb(255 255 255 / 0.18) 8px 16px), and the round comes round every
 * so many px as its last stop stands at. As in CSS, the first round starts where the gradient line of \`box\`
 * starts and the rounds run on from there, both ways. A colour that holds from one stop to the next is written
 * as two stops (transparent at 0 and at 8), which is what the double position of the shorthand means.
 */
export function paintRepeatingGradient(
  ctx: CanvasRenderingContext2D,
  stops: readonly { at: number; color: string }[],
  angle: number,
  box: { x: number; y: number; w: number; h: number },
) {
  const period = stops[stops.length - 1]?.at ?? 0;
  if (stops.length < 2 || !(period > 0)) return false;
  const rad = (angle * Math.PI) / 180;
  const dx = Math.sin(rad);
  const dy = -Math.cos(rad);
  const length = Math.abs(box.w * dx) + Math.abs(box.h * dy);
  if (!(length > 0)) return false;
  // The line runs one round past the box on each side, so every stop stands where it does in CSS and none is
  // clipped to an end of the line.
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h / 2;
  const reach = length + 2 * period;
  const gradient = ctx.createLinearGradient(cx - (dx * reach) / 2, cy - (dy * reach) / 2, cx + (dx * reach) / 2, cy + (dy * reach) / 2);
  const rounds: GradientStop[] = [];
  for (let base = -period; base < length + period; base += period) {
    for (const stop of stops) rounds.push({ at: (base + stop.at + period) / reach, color: stop.color });
  }
  for (const stop of premultipliedStops(rounds)) gradient.addColorStop(clamp01(stop.at), stop.color);
  ctx.fillStyle = gradient;
  ctx.fillRect(box.x, box.y, box.w, box.h);
  return true;
}

/**
 * Strokes an arc of \`radius\` about (\`cx\`, \`cy\`), from \`fromDeg\` round to \`toDeg\`, clockwise, with 0 at the top:
 * the ring of a knob (.gz-knob__track, .gz-knob__arc: 7 wide, its ends round), the run of a gauge.
 */
export function paintArc(ctx: CanvasRenderingContext2D, cx: number, cy: number, radius: number, fromDeg: number, toDeg: number, width: number, color: string, cap: CanvasLineCap = "round") {
  if (!(toDeg > fromDeg)) return false;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, ((fromDeg - 90) * Math.PI) / 180, ((toDeg - 90) * Math.PI) / 180, false);
  ctx.lineWidth = width;
  ctx.lineCap = cap;
  ctx.strokeStyle = color;
  ctx.stroke();
  return true;
}

/** Strokes the line from one point to another: a tick of a dial (.gz-knob__tick: 2 wide, its ends round), a divider. */
export function paintSegment(ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, width: number, color: string, cap: CanvasLineCap = "round") {
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.lineWidth = width;
  ctx.lineCap = cap;
  ctx.strokeStyle = color;
  ctx.stroke();
}

/** How a line is stroked: its ends and its corners round unless said otherwise, and solid unless dashed. */
export type StrokeStyle = { cap?: CanvasLineCap; join?: CanvasLineJoin; dash?: readonly [length: number, gap: number] };

/**
 * Strokes a path through \`points\`: the line of a chart, the route on a map. A line of fewer than two points
 * draws nothing.
 */
export function paintPolyline(ctx: CanvasRenderingContext2D, points: readonly { x: number; y: number }[], width: number, color: string, { cap = "round", join = "round", dash }: StrokeStyle = {}) {
  if (points.length < 2) return false;
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (const point of points.slice(1)) ctx.lineTo(point.x, point.y);
  ctx.lineWidth = width;
  ctx.lineCap = cap;
  ctx.lineJoin = join;
  ctx.strokeStyle = color;
  ctx.setLineDash(dash ? [...dash] : []);
  ctx.stroke();
  ctx.setLineDash([]);
  return true;
}

/** Fills the current path with a --gz-shadow-* style gradient token. */
export function fillGradientToken(ctx: CanvasRenderingContext2D, token: string | null | undefined, box: { x: number; y: number; w: number; h: number }) {
  const gradient = parseLinearGradient(token);
  if (!gradient) return false;
  const fill = canvasGradient(ctx, gradient.stops, gradient.angle, box);
  if (!fill) return false;
  ctx.fillStyle = fill;
  ctx.fill();
  return true;
}

export { INSET_BLUR_START, GLASS_INSET, glassInset, parseInsetShadows, paintInsetShadows, plasticRecipe, premultipliedStops, type InsetShadow, type PlasticInset, type PlasticRecipe } from "./shadows";

/** One inset box shadow of the kit, in design px: as CSS box-shadow writes it. */
export type InsetFrame = { x: number; y: number; spread: number; color: string; alpha: number };

/**
 * An inset box shadow that has no blur, the way the browser draws it: everything of the face its own shape
 * leaves when shrunk by \`spread\` and moved by the offset (x, y; y down, as in CSS). The kit's frames are of
 * this kind: .gz-dialog and .gz-sheet carry \`inset 0 0 0 4px var(--gz-outline-soft)\` and a light and a shade
 * band under their top and bottom edges. \`box\` and \`radius\` are canvas px; the shadow is design px at \`scale\`.
 */
export function paintInsetFrame(
  ctx: CanvasRenderingContext2D,
  box: { x: number; y: number; w: number; h: number },
  radius: number,
  shadow: InsetFrame,
  scale: number,
) {
  const { x, y, w, h } = box;
  const inset = shadow.spread * scale;
  ctx.save();
  traceRoundedRect(ctx, x, y, w, h, radius);
  ctx.clip();
  traceRoundedRect(ctx, x, y, w, h, radius);
  // The hole: the same shape shrunk and moved. Its corners are rounder by what was taken off each side.
  pathRoundedRect(ctx, x + inset + shadow.x * scale, y + inset + shadow.y * scale, w - 2 * inset, h - 2 * inset, Math.max(0, radius - inset));
  ctx.fillStyle = colorWithAlpha(shadow.color, shadow.alpha);
  ctx.fill("evenodd");
  ctx.restore();
}

/* ------------------------------------------------------------------ text */

/** .gz-status__lamp: the catchlight runs out to 18% of its gradient and the lamp colour starts at 55%; its glow is 8px at 65% of the lamp. */
const LAMP = { highlight: 0.18, lit: 0.55, glow: 8, glowAlpha: 0.65 } as const;

/**
 * The jewel lamp of a status (.gz-status__lamp), \`size\` design px wide at (x, y) design px: its glow first
 * (box-shadow 0 0 8px), then radial-gradient(circle at 35% 30%, #fff 0 18%, var(--lamp) 55%), then its ring.
 */
export function paintLamp(
  ctx: CanvasRenderingContext2D,
  k: number,
  centre: { x: number; y: number },
  size: number,
  lamp: string,
  ring: { width: number; colour: string },
) {
  const r = (size / 2) * k;
  const cx = centre.x * k;
  const cy = centre.y * k;
  const glow = ctx.createRadialGradient(cx, cy, r, cx, cy, r + LAMP.glow * k);
  glow.addColorStop(0, colorWithAlpha(lamp, LAMP.glowAlpha));
  glow.addColorStop(1, colorWithAlpha(lamp, 0));
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, r + LAMP.glow * k, 0, Math.PI * 2);
  ctx.fill();

  // The gradient starts at 35% 30% of the lamp box and ends at its farthest corner: 1.3r across, 1.4r down.
  const gx = cx - 0.3 * r;
  const gy = cy - 0.4 * r;
  const jewel = ctx.createRadialGradient(gx, gy, 0, gx, gy, Math.hypot(1.3 * r, 1.4 * r));
  jewel.addColorStop(0, "#ffffff");
  jewel.addColorStop(LAMP.highlight, "#ffffff");
  jewel.addColorStop(LAMP.lit, lamp);
  ctx.fillStyle = jewel;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.lineWidth = ring.width * k;
  ctx.strokeStyle = ring.colour;
  ctx.stroke();
}

/* ------------------------------------------------------------------ round pieces and shades */

/**
 * A round piece of the kit as its radial gradient (.gz-switch__thumb, .gz-slider__thumb, .gz-radio__dot):
 * a circle \`radius\` canvas px wide centred at (x, y) canvas px, the light at \`jewel.at\` of the piece and the
 * gradient running to its farthest corner, as \`radial-gradient(circle at x% y%, …)\` does. \`adjust\` is the
 * surface's feedback filter.
 */
export function paintJewel(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  jewel: { at: { x: number; y: number }; stops: { at: number; color: string }[] },
  adjust: (color: string) => string,
) {
  const cx = x + (jewel.at.x - 0.5) * 2 * radius;
  const cy = y + (jewel.at.y - 0.5) * 2 * radius;
  const reach = Math.max(...[x - radius, x + radius].flatMap((cornerX) => [y - radius, y + radius].map((cornerY) => Math.hypot(cornerX - cx, cornerY - cy))));
  const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, reach);
  for (const stop of premultipliedStops(jewel.stops)) gradient.addColorStop(clamp01(stop.at), adjust(stop.color));
  ctx.fillStyle = gradient;
  traceDisc(ctx, x, y, radius);
  ctx.fill();
}

/** Fills \`box\`, in canvas px, with one of the kit's shades over whatever is already there. */
export function paintShade(ctx: CanvasRenderingContext2D, shade: { stops: readonly { at: number; color: string }[]; angle: number }, box: { x: number; y: number; w: number; h: number }) {
  const gradient = canvasGradient(ctx, shade.stops, shade.angle, box);
  if (!gradient) return;
  ctx.fillStyle = gradient;
  ctx.fillRect(box.x, box.y, box.w, box.h);
}

/** glass.css, .gz-slider__range and .gz-progress__fill: an inner light 1px down from the top edge of a filled run, 60% white. */
export const GLASS_RUN_LIGHT = "inset 0 1px 0 rgb(255 255 255 / 0.6)";

/**
 * An inset box shadow of a rule, painted inside a piece \`box\` canvas px whose corners are \`radius\` round, as a
 * 2D inset shadow is clipped to the piece (GLASS_RUN_LIGHT: the light along the top of a filled run under glass).
 */
export function paintInsetLight(ctx: CanvasRenderingContext2D, box: { x: number; y: number; w: number; h: number }, radius: number, shadow: string) {
  // Clipped to the piece by paintInsetShadows itself, as every inset shadow is to its box.
  paintInsetShadows(ctx, parseInsetShadows(shadow), box, 1, radius);
}

/**
 * .gz-slider__range: the filled run of a slider track, from the track's left inner edge as far as the thumb.
 * The track clips what it holds inside its border (overflow: hidden), so the run is painted last, over the well
 * and inside the outline: \`box\` is the whole track face in canvas px, \`inset\` its border, \`radius\` its corner,
 * \`width\` the run, \`colour\` --gz-reward (or --gz-danger on its own when the slider is invalid). \`light\` is the
 * inner light glass.css gives the run (GLASS_RUN_LIGHT), and nothing in plastic.
 */
export function paintSliderRange(
  ctx: CanvasRenderingContext2D,
  box: { x: number; y: number; w: number; h: number },
  inset: number,
  radius: number,
  width: number,
  colour: string,
  shade: { stops: readonly { at: number; color: string }[]; angle: number } | null,
  light?: string | null,
) {
  if (!(width > 0) || !(box.w > 2 * inset) || !(box.h > 2 * inset)) return;
  ctx.save();
  traceRoundedRect(ctx, box.x + inset, box.y + inset, box.w - 2 * inset, box.h - 2 * inset, Math.max(0, radius - inset));
  ctx.clip();
  ctx.beginPath();
  ctx.rect(box.x, box.y, inset + width, box.h);
  ctx.clip();
  ctx.fillStyle = colour;
  ctx.fillRect(box.x, box.y, box.w, box.h);
  if (shade) paintShade(ctx, shade, box);
  ctx.restore();
  if (light) paintInsetLight(ctx, { x: box.x + inset, y: box.y + inset, w: width, h: box.h - 2 * inset }, Math.max(0, radius - inset), light);
}

/**
 * One tile of the stripes of .gz-progress__fill (repeating-linear-gradient(-45deg, transparent 0 8px, rgb(255 255 255
 * / 0.18) 8px 16px)), 22.63px square in design px at \`k\` canvas px to a design px: what a SpatialFlow tiles over the
 * fill and slides (gz-stripes). Clear where the stripe is clear, so the fill's colour and its gloss show through.
 */
export function paintProgressStripes(ctx: CanvasRenderingContext2D, k: number) {
  const { clear, band, alpha, angle, tile } = PROGRESS.stripe;
  const side = tile * k;
  const none = colorWithAlpha("#ffffff", 0);
  const white = colorWithAlpha("#ffffff", alpha);
  paintRepeatingGradient(ctx, [{ at: 0, color: none }, { at: clear * k, color: none }, { at: clear * k, color: white }, { at: (clear + band) * k, color: white }], angle, { x: 0, y: 0, w: side, h: side });
}

/**
 * What shows of the box-shadow a pill throws straight to its right (.gz-progress__fill: box-shadow: 2px 0 0
 * var(--gz-outline), read by cssOuterShadows): the pill moved by the shadow's offset, less the pill itself, which
 * is the band as deep as the offset along its straight part and the crescent its rounded right end uncovers.
 * \`box\` is the canvas, whose right edge is the offset past the pill's and whose left edge is \`radius\` (the
 * pill's own, the half of its height) back from the pill's right edge. A shadow that is blurred, or thrown any
 * other way than straight to the right, is not drawn.
 */
export function paintProgressEdge(ctx: CanvasRenderingContext2D, box: { x: number; y: number; w: number; h: number }, radius: number, shadow: BoxShadow) {
  const edge = shadow.x;
  if (!(radius > 0) || !(edge > 0) || !(box.h > 0) || shadow.y !== 0 || shadow.blur !== 0 || shadow.spread !== 0) return;
  const across = box.y + box.h / 2;
  const cap = box.x + box.w - radius;
  // The moved pill: its straight part, and the half of its right end that lies past the centre of it.
  ctx.fillStyle = shadow.color;
  ctx.beginPath();
  ctx.rect(cap - edge, across - radius, edge, 2 * radius);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cap, across, radius, -Math.PI / 2, Math.PI / 2);
  ctx.closePath();
  ctx.fill();
  // Less the pill itself, standing where it does: what is left is its edge alone.
  ctx.globalCompositeOperation = "destination-out";
  ctx.beginPath();
  ctx.arc(cap - edge, across, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = "source-over";
}

/* ------------------------------------------------------------------ glyphs */

/** The kit's glyphs (components/ui/glyphs.tsx): a 24-unit box and a round stroke, no fill. */
export const GLYPH = { box: 24, stroke: 3.2 } as const;

/** One shape of a glyph, as the 2D <svg> holds it: a path in its own \`d\`, a circle, or a rectangle with round corners. */
export type GlyphShape = { path: string; width?: number } | { circle: readonly [number, number, number]; width?: number } | { rect: readonly [number, number, number, number]; radius?: number; width?: number };

export type Glyph = {
  /** The stroke's width in the 24-unit box: the <svg>'s own, where it says another than the kit's 3.2. */
  width: number;
  /** Its shapes in the order the 2D <svg> draws them; one that carries a \`width\` of its own is stroked that wide. */
  shapes: readonly GlyphShape[];
};

/**
 * Every glyph of the kit, in the order components/ui/glyphs.tsx defines them, each as that <svg> draws it: its
 * \`d\` strings exactly as written (the canvas reads them itself, through Path2D), its circles and its rounded
 * rectangles. tests/spatial-glyph.test.mjs holds them against that file.
 */
const GLYPH_TABLE = {
  /** CloseGlyph */
  close: { width: 3.2, shapes: [{ path: "M6.5 6.8 17.3 17.4M17.4 6.6 6.6 17.2" }] },
  /** CheckGlyph */
  check: { width: 3.2, shapes: [{ path: "M5 12.6 10 17.2 19.2 7" }] },
  /** PlusGlyph */
  plus: { width: 3.2, shapes: [{ path: "M12 5.5v13M5.5 12h13" }] },
  /** ChevronGlyph, pointing right */
  chevron: { width: 3.2, shapes: [{ path: "M9 5.5 15.5 12 9 18.5" }] },
  /** SearchGlyph */
  search: { width: 3.2, shapes: [{ circle: [10.5, 10.5, 5.5] }, { path: "m15 15 4.5 4.5" }] },
  /** RainGlyph: the kit's warning (cloud with rain) */
  rain: {
    width: 2.6,
    shapes: [
      { path: "M7 14.5h9.5a3.5 3.5 0 0 0 .3-7 5 5 0 0 0-9.6 1.2A2.9 2.9 0 0 0 7 14.5Z" },
      { path: "M9 18v1.5M13 18v1.5M17 18v1.5" },
    ],
  },
  /** RiceGlyph: a ripe rice ear, success and rewards */
  rice: {
    width: 2.4,
    shapes: [
      { path: "M6 20c3-3 4.5-7 4.5-12" },
      { path: "M10.5 8c1.8-.3 3-1.6 3.2-3.5-1.8.2-3 1.4-3.2 3.5ZM10 11.5c1.9 0 3.4-1 4-2.8-1.9 0-3.4 1-4 2.8ZM9 15c1.9.2 3.5-.6 4.3-2.3-1.9-.2-3.5.6-4.3 2.3Z" },
    ],
  },
  /** InfoGlyph */
  info: { width: 3.2, shapes: [{ circle: [12, 12, 8.5], width: 2.6 }, { path: "M12 11v5.5M12 7.6v.1" }] },
  /** SpinnerGlyph: three quarters of a ring, turned by gz-spin */
  spinner: { width: 3.2, shapes: [{ path: "M12 4a8 8 0 1 1-8 8" }] },
  /** ArrowUpGlyph */
  "arrow-up": { width: 3.2, shapes: [{ path: "M12 19V5.5M6 11l6-6 6 6" }] },
  /** DotsGlyph */
  dots: { width: 4, shapes: [{ path: "M6 12h.01M12 12h.01M18 12h.01" }] },
  /** OpenGlyph: an arrow up-right */
  open: { width: 3.2, shapes: [{ path: "M8 16 16.5 7.5M9.5 7h7.5v7.5" }] },
  /** RefreshGlyph */
  refresh: { width: 2.8, shapes: [{ path: "M19 12a7 7 0 1 1-2.1-5M19 4.5V9h-4.5" }] },
  /** ChevronsGlyph: two to the right */
  chevrons: { width: 3.2, shapes: [{ path: "M6.5 6 12.5 12l-6 6M12.5 6l6 6-6 6" }] },
  /** FilterGlyph */
  filter: { width: 2.6, shapes: [{ path: "M4.5 5.5h15l-5.8 7v5.3l-3.4 1.7v-7z" }] },
  /** ColumnsGlyph */
  columns: { width: 2.6, shapes: [{ rect: [4, 5, 16, 14], radius: 2.5 }, { path: "M9.5 5v14M14.5 5v14" }] },
  /** DropGlyph */
  drop: { width: 2.6, shapes: [{ path: "M12 4.5c3.2 4 5 6.8 5 9.2a5 5 0 0 1-10 0c0-2.4 1.8-5.2 5-9.2Z" }] },
  /** TrashGlyph */
  trash: { width: 2.6, shapes: [{ path: "M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12" }] },
} as const;

/** Every glyph of the kit, by the name its component wears less "Glyph" (CloseGlyph is "close", ArrowUpGlyph is "arrow-up"). */
export const GLYPHS: { readonly [Name in keyof typeof GLYPH_TABLE]: Glyph } = GLYPH_TABLE;

export type SpatialGlyphName = keyof typeof GLYPHS;

/**
 * Draws a kit glyph: a box \`size\` design px across centred on (x, y) design px, the glyph's 24 units in it, as
 * the 2D components place their <svg>, its stroke as wide as that <svg> makes it, round caps and joins, no fill,
 * turned by \`rotation\` degrees about its centre (the chevron of a select). \`k\` is canvas px per design px.
 */
export function paintGlyph(ctx: CanvasRenderingContext2D, k: number, glyph: SpatialGlyphName, x: number, y: number, size: number, colour: string, rotation = 0) {
  const { width, shapes } = GLYPHS[glyph];
  // Drawn in the glyph's own units from here on: one of the 24 units is \`size / 24\` design px.
  const unit = (size / GLYPH.box) * k;
  ctx.save();
  ctx.translate(x * k, y * k);
  if (rotation) ctx.rotate((rotation * Math.PI) / 180);
  ctx.scale(unit, unit);
  ctx.translate(-GLYPH.box / 2, -GLYPH.box / 2);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = colour;
  for (const shape of shapes) {
    // A stroke as wide as the <svg> makes it, in its units.
    ctx.lineWidth = shape.width ?? width;
    if ("path" in shape) ctx.stroke(new Path2D(shape.path));
    else if ("circle" in shape) {
      traceDisc(ctx, shape.circle[0], shape.circle[1], shape.circle[2]);
      ctx.stroke();
    } else {
      // pathRoundedRect adds to the path being built: one is begun for the rectangle alone.
      ctx.beginPath();
      pathRoundedRect(ctx, shape.rect[0], shape.rect[1], shape.rect[2], shape.rect[3], shape.radius ?? 0);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export type TextBlock = {
  lines: string[];
  /** Advance of the longest line, in design px. */
  width: number;
  /** All line boxes stacked, in design px. */
  height: number;
};

let measuring: CanvasRenderingContext2D | null | undefined;

const measuringContext = () => {
  if (measuring === undefined) measuring = createCanvas(1, 1)?.ctx ?? null;
  return measuring;
};

/** Width of \`text\` set in \`font\`, in the same unit as the font size. Falls back to an estimate without a canvas. */
export function measureCanvasText(font: string, text: string): number {
  const ctx = measuringContext();
  if (!ctx) return text.length * 0.6 * Number(font.match(/([\\d.]+)px/)?.[1] ?? 16);
  ctx.font = font;
  return ctx.measureText(text).width;
}

/**
 * Measures \`text\` at its own size. With a \`maxWidth\` in design px it wraps there; without, each paragraph is
 * one line. Nothing is ever squeezed: a line too wide for its box is scaled down in both directions alike
 * (layout.ts fitText), so the letterforms stay the ones the font drew.
 */
export function measureTextBlock(text: string, style: SpatialTextStyle, family: string, maxWidth?: number): TextBlock {
  const font = fontShorthand(style, family);
  const lines = maxWidth === undefined ? text.split("\\n") : wrapLines(text, (line) => measureCanvasText(font, line), maxWidth);
  const width = Math.max(0, ...lines.map((line) => measureCanvasText(font, line)));
  return { lines, width, height: lineHeightPx(style) * lines.length };
}

/** What a rule draws round and under its letters: the stroke of a -webkit-text-stroke, and the shadows of a text-shadow. */
export type TextDecor = { stroke?: { width: number; color: string } | null; shadows?: readonly BoxShadow[] | null };

/** How far in design px what is drawn round and under the letters reaches past their line boxes: half a stroke, and each shadow where it is thrown and how far it blurs. */
export function textDecorReach(decor: TextDecor): number {
  const stroke = (decor.stroke?.width ?? 0) / 2;
  const shadows = (decor.shadows ?? []).map((shadow) => Math.hypot(shadow.x, shadow.y) + shadow.blur);
  return Math.max(stroke, ...shadows);
}

/**
 * Casts the shadows of a block on a canvas of their own: a canvas takes one shadow at a time and draws what
 * casts it too, so the lines are filled under each shadow, and then wiped off (destination-out), which leaves
 * the shadows alone, whole under letters of any translucency, as CSS lays a text-shadow under its text.
 */
export function castTextShadows(ctx: CanvasRenderingContext2D, block: TextBlock, style: SpatialTextStyle, family: string, color: string, box: { x: number; y: number }, align: "left" | "center" | "right", scale: number, shadows: readonly BoxShadow[]) {
  ctx.font = fontShorthand({ ...style, size: style.size * scale }, family);
  ctx.textBaseline = "middle";
  ctx.textAlign = align;
  const anchor = align === "center" ? box.x + (block.width * scale) / 2 : align === "right" ? box.x + block.width * scale : box.x;
  const line = lineHeightPx(style) * scale;
  const fill = () => block.lines.forEach((text, i) => ctx.fillText(text, anchor, box.y + line * (i + 0.5)));
  for (const shadow of shadows) {
    ctx.save();
    ctx.shadowColor = colorWithAlpha(shadow.color, shadow.alpha);
    ctx.shadowOffsetX = shadow.x * scale;
    ctx.shadowOffsetY = shadow.y * scale;
    // A blur of the canvas and a blur of CSS are the same Gaussian: half the radius for its standard deviation.
    ctx.shadowBlur = shadow.blur * scale;
    ctx.fillStyle = color;
    fill();
    ctx.restore();
  }
  ctx.globalCompositeOperation = "destination-out";
  fill();
  ctx.globalCompositeOperation = "source-over";
}

/**
 * Draws a measured block, its first line box starting at (x, y) canvas px. \`scale\` is canvas px per design px.
 * Where \`decor\` has a stroke, each line is stroked first and filled over it, as paint-order: stroke fill draws
 * it: what shows of the stroke is its outer half. Where it has shadows, they are cast apart (castTextShadows)
 * and laid under the letters before the letters are filled.
 */
export function paintTextBlock(
  ctx: CanvasRenderingContext2D,
  block: TextBlock,
  style: SpatialTextStyle,
  family: string,
  color: string,
  box: { x: number; y: number },
  align: "left" | "center" | "right",
  scale: number,
  decor: TextDecor = {},
) {
  if (scale <= 0) return;
  ctx.font = fontShorthand({ ...style, size: style.size * scale }, family);
  ctx.textBaseline = "middle";
  ctx.textAlign = align;
  const line = lineHeightPx(style) * scale;
  const anchor = align === "center" ? box.x + (block.width * scale) / 2 : align === "right" ? box.x + block.width * scale : box.x;
  const stroke = decor.stroke ?? null;
  const shadows = decor.shadows ?? [];
  if (stroke && stroke.width > 0) {
    ctx.save();
    // Round joins: a mitered stroke would spike past the points of a letter.
    ctx.lineJoin = "round";
    ctx.strokeStyle = stroke.color;
    ctx.lineWidth = stroke.width * scale;
    block.lines.forEach((text, i) => ctx.strokeText(text, anchor, box.y + line * (i + 0.5)));
    ctx.restore();
  }
  if (shadows.length > 0) {
    const cast = createCanvas(ctx.canvas.width, ctx.canvas.height);
    if (cast) {
      castTextShadows(cast.ctx, block, style, family, color, box, align, scale, shadows);
      ctx.drawImage(cast.canvas, 0, 0);
    }
  }
  ctx.fillStyle = color;
  block.lines.forEach((text, i) => ctx.fillText(text, anchor, box.y + line * (i + 0.5)));
}

`;export{e as default};