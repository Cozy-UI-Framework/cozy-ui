// The paper, the pencil and the hand. Ported verbatim from prototypes/paper/paper-pencil.js (lines 27-297 and 300-351),
// with types added. Dropped on purpose: the prototype's crayon-tile painter (lines 300-318).
// Nothing here touches the DOM at module load; document.createElement runs only inside functions.
import type { RGB } from "./types";
import { clamp, mix, PAPER, rad, rng } from "./color";

const TAU = Math.PI * 2;
type Pt = [number, number];

/** How a finished sheet plays back: stroke times per pixel (see motionPlan). */
export type PaperMotionData = {
  W: number;
  H: number;
  dpr: number;
  rgba: Uint8ClampedArray;
  line: RGB;
  sf: Float32Array;
  sb: Float32Array;
  d: Float32Array;
  hatch: number;
  pencil: RGB;
};

/* ---- hand-wobbled rounded rectangle as a polygon ---- */
function roundedPoly(w: number, h: number, r: number, R: () => number): Pt[] {
  r = clamp(r, 0, Math.min(w, h) / 2);
  const pts: Pt[] = [], step = 3;
  const arc = (cx: number, cy: number, a0: number): void => { const n = Math.max(2, Math.ceil((r * Math.PI) / 2 / step)); for (let i = 0; i <= n; i++) { const a = a0 + (i / n) * (Math.PI / 2); pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } };
  const line = (x0: number, y0: number, x1: number, y1: number): void => { const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / step)); for (let i = 1; i < n; i++) pts.push([x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n]); };
  arc(r, r, Math.PI); line(r, 0, w - r, 0); arc(w - r, r, -Math.PI / 2); line(w, r, w, h - r); arc(w - r, h - r, 0); line(w - r, h, r, h); arc(r, h - r, Math.PI / 2); line(0, h - r, 0, r);
  // low-frequency wobble along the outline (±~1px), different phases per shape
  const p1 = R() * TAU, N = pts.length; R(); R();   // two draws kept: the random sequence must match the prototype
  return pts.map(([x, y], i): Pt => { const s = i / N * TAU; const k = Math.sin(s * 2 + p1) * 0.08; const cx = w / 2, cy = h / 2, dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy) || 1; return [x + (dx / d) * k, y + (dy / d) * k]; });
}
export function inside(poly: Pt[], x: number, y: number): boolean { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; }
function tracePoly(g: CanvasRenderingContext2D, poly: Pt[]): void { g.beginPath(); poly.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); }

/* =====================================================================================================
   PAPER + PENCIL. Instead of painting a texture, we make a sheet of paper and a coloured pencil, then draw.
   - Paper: a grain height field (peaks catch wax, valleys stay white) and one wax buffer per pencil.
   - Pencil: colour, tip radius, pressure, wax softness. Moving it along a path stamps the round tip every
     ~0.7 device px; at each pixel the tip's contact (pressure x tip profile) has to beat the depth of the
     paper there, so light pressure only marks the peaks and heavy pressure fills the valleys too.
   - Hand: long back-and-forth hatching (zigzag, one direction, without lifting the pencil), in overlapping
     patches, the way a person colours in a shape; then the outline with a sharper, darker pencil.
   ===================================================================================================== */
const TN = 512; const grainCache = new Map<string, Float32Array>();
function paperGrain(cells: number[] = [1, 2, 8], weights: number[] = [0.45, 0.4, 0.15]): Float32Array {   // tileable, isotropic, rank-equalised (height h covers a fraction h of the sheet)
  const key = cells.join() + "|" + weights.join(); const hit = grainCache.get(key); if (hit) return hit;
  const N = TN, R = rng(1337);
  const octave = (cell: number): Float32Array => {
    const n = N / cell, grid = new Float32Array(n * n); for (let i = 0; i < grid.length; i++) grid[i] = R();
    const out = new Float32Array(N * N);
    for (let y = 0; y < N; y++) {
      const gy = y / cell, y0 = gy | 0, fy = gy - y0, sy = fy * fy * (3 - 2 * fy), y1 = (y0 + 1) % n;
      for (let x = 0; x < N; x++) {
        const gx = x / cell, x0 = gx | 0, fx = gx - x0, sx = fx * fx * (3 - 2 * fx), x1 = (x0 + 1) % n;
        const ab = grid[y0 * n + x0] + (grid[y0 * n + x1] - grid[y0 * n + x0]) * sx, cd = grid[y1 * n + x0] + (grid[y1 * n + x1] - grid[y1 * n + x0]) * sx;
        out[y * N + x] = ab + (cd - ab) * sy;
      }
    }
    return out;
  };
  const oct = cells.map(octave), t = new Float32Array(N * N);
  for (let i = 0; i < t.length; i++) { let v = 0; for (let k = 0; k < oct.length; k++) v += oct[k][i] * weights[k]; t[i] = v; }
  const idx = rankOrder(t);
  const eq = new Float32Array(N * N); for (let i = 0; i < idx.length; i++) eq[idx[i]] = i / (idx.length - 1);
  grainCache.set(key, eq); return eq;
}
/** The indices of t in ascending order of value, equal values in index order: the same order as a stable
 *  `idx.sort((p, q) => t[p] - t[q])`, by a radix sort on the float bits (three passes of 11 bits). The comparison sort
 *  took ~90 ms for the 512x512 grain, the first time a page turned to paper; this takes ~10 ms. */
