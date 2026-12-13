var e=`// Pure camera arithmetic for parallax scenes: a camera over a 1000 by 1000 stage, keyframes with cuts and easing,
// a log zoom, hand-held drift and impact kicks, the transform of a layer at a depth, and the ragged edge of a paper
// tear. Every function takes a time in seconds (or a progress) and returns numbers, so a GoozzFrame, a video render
// and a test draw the same picture for the same time, and nothing reads Math.random.
// This is the Goozz Spatial copy of src/lib/camera.ts (a foundation file cannot import @/lib); tests/spatial-parallax.test.mjs
// holds the two together, so edit both or neither.

import { ease, lerp, progress, type Ease } from "./timing";

/** The stage is this many units on each side, whatever size the box it fills. */
export const STAGE = 1000;

/** A camera looking at (x, y) of the stage, zoomed by z (1 shows it all, 2 half of each side), tilted by rx and ry and rolled, in degrees. */
export type Cam = { x: number; y: number; z: number; rx?: number; ry?: number; roll?: number };
/** A camera with every field given. */
export type CamState = Required<Cam>;
/** The whole stage, nothing tilted. */
export const WIDE: CamState = { x: STAGE / 2, y: STAGE / 2, z: 1, rx: 0, ry: 0, roll: 0 };

export type CamEase = "inOut" | "out" | "in" | "linear";
/**
 * A camera at a time. Between two keys the camera eases from the earlier to the later with the later key's \`ease\`
 * (default inOut); a key with \`cut\` instead holds the earlier camera until its time and then jumps: a camera switch.
 */
export type CamKey = { at: number; cam: Cam; cut?: boolean; ease?: CamEase };
/** A burst of shake: \`amount\` stage units at its peak at \`at\`, falling away linearly over \`duration\` seconds (default 0.7). */
export type CamKick = { at: number; amount?: number; duration?: number };

const CURVES: Record<CamEase, Ease> = { inOut: ease.inOut, out: ease.out, in: ease.in, linear: ease.linear };
const MIN_ZOOM = 1e-3;

/** A camera with the fields it leaves out filled in from the whole-stage camera. */
export function camera(cam: Cam): CamState {
  return {
    x: cam.x ?? WIDE.x,
    y: cam.y ?? WIDE.y,
    z: Math.max(MIN_ZOOM, cam.z ?? WIDE.z),
    rx: cam.rx ?? 0,
    ry: cam.ry ?? 0,
    roll: cam.roll ?? 0,
  };
}

/** Blends two cameras: position, tilt and roll linearly, zoom in log space so a zoom feels even from 1x to 4x. */
export function camMix(a: Cam, b: Cam, u: number): CamState {
  const from = camera(a);
  const to = camera(b);
  return {
    x: lerp(from.x, to.x, u),
    y: lerp(from.y, to.y, u),
    z: Math.exp(lerp(Math.log(from.z), Math.log(to.z), u)),
    rx: lerp(from.rx, to.rx, u),
    ry: lerp(from.ry, to.ry, u),
    roll: lerp(from.roll, to.roll, u),
  };
}

/** The camera at \`t\` along keys sorted by time: the first before the first key, the last after the last key. */
export function camAt(t: number, keys: readonly CamKey[]): CamState {
  if (!keys.length) return { ...WIDE };
  for (let i = 1; i < keys.length; i++) {
    if (keys[i].at < keys[i - 1].at) throw new Error("camAt keys must be sorted by time");
  }
  if (t <= keys[0].at) return camera(keys[0].cam);
  for (let i = 1; i < keys.length; i++) {
    const a = keys[i - 1];
    const b = keys[i];
    if (t < b.at) return b.cut ? camera(a.cam) : camMix(a.cam, b.cam, progress(t, a.at, b.at, CURVES[b.ease ?? "inOut"]));
  }
  return camera(keys[keys.length - 1].cam);
}

/** The length of a path in seconds: the time of its last key. */
export const camLength = (keys: readonly CamKey[]) => (keys.length ? keys[keys.length - 1].at : 0);

/** The shake of one burst at \`t\`: \`amount\` at \`at\`, falling to 0 over \`duration\` seconds. 0 before \`at\` and after the end. */
export const camKick = (t: number, at: number, amount = 10, duration = 0.7) =>
  t >= at && t < at + duration ? amount * (1 - (t - at) / duration) : 0;

/** The total shake at \`t\` of every burst, in stage units. */
export const camShake = (t: number, kicks: readonly CamKick[]) => kicks.reduce((sum, k) => sum + camKick(t, k.at, k.amount, k.duration), 0);

/** A phase for the drift: the same for the same seed and slot, spread by the golden ratio, no random number. */
const phase = (seed: number, slot: number) => slot + seed * 1.6180339887 * (slot + 1);
/** A wobble of two sines at rate \`f\`, in -1..1. */
const wobble = (t: number, f: number, p: number) => Math.sin(t * f + p) * 0.6 + Math.sin(t * f * 2.3 + p * 1.7) * 0.4;

export type HandheldOptions = {
  /** How much the camera drifts, 1 for a held camera, 0 for a locked one. Default 1. */
  amount?: number;
  /** Shake in stage units on top of the drift (see camShake). Default 0. */
  shake?: number;
  /** Another seed is another drift. Default 0. */
  seed?: number;
};

/** The camera as if held by hand: a slow drift of position and roll, and a fast shake of \`shake\` stage units. Deterministic in \`t\` and \`seed\`. */
export function handheld(cam: Cam, t: number, { amount = 1, shake = 0, seed = 0 }: HandheldOptions = {}): CamState {
  const c = camera(cam);
  return {
    ...c,
    x: c.x + wobble(t, 0.7, phase(seed, 1)) * 4 * amount + wobble(t, 31, phase(seed, 2)) * shake,
    y: c.y + wobble(t, 0.6, phase(seed, 4)) * 3 * amount + wobble(t, 27, phase(seed, 5)) * shake,
    roll: c.roll + wobble(t, 0.5, phase(seed, 3)) * 0.3 * amount + wobble(t, 23, phase(seed, 1)) * shake * 0.04,
  };
}

export type CamFrameOptions = {
  /** Drift amount, 0 for none. Default 0. */
  handheld?: number;
  /** Seed of the drift. Default 0. */
  seed?: number;
  /** Bursts of shake. */
  kicks?: readonly CamKick[];
};

/** The camera drawn at \`t\`: the keyed camera, then its drift and the shake of every kick. With neither, the keyed camera itself. */
export function camFrame(t: number, keys: readonly CamKey[], { handheld: drift = 0, seed = 0, kicks = [] }: CamFrameOptions = {}): CamState {
  const base = camAt(t, keys);
  const shake = camShake(t, kicks);
  return drift || shake ? handheld(base, t, { amount: drift, shake, seed }) : base;
}

/** How a layer at one depth sits in the camera: its zoom, the stage point it is centred on, and its roll in degrees. */
export type LayerView = { scale: number; x: number; y: number; roll: number };

/**
 * Depth 1 moves and zooms with the camera; below 1 is farther (it moves and zooms less); above 1 is nearer (more).
 * Zoom grows as z to the power of the depth, so the layers separate smoothly. A layer rolls with the camera up to depth 1.
 */
export function layerView(cam: Cam, depth: number): LayerView {
  const c = camera(cam);
  return {
    scale: c.z ** depth,
    x: STAGE / 2 + (c.x - STAGE / 2) * depth,
    y: STAGE / 2 + (c.y - STAGE / 2) * depth,
    roll: c.roll * Math.min(1, depth),
  };
}

const fixed = (n: number, digits: number) => (Object.is(Math.round(n * 10 ** digits), -0) ? 0 : n).toFixed(digits);

/**
 * The individual \`translate\`, \`rotate\` and \`scale\` properties of a layer that fills the stage box: translate in % of the
 * box, rotate and scale about its centre. Set them as style properties (not \`transform\`) and the layer follows the camera.
 */
export function layerStyle(cam: Cam, depth: number): { translate: string; rotate: string; scale: string } {
  const v = layerView(cam, depth);
  const a = (v.roll * Math.PI) / 180;
  const dx = (STAGE / 2 - v.x) * v.scale;
  const dy = (STAGE / 2 - v.y) * v.scale;
  const tx = dx * Math.cos(a) - dy * Math.sin(a);
  const ty = dx * Math.sin(a) + dy * Math.cos(a);
  return {
    translate: \`\${fixed(tx / (STAGE / 100), 3)}% \${fixed(ty / (STAGE / 100), 3)}%\`,
    rotate: \`\${fixed(v.roll, 3)}deg\`,
    scale: fixed(v.scale, 4),
  };
}

/** The same layer as an SVG \`transform\` over the 1000 by 1000 stage, for art drawn in an <svg viewBox="0 0 1000 1000">. */
export function layerSvgTransform(cam: Cam, depth: number): string {
  const v = layerView(cam, depth);
  return \`translate(\${STAGE / 2} \${STAGE / 2}) rotate(\${fixed(v.roll, 3)}) scale(\${fixed(v.scale, 4)}) translate(\${fixed(-v.x, 2)} \${fixed(-v.y, 2)})\`;
}

/** The tilt of the whole scene for a camera, in degrees, scaled by \`strength\`, and the scale that keeps the tilted scene covering its frame. */
export function tiltOf(cam: Cam, strength = 1): { rx: number; ry: number; cover: number } {
  const c = camera(cam);
  const rx = c.rx * strength;
  const ry = c.ry * strength;
  return { rx, ry, cover: 1 + (Math.abs(rx) + Math.abs(ry)) * 0.012 };
}

// ---------------------------------------------------------------------------------------------------- paper tear

/** The way a tear travels: \`right\` rips from the left edge to the right edge and so on. */
export type TearDirection = "right" | "left" | "down" | "up";
export type TearOptions = {
  /** Another seed is another ragged line. Default 5. */
  seed?: number;
  /** Which way it travels. Default right. */
  direction?: TearDirection;
  /** How many segments the edge has. Default 28. */
  steps?: number;
  /** How ragged it is, as a % of the box (the width of the scatter). Default 4.6. */
  jag?: number;
  /** How far the edge wanders in a slow wave, as a % of the box. Default 1.8. */
  wave?: number;
  /** Moves the line along the travel axis, as a % of the box: the shadow of a torn sheet. Default 0. */
  offset?: number;
};
export type Point = readonly [number, number];

/** A small seeded generator (mulberry32): the same seed gives the same run of numbers in 0..1. */
export function seeded(seed: number): () => number {
  let s = (seed | 0) + 0x6d2b79f5;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let r = Math.imul(s ^ (s >>> 15), 1 | s);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

/** Where the leading edge of a tear stands at \`progress\` 0..1, in % of the box along its travel: it starts and ends 8% outside. */
export const tearEdgeAt = (p: number) => -8 + Math.min(1, Math.max(0, p)) * 116;

/** A point of the canonical tear (travelling right, the edge running down) turned to a direction. Coordinates are % of the box. */
function turn([x, y]: Point, direction: TearDirection): [number, number] {
  switch (direction) {
    case "left": return [100 - x, y];
    case "down": return [y, x];
    case "up": return [y, 100 - x];
    default: return [x, y];
  }
}

/** The ragged line of a tear at \`progress\` 0..1 as points in % of the box. The scatter of each point is fixed by the seed, so the line keeps its shape as it travels. */
export function tearEdge(progress: number, { seed = 5, direction = "right", steps = 28, jag = 4.6, wave = 1.8, offset = 0 }: TearOptions = {}): [number, number][] {
  const random = seeded(seed);
  const edge = tearEdgeAt(progress) + offset;
  const step = 100 / steps;
  const points: [number, number][] = [];
  for (let i = -1; i <= steps + 1; i++) {
    const y = i * step;
    points.push(turn([edge + (random() - 0.5) * jag + Math.sin(y / 7) * wave, y], direction));
  }
  return points;
}

/** The polygon, in % of the box, of the scene that has not been torn away yet: the box on the far side of the ragged line. */
export function tearOutgoing(points: readonly Point[], direction: TearDirection = "right"): [number, number][] {
  return [turn([106, -4], direction), ...points.map((p) => [p[0], p[1]] as [number, number]), turn([106, 104], direction)];
}

/** \`tearOutgoing\` as a CSS \`polygon()\`, for \`clip-path\`. */
export function tearClipPath(points: readonly Point[], direction: TearDirection = "right"): string {
  return \`polygon(\${tearOutgoing(points, direction).map(([x, y]) => \`\${fixed(x, 2)}% \${fixed(y, 2)}%\`).join(", ")})\`;
}

/** The progress of a tear that starts at \`at\` and takes \`duration\` seconds: 0 before, 1 after. */
export const tearProgress = (t: number, at: number, duration: number, curve: Ease = ease.linear) => progress(t, at, at + duration, curve);

/** How strongly a fade shows the torn-away scene at \`progress\`: 1 before the tear, 0 after. For readers who prefer less motion. */
export const tearFade = (p: number) => 1 - ease.inOut(Math.min(1, Math.max(0, p)));
`;export{e as default};