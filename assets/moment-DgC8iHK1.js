var e=`// The clock and the layer of a game moment (speed lines, flash, cut-in, charge, victory banner, counters). A moment is
// a pure function of its clock time \`t\` (see moment-state.ts). \`useSpatialMoment\` takes that time from the piece's
// own \`t\`, else the nearest <SpatialClock>, else the live clock; \`SpatialMomentLayer\` stands in front of the camera
// and gives its pieces a frame of the view's size, so a moment is drawn in the same place as the 2D one is in the page.
import * as React from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { useSpatialTime } from "./clock";
import { prefersReducedMotion, type GoozzSpatialMaterial } from "./material";
import { SPATIAL_LAYER_DISTANCE } from "./layer-rule";
import { SpatialSessionContext } from "./layer";
import { useGoozzSpatialTheme } from "./theme";

export type SpatialMomentOptions = {
  /** The clock time the moment starts at, in seconds. Default 0. */
  at?: number;
  /** The time, after \`at\`, that a moment shows when reduced motion is on and no clock drives it. Default 1. */
  rest?: number;
};

export type SpatialMoment = {
  /** The clock time now, in seconds. */
  t: number;
  at: number;
  /** True when a <SpatialClock> sets the time: the picture is then the same at the same time, every render. */
  frame: boolean;
  /** True only when the settled state is shown because of reduced motion. */
  reduced: boolean;
};

/** The clock for one moment: \`t\` from \`useSpatialTime\`, reduced motion giving \`at + rest\`. */
export function useSpatialMoment({ at = 0, rest = 1 }: SpatialMomentOptions = {}): SpatialMoment {
  const t = useSpatialTime(undefined, { rest: at + rest });
  // useSpatialTime with no time of its own and no clock falls back to \`rest\`; NaN can only come back for "no clock".
  const sensed = useSpatialTime(undefined, { rest: Number.NaN, active: false });
  const frame = !Number.isNaN(sensed);
  return { t, at, frame, reduced: prefersReducedMotion() && !frame };
}

/**
 * The clock time a value last changed: \`given\` in a clock-driven picture (the component keeps no memory between
 * frames), else noticed live when \`value\` changes. \`initial\` is the live value before any change.
 */
export function useSpatialChangedAt(value: unknown, { t, frame, given, initial }: { t: number; frame: boolean; given?: number; initial?: number }): number | undefined {
  const previous = React.useRef(value);
  const [live, setLive] = React.useState<number | undefined>(initial);
  React.useEffect(() => {
    if (previous.current !== value) {
      previous.current = value;
      setLive(t);
    }
  }, [value]);
  return frame ? given : live;
}

/**
 * The frame a moment's pieces are drawn in: the view's size in design px, one \`u\` (1% of its width, \`--gz-moment-u\`),
 * and \`unit\`, the metres one design px is at the layer's scale (a piece's paint takes it as its unit).
 */
export type SpatialMomentFrame = { width: number; height: number; u: number; unit: number };

const EMPTY_FRAME: SpatialMomentFrame = { width: 0, height: 0, u: 0, unit: 0 };
const SpatialMomentFrameContext = React.createContext<SpatialMomentFrame | null>(null);

/** The view's frame for a piece inside a SpatialMomentLayer (all zero outside one). */
export function useSpatialMomentFrame(): SpatialMomentFrame {
  return React.useContext(SpatialMomentFrameContext) ?? EMPTY_FRAME;
}

/** True inside a SpatialMomentLayer: a piece that is not in one stands its own layer up. */
export function useInSpatialMomentLayer(): boolean {
  return React.useContext(SpatialMomentFrameContext) !== null;
}

export type SpatialMomentLayerProps = {
  children?: React.ReactNode;
  /** How far in front of the camera the layer stands, in metres. Default as the view-anchored layers. */
  distance?: number;
  /** Multiplies the layer's size. Default 1. */
  scale?: number;
  material?: GoozzSpatialMaterial;
};

/**
 * A group in front of the camera, facing it, centred on the view. Its children are drawn in design px from that
 * centre, and \`useSpatialMomentFrame()\` says how big the view is in them. In a WebXR session the layer is put down
 * in the world where it first stands, as a view-anchored layer is.
 */
function SpatialMomentLayer({ children, distance = SPATIAL_LAYER_DISTANCE, scale = 1, material }: SpatialMomentLayerProps) {
  const camera = useThree((state) => state.camera);
  const { px } = useGoozzSpatialTheme(material);
  const inSession = React.useContext(SpatialSessionContext);
  const root = React.useRef<THREE.Group>(null);
  const putDown = React.useRef<{ position: THREE.Vector3; quaternion: THREE.Quaternion } | null>(null);
  const [frame, setFrame] = React.useState<SpatialMomentFrame>(EMPTY_FRAME);
  const scratch = React.useMemo(() => ({ position: new THREE.Vector3(), quaternion: new THREE.Quaternion(), scale: new THREE.Vector3() }), []);

  useFrame(() => {
    const group = root.current;
    if (!group) return;
    // In a headset the renderer's camera is an array of one camera per eye; the first stands for the view.
    const eye = ((camera as THREE.ArrayCamera).cameras?.[0] ?? camera) as THREE.PerspectiveCamera;
    eye.updateWorldMatrix(true, false);
    const projection = eye.projectionMatrix.elements;
    if (projection[0] === 0 || projection[5] === 0) return;
    const unit = px(1) * scale;
    const width = Math.round(((2 * distance) / projection[0] / unit) * 100) / 100;
    const height = Math.round(((2 * distance) / projection[5] / unit) * 100) / 100;
    if (width !== frame.width || height !== frame.height || unit !== frame.unit) setFrame({ width, height, u: width / 100, unit });

    if (!inSession || !putDown.current) {
      scratch.position.set(0, 0, -distance).applyMatrix4(eye.matrixWorld);
      eye.getWorldQuaternion(scratch.quaternion);
      if (inSession) putDown.current = { position: scratch.position.clone(), quaternion: scratch.quaternion.clone() };
    } else {
      scratch.position.copy(putDown.current.position);
      scratch.quaternion.copy(putDown.current.quaternion);
    }
    // The group stays at world scale: its pieces are sized in design px by \`frame.unit\`, as every kit piece is.
    group.matrixWorld.compose(scratch.position, scratch.quaternion, scratch.scale.set(1, 1, 1));
    group.matrixWorldNeedsUpdate = true;
  });

  return (
    <group ref={root} matrixAutoUpdate={false} matrixWorldAutoUpdate={false}>
      <SpatialMomentFrameContext.Provider value={frame}>{children}</SpatialMomentFrameContext.Provider>
    </group>
  );
}

export { SpatialMomentLayer };
`;export{e as default};