export function rankOrder(t: Float32Array): Uint32Array {
  const n = t.length, bits = new Uint32Array(t.buffer, t.byteOffset, n), keys = new Uint32Array(n);
  for (let i = 0; i < n; i++) { const b = bits[i]; keys[i] = b === 0x80000000 ? 0x80000000 : b & 0x80000000 ? ~b >>> 0 : (b | 0x80000000) >>> 0; }   // floats -> unsigned in the same order (-0 = +0)
  let idx = new Uint32Array(n), tmp = new Uint32Array(n); for (let i = 0; i < n; i++) idx[i] = i;
  const count = new Uint32Array(2048);
  for (let shift = 0; shift < 32; shift += 11) {   // least significant digit first; each pass is stable
    count.fill(0); for (let i = 0; i < n; i++) count[(keys[idx[i]] >>> shift) & 2047]++;
    for (let b = 0, sum = 0; b < 2048; b++) { const c = count[b]; count[b] = sum; sum += c; }
    for (let i = 0; i < n; i++) { const v = idx[i]; tmp[count[(keys[v] >>> shift) & 2047]++] = v; }
    const swap = idx; idx = tmp; tmp = swap;
  }
  return idx;
}
const smooth = (e0: number, e1: number, x: number): number => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };

/* ---------------------------------------------------------------- the paper */
export class Paper {
  readonly wrap: boolean;
  readonly dpr: number;
  readonly W: number;
  readonly H: number;
  readonly color: RGB;
  readonly origin: [number, number];
  readonly grain: Float32Array;
  readonly gx: number;
  readonly gy: number;
  readonly wax = new Map<Pencil, Float32Array>();   // pencil -> Float32Array of wax on each pixel (0..1)
  timed = false;
  tick = 0;
  readonly clocks = new Map<Pencil, Float32Array>();   // motion: when (in stamps) each pixel got its colour
  hatch = 145;

  /** w,h in CSS px; origin (ox,oy) lets callers keep a margin around the drawing */
  constructor(w: number, h: number, { dpr = 2, color = PAPER, seed = 1, origin = [0, 0], grain = [[1, 2, 4], [0.5, 0.35, 0.15]], wrap = false }: { dpr?: number; color?: RGB; seed?: number; origin?: [number, number]; grain?: [number[], number[]]; wrap?: boolean } = {}) {
    this.wrap = wrap; this.dpr = dpr; this.W = Math.ceil(w * dpr); this.H = Math.ceil(h * dpr); this.color = color; this.origin = origin;
    this.grain = paperGrain(...grain); const R = rng(seed * 31 + 7); this.gx = (R() * TN) | 0; this.gy = (R() * TN) | 0;
  }
  clockOf(pencil: Pencil): Float32Array { let c = this.clocks.get(pencil); if (!c) { c = new Float32Array(this.W * this.H).fill(Infinity); this.clocks.set(pencil, c); } return c; }
  height(x: number, y: number): number { return this.grain[((y + this.gy) % TN) * TN + ((x + this.gx) % TN)]; }
  waxOf(pencil: Pencil): Float32Array { let a = this.wax.get(pencil); if (!a) { a = new Float32Array(this.W * this.H); this.wax.set(pencil, a); } return a; }
  /** a shape mask (0..1 per pixel) rasterised from a canvas path builder fn(g) in CSS px */
  mask(fn: (g: CanvasRenderingContext2D) => void): Float32Array {
    const g = scratch2d(this.W, this.H);
    g.save(); g.scale(this.dpr, this.dpr); g.translate(this.origin[0], this.origin[1]); g.fillStyle = "#fff"; fn(g);
    g.restore();
    const d = g.getImageData(0, 0, this.W, this.H).data, m = new Float32Array(this.W * this.H); for (let i = 0; i < m.length; i++) m[i] = d[i * 4 + 3] / 255; return m;
  }
  coverage(pencil: Pencil, mask: Float32Array): number { const a = this.waxOf(pencil); let s = 0, n = 0; for (let i = 0; i < a.length; i += 3) if (mask[i] > 0.99) { s += a[i]; n++; } return n ? s / n : 0; }
}

/** One scratch canvas for every shape mask, cleared and sized per use. A canvas per mask piles up until the garbage
 *  collector runs, and iOS Safari caps the memory all canvases may hold: past it a new canvas cannot be drawn, so a
 *  piece came out blank (a card with no background) and the page slowed down. */
