var e=`// The painters of a status lamp that paint.ts's paintLamp does not draw: the diamond of a warning and the upright
// square of an error, the flat lamp of an offline kind, the pulse ring in the lamp's own shape, and the
// spinner of a pending one. Dependency-free (a canvas is asked for when something is painted; three and react
// are never imported): the PR workflow runs the tests without node_modules.
import { drawRoundedRect, paintArc, paintLamp, premultipliedStops } from "./paint";
import { colorWithAlpha } from "./material";

/** The shape of a lamp: a circle, a square whose corners are 3px round (.gz-status--error), or the same square turned 45 degrees (.gz-status--warning). */
export type StatusLampShape = "circle" | "diamond" | "square";

/**
 * The lamp of a status, \`size\` design px wide, its centre at \`centre\` design px, at \`k\` canvas px to a design
 * px. A circle wears the kit's jewel (paintLamp: the glow, then the gradient, then its ring). A square or a
 * diamond draws the same three in its own shape: the glow (the box-shadow 0 0 8px, \`glow\`), the jewel gradient
 * read from the rule (\`stops\`, fractions of the gradient's radius from its light), and the ring. An offline
 * lamp is flat: no glow and no gradient, \`flat\`'s colour in the ring's place
 * (.gz-status--offline .gz-status__lamp). Where \`stops\` is null a square reads as its plain \`lamp\` colour:
 * what cannot be read is not guessed.
 */
export function paintStatusLamp(
  ctx: CanvasRenderingContext2D,
  k: number,
  centre: { x: number; y: number },
  size: number,
  shape: StatusLampShape,
  spec: {
    /** --lamp, read from the theme. */
    lamp: string;
    /** The jewel gradient's stops, read from the rule; null where the rule cannot be read. */
    stops: readonly { at: number; color: string }[] | null;
    /** The glow (box-shadow 0 0 blur), read from the rule; null where there is none (.gz-status--offline). */
    glow: { blur: number; alpha: number } | null;
    /** An offline lamp: no glow, no gradient, \`flat\` in the ring's place. */
    flat: string | null;
    ring: { width: number; colour: string };
    /** The square's corner, in design px (.gz-status--warning and --error: 3px). */
    corner: number;
    /** How far a diamond is turned, in degrees (.gz-status--warning: 45). A square stands upright: the rule
     * gives .gz-status--error's lamp no rotate, whatever it is handed. */
    turn: number;
  },
) {
  if (shape === "circle") {
    if (spec.flat !== null) {
      const r = (size / 2) * k;
      const cx = centre.x * k;
      const cy = centre.y * k;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = spec.flat;
      ctx.fill();
      ctx.lineWidth = spec.ring.width * k;
      ctx.strokeStyle = spec.ring.colour;
      ctx.stroke();
      return;
    }
    paintLamp(ctx, k, centre, size, spec.lamp, spec.ring);
    return;
  }

  const half = (size / 2) * k;
  const cx = centre.x * k;
  const cy = centre.y * k;
  ctx.save();
  ctx.translate(cx, cy);
  if (shape === "diamond") ctx.rotate((spec.turn * Math.PI) / 180);
  const trace = () => {
    ctx.beginPath();
    drawRoundedRect(ctx, -half, -half, 2 * half, 2 * half, spec.corner * k);
  };
  // The glow first, under the lamp, as the box-shadow is under the background.
  if (spec.glow) {
    ctx.save();
    ctx.shadowColor = colorWithAlpha(spec.lamp, spec.glow.alpha);
    ctx.shadowBlur = spec.glow.blur * k;
    ctx.fillStyle = spec.lamp;
    trace();
    ctx.fill();
    ctx.restore();
  }
  // The lamp itself: the jewel gradient over the plain colour, as the background's layers are.
  trace();
  ctx.fillStyle = spec.lamp;
  ctx.fill();
  if (spec.stops) {
    const at = (place: number) => -half + place * 2 * half;
    const gx = at(35);
    const gy = at(30);
    // A gradient with no shape runs to the farthest corner of its box.
    const reach = Math.max(Math.hypot(gx + half, gy + half), Math.hypot(gx + half, gy - half), Math.hypot(gx - half, gy + half), Math.hypot(gx - half, gy - half));
    const jewel = ctx.createRadialGradient(gx, gy, 0, gx, gy, reach);
    for (const stop of premultipliedStops(spec.stops)) jewel.addColorStop(Math.min(1, Math.max(0, stop.at)), stop.color);
    ctx.fillStyle = jewel;
    trace();
    ctx.fill();
  }
  // The ring, 2px of --gz-outline, over the edge as a border is.
  trace();
  ctx.lineWidth = spec.ring.width * k;
  ctx.strokeStyle = spec.ring.colour;
  ctx.stroke();
  ctx.restore();
}

/**
 * The pulse ring of a lamp (.gz-status[data-pulse="true"] .gz-status__lamp::after), the box \`outer\` design px
 * wide centred at \`centre\` (STATUS_RING_SIDE), \`ring\` design px of \`colour\` inside its edge, as a border lies
 * inside its box. Its corners are the lamp's own (border-radius: inherit): round for a circle, \`corner\`-px for a
 * square, and the whole ring is turned \`turn\` degrees with a diamond's. A scale or a fade is its animation's to
 * carry, not painted here.
 */
export function paintStatusRing(
  ctx: CanvasRenderingContext2D,
  k: number,
  centre: { x: number; y: number },
  outer: number,
  shape: StatusLampShape,
  ring: { width: number; colour: string },
  corner: number,
  turn: number,
) {
  const half = (outer / 2) * k;
  const cx = centre.x * k;
  const cy = centre.y * k;
  // A border's centreline is half its width inside its box's edge, and a corner's is its radius less the same.
  const inset = (ring.width / 2) * k;
  ctx.save();
  if (shape === "circle") {
    ctx.beginPath();
    ctx.arc(cx, cy, half - inset, 0, Math.PI * 2);
  } else {
    ctx.translate(cx, cy);
    if (shape === "diamond") ctx.rotate((turn * Math.PI) / 180);
    drawRoundedRect(ctx, -half + inset, -half + inset, 2 * (half - inset), 2 * (half - inset), (corner - ring.width / 2) * k);
  }
  ctx.lineWidth = ring.width * k;
  ctx.strokeStyle = ring.colour;
  ctx.stroke();
  ctx.restore();
}

/**
 * The spinner of a pending status (.gz-status__spin), \`size\` design px wide, its ring \`width\` design px of
 * \`colour\`, its right quarter clear as the border-right the rule leaves out: an arc from half past three round
 * to quarter past eleven. Its turn is gz-spin's to carry, not painted here.
 */
export function paintStatusSpin(ctx: CanvasRenderingContext2D, k: number, size: number, width: number, colour: string) {
  const half = (size / 2) * k;
  paintArc(ctx, half, half, half - (width / 2) * k, 45, 315, width * k, colour);
}
`;export{e as default};