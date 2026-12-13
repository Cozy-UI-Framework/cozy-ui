/* The text mask of Paper's painted faces, baked on the CPU once per canvas repaint (instead of 24 texture taps per fragment).
   For each mask texel it computes what the shader used to compute from two rings of 12 taps around the fragment:
     around: the mean (linear) rgb of a ring 12 source texels out;
     far:    the largest sRGB colour distance (and 1 - alpha) between the texel and that ring;
     near:   the largest sRGB colour distance between the texel and a ring 26 texels out.
   Packed into two byte arrays: rgba = [around.rgb (colour space of the source), far / FAR_MAX] and near = max(near, far) / FAR_MAX.
   The mask is made at 1/k of the source (k = 1 up to 512 px, 2 to 1024, 4 to 2048 ...), but the rings are walked in SOURCE texels,
   so a thin stroke is still found; linear filtering upsamples it. Pure: no DOM, no three. */

export const MASK_FAR_MAX = 0.25;   // the shader only needs 0.07..0.16: distances above this are clamped
const RING_FAR = 12, RING_NEAR = 26, TAPS = 12;

export type TextMask = { w: number; h: number; rgba: Uint8Array; near: Uint8Array };

const srgbToLinear = (v: number): number => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
const linearToSrgb = (v: number): number => (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055);

/** mask size for a source size: about 512 px on the long side, never upsampled */
export function maskStep(w: number, h: number): number {
  return Math.max(1, Math.floor(Math.max(w, h) / 512));
}

/** @param data RGBA bytes of the source, row 0 at the top (canvas order)
 *  @param srgb the source texture is sRGB-encoded (the GPU hands the shader linear values)
 *  @param flipY the texture is flipped (three's default): the mask's row 0 is the bottom of the canvas */
export function bakeTextMask(data: ArrayLike<number>, w: number, h: number, srgb = true, flipY = true): TextMask {
  const k = maskStep(w, h), mw = Math.max(1, Math.floor(w / k)), mh = Math.max(1, Math.floor(h / k));
  const lin = new Float32Array(256), snd = new Float32Array(256);   // byte -> linear, byte -> what the shader's ppS makes of it
  for (let i = 0; i < 256; i++) { lin[i] = srgb ? srgbToLinear(i / 255) : i / 255; snd[i] = Math.pow(lin[i], 1 / 2.2); }
  // ring offsets in source texels; canvas rows run down, the shader's v runs up, hence -sin
  const ring = (r: number, phase: number): Int32Array => { const o = new Int32Array(TAPS * 2); for (let i = 0; i < TAPS; i++) { const a = i * 0.5236 + phase; o[i * 2] = Math.round(Math.cos(a) * r); o[i * 2 + 1] = Math.round(-Math.sin(a) * r); } return o; };
  const far = ring(RING_FAR, 0), nr = ring(RING_NEAR, 0.26);
  const rgba = new Uint8Array(mw * mh * 4), near = new Uint8Array(mw * mh);
  const inv = 255 / MASK_FAR_MAX;
  for (let my = 0; my < mh; my++) {
    const sy = Math.min(h - 1, Math.floor((my + 0.5) * k)), row = flipY ? mh - 1 - my : my;
    for (let mx = 0; mx < mw; mx++) {
      const sx = Math.min(w - 1, Math.floor((mx + 0.5) * k)), c = (sy * w + sx) * 4;
      const dr = snd[data[c]], dg = snd[data[c + 1]], db = snd[data[c + 2]];
      let ar = 0, ag = 0, ab = 0, fmax = 0;
      for (let i = 0; i < TAPS * 2; i += 2) {
        const x = Math.min(w - 1, Math.max(0, sx + far[i])), y = Math.min(h - 1, Math.max(0, sy + far[i + 1])), q = (y * w + x) * 4;
        const r = data[q], g = data[q + 1], b = data[q + 2];
        ar += lin[r]; ag += lin[g]; ab += lin[b];
        const e0 = dr - snd[r], e1 = dg - snd[g], e2 = db - snd[b], d = Math.sqrt(e0 * e0 + e1 * e1 + e2 * e2), a = 1 - data[q + 3] / 255;
        if (d > fmax) fmax = d; if (a > fmax) fmax = a;
      }
      let nmax = fmax;
      for (let i = 0; i < TAPS * 2; i += 2) {
        const x = Math.min(w - 1, Math.max(0, sx + nr[i])), y = Math.min(h - 1, Math.max(0, sy + nr[i + 1])), q = (y * w + x) * 4;
        const e0 = dr - snd[data[q]], e1 = dg - snd[data[q + 1]], e2 = db - snd[data[q + 2]], d = Math.sqrt(e0 * e0 + e1 * e1 + e2 * e2);
        if (d > nmax) nmax = d;
      }
      const o = (row * mw + mx) * 4, enc = (v: number): number => Math.round(255 * (srgb ? linearToSrgb(v / TAPS) : v / TAPS));
      rgba[o] = enc(ar); rgba[o + 1] = enc(ag); rgba[o + 2] = enc(ab);
      rgba[o + 3] = Math.min(255, Math.round(fmax * inv));
      near[row * mw + mx] = Math.min(255, Math.round(nmax * inv));
    }
  }
  return { w: mw, h: mh, rgba, near };
}