let scratch: CanvasRenderingContext2D | null = null;
export function scratch2d(W: number, H: number): CanvasRenderingContext2D {
  if (!scratch) scratch = document.createElement("canvas").getContext("2d", { willReadFrequently: true }) as CanvasRenderingContext2D;
  const c = scratch.canvas;
  if (c.width < W || c.height < H) { c.width = Math.max(c.width, W); c.height = Math.max(c.height, H); } else scratch.setTransform(1, 0, 0, 1, 0, 0);
  scratch.clearRect(0, 0, W, H);
  return scratch;
}

/* ---------------------------------------------------------------- the pencil */
export class Pencil {
  color: RGB | null;
  tip: number;
  pressure: number;
  wax: number;
  private _k: Float32Array | null = null;
  private _kr = 0;
  private _kj: Int32Array | null = null;
  private _kx: Int32Array | null = null;
  private _ky: Int32Array | null = null;
  private _kf: Float32Array | null = null;
  private _kw = 0;

  /** tip: radius in CSS px; pressure 0..1; wax: how much one pass lays down; color may be set later */
  constructor({ color = null, tip = 1.6, pressure = 0.6, wax = 0.55 }: { color?: RGB | null; tip?: number; pressure?: number; wax?: number } = {}) {
    this.color = color; this.tip = tip; this.pressure = pressure; this.wax = wax;
  }
  /** draw along pts ([x,y] CSS px). pressureAt(t 0..1) modulates pressure; clip: mask the wax is allowed on */
  draw(paper: Paper, pts: Pt[], { pressureAt = null, clip = null }: { pressureAt?: ((t: number, x: number, y: number) => number) | null; clip?: Float32Array | null } = {}): void {
    const { dpr, W, H, origin, grain, gx, gy, wrap } = paper, A = paper.waxOf(this), r = this.tip * dpr, ri = Math.ceil(r), step = 2.5;
    let K = this._k;
    if (!K || this._kr !== r) {   // the tip, once: pixel offsets and how firmly each touches (rounded: softer at the rim)
      const k: number[] = []; for (let y = -ri; y <= ri; y++) for (let x = -ri; x <= ri; x++) { const d2 = (x * x + y * y) / (r * r); if (d2 < 1) k.push(x, y, 1 - d2 * 0.85); }
      K = Float32Array.from(k); this._k = K; this._kr = r; this._kj = null;
    }
    // the same tip as flat offsets into this sheet, for stamps that lie wholly inside it (nearly all of them): no bounds tests
    if (!this._kj || this._kw !== W) {
      const n = K.length / 3, kj = new Int32Array(n), kx = new Int32Array(n), ky = new Int32Array(n), kf = new Float32Array(n);
      for (let q = 0, i = 0; q < K.length; q += 3, i++) { kx[i] = K[q]; ky[i] = K[q + 1]; kf[i] = K[q + 2]; kj[i] = K[q + 1] * W + K[q]; }
      this._kj = kj; this._kx = kx; this._ky = ky; this._kf = kf; this._kw = W;
    }
    const kj = this._kj, kx = this._kx as Int32Array, ky = this._ky as Int32Array, kf = this._kf as Float32Array, kn = kj.length;
    const rate = this.wax * step / (2 * r), C = paper.timed ? paper.clockOf(this) : null;   // a pixel is under the tip for ~2r/step stamps per pass
    let total = 0; for (let i = 1; i < pts.length; i++) total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]) * dpr;
    if (!total) return;
    let done = 0;
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i], L = Math.hypot(bx - ax, by - ay) * dpr, n = Math.max(1, Math.ceil(L / step));
      for (let s = 0; s < n; s++) {
        const now = paper.tick++, t = s / n, cx = Math.round((ax + (bx - ax) * t + origin[0]) * dpr), cy = Math.round((ay + (by - ay) * t + origin[1]) * dpr);
        if (!wrap && (cx < -ri || cy < -ri || cx > W + ri || cy > H + ri)) continue;
        const p = this.pressure * (pressureAt ? pressureAt((done + L * t) / total, ax + (bx - ax) * t, ay + (by - ay) * t) : 1);
        if (!wrap && cx >= ri && cy >= ri && cx + ri < W && cy + ri < H) {   // wholly inside: the fast path, same arithmetic
          const c0 = cy * W + cx, gxc = cx + gx, gyc = cy + gy, pm1 = -1;
          for (let q = 0; q < kn; q++) {
            const j = c0 + kj[q], m = clip ? clip[j] : 1; if (m <= 0) continue;
            const bite = (p * kf[q] + pm1 + grain[(((gyc + ky[q]) & 511) << 9) | ((gxc + kx[q]) & 511)]) * 3;
            if (bite > 0) { const a = A[j]; A[j] = a + (1 - a) * (bite > 1 ? 1 : bite) * rate * m; if (C && A[j] > 0.12 && C[j] > now) C[j] = now; }
          }
          continue;
        }
        for (let q = 0; q < K.length; q += 3) {
          let x = cx + K[q], y = cy + K[q + 1];
          if (wrap) { x = ((x % W) + W) % W; y = ((y % H) + H) % H; } else if (x < 0 || y < 0 || x >= W || y >= H) continue;   // a tiling sheet wraps around
          const j = y * W + x, m = clip ? clip[j] : 1; if (m <= 0) continue;
          const bite = (p * K[q + 2] - 1 + grain[(((y + gy) & 511) << 9) | ((x + gx) & 511)]) * 3;   // must reach down into the grain
          if (bite > 0) { A[j] += (1 - A[j]) * (bite > 1 ? 1 : bite) * rate * m; if (C && A[j] > 0.12 && C[j] > now) C[j] = now; }
        }
      }
      done += L;
    }
  }
}

