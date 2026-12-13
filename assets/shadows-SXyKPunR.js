var e=`// The inset shadows of Goozz Spatial: how the kit's --gz-shadow-* tokens are read and painted, and which pieces
// wear which. A pure module (nothing imported but paths), so its numbers are tested under node: pnpm test.
import { traceRoundedRect } from "./geometry";
import type { SpatialSurfaceFinish, SpatialSurfaceRelief } from "./surface";
import type { SpatialSurfaceState } from "./material";
import type { GradientStop } from "./units";

/** [r, g, b] of a hex or rgb() colour; black for anything else. */
function rgbChannels(color: string): [number, number, number] {
  const hex = color.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (hex) {
    const raw = hex[1].length === 3 ? [...hex[1]].map((c) => c + c).join("") : hex[1];
    return [0, 2, 4].map((i) => parseInt(raw.slice(i, i + 2), 16)) as [number, number, number];
  }
  const rgb = color.match(/[\\d.]+/g)?.slice(0, 3).map(Number);
  return rgb?.length === 3 ? (rgb as [number, number, number]) : [0, 0, 0];
}

/**
 * A length as CSS box-shadow writes it: a number of px, or a bare zero ("inset 0 3px 0 …"), which is the way
 * the kit writes every offset that is nothing.
 */
const LENGTH = \`(0|-?[\\\\d.]+px)\`;

/** One entry of a box-shadow as CSS writes it. */
export type BoxShadow = { x: number; y: number; blur: number; spread: number; color: string; alpha: number };

/** An inset box shadow: one the rule of a piece puts inside it. */
export type InsetShadow = BoxShadow;

/**
 * Reads the entries of a box-shadow ("inset 0 2px 0 …, inset 0 6px 10px -4px …", or one --gz-shadow-* token) that
 * are inset, or those that are outside. A zero may come without its unit, as CSS lets it: the kit writes its x
 * offsets so. A spread is read when there is one (-4px in the rim's soft light), and nothing when there is not.
 * Entries whose colour is neither rgb() nor a hex (color-mix, a custom property) are skipped: there is nothing to fade.
 */
function readShadows(token: string | null | undefined, inset: boolean): BoxShadow[] {
  const out: BoxShadow[] = [];
  for (const part of splitTopLevel(token ?? "")) {
    const m = part.match(new RegExp(\`^(inset\\\\s+)?\${LENGTH}\\\\s+\${LENGTH}\\\\s+\${LENGTH}(?:\\\\s+\${LENGTH})?\\\\s+(rgba?\\\\([^)]*\\\\)|#[0-9a-f]{3,8})$\`, "i"));
    if (!m || Boolean(m[1]) !== inset) continue;
    // Four lengths may be written before the colour (x, y, blur, spread), or three.
    const color = m[6];
    const alpha = color.match(/\\/\\s*([\\d.]+)\\s*\\)|,\\s*([\\d.]+)\\s*\\)$/);
    const px = (length: string) => Number(length.replace("px", ""));
    out.push({ x: px(m[2]), y: px(m[3]), blur: px(m[4]), spread: m[5] ? px(m[5]) : 0, color, alpha: alpha ? Number(alpha[1] ?? alpha[2]) : 1 });
  }
  return out;
}

/** The inset entries of a box-shadow: read whole, so a shadow is never cut where a colour has a comma in it. */
export const parseInsetShadows = (token: string | null | undefined): InsetShadow[] => readShadows(token, true);

/** The entries of a box-shadow that fall outside the piece (.gz-input: 0 2px 0 color-mix(…) is one it names by a color-mix, and so is skipped). */
export const parseOuterShadows = (token: string | null | undefined): BoxShadow[] => readShadows(token, false);

const splitTopLevel = (text: string) => {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === "(") depth++;
    else if (ch === ")") depth--;
    else if (ch === "," && depth === 0) {
      parts.push(text.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(text.slice(start));
  return parts.map((p) => p.trim()).filter(Boolean);
};

/**
 * How much of its alpha a blurred inset shadow has where it starts, at the edge of the box, when it is drawn as a
 * ramp: what was measured at alpha 1 on the kit's own tokens (0.59 for the rim's 10px blur, 0.65 for the
 * bevel's 12px, 0.68 for the well's 14px). A context that blurs what it draws needs none of it.
 */
export const INSET_BLUR_START = 0.6;

/** A canvas context that blurs its drawing and rounds its rectangles: the two a blurred shadow is drawn exactly with. */
type Blurring = CanvasRenderingContext2D & { filter: string; roundRect: (x: number, y: number, w: number, h: number, radius?: number) => void };

const blurs = (ctx: CanvasRenderingContext2D): ctx is Blurring =>
  typeof (ctx as { filter?: unknown }).filter === "string" && typeof (ctx as { roundRect?: unknown }).roundRect === "function";

/**
 * An inset box shadow without blur, the way the browser draws one: the box's shape, less the same shape shrunk
 * by the spread and moved by the offset. With neither, that is a band as deep as the offset along the edge it
 * points to, and, because the two rounded corners there no longer lie one on the other, a crescent down each
 * side of the box that thins out where the corner's curve meets its straight edge (.gz-button's rim light,
 * 0 2px 0, is such a band with two crescents). paintInsetShadows keeps it inside the padding edge.
 */
function paintSolidInset(ctx: Blurring, shadow: InsetShadow, box: { x: number; y: number; w: number; h: number }, scale: number, radius: number) {
  const spread = shadow.spread * scale;
  const w = box.w - 2 * spread;
  const h = box.h - 2 * spread;
  ctx.fillStyle = \`rgba(\${rgbChannels(shadow.color).join(", ")}, \${shadow.alpha})\`;
  ctx.beginPath();
  ctx.roundRect(box.x, box.y, box.w, box.h, radius);
  if (w > 0 && h > 0) ctx.roundRect(box.x + spread + shadow.x * scale, box.y + spread + shadow.y * scale, w, h, Math.max(0, radius - spread));
  ctx.fill("evenodd");
}

/**
 * A blurred inset shadow the way the browser draws one: the box's shape, shrunk by the spread and moved by the
 * offset, is cut out of a field of the shadow's colour, and what is left is blurred. A box-shadow blur radius is
 * a Gaussian whose deviation is half of it, which is what a canvas blur of that half draws. paintInsetShadows
 * keeps the shade inside the padding edge; so it thins out at the corners, and runs a little way down the sides
 * of a shadow with a negative spread (the rim's soft light, the bevel's, the well's), as Chromium's does.
 */
function paintBlurredInset(ctx: Blurring, shadow: InsetShadow, box: { x: number; y: number; w: number; h: number }, scale: number, radius: number) {
  const k = scale;
  const spread = shadow.spread * k;
  const w = box.w - 2 * spread;
  const h = box.h - 2 * spread;
  if (!(w > 0) || !(h > 0)) return;
  // Room outside the box for the blur to thin out in: inside it the shade is at its full strength up to the edge.
  const reach = (shadow.blur + Math.abs(shadow.x) + Math.abs(shadow.y)) * k + 1;
  ctx.save();
  ctx.filter = \`blur(\${(shadow.blur / 2) * k}px)\`;
  ctx.fillStyle = \`rgba(\${rgbChannels(shadow.color).join(", ")}, \${shadow.alpha})\`;
  ctx.beginPath();
  ctx.rect(box.x - reach, box.y - reach, box.w + 2 * reach, box.h + 2 * reach);
  ctx.roundRect(box.x + spread + shadow.x * k, box.y + spread + shadow.y * k, w, h, Math.max(0, radius - spread));
  ctx.fill("evenodd");
  ctx.restore();
}

/**
 * Paints inset box shadows the way they read in 2D: a light or shade from the edge of \`box\`, whose corners are
 * \`radius\` round — both in canvas px. The box is the padding box: an inset shadow begins inside the border, and
 * is clipped there, as a browser clips one, by this function itself. The shape a shadow is made of runs past the
 * edge the offset points away from (the moved shape stands below a box whose shadow points down), and none of
 * that is shown: a band along the opposite edge is not the rule's. A shadow without blur is the box's own shape
 * less the same shape moved by the offset (paintSolidInset): a band along the edge the offset points to, and at
 * each rounded corner the crescent the moved curve uncovers. One with blur is the browser's own
 * (paintBlurredInset) where the context can blur; elsewhere a ramp from INSET_BLUR_START of its alpha to nothing
 * over offset + blur / 2, the depth Chromium's runs out in, and a shadow without blur a plain band as deep as
 * its offset.
 */
export function paintInsetShadows(
  ctx: CanvasRenderingContext2D,
  shadows: readonly InsetShadow[],
  box: { x: number; y: number; w: number; h: number },
  scale: number,
  radius = 0,
) {
  if (!shadows.length || box.w <= 0 || box.h <= 0) return;
  ctx.save();
  traceRoundedRect(ctx, box.x, box.y, box.w, box.h, radius);
  ctx.clip();
  for (const shadow of shadows) {
    if (shadow.y === 0 && shadow.x === 0) continue;
    if (!(shadow.blur > 0) && blurs(ctx)) {
      paintSolidInset(ctx, shadow, box, scale, Math.max(0, radius));
      continue;
    }
    if (shadow.y === 0) continue;
    const fromTop = shadow.y > 0;
    const blurred = shadow.blur > 0;
    if (blurred && blurs(ctx)) {
      paintBlurredInset(ctx, shadow, box, scale, radius);
      continue;
    }
    const depth = (Math.abs(shadow.y) + (blurred ? shadow.blur / 2 : 0)) * scale;
    const edge = fromTop ? box.y : box.y + box.h;
    const far = fromTop ? edge + depth : edge - depth;
    const gradient = ctx.createLinearGradient(0, edge, 0, far);
    const rgb = rgbChannels(shadow.color).join(", ");
    const start = shadow.alpha * (blurred ? INSET_BLUR_START : 1);
    gradient.addColorStop(0, \`rgba(\${rgb}, \${start})\`);
    gradient.addColorStop(1, \`rgba(\${rgb}, \${blurred ? 0 : start})\`);
    ctx.fillStyle = gradient;
    ctx.fillRect(box.x, Math.min(edge, far), box.w, Math.abs(far - edge));
  }
  ctx.restore();
}

/**
 * Paints the outside entries of a box shadow, the first on top, over a piece whose box is \`box\` (canvas px; the
 * corners \`radius\`, round or a whole circle): each is the piece's own shape, grown by its spread and moved by its
 * offset, blurred by half its blur radius where the context blurs. What the piece itself covers is the piece's to
 * hide: the caller draws it over the shadow.
 */
export function paintOuterShadows(
  ctx: CanvasRenderingContext2D,
  shadows: readonly BoxShadow[],
  box: { x: number; y: number; w: number; h: number },
  scale: number,
  radius = 0,
  shape: "rect" | "circle" = "rect",
) {
  for (const shadow of shadows) {
    const k = scale;
    const grow = shadow.spread * k;
    const x = box.x - grow + shadow.x * k;
    const y = box.y - grow + shadow.y * k;
    const w = box.w + 2 * grow;
    const h = box.h + 2 * grow;
    if (!(w > 0) || !(h > 0)) continue;
    ctx.save();
    // A box-shadow blur radius is a Gaussian of half that deviation, which is what a canvas blur of the half draws.
    if (shadow.blur > 0 && blurs(ctx)) ctx.filter = \`blur(\${(shadow.blur / 2) * k}px)\`;
    ctx.fillStyle = \`rgba(\${rgbChannels(shadow.color).join(", ")}, \${shadow.alpha})\`;
    ctx.beginPath();
    if (shape === "circle") ctx.arc(x + w / 2, y + h / 2, Math.min(w, h) / 2, 0, Math.PI * 2);
    else if (typeof (ctx as { roundRect?: unknown }).roundRect === "function") (ctx as Blurring).roundRect(x, y, w, h, Math.max(0, radius + grow));
    else ctx.rect(x, y, w, h);
    ctx.fill();
    ctx.restore();
  }
}

/** The room a shadow needs beyond the piece it falls from, in design px: the farthest it is moved, grown and blurred, and two for the line. */
const castRoom = (shadows: readonly BoxShadow[]) => Math.max(0, ...shadows.map((shadow) => Math.abs(shadow.x) + Math.abs(shadow.y) + Math.max(0, shadow.spread) + shadow.blur)) + 2;

/**
 * Where a piece and its outer shadows are laid out on the plane that casts them, in design px: the piece stands
 * in the middle of a plane with \`room\` all round for its shadows (the plane is room, the piece, room, on each
 * axis); \`box\` is the piece's own box there, as paintOuterShadows takes it, and \`radius\` its corners'.
 */
export function castLayout(shadows: readonly BoxShadow[], piece: { width: number; height: number; radius: number }) {
  const room = castRoom(shadows);
  return { room, box: { x: room, y: room, w: piece.width, h: piece.height }, radius: piece.radius };
}

/** A set of the kit's inset shadows, each the token it comes from. */
export type PlasticInset = "well" | "rim" | "bevel";

/** What a tactile plastic face wears over its colour. */
export type PlasticRecipe = {
  /** The kit's satin dome (--gz-shadow-plastic) over the face, before any shadow. */
  dome: boolean;
  /** The inset shadows from the padding edge, the first on top. */
  insets: PlasticInset[];
};

/**
 * What a tactile plastic face wears inside its border, from what it is and its state: what its 2D rule lists.
 * - In the well (--gz-shadow-well): a field (.gz-input), every sunken piece (.gz-switch, .gz-slider__track,
 *   .gz-radio, the tray of a .gz-toggle-group), a chosen .gz-toggle, and a pressed .gz-button (.gz-button:active).
 * - In the rim light (--gz-shadow-rim): a .gz-button that is neither pressed nor disabled, a .gz-toggle, a
 *   checked .gz-checkbox and a .gz-toast; a popover over its gradient.
 * - The bevel (--gz-shadow-bevel) is a .gz-button's alone.
 * - The satin dome: the same pieces as the rim, a chosen .gz-toggle with them, and never a disabled .gz-button,
 *   which is its colour alone (.gz-button:disabled).
 * The cards, the framed boards, a tag and the round pieces carry the shadows of their own rules, painted where
 * they are painted.
 */
export function plasticRecipe(finish: SpatialSurfaceFinish, relief: SpatialSurfaceRelief, state: SpatialSurfaceState): PlasticRecipe {
  const button = finish === "button";
  const disabled = state === "disabled";
  const pressed = state === "pressed";
  const rim = (button && !disabled && !pressed) || finish === "plastic" || finish === "toast" || finish === "popover";
  return {
    dome: (button && !disabled) || finish === "plastic" || finish === "toast" || finish === "well",
    insets: [
      ...(finish === "field" || relief === "sunken" || finish === "well" || (button && pressed) ? ["well" as const] : []),
      ...(rim ? ["rim" as const] : []),
      ...(button && !disabled && !pressed ? ["bevel" as const] : []),
    ],
  };
}

/**
 * The shade glass.css puts inside a piece sunk into Liquid Glass: \`inset 0 2px 6px rgb(0 0 0 / …)\`, in place of
 * the well's three shadows. A field (.gz-input, .gz-menu__search, .gz-dt__facet) keeps 8% of it, the tray of a
 * tab list and of a toggle group 10%, a switch, a slider track and a progress 12%.
 */
export const GLASS_INSET = { y: 2, blur: 6, field: 0.08, tray: 0.1, track: 0.12 } as const;

/** The shade of a piece sunk into glass, as a box-shadow token names it. */
export function glassInset(alpha: number): string {
  return \`inset 0 \${GLASS_INSET.y}px \${GLASS_INSET.blur}px rgb(0 0 0 / \${alpha})\`;
}

/**
 * How far, in levels of a channel, the canvas's reading of one chord of a gradient run may lie from the CSS one.
 */
const PREMUL_CHORD_LEVELS = 0.5;

/** How often a chord may be halved before it is handed over as it is: the halving halves the deviation each time. */
const PREMUL_CHORD_DEPTH = 16;

/**
 * A gradient stop's colour as [r, g, b, a]: transparent is black at no alpha, as CSS reads it. Null for one
 * written another way (a custom property, a named colour).
 */
function stopRgba(color: string): [number, number, number, number] | null {
  const text = color.trim();
  if (text === "transparent") return [0, 0, 0, 0];
  if (!/^(#[0-9a-f]{3}([0-9a-f]{3})?|rgba?\\()/i.test(text)) return null;
  const alpha = text.match(/\\/\\s*([\\d.]+)\\s*\\)|,\\s*([\\d.]+)\\s*\\)$/);
  return [...rgbChannels(text), alpha ? Number(alpha[1] ?? alpha[2]) : 1];
}

/**
 * A point of a gradient run in both of its readings: where it stands; its channels premultiplied (0..255), the
 * space CSS interpolates in and the one a run is cut in; its alpha; and the colour its stop names, which a canvas
 * interpolates on its own. The two ends of a run keep the colour their stops came written with (a transparent white
 * and a transparent black are both no alpha, and read the same); a point in between takes the premultiplied colour.
 */
type RunPoint = { at: number; channels: [number, number, number]; alpha: number; colour: [number, number, number] };

const runPoint = (at: number, [r, g, b, alpha]: [number, number, number, number]): RunPoint => ({ at, channels: [r * alpha, g * alpha, b * alpha], alpha, colour: [r, g, b] });

/** The colour the middle of a chord has as a stop names it, in whole levels; at no alpha there is no colour to name, and black is as good as any. */
const middleColour = ({ channels, alpha }: RunPoint): [number, number, number] =>
  alpha > 0 ? (channels.map((value) => Math.round(Math.min(255, Math.max(0, value / alpha)))) as [number, number, number]) : [0, 0, 0];

/**
 * How far, in levels of a channel, the canvas's reading of the chord lies from the CSS one. It is the farthest
 * at the middle of the chord, where the two are the change in the colour times the change in the alpha, over four.
 */
function chordDeviation(from: RunPoint, to: RunPoint): number {
  return (Math.abs(to.alpha - from.alpha) * Math.max(...[0, 1, 2].map((c) => Math.abs(to.colour[c] - from.colour[c])))) / 4;
}

/** Puts into \`out\` the stops the run \`from\` -> \`to\` is cut into, \`to\` excepted. */
function runStops(from: RunPoint, to: RunPoint, depth: number, out: GradientStop[]) {
  if (depth >= PREMUL_CHORD_DEPTH || chordDeviation(from, to) <= PREMUL_CHORD_LEVELS) return;
  const middle: RunPoint = {
    at: (from.at + to.at) / 2,
    channels: [0, 1, 2].map((c) => (from.channels[c] + to.channels[c]) / 2) as [number, number, number],
    alpha: (from.alpha + to.alpha) / 2,
    colour: [0, 0, 0],
  };
  middle.colour = middleColour(middle);
  runStops(from, middle, depth + 1, out);
  out.push({ at: middle.at, color: \`rgba(\${middle.colour.join(", ")}, \${Number(middle.alpha.toFixed(6))})\` });
  runStops(middle, to, depth + 1, out);
}

/**
 * The stops of a CSS linear-gradient as a canvas must be given them, for the kit's gradient tokens
 * (--gz-shadow-plastic, the satin dome; --gz-shadow-specular, the glint). CSS interpolates a run in premultiplied
 * space, where a white that fades out stays white; a canvas interpolates the colour and the alpha each on their
 * own, where the same run goes through grey: the dome's white 2% into black 11% comes out lighter than .gz-button's
 * face, and the glint's white 36% into transparent gets a grey tail. So a run is cut at its premultiplied middle
 * for as long as a chord's two readings lie more than PREMUL_CHORD_LEVELS apart, and the stops handed over end on
 * the premultiplied colour at their point. A run whose ends share a colour, or are both opaque, reads the same
 * either way and is left as it is; so is a run this cannot read. The stops it came with keep their own spelling.
 */
export function premultipliedStops(stops: readonly GradientStop[]): GradientStop[] {
  const out: GradientStop[] = [];
  for (let i = 0; i + 1 < stops.length; i++) {
    out.push(stops[i]);
    const from = stopRgba(stops[i].color);
    const to = stopRgba(stops[i + 1].color);
    if (from && to && stops[i + 1].at > stops[i].at) runStops(runPoint(stops[i].at, from), runPoint(stops[i + 1].at, to), 0, out);
  }
  if (stops.length) out.push(stops[stops.length - 1]);
  return out;
}
`;export{e as default};