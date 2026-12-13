var e=`// The keyframed camera of Goozz Spatial: keys of position, target and field of view, eased in time, with a portrait
// pull-back and shake impulses. It takes its time from t, else the nearest SpatialClock, else the live clock, and
// assigns the canvas camera on every render; it renders nothing. So it needs the orbit controls off while it is
// enabled (SpatialOrbitControls enabled={false}), or the two fight over the camera. enabled={false} leaves the camera
// alone, to orbit by hand. Under reduced motion without t the camera rests on the last key.
import * as React from "react";
import type * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { useSpatialTime } from "../clock";
import { cameraFrame, type CameraKey, type CameraPortrait, type CameraShake } from "../camera-state";

export type SpatialCameraPathProps = {
  /** The shots: at time \`at\` the camera is at \`position\`, looking at \`target\`, \`fov\` degrees wide (default 40); eased between keys. At least one, sorted by \`at\`. */
  keys: readonly CameraKey[];
  /** Seconds. Else the nearest SpatialClock, else the live clock. Under reduced motion without \`t\` the camera rests on the last key. */
  t?: number;
  /** Impulses that rattle the camera: { at, amount (metres), width? (seconds, default 0.15) }. */
  shakes?: readonly CameraShake[];
  /** "auto" (default): a portrait canvas pulls back and widens; true or false force it; { pullBack, widen } tunes it. */
  portrait?: boolean | "auto" | CameraPortrait;
  /** false leaves the camera alone, to orbit by hand. Default true. */
  enabled?: boolean;
  /** Seconds: the time wraps at this length (a live loop). Default none. */
  loop?: number;
};

function SpatialCameraPath({ keys, t, shakes, portrait = "auto", enabled = true, loop }: SpatialCameraPathProps) {
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);
  const invalidate = useThree((state) => state.invalidate);
  const last = keys.length ? keys[keys.length - 1].at : 0;
  const raw = useSpatialTime(t, { rest: last, active: enabled });
  const time = loop && loop > 0 ? raw % loop : raw;
  const tall = portrait === "auto" ? size.height > size.width : portrait;
  const shot = cameraFrame(time, keys, { shakes, portrait: tall });
  // No dependency array on purpose: the camera follows every render, and a render happens when the time changes.
  React.useLayoutEffect(() => {
    const lens = camera as THREE.PerspectiveCamera;
    if (!enabled || !lens.isPerspectiveCamera) return;
    lens.position.set(shot.position[0], shot.position[1], shot.position[2]);
    lens.fov = shot.fov;
    lens.updateProjectionMatrix();
    lens.lookAt(shot.target[0], shot.target[1], shot.target[2]);
    invalidate();
  });
  return null;
}
export { SpatialCameraPath };
`;export{e as default};