/* ---------------------------------------------------------------- the hand */
/** colour a shape the way people do: long zigzag hatching in one direction, in overlapping patches */
function hatchShape(paper: Paper, pencil: Pencil, poly: Pt[], R: () => number, { angle = 145, spacing = 2.2, length = [38, 80], clip = null, field = null }: { angle?: number; spacing?: number; length?: [number, number]; clip?: Float32Array | null; field?: ((x: number, y: number) => number) | null } = {}): void {
  const th = rad(angle), dx = Math.cos(th), dy = Math.sin(th), px = -dy, py = dx;   // along stroke / across
  const proj = poly.map(([x, y]) => [x * dx + y * dy, x * px + y * py]);
  const uMin = Math.min(...proj.map((p) => p[0])), uMax = Math.max(...proj.map((p) => p[0])), vMin = Math.min(...proj.map((p) => p[1])), vMax = Math.max(...proj.map((p) => p[1]));
  const hx = R() * 9, hy = R() * 9, hand = (x: number, y: number): number => 0.88 + 0.12 * Math.sin(x / 27 + hx) * Math.sin(y / 21 + hy);   // uneven hand pressure
  for (let u = uMin - length[1] * 0.5; u < uMax; u += length[0] * 0.75) {
    for (let v = vMin - 4; v < vMax + 4;) {
      const L = length[0] + R() * (length[1] - length[0]), passes = 6 + ((R() * 10) | 0), sp = spacing * (0.85 + R() * 0.3);
      const u0 = u + (R() - 0.5) * L * 0.6, pts: Pt[] = [];
      for (let k = 0; k < passes; k++) {
        const vv = v + k * sp, a = u0 + (R() - 0.5) * L * 0.4, b = u0 + L + (R() - 0.5) * L * 0.4, bow = (R() - 0.5) * 2.4;   // ragged ends: no visible patch edges
        const [s, e] = k % 2 ? [b, a] : [a, b];
        for (const t of [0, 0.5, 1]) { const uu = s + (e - s) * t, vb = vv + (t === 0.5 ? bow : 0) + (t - 0.5) * sp * 0.8; pts.push([uu * dx + vb * px, uu * dy + vb * py]); }
      }
      const cx = (u0 + L / 2) * dx + v * px, cy = (u0 + L / 2) * dy + v * py, hc = hand(cx, cy);   // (the same for the whole patch: worked out once, not per stamp)
      pencil.draw(paper, pts, { clip, pressureAt: (t, x, y) => hc * (0.9 + 0.1 * Math.sin(t * 40 + v)) * (t < 0.04 ? 0.7 + t * 7.5 : 1) * (field ? field(x, y) : 1) });
      v += passes * sp * (0.65 + R() * 0.2);   // patches overlap a little, like a person refilling
    }
  }
}

/** Options for paintPencil. The painter (painter.ts) builds these from the element and the CSS tokens. */
export type PaintOptions = {
  fill: RGB; line: RGB; wall: RGB;
  radius: number; lift: number; pale: boolean; dpr: number; seed: number;
  pad?: number; hatch?: number; pressure?: number; ink?: number; under?: number;
  focus?: { x: number; y: number; w: number; h: number } | null;
  focusFill?: RGB | null;
  timed?: boolean;
  paper?: RGB; tip?: number; wax?: number; spacing?: number;
  length?: [number, number];
  grain?: [number[], number[]];
  [k: string]: unknown;
};

/**
 * Paint one component: make the paper, pick the pencils, draw. Returns {canvas, pad, lift, motion}.
 * The face pencil's colour is solved after drawing so the face *averages* to mix(paper, fill, ink).
 * motion is null unless o.timed (only timed sheets can be played back).
 */
