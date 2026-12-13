var e=`// The camera of a Goozz Spatial scene as arithmetic: keys of position, target and field of view eased
// between their neighbours, a portrait pull-back that widens the view, and shake impulses that wobble the position.
// \`at\` is the clock time a key is reached. Pure functions of time, so a frame always draws the same picture.
// Dependency-free: pnpm test runs without node_modules.

import { ease, keyframes, pulse, type Ease, type Vec3 } from "./timing";

export const CAMERA = {
  /** The vertical field of view, in degrees, of a key that gives none. */
  fov: 40,
  /** The half-width of an impulse in seconds, and the two rates of the wobble. */
  shake: { width: 0.15, x: 91, y: 77 },
  /** The distance multiplier of a portrait frame, and the degrees its field of view widens by. */
  portrait: { pullBack: 1.55, widen: 14 },
} as const;

export type CameraKey = { at: number; position: Vec3; target: Vec3; fov?: number };
export type CameraShot = { position: [number, number, number]; target: [number, number, number]; fov: number };
export type CameraShake = { at: number; amount: number; width?: number };
export type CameraPortrait = { pullBack?: number; widen?: number };

/** The camera at \`t\`: each key's position, target and field of view eased between the keys around \`t\`. */
export function cameraAt(t: number, keys: readonly CameraKey[], curve: Ease = ease.inOut): CameraShot {
  if (!keys.length) throw new Error("cameraAt needs at least one key");
  for (let i = 1; i < keys.length; i++) {
    if (keys[i].at < keys[i - 1].at) throw new Error("cameraAt keys must be sorted by time");
  }
  const track = <V extends number | readonly number[]>(pick: (k: CameraKey) => V) => keys.map((k) => ({ at: k.at, value: pick(k) }));
  const position = keyframes(t, track((k) => k.position as readonly number[]), curve);
  const target = keyframes(t, track((k) => k.target as readonly number[]), curve);
  const fov = keyframes(t, track((k) => k.fov ?? CAMERA.fov), curve);
  return {
    position: [position[0], position[1], position[2]],
    target: [target[0], target[1], target[2]],
    fov,
  };
}

/** The offset of the camera at \`t\` from its shakes: a wobble of each impulse's amount, falling to 0 over its width. */
export function cameraShake(t: number, shakes: readonly CameraShake[]): [number, number, number] {
  const s = shakes.reduce((sum, k) => sum + pulse(t, k.at, k.width ?? CAMERA.shake.width) * k.amount, 0);
  return [Math.sin(t * CAMERA.shake.x) * s, Math.cos(t * CAMERA.shake.y) * s, 0];
}

/** A portrait shot: the camera pulled back along its view line and its field of view widened. \`false\` is a copy. */
export function cameraPortrait(shot: CameraShot, portrait: boolean | CameraPortrait = true): CameraShot {
  if (portrait === false) {
    return { position: [shot.position[0], shot.position[1], shot.position[2]], target: [shot.target[0], shot.target[1], shot.target[2]], fov: shot.fov };
  }
  const { pullBack = CAMERA.portrait.pullBack, widen = CAMERA.portrait.widen } = portrait === true ? {} : portrait;
  const [tx, ty, tz] = shot.target;
  const [px, py, pz] = shot.position;
  return {
    position: [tx + (px - tx) * pullBack, ty + (py - ty) * pullBack, tz + (pz - tz) * pullBack],
    target: [tx, ty, tz],
    fov: Math.min(120, shot.fov + widen),
  };
}

/** The camera drawn for a frame: the keyed shot, pulled back when portrait, then shaken. The target is not shaken. */
export function cameraFrame(
  t: number,
  keys: readonly CameraKey[],
  options: { shakes?: readonly CameraShake[]; portrait?: boolean | CameraPortrait; curve?: Ease } = {},
): CameraShot {
  const { shakes = [], portrait = false, curve } = options;
  const shot = cameraPortrait(cameraAt(t, keys, curve), portrait);
  const [dx, dy, dz] = cameraShake(t, shakes);
  return { ...shot, position: [shot.position[0] + dx, shot.position[1] + dy, shot.position[2] + dz] };
}
`;export{e as default};