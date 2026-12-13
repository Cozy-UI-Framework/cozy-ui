var e=`// Gradients and backgrounds painted from their own words. css.ts reads what a rule writes (cssGradient,
// cssBackground: a colour, a custom property, color-mix(), where a stop stands in % or px); this fills it into a
// box the way the browser does, on a canvas at \`k\` canvas px to a design px: a linear gradient along its line, a
// radial one as a circle or an ellipse about its centre, a conic one round its centre, each repeating when its
// rule says so, and a background layer by layer, the last of the rule first, so the first lies on top.
import { cssBackground, cssGradient, type CssGradient, type CssLayer, type CssPlace, type CssRead, type CssStop } from "./css";
import { createCanvas } from "./paint";
import { premultipliedStops } from "./shadows";

/** A box in canvas px. */
export type PaintBox = { x: number; y: number; w: number; h: number };

/** A stop placed on the run of its gradient, as a share of the way from where the run starts to where it ends. */
type Placed = { at: number; color: string };

type Paint = { addColorStop(at: number, color: string): void };

/** How a repeating gradient is run over what it has to cover: whole rounds from \`start\`, each \`period\` long. */
type Rounds = { start: number; period: number; count: number };

/** More stops than this, a repeating gradient is not laid out round by round: it is filled with its first colour. */
const MOST_STOPS = 20000;

/** Where a place written in a rule stands along a gradient: so many px, a share of its length, or so far round a turn. */
function along(place: CssPlace, k: number, length: number): number {
  return place.px * k + (place.percent / 100) * length + (place.deg / 360) * length;
}

/**
 * The stops of a gradient from its start, in canvas px: one the rule leaves unplaced is 0 at the start and the
 * whole length at the end, and one between two placed ones is spread between them, as CSS places them. One that
 * would come before the one before it is held there.
 */
function placed(stops: CssStop[], k: number, length: number): number[] {
  const at = stops.map((stop) => (stop.at ? along(stop.at, k, length) : Number.NaN));
  if (at.length === 0) return at;
  if (Number.isNaN(at[0])) at[0] = 0;
  if (Number.isNaN(at[at.length - 1])) at[at.length - 1] = length;
  for (let i = 1; i < at.length; ) {
    if (!Number.isNaN(at[i])) {
      i++;
      continue;
    }
    let j = i;
    while (Number.isNaN(at[j])) j++;
    for (let s = i; s < j; s++) at[s] = at[i - 1] + ((at[j] - at[i - 1]) * (s - i + 1)) / (j - i + 1);
    i = j + 1;
  }
  for (let i = 1; i < at.length; i++) if (at[i] < at[i - 1]) at[i] = at[i - 1];
  return at;
}

/**
 * A round of a repeating gradient runs from where its first stop stands to where its last one does. The first
 * round starts where the gradient does, or whole rounds before it when its first stop stands past the start;
 * enough rounds are laid to cover \`length\`. None when the stops give a round no length.
 */
function roundsOf(first: number, last: number, length: number): Rounds | null {
  const period = last - first;
  if (!(period > 0) || !(length > 0)) return null;
  const start = first - Math.ceil(Math.max(0, first) / period) * period;
  return { start, period, count: Math.ceil((length - start) / period) };
}

/** The stops as the canvas takes them over a run that starts at \`from\` and is \`span\` long, round after round where the gradient repeats. */
function over(stops: CssStop[], at: number[], from: number, span: number, rounds: Rounds | null): Placed[] {
  const out: Placed[] = [];
  for (let round = 0; round < (rounds?.count ?? 1); round++) {
    for (let i = 0; i < stops.length; i++) out.push({ at: (at[i] + round * (rounds?.period ?? 0) - from) / span, color: stops[i].color });
  }
  return out;
}

/** Hands the stops to a canvas gradient, each held inside its run; a run that fades is premultiplied where it must be. */
function put(paint: Paint, stops: Placed[]): void {
  for (const stop of premultipliedStops(stops)) paint.addColorStop(Math.max(0, Math.min(1, stop.at)), stop.color);
}

/** A linear gradient along its line through the middle of \`box\`, at \`angle\` degrees clockwise from straight up. */
function paintLinear(ctx: CanvasRenderingContext2D, stops: CssStop[], angle: number, repeating: boolean, box: PaintBox, k: number): void {
  const rad = (angle * Math.PI) / 180;
  const dx = Math.sin(rad);
  const dy = -Math.cos(rad);
  // The line runs through the centre of the box and is as long as the box is wide along it and as tall: CSS's own length.
  const length = Math.abs(box.w * dx) + Math.abs(box.h * dy);
  if (!(length > 0)) return;
  const at = placed(stops, k, length);
  const run = repeating ? roundsOf(at[0], at[at.length - 1], length) : null;
  if (run && run.count * stops.length > MOST_STOPS) {
    ctx.fillStyle = stops[0].color;
    ctx.fillRect(box.x, box.y, box.w, box.h);
    return;
  }
  const from = run?.start ?? 0;
  const span = run ? run.count * run.period : length;
  const ox = box.x + box.w / 2 - (dx * length) / 2;
  const oy = box.y + box.h / 2 - (dy * length) / 2;
  const paint = ctx.createLinearGradient(ox + dx * from, oy + dy * from, ox + dx * (from + span), oy + dy * (from + span));
  put(paint, over(stops, at, from, span, run));
  ctx.fillStyle = paint;
  ctx.fillRect(box.x, box.y, box.w, box.h);
}

/** A radial gradient about its centre in \`box\`: a circle, or an ellipse as wide and as tall as its radii say; to the farthest corner when the rule says neither. */
function paintRadial(ctx: CanvasRenderingContext2D, gradient: CssGradient, box: PaintBox, k: number): void {
  const { stops } = gradient;
  const cx = box.x + along(gradient.at[0], k, box.w);
  const cy = box.y + along(gradient.at[1], k, box.h);
  const cornerX = Math.max(Math.abs(cx - box.x), Math.abs(box.x + box.w - cx));
  const cornerY = Math.max(Math.abs(cy - box.y), Math.abs(box.y + box.h - cy));
  let across: number;
  let tall: number;
  if (gradient.radii) {
    across = along(gradient.radii[0], k, box.w);
    tall = along(gradient.radii[1], k, box.h);
  } else if (gradient.circle) {
    across = tall = Math.hypot(cornerX, cornerY);
  } else {
    // An ellipse to the farthest corner has the proportions of the box.
    across = cornerX * Math.SQRT2;
    tall = cornerY * Math.SQRT2;
  }
  if (!(across > 0) || !(tall > 0)) return;
  // The gradient ray runs to the right and is as long as the shape is wide; a share of the way out is a share of it.
  const at = placed(stops, k, across);
  const reach = Math.hypot(cornerX / across, cornerY / tall) * across;
  const run = gradient.repeating ? roundsOf(at[0], at[at.length - 1], reach) : null;
  if (run && run.count * stops.length > MOST_STOPS) {
    ctx.fillStyle = stops[0].color;
    ctx.fillRect(box.x, box.y, box.w, box.h);
    return;
  }
  const from = run?.start ?? 0;
  const span = run ? run.count * run.period : across;
  const paint = ctx.createRadialGradient(cx, cy, 0, cx, cy, span);
  put(paint, over(stops, at, from, span, run));
  ctx.save();
  // A canvas radial gradient is a circle: an ellipse is a circle, drawn with the box stretched back to how tall the ellipse is.
  ctx.translate(cx, cy);
  ctx.scale(1, tall / across);
  ctx.translate(-cx, -cy);
  ctx.fillStyle = paint;
  ctx.fillRect(box.x, cy + (box.y - cy) * (across / tall), box.w, box.h * (across / tall));
  ctx.restore();
}

/** The channels and the alpha of an rgba() colour. */
function rgba(color: string): number[] {
  // What cssColorString writes: a solid colour in hex, and any other as rgba().
  const hex = color.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (hex) {
    const raw = hex[1].length === 3 ? [...hex[1]].map((c) => c + c).join("") : hex[1];
    return [0, 2, 4].map((i) => parseInt(raw.slice(i, i + 2), 16)).concat(1);
  }
  const numbers = color.match(/[\\d.]+/g)?.map(Number) ?? [];
  return numbers.length >= 4 ? numbers.slice(0, 4) : [numbers[0] ?? 0, numbers[1] ?? 0, numbers[2] ?? 0, 1];
}

/** The colour of a gradient at \`place\` between its stops (in their own units), blended premultiplied as CSS blends them. */
function colourAt(stops: Placed[], place: number): string {
  const first = stops[0];
  const last = stops[stops.length - 1];
  if (!first) return "rgba(0, 0, 0, 0)";
  let i = 0;
  while (i + 2 < stops.length && stops[i + 1].at < place) i++;
  const a = rgba(stops[i].color);
  const b = rgba((stops[i + 1] ?? last).color);
  const width = (stops[i + 1]?.at ?? stops[i].at) - stops[i].at;
  const share = width > 0 ? Math.max(0, Math.min(1, (place - stops[i].at) / width)) : 0;
  const alpha = a[3] + (b[3] - a[3]) * share;
  if (alpha === 0) return "rgba(0, 0, 0, 0)";
  return \`rgba(\${[0, 1, 2].map((c) => Math.round((a[c] * a[3] + (b[c] * b[3] - a[c] * a[3]) * share) / alpha)).join(", ")}, \${Number(alpha.toFixed(4))})\`;
}

/** A conic gradient turning clockwise from straight up (from \`from\` degrees) about its centre in \`box\`. */
function paintConic(ctx: CanvasRenderingContext2D, gradient: CssGradient, box: PaintBox, k: number): void {
  const { stops } = gradient;
  const cx = box.x + along(gradient.at[0], k, box.w);
  const cy = box.y + along(gradient.at[1], k, box.h);
  // A conic gradient is one turn, and its stops stand in degrees round it.
  const at = placed(stops, 0, 360);
  const run = gradient.repeating ? roundsOf(at[0], at[at.length - 1], 360) : null;
  const from = run?.start ?? at[0];
  const span = run ? run.count * run.period : 360 - from;
  const listed = over(stops, at, from, span, run);
  const make = (ctx as unknown as { createConicGradient?: (startAngle: number, x: number, y: number) => Paint }).createConicGradient;
  if (typeof make === "function") {
    // CSS counts from straight up, clockwise; a canvas conic gradient from straight to the right.
    const paint = make.call(ctx, (gradient.from * Math.PI) / 180 - Math.PI / 2, cx, cy);
    put(paint, listed);
    ctx.fillStyle = paint;
    ctx.fillRect(box.x, box.y, box.w, box.h);
    return;
  }
  // Without a conic gradient of its own, the canvas is filled a thin slice at a time, to the corners of the box.
  const degrees = listed.map((stop) => ({ at: stop.at * span, color: stop.color }));
  const steps = 720;
  const corner = Math.hypot(box.w, box.h);
  const angle = (deg: number) => (((from + deg + gradient.from) * Math.PI) / 180) - Math.PI / 2;
  for (let i = 0; i < steps; i++) {
    const a = angle((i / steps) * span);
    const b = angle(((i + 1) / steps) * span) + 0.01;
    ctx.fillStyle = colourAt(degrees, ((i + 0.5) / steps) * span);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * corner, cy + Math.sin(a) * corner);
    ctx.lineTo(cx + Math.cos(b) * corner, cy + Math.sin(b) * corner);
    ctx.closePath();
    ctx.fill();
  }
}

/** Fills \`box\` with a gradient of the kit, at \`k\` canvas px to a design px. */
function fillGradient(ctx: CanvasRenderingContext2D, gradient: CssGradient, box: PaintBox, k: number): void {
  if (!(box.w > 0) || !(box.h > 0)) return;
  if (gradient.shape === "linear") paintLinear(ctx, gradient.stops, gradient.angle, gradient.repeating, box, k);
  else if (gradient.shape === "radial") paintRadial(ctx, gradient, box, k);
  else paintConic(ctx, gradient, box, k);
}

/**
 * Fills \`box\` with a gradient as its rule writes it ("linear-gradient(180deg, var(--gz-surface-top) 0%, …)"), at
 * \`k\` canvas px to a design px. A text that is not one gradient but reads as a background is painted as
 * paintBackground paints it: a rule's \`background\` is a gradient under one material and a plain colour under the
 * other, or layers of both, and a page must not go blank for it. Throws where the text cannot be read at all,
 * as paintBackground does.
 */
export function paintGradient(ctx: CanvasRenderingContext2D, text: string, read: CssRead, box: PaintBox, k = 1): void {
  if (!(box.w > 0) || !(box.h > 0)) return;
  const gradient = cssGradient(text, read);
  if (gradient) fillGradient(ctx, gradient, box, k);
  else if (cssBackground(text, read)) paintBackground(ctx, text, read, box, k);
  else throw new Error(\`Goozz Spatial: "\${text}" cannot be read as a gradient\`);
}

/** Where one layer of a background stands and how large it is, in canvas px: what its rule says, in the box it is painted in. */
function layerBox(layer: CssLayer, box: PaintBox, k: number): PaintBox {
  const w = layer.size ? along(layer.size[0], k, box.w) : box.w;
  const h = layer.size ? along(layer.size[1], k, box.h) : box.h;
  // A share of the way across is a share of the room the image leaves (50% is the middle of it); px are from the edge.
  const x = box.x + (layer.at ? along(layer.at[0], k, box.w - w) : 0);
  const y = box.y + (layer.at ? along(layer.at[1], k, box.h - h) : 0);
  return { x, y, w, h };
}

/** An image smaller than the box it is painted in, where its layer repeats: painted once apart and tiled over the box. */
function tiled(ctx: CanvasRenderingContext2D, gradient: CssGradient, tile: PaintBox, box: PaintBox, k: number): boolean {
  const made = createCanvas(Math.max(1, Math.round(tile.w)), Math.max(1, Math.round(tile.h)));
  if (!made) return false;
  fillGradient(made.ctx, gradient, { x: 0, y: 0, w: made.canvas.width, h: made.canvas.height }, (k * made.canvas.width) / tile.w);
  const pattern = ctx.createPattern(made.canvas, "repeat");
  if (!pattern) return false;
  ctx.save();
  ctx.beginPath();
  ctx.rect(box.x, box.y, box.w, box.h);
  ctx.clip();
  ctx.translate(tile.x, tile.y);
  ctx.fillStyle = pattern;
  ctx.fillRect(box.x - tile.x, box.y - tile.y, box.w, box.h);
  ctx.restore();
  return true;
}

/** One layer of a background painted into \`box\`: a colour, or a gradient where its rule puts it. */
function paintLayer(ctx: CanvasRenderingContext2D, layer: CssLayer, box: PaintBox, k: number): void {
  if (!layer.gradient) {
    if (layer.color) {
      ctx.fillStyle = layer.color;
      ctx.fillRect(box.x, box.y, box.w, box.h);
    }
    return;
  }
  const tile = layerBox(layer, box, k);
  if (!(tile.w > 0) || !(tile.h > 0)) return;
  if (layer.repeat && (tile.w < box.w - 1e-6 || tile.h < box.h - 1e-6) && tiled(ctx, layer.gradient, tile, box, k)) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(box.x, box.y, box.w, box.h);
  ctx.clip();
  fillGradient(ctx, layer.gradient, tile, k);
  ctx.restore();
}

/**
 * Fills \`box\` with the background of a rule, as the rule writes it: its layers from the last to the first, so
 * the first lies on top, as CSS paints them. Throws where the text cannot be read (a custom property nothing
 * defines, a colour the kit's painters do not take): nothing is left out in silence.
 */
export function paintBackground(ctx: CanvasRenderingContext2D, background: string, read: CssRead, box: PaintBox, k = 1): void {
  if (!(box.w > 0) || !(box.h > 0)) return;
  const layers = cssBackground(background, read);
  if (!layers) throw new Error(\`Goozz Spatial: "\${background}" cannot be read as a background\`);
  for (const layer of [...layers].reverse()) paintLayer(ctx, layer, box, k);
}
`;export{e as default};