export function paintPencil(w: number, h: number, o: PaintOptions): { canvas: HTMLCanvasElement; pad: number; lift: number; motion: PaperMotionData | null } {
  const { fill, line, wall, radius = 14, lift = 0, pale = false, dpr = 2, seed = 1, pad = 5, hatch = 145, paper: paperColor = PAPER } = o;
  const ink = o.ink ?? 1, pressure = o.pressure ?? (pale ? 1.5 : 1.7);
  const R = rng(seed), W = w + pad * 2, H = h + pad * 2 + lift;
  const poly = roundedPoly(w, h, radius, R);
  const paper = new Paper(W, H, { dpr, seed, color: paperColor, origin: [pad, pad], grain: o.grain }); paper.timed = !!o.timed; paper.hatch = hatch;
  const face = paper.mask((g) => { tracePoly(g, poly); g.fill(); });
  const wallM = lift > 0 ? paper.mask((g) => { g.translate(0, lift); tracePoly(g, poly); g.fill(); g.translate(0, -lift); g.fillRect(w * 0.12, h - 2, w * 0.76, lift + 3); }) : null;

  // pencils
  const facePencil = new Pencil({ tip: o.tip ?? 1.6, pressure, wax: o.wax ?? 0.6 });
  const wallPencil = new Pencil({ color: wall, tip: 2, pressure: 0.95, wax: 0.7 });

  // draw: the wall, the face (hatching + a firmer pass just inside the edge), then the outline
  if (wallM) {   // only the strip of wall that shows under the face gets coloured
    for (let i = 0; i < wallM.length; i++) wallM[i] *= 1 - face[i];
    const y0 = h - Math.min(radius, h / 2) - 2, band: Pt[] = [[0, y0], [w, y0], [w, h + lift + 1], [0, h + lift + 1]];
    hatchShape(paper, wallPencil, band, R, { angle: hatch, spacing: 1.6, length: [24, 50], clip: wallM });
  }
  // focus (CTA): the hand presses harder and goes over again where the label sits, and eases off toward the rim.
  // o.focus = the content box {x, y, w, h} in CSS px; the dense part wraps it with a soft edge.
  const F = o.focus, soft = 16, grow = 7;
  const focusAt = F ? (x: number, y: number): number => { const qx = Math.max(Math.abs(x - (F.x + F.w / 2)) - F.w / 2 - grow, 0), qy = Math.max(Math.abs(y - (F.y + F.h / 2)) - F.h / 2 - grow, 0); return 1 - smooth(0, soft, Math.hypot(qx, qy)); } : null;
  hatchShape(paper, facePencil, poly, R, { angle: hatch, spacing: facePencil.tip * (o.spacing ?? 1.4), length: o.length ?? [38, 80], clip: face, field: focusAt ? (x, y) => 0.82 + 0.22 * focusAt(x, y) : null });
  let focusM: Float32Array | null = null;
  if (F && focusAt) {   // a second, thicker pass over the content: denser and darker in the middle
    focusM = new Float32Array(face.length);
    for (let i = 0; i < face.length; i++) { const x = (i % paper.W) / dpr - pad, y = ((i / paper.W) | 0) / dpr - pad; focusM[i] = face[i] * focusAt(x, y); }
    const tip0 = facePencil.tip, p0 = facePencil.pressure; facePencil.tip = tip0 * 1.25; facePencil.pressure = p0 * 0.72;
    const fp: Pt[] = [[F.x - grow - soft, F.y - grow - soft], [F.x + F.w + grow + soft, F.y - grow - soft], [F.x + F.w + grow + soft, F.y + F.h + grow + soft], [F.x - grow - soft, F.y + F.h + grow + soft]];
    hatchShape(paper, facePencil, fp, R, { angle: hatch, spacing: facePencil.tip * 1.9, length: [24, 56], clip: focusM });
    facePencil.tip = tip0; facePencil.pressure = p0;
  }
  facePencil.draw(paper, insetPoly(w, h, radius, 2.2, seed + 1), { clip: face, pressureAt: () => 1.08 });
  // (the border is drawn separately below, on top of the coloured sheet)

  // the face pencil's colour: whatever makes the face average to the token (lighter with ink < 1)
  // strong colours (buttons, badges): an even first layer under the hatching, so the paper only peeks through and labels read
  const under = o.under ?? 0;
  if (under > 0) { const A = paper.waxOf(facePencil); for (let i = 0; i < A.length; i++) { const u = focusM ? under * (0.6 + 0.4 * focusM[i]) + (0.92 - under) * focusM[i] * 0.85 : under; A[i] = u + (1 - u) * A[i]; } }
  // Where the label sits (o.focus), the colour is solved there, at full strength: the label zone averages to the
  // token itself, so a CTA label keeps the contrast its token was designed for (WCAG); the rim is lighter by design.
  const zone = focusM ? focusM.map((v, i) => (v > 0.8 ? face[i] : 0)) : face;
  const cov = Math.max(0.2, paper.coverage(facePencil, zone));
  const strength = focusM ? 1 : ink;
  const target: RGB = focusM && o.focusFill ? o.focusFill : fill;
  const faceColor = paperColor.map((p, k) => clamp(p + ((target[k] - p) * strength) / cov, 0, 255)) as RGB;
  facePencil.color = faceColor;

  // develop the sheet
  const out = new ImageData(paper.W, paper.H), D = out.data;
  const Af = paper.waxOf(facePencil), Aw = paper.waxOf(wallPencil);
  const wallPaper = mix(paperColor, wall, 0.3);
  for (let i = 0; i < Af.length; i++) {
    const fa = face[i], wa = wallM ? wallM[i] : 0; let r = 0, g = 0, b = 0, a = 0;
    if (wa > 0) { const d = Aw[i]; r = wallPaper[0] + (wall[0] - wallPaper[0]) * d; g = wallPaper[1] + (wall[1] - wallPaper[1]) * d; b = wallPaper[2] + (wall[2] - wallPaper[2]) * d; a = wa; }
    if (fa > 0) { const d = Af[i], c = faceColor; const fr = paperColor[0] + (c[0] - paperColor[0]) * d, fg = paperColor[1] + (c[1] - paperColor[1]) * d, fb = paperColor[2] + (c[2] - paperColor[2]) * d; r += (fr - r) * fa; g += (fg - g) * fa; b += (fb - b) * fa; a += (1 - a) * fa; }
    const j = i * 4; D[j] = r; D[j + 1] = g; D[j + 2] = b; D[j + 3] = a * 255;
  }
  const canvas = document.createElement("canvas"); canvas.width = paper.W; canvas.height = paper.H; const g = canvas.getContext("2d") as CanvasRenderingContext2D; g.putImageData(out, 0, 0);
  const border = drawBorder(g, paper, poly, lift, line, pale, R, face);
  const motion = o.timed ? motionPlan(paper, out, border, line, faceColor, [facePencil, wallPencil], face, wallM) : null;
  return { canvas, pad, lift, motion };
}
/* the border, drawn on its own with a darker, sharper pencil, on top of the coloured sheet.
   Firm pressure so it reads clearly, but it is still wax on grain: grainy edges, small gaps, a slight wobble,
   and two passes that never sit exactly on top of each other. */
