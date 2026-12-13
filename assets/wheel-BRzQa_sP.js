var e=`// The wheel in Goozz Spatial. A piece that scrolls by itself (a window, SpatialScroller; a field of several lines,
// SpatialField) takes the wheel while the pointer is over it, before the page and the camera do. One listener on
// what holds the canvas serves every such piece, the innermost first: a piece inside another one has the wheel
// first, and the one around it only when that one has nothing more to take, as a page scrolls under a textarea
// that is at its end.
import * as React from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { layersFirst } from "./layer-order";

/**
 * Takes a wheel for its piece. Says whether it did: a wheel it left goes on to the piece around it, and to the
 * page when nothing takes it.
 */
export type SpatialWheelTaker = (event: WheelEvent) => boolean;

type Scene = { gl: { domElement: HTMLCanvasElement }; camera: THREE.Camera; internal: { interaction: THREE.Object3D[] } };

/** What takes the wheel, by the group it stands in. */
const TAKERS = new WeakMap<THREE.Object3D, (event: WheelEvent) => boolean>();

const NDC = new THREE.Vector2();
const RAY = new THREE.Raycaster();

/** The listener of the canvas: one, while any piece takes the wheel. */
let listening: { canvas: HTMLCanvasElement; stop: () => void } | null = null;
let listeningTo: Scene["gl"] | null = null;
let users = 0;

function hear(get: () => Scene) {
  if (listening && listeningTo === get().gl) return;
  listening?.stop();
  const canvas = get().gl.domElement;
  // On what holds the canvas, catching the wheel on its way in: before what listens on the canvas itself hears of it.
  const holder = canvas.parentElement ?? canvas;
  const wheel = (event: WheelEvent) => {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const scene = get();
    NDC.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
    RAY.setFromCamera(NDC, scene.camera);
    const hit = layersFirst(RAY.intersectObjects(scene.internal.interaction, true))[0]?.object;
    // The piece nearest what was met has the wheel first, then the one around it.
    for (let node: THREE.Object3D | null = hit ?? null; node; node = node.parent) {
      if (TAKERS.get(node)?.(event)) {
        // What a piece took is kept from the page, and from the camera: the wheel that scrolls a window does not
        // zoom the scene. The orbit controls hear the wheel on the canvas and go by it, whoever else took it; stopped
        // on its way in, it never reaches them.
        event.preventDefault();
        event.stopPropagation();
        return;
      }
    }
  };
  // Not passive: what a piece takes has to be kept from the page before it scrolls.
  holder.addEventListener("wheel", wheel, { capture: true, passive: false });
  listening = { canvas, stop: () => holder.removeEventListener("wheel", wheel, { capture: true }) };
  listeningTo = get().gl;
}

/**
 * The group \`root\` takes the wheel, by \`take\`, while what the ray of the pointer meets first is inside it. Which
 * hit comes first is decided the way the pointer is given out, in the order the layers are drawn (layersFirst);
 * \`take\` is read as it stands on each wheel, so it needs no memo.
 */
export function useSpatialWheel(root: React.RefObject<THREE.Object3D | null>, take: SpatialWheelTaker) {
  const get = useThree((state) => state.get) as unknown as () => Scene;
  // Read on the wheel, without a render.
  const live = React.useRef(take);
  live.current = take;

  React.useEffect(() => {
    const node = root.current;
    if (!node) return;
    TAKERS.set(node, (event) => live.current(event));
    return () => {
      TAKERS.delete(node);
    };
  }, [root]);

  React.useEffect(() => {
    users += 1;
    hear(get);
    return () => {
      users -= 1;
      if (users > 0) return;
      listening?.stop();
      listening = null;
      listeningTo = null;
    };
  }, [get]);
}
`;export{e as default};