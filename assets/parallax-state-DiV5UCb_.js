var e=`// The camera of a Goozz Spatial parallax scene as arithmetic. It is the 2D camera (cam.ts, the copy of src/lib/camera.ts)
// mapped into a diorama of real depth: a layer of depth d stands at z = distance * (1 - 1/d), scaled by 1/d, so that at
// rest every layer shows at the size it is drawn, and a camera that pans or dollies moves the layers by their distance
// exactly as the 2D layers move by their depth. The scene moves, not the viewer: the rig below is what a group carries so
// the diorama looks as if the 2D camera stood in front of it, whatever camera the viewer has (orbit, head, hand).
// Dependency-free: pnpm test runs without node_modules.

import { camera, STAGE, type Cam } from "./cam";

export const PARALLAX = {
  /** The frame of the diorama in metres: 16:9. */
  size: [1.6, 0.9],
  /** How far the camera stands from the focus plane (depth 1) at zoom 1, in metres. */
  distance: 1.2,
  /** The smallest depth a layer takes: a layer at depth 0 would be infinitely far. */
  minDepth: 0.2,
} as const;

export type ParallaxOptions = { size?: readonly [number, number]; distance?: number; tilt?: number };

/** Where a layer of \`depth\` stands (z, metres, behind the focus plane when negative) and the scale that keeps its drawn size. */
export function layerPlacement(depth: number, distance: number = PARALLAX.distance): { z: number; scale: number } {
  const d = Math.max(PARALLAX.minDepth, depth);
  return { z: distance * (1 - 1 / d), scale: 1 / d };
}

export type ParallaxRig = {
  /** The tilt of the whole diorama about its centre, radians about x and y: rx tips the top away, ry the right side away, as in CSS. */
  tilt: [number, number, number];
  /** The rig below the tilt: a roll about z and the move that stands the camera at its place. */
  roll: [number, number, number];
  position: [number, number, number];
};

/**
 * The rig of a camera: tilt (outer group, rotation) then roll and position (inner group). A point p of the diorama lands
 * at Rz(-roll) * (p - camera) + (0, 0, distance), where the camera is at the stage point it looks at, \`distance / zoom\` out.
 * The at-rest camera is the identity, so the layers stand where they are placed.
 */
export function parallaxRig(cam: Cam, { size = PARALLAX.size, distance = PARALLAX.distance, tilt = 1 }: ParallaxOptions = {}): ParallaxRig {
  const c = camera(cam);
  const u = ((c.x - STAGE / 2) / STAGE) * size[0];
  const v = -((c.y - STAGE / 2) / STAGE) * size[1];
  const w = distance / c.z;
  const a = (-c.roll * Math.PI) / 180;
  const ru = u * Math.cos(a) - v * Math.sin(a);
  const rv = u * Math.sin(a) + v * Math.cos(a);
  const deg = Math.PI / 180;
  const zero = (n: number) => (n === 0 ? 0 : n);
  return {
    tilt: [zero(-c.rx * tilt * deg), zero(c.ry * tilt * deg), 0],
    roll: [0, 0, zero(a)],
    position: [zero(-ru), zero(-rv), zero(distance - w)],
  };
}
`;export{e as default};