function drawBorder(g: CanvasRenderingContext2D, paper: Paper, poly: Pt[], lift: number, line: RGB, pale: boolean, R: () => number, face: Float32Array): { d: Float32Array; clock: Float32Array; wallClock: Float32Array | null } | null {
  const pen = new Pencil({ tip: pale ? 1.7 : 1.45, pressure: 1.2, wax: 1 });
  const wob = (pts: Pt[], amp: number, ph: number): Pt[] => { const n = pts.length; return pts.map(([x, y], i): Pt => { const a = (i / n) * TAU; const k = Math.sin(a * 3 + ph) * amp + Math.sin(a * 11 + ph * 2) * amp * 0.4; const j = (i + 1) % n, tx = pts[j][0] - x, ty = pts[j][1] - y, l = Math.hypot(tx, ty) || 1; return [x - (ty / l) * k, y + (tx / l) * k]; }); };
  const closed = (p: Pt[]): Pt[] => [...p, p[0], p[1]];
  const ph1 = R() * 9, ph2 = R() * 9;
  const outline = (shape: Pt[], press: number): void => {
    pen.draw(paper, closed(wob(shape, 0.35, ph1)), { pressureAt: (t) => press * (0.95 + 0.07 * Math.sin(t * 29 + ph1)) });
    pen.draw(paper, closed(wob(shape, 0.5, ph2)), { pressureAt: (t) => press * (0.82 + 0.1 * Math.sin(t * 19 + ph2)) });
  };
  if (lift > 0) outline(poly.map(([x, y]): Pt => [x, y + lift]), 0.9);
  const A = paper.waxOf(pen), wallLine = new Float32Array(A); A.fill(0);
  const wallClock = paper.timed ? Float32Array.from(paper.clockOf(pen)) : null; if (wallClock) paper.clockOf(pen).fill(Infinity);
  outline(poly, 1);
  const img = g.getImageData(0, 0, paper.W, paper.H), D = img.data, dd = paper.timed ? new Float32Array(A.length) : null;
  for (let i = 0; i < A.length; i++) {
    const d = Math.min(1, Math.max(A[i], wallLine[i] * (1 - face[i])) * 1.25); if (d <= 0.01) continue; if (dd) dd[i] = d;
    const j = i * 4, a0 = D[j + 3] / 255, a = a0 + (1 - a0) * d;
    for (let k = 0; k < 3; k++) D[j + k] = (D[j + k] * a0 * (1 - d) + line[k] * d) / a;
    D[j + 3] = a * 255;
  }
  g.putImageData(img, 0, 0);
  return dd ? { d: dd, clock: paper.clockOf(pen), wallClock } : null;
}

