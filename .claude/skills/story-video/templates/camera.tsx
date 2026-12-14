import React, { createContext, useContext } from "react";
// Easing helpers, kept here so the file stands alone.
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
export const lerp = (a: number, b: number, x: number) => a + (b - a) * x;

/** A camera over the 1000x1000 stage: looks at (x, y), zoom z, tilt rx/ry (degrees, 2.5D), roll. */
export type Cam = { x: number; y: number; z: number; rx?: number; ry?: number; roll?: number };
export type Key = { t: number; cam: Cam; cut?: boolean; e?: "inout" | "out" | "lin" };
export const WIDE: Cam = { x: 500, y: 500, z: 1 };

/** Camera at time t from keyframes. A key with `cut` jumps there at its time (a camera switch); others ease from the previous key. */
export function camAt(keys: Key[], t: number): Cam {
  if (!keys.length) return WIDE;
  if (t <= keys[0].t) return keys[0].cam;
  for (let i = 1; i < keys.length; i++) {
    const a = keys[i - 1], b = keys[i];
    if (t < b.t) {
      if (b.cut) return a.cam;
      const k = clamp((t - a.t) / (b.t - a.t)), f = b.e === "lin" ? k : b.e === "out" ? easeOut(k) : ease(k);
      return mix(a.cam, b.cam, f);
    }
  }
  return keys[keys.length - 1].cam;
}
function mix(a: Cam, b: Cam, f: number): Cam {
  return {
    x: lerp(a.x, b.x, f), y: lerp(a.y, b.y, f), z: Math.exp(lerp(Math.log(a.z), Math.log(b.z), f)),
    rx: lerp(a.rx ?? 0, b.rx ?? 0, f), ry: lerp(a.ry ?? 0, b.ry ?? 0, f), roll: lerp(a.roll ?? 0, b.roll ?? 0, f),
  };
}
/** Hand-held drift plus an optional shake (amount in stage px). */
export function handheld(c: Cam, t: number, shake = 0, drift = 1): Cam {
  const n = (f: number, p: number) => Math.sin(t * f + p) * 0.6 + Math.sin(t * f * 2.3 + p * 1.7) * 0.4;
  return {
    ...c,
    x: c.x + n(0.7, 1) * 4 * drift + n(31, 2) * shake,
    y: c.y + n(0.6, 4) * 3 * drift + n(27, 5) * shake,
    roll: (c.roll ?? 0) + n(0.5, 3) * 0.3 * drift + n(23, 1) * shake * 0.04,
  };
}
/** A burst of shake that decays after `at`. */
export const kick = (t: number, at: number, amp = 10, dur = 0.7) => (t >= at && t < at + dur ? amp * (1 - (t - at) / dur) : 0);

const CamCtx = createContext<Cam>(WIDE);
export const CameraProvider = CamCtx.Provider;
export const useCam = () => useContext(CamCtx);

/**
 * A parallax layer. depth 1 moves with the camera; below 1 is farther (moves and zooms less), above 1 is nearer (moves more).
 * blur softens near or far layers like a shallow depth of field.
 */
export function Layer({ depth = 1, blur = 0, children }: { depth?: number; blur?: number; children: React.ReactNode }) {
  const c = useCam();
  const z = Math.pow(c.z, depth), x = 500 + (c.x - 500) * depth, y = 500 + (c.y - 500) * depth, r = (c.roll ?? 0) * Math.min(1, depth);
  return (
    <g transform={`translate(500 500) rotate(${r.toFixed(3)}) scale(${z.toFixed(4)}) translate(${(-x).toFixed(2)} ${(-y).toFixed(2)})`} filter={blur ? `url(#blur${blur})` : undefined}>
      {children}
    </g>
  );
}
export function BlurDefs() {
  return (
    <defs>
      {[1, 2, 3, 4].map((b) => (
        <filter key={b} id={`blur${b}`} x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={b * 1.5} /></filter>
      ))}
    </defs>
  );
}
