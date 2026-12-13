var e=`// Canvases as three.js textures: what the painters of paint.ts draw, handed to a material. Needs three, so it
// lives apart from the painters, which the tests load without node_modules.
import * as THREE from "three";
import { createCanvas } from "./paint";
import { SPATIAL_FINE_PX_PER_METER, SPATIAL_METERS_PER_PX } from "./units";

/** Canvas texture that reads as sRGB and stays sharp at grazing angles. */
export function makeCanvasTexture(canvas: HTMLCanvasElement): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/* ------------------------------------------------------------------ spinners */

/**
 * The kit's pending ring (.gz-spinner) as a texture: \`arc\` radians of a circle \`diameter\` design px across
 * the outside of the line, drawn \`border\` design px wide in \`colour\`, for a theme at \`scale\`. The head of the
 * arc is round and solid; from there the line runs out evenly towards its tail, so the eye is carried round
 * the turn. Where a canvas has no conic gradient the arc is simply solid.
 */
export function makeSpinnerTexture(diameter: number, border: number, arc: number, colour: string, scale = 1): THREE.Texture | null {
  // An empty design px all round, so the round ends and the anti-aliasing are not clipped.
  const margin = 1;
  const k = SPATIAL_FINE_PX_PER_METER * SPATIAL_METERS_PER_PX * scale;
  const side = (diameter + 2 * margin) * k;
  const made = createCanvas(side, side);
  if (!made) return null;
  const { ctx } = made;
  const c = made.canvas.width / 2;
  const r = ((diameter - border) / 2) * k;
  const start = -Math.PI / 2;

  ctx.lineCap = "round";
  ctx.lineWidth = border * k;
  ctx.strokeStyle = colour;
  ctx.beginPath();
  ctx.arc(c, c, r, start, start + arc);
  ctx.stroke();

  // Keep the head, lose the tail: the mask is clear where the arc begins and opaque where it ends. The conic
  // gradient turns the way the arc is drawn, from the same angle.
  if (typeof ctx.createConicGradient === "function") {
    const turn = Math.PI * 2;
    const head = arc / turn;
    // The round head reaches this far past the end of the arc.
    const cap = ((border * k) / 2 / r) / turn;
    const mask = ctx.createConicGradient(start, c, c);
    mask.addColorStop(0, "rgba(0, 0, 0, 0)");
    mask.addColorStop(head, "rgba(0, 0, 0, 1)");
    mask.addColorStop(Math.min(1, head + cap), "rgba(0, 0, 0, 1)");
    mask.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.globalCompositeOperation = "destination-in";
    ctx.fillStyle = mask;
    ctx.fillRect(0, 0, made.canvas.width, made.canvas.height);
  }
  return makeCanvasTexture(made.canvas);
}
`;export{e as default};