/* ---------------------------------------------------------------- motion: play the drawing back, stroke by stroke
   Every stamp of every pencil was numbered while drawing (Paper.timed), and each pixel remembers the stamp that coloured it.
   motionPlan turns that into a schedule in 0..1 of the component's own time:
     0.00-0.30  the outline is sketched first (the face's, then the wall line), the way people draw a shape before colouring it;
     0.18-0.80  the colouring, patch by patch, in the order the hand laid it (face, then the wall strip under it);
     0.70-1.00  (content: written in by CSS, left to right, see goozz-paper.css)
   A pixel no stroke reached (the even under-layer) takes the time of the nearest stroke. */
export const MOTION = { outline: [0, 0.28], fill: [0.28, 0.82], content: [0.76, 1], ramp: 0.035, fps: 12 } as const;   // fps: drawn "on twos", like hand-drawn animation
function nearestTime(T: Float32Array, W: number, H: number, r: number): void {   // fill unset times from the nearest set ones (min filter, rows then columns), a few rounds
  const tmp = new Float32Array(T.length);
  for (let round = 0; round < 3; round++) {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let m = Infinity; for (let k = -r; k <= r; k++) { const xx = x + k; if (xx >= 0 && xx < W) { const v = T[y * W + xx]; if (v < m) m = v; } } tmp[y * W + x] = m; }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (T[i] !== Infinity) continue; let m = Infinity; for (let k = -r; k <= r; k++) { const yy = y + k; if (yy >= 0 && yy < H) { const v = tmp[yy * W + x]; if (v < m) m = v; } } T[i] = m; }
  }
}
function norm(T: Float32Array, mask: (i: number) => boolean, a: number, b: number): void {   // stamp numbers -> a..b (by rank of the first and last stamp that coloured something)
  let lo = Infinity, hi = -Infinity; for (let i = 0; i < T.length; i++) if (mask(i) && T[i] !== Infinity) { if (T[i] < lo) lo = T[i]; if (T[i] > hi) hi = T[i]; }
  const k = hi > lo ? (b - a) / (hi - lo) : 0; for (let i = 0; i < T.length; i++) if (mask(i)) T[i] = T[i] === Infinity ? b : a + (T[i] - lo) * k;
}
function motionPlan(paper: Paper, sheet: ImageData, border: { d: Float32Array; clock: Float32Array; wallClock: Float32Array | null } | null, line: RGB, pencil: RGB, [facePencil, wallPencil]: [Pencil, Pencil], face: Float32Array, wallM: Float32Array | null): PaperMotionData {
  const { W, H } = paper, n = W * H, [f0, f1] = MOTION.fill, [o0, o1] = MOTION.outline;
  const tf = Float32Array.from(paper.clockOf(facePencil)), tw = Float32Array.from(paper.clockOf(wallPencil));
  nearestTime(tf, W, H, 6); if (wallM) nearestTime(tw, W, H, 6);
  norm(tf, (i) => face[i] > 0, f0, f0 + (f1 - f0) * (wallM ? 0.85 : 1));
  if (wallM) { const wm = wallM; norm(tw, (i) => wm[i] > 0, f0 + (f1 - f0) * 0.7, f1); }
  const sf = new Float32Array(n); for (let i = 0; i < n; i++) sf[i] = face[i] > 0 ? tf[i] : wallM && wallM[i] > 0 ? tw[i] : f1;
  const sb = new Float32Array(n);
  if (border) {
    const bd = border.d;
    const tb = Float32Array.from(border.clock), tl = border.wallClock ? Float32Array.from(border.wallClock) : null;
    norm(tb, (i) => bd[i] > 0, o0, o0 + (o1 - o0) * (tl ? 0.75 : 1)); if (tl) norm(tl, (i) => bd[i] > 0, o0 + (o1 - o0) * 0.75, o1);
    for (let i = 0; i < n; i++) { const a = tb[i], b = tl ? tl[i] : Infinity; sb[i] = Math.min(a === Infinity ? o1 : a, b === Infinity ? o1 : b); }
  }
  return { W, H, rgba: sheet.data, sf, sb, d: border ? border.d : new Float32Array(n), line, pencil, dpr: paper.dpr, hatch: paper.hatch };
}
/** draw the sheet as it is at time s (0..1) into ImageData img */
export function motionFrame(m: PaperMotionData, s: number, img: ImageData): void {
  const D = img.data, { rgba, sf, sb, d, line } = m, r = MOTION.ramp, n = sf.length;
  for (let i = 0; i < n; i++) {
    const j = i * 4; let ka = (s - sf[i]) / r; ka = ka <= 0 ? 0 : ka >= 1 ? 1 : ka;
    let a0 = (rgba[j + 3] / 255) * ka, cr = rgba[j], cg = rgba[j + 1], cb = rgba[j + 2];
    let db = d[i]; if (db > 0) { let kb = (s - sb[i]) / r; kb = kb <= 0 ? 0 : kb >= 1 ? 1 : kb; db *= kb; }
    if (db > 0.01) { const a = a0 + (1 - a0) * db; cr = (cr * a0 * (1 - db) + line[0] * db) / a; cg = (cg * a0 * (1 - db) + line[1] * db) / a; cb = (cb * a0 * (1 - db) + line[2] * db) / a; a0 = a; }
    D[j] = cr; D[j + 1] = cg; D[j + 2] = cb; D[j + 3] = a0 * 255;
  }
}
function insetPoly(w: number, h: number, r: number, d: number, seed: number): Pt[] { const p = roundedPoly(w - 2 * d, h - 2 * d, Math.max(0, r - d), rng(seed)).map(([x, y]): Pt => [x + d, y + d]); return [...p, p[0]]; }

