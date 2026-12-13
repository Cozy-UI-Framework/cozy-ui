// Colour helpers for the Paper painter. Ported verbatim from prototypes/paper/paper-pencil.js (lines 9-25, 73, 76-79).
// Everything is [r, g, b] in 0-255 unless a name says otherwise. Dependency-free.
import type { RGB, RGBA } from "./types";

export const rad = (d: number): number => (d * Math.PI) / 180;
export const clamp = (x: number, a = 0, b = 1): number => Math.min(b, Math.max(a, x));

/** Seeded PRNG (mulberry32 style): same seed, same sequence, values in [0, 1). */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const gauss = (R: () => number): number => (R() + R() + R() + R() - 2) * 1.7;

/* ---- colour helpers (everything is [r,g,b] 0-255) ---- */
let probeCtx: CanvasRenderingContext2D | null = null;
/** Colours already parsed: the answer depends on the string alone, and a page asks for the same few colours again and again
 *  (every component reads its surface, outline and wall). Each parse resizes and reads back a canvas, so it is worth keeping. */
const parsed = new Map<string, RGBA>();
/** Parse any CSS colour string (computed style output included) through a 1px canvas. Needs the DOM. */
export function toRGB(css: string): RGBA {
  const hit = parsed.get(css);
  if (hit) return [hit[0], hit[1], hit[2], hit[3]];
  const c = parseColor(css);
  if (parsed.size >= 512) parsed.clear();
  parsed.set(css, c);
  return [c[0], c[1], c[2], c[3]];
}
function parseColor(css: string): RGBA {
  if (!probeCtx) probeCtx = document.createElement("canvas").getContext("2d", { willReadFrequently: true }) as CanvasRenderingContext2D;
  probeCtx.canvas.width = probeCtx.canvas.height = 1;
  probeCtx.clearRect(0, 0, 1, 1);
  probeCtx.fillStyle = "#000";
  probeCtx.fillStyle = css;
  probeCtx.fillRect(0, 0, 1, 1);
  const d = probeCtx.getImageData(0, 0, 1, 1).data;
  return [d[0], d[1], d[2], d[3] / 255];
}
export const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const shade = (c: RGB, t: number): RGB => (t >= 0 ? mix(c, [255, 255, 255], t) : mix(c, [40, 12, 24], -t));
export const css = (c: RGB | RGBA, a = 1): string => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;

export const PAPER: RGB = [255, 251, 244];

/* small HSL helpers for per-component pencil jitter */
function rgb2hsl([r, g, b]: RGB): [number, number, number] {
  r /= 255; g /= 255; b /= 255;
  const M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 2;
  if (M === m) return [0, 0, l];
  const d = M - m, s = l > 0.5 ? d / (2 - M - m) : d / (M + m);
  const h = M === r ? (g - b) / d + (g < b ? 6 : 0) : M === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}
function hsl2rgb([h, s, l]: [number, number, number]): RGB {
  h = ((((h % 360) + 360) % 360) / 360);
  if (!s) return [l * 255, l * 255, l * 255];
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  const f = (t: number): number => {
    t = (t + 1) % 1;
    return 255 * (t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p);
  };
  return [f(h + 1 / 3), f(h), f(h - 1 / 3)];
}
export function jitterColor(c: RGB, dh = 0, ds = 0, dl = 0): RGB {
  const [h, s, l] = rgb2hsl(c);
  return hsl2rgb([h + dh, clamp(s * (1 + ds), 0, 1), clamp(l + dl, 0, 1)]);
}
