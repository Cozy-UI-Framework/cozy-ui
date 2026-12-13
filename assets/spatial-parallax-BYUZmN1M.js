var e=`// A parallax scene in depth (the 2D ParallaxScene in src/components/ui/parallax-scene.tsx): layers stand at real z
// depths in a diorama and the same camera path, kicks and hand-held drift (cam.ts, the copy of src/lib/camera.ts) move
// them, so the layers separate by their distance as they do by their depth in 2D. The scene moves, not the viewer: the
// orbit, a headset or a hand look at a diorama that is already framed, and the viewer's own movement adds true parallax.
// Time is \`t\`, else the nearest SpatialClock, else the live clock. Under reduced motion without \`t\` the camera holds on
// the first key with no drift or shake. Nothing here is drawn: layers hold what the app puts in them.
import * as React from "react";
import { camFrame, camera, type Cam, type CamKey, type CamKick } from "../cam";
import { useSpatialTime } from "../clock";
import { prefersReducedMotion } from "../material";
import { layerPlacement, PARALLAX, parallaxRig } from "../parallax-state";

export type SpatialParallaxProps = {
  /** A camera you control (a drag, a slider). It wins over \`path\`. The stage is 1000 by 1000 units: x and y are where it looks, z the zoom. */
  camera?: Cam;
  /** A camera path in seconds: eased keys, \`cut\` keys jump. The same keys as the 2D ParallaxScene. */
  path?: readonly CamKey[];
  /** Seconds. Else the nearest SpatialClock, else the live clock. */
  t?: number;
  /** Hand-held drift: true for 1, a number for more or less, \`{ amount, seed }\` for another drift. Default off. */
  handheld?: boolean | number | { amount?: number; seed?: number };
  /** Impact shakes: { at, amount (stage units), duration (seconds) }. */
  shakes?: readonly CamKick[];
  /** How much the camera's rx and ry tilt the whole diorama. 0 turns it off. Default 1. */
  tilt?: number;
  /** The frame of the diorama in metres, width then height. Default 1.6 by 0.9. */
  size?: readonly [number, number];
  /** How far the camera stands from the focus plane at zoom 1, in metres. Default 1.2. */
  distance?: number;
  /** Where the middle of the focus plane stands. Default the origin. */
  position?: [number, number, number];
  /** The name of the piece in the scene. */
  id?: string;
  children?: React.ReactNode;
};

const Context = React.createContext<number>(PARALLAX.distance);

function SpatialParallax({ camera: given, path, t, handheld: drift, shakes, tilt = 1, size = PARALLAX.size, distance = PARALLAX.distance, position, id, children }: SpatialParallaxProps) {
  const timed = !!path?.length || !!drift || !!shakes?.length;
  const time = useSpatialTime(t, { rest: 0, active: timed });
  const reduced = prefersReducedMotion() && t === undefined;
  const amount = typeof drift === "object" ? (drift.amount ?? 1) : drift === true ? 1 : drift || 0;
  const seed = typeof drift === "object" ? (drift.seed ?? 0) : 0;
  const held = given ? camera(given) : camFrame(time, path ?? []);
  const cam = reduced ? held : camFrame(time, [{ at: 0, cam: held }], { handheld: amount, seed, kicks: shakes });
  const rig = parallaxRig(cam, { size, distance, tilt });
  return (
    <Context.Provider value={distance}>
      <group name={id} position={position}>
        <group rotation={rig.tilt}>
          <group rotation={rig.roll} position={rig.position}>
            {children}
          </group>
        </group>
      </group>
    </Context.Provider>
  );
}

export type SpatialParallaxLayerProps = {
  /** 1 stands on the focus plane and moves with the camera; below 1 is farther back, above 1 nearer. Default 1. */
  depth?: number;
  children?: React.ReactNode;
};

/** One plane of a SpatialParallax at its real distance. Its content is laid out in metres as if at depth 1: the layer scales it to keep its drawn size. */
function SpatialParallaxLayer({ depth = 1, children }: SpatialParallaxLayerProps) {
  const distance = React.useContext(Context);
  const place = layerPlacement(depth, distance);
  return (
    <group position={[0, 0, place.z]} scale={place.scale} userData={{ depth }}>
      {children}
    </group>
  );
}

export { SpatialParallax, SpatialParallaxLayer };
`;export{e as default};