/**
 * A seamless square of coloured-pencil wax, for 3D (Goozz Spatial). Same paper, same pencil, same hand:
 * zigzag patches scattered uniformly over a sheet that wraps around, so it tiles without seams.
 * Returns { canvas, coverage }: grey = how much wax sits on each texel (white = full, black = bare paper).
 * The shader turns it into the same two inks as the 2D painter: paper + one pencil per surface colour.
 */
export function paintWaxTile(o: Record<string, number | number[]> = {}): { canvas: HTMLCanvasElement; coverage: number } {
  const num = (k: string, d: number): number => { const v = o[k]; return typeof v === "number" ? v : d; };
  const size = num("size", 512), seed = num("seed", 7), hatch = num("hatch", 145), tip = num("tip", 2.2), pressure = num("pressure", 1.7), wax = num("wax", 0.6), spacing = num("spacing", 1.4);
  const lv = o.length, length: [number, number] = Array.isArray(lv) && lv.length >= 2 ? [lv[0], lv[1]] : [40, 90];
  const R = rng(seed), paper = new Paper(size, size, { dpr: 1, seed, wrap: true }), pen = new Pencil({ tip, pressure, wax }); paper.timed = true;
  const th = rad(hatch), dx = Math.cos(th), dy = Math.sin(th), px = -dy, py = dx, sp0 = tip * spacing;
  const patches = Math.round((size * size * 3) / (((length[0] + length[1]) / 2) * 11 * sp0));
  for (let n = 0; n < patches; n++) {
    const cx = R() * size, cy = R() * size, L = length[0] + R() * (length[1] - length[0]), passes = 6 + ((R() * 10) | 0), sp = sp0 * (0.85 + R() * 0.3), pts: Pt[] = [];
    for (let k = 0; k < passes; k++) {
      const v = (k - passes / 2) * sp, a = -L / 2 + (R() - 0.5) * L * 0.4, b = L / 2 + (R() - 0.5) * L * 0.4, bow = (R() - 0.5) * 2.4;
      const [s0, e0] = k % 2 ? [b, a] : [a, b];
      for (const t of [0, 0.5, 1]) { const u = s0 + (e0 - s0) * t, vb = v + (t === 0.5 ? bow : 0) + (t - 0.5) * sp * 0.8; pts.push([cx + u * dx + vb * px, cy + u * dy + vb * py]); }
    }
    const ph = R() * 9; pen.draw(paper, pts, { pressureAt: (t) => 0.9 + 0.1 * Math.sin(t * 40 + ph) });
  }
  // a person looks over the sheet and fills the spots they missed, so no bare hole is left anywhere
  const A0 = paper.waxOf(pen), cell = Math.round(tip * 8);
  for (let y = 0; y < size; y += cell) for (let x = 0; x < size; x += cell) {
    let s = 0, n = 0; for (let yy = y; yy < y + cell; yy += 2) for (let xx = x; xx < x + cell; xx += 2) { s += A0[(yy % size) * size + (xx % size)]; n++; }
    if (s / n > 0.45) continue;
    const cx = x + cell / 2, cy = y + cell / 2, L = length[0] * 0.6, pts: Pt[] = [];
    for (let k = 0; k < 7; k++) { const v = (k - 3.5) * sp0, [a, b] = k % 2 ? [L / 2, -L / 2] : [-L / 2, L / 2]; pts.push([cx + a * dx + v * px, cy + a * dy + v * py], [cx + b * dx + v * px, cy + b * dy + v * py]); }
    pen.draw(paper, pts);
  }
  const A = paper.waxOf(pen), c = document.createElement("canvas"); c.width = c.height = size;
  const img = new ImageData(size, size); let sum = 0;
  // R = wax; G = when it was drawn (0..1, in stroke order: for motion, the 3D shader plays the drawing back); B = wax
  const T = paper.clockOf(pen); let hi = 0; for (let i = 0; i < T.length; i++) if (T[i] !== Infinity && T[i] > hi) hi = T[i];
  for (let i = 0; i < A.length; i++) { const v = A[i] * 255; sum += A[i]; img.data[i * 4] = img.data[i * 4 + 2] = v; img.data[i * 4 + 1] = T[i] === Infinity ? 255 : (T[i] / hi) * 255; img.data[i * 4 + 3] = 255; }
  (c.getContext("2d") as CanvasRenderingContext2D).putImageData(img, 0, 0);
  return { canvas: c, coverage: sum / A.length };
}
