var e=`import * as React from "react";
import * as THREE from "three";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { XROrigin, useXRHitTest, useXRInputSourceEvent } from "@react-three/xr";
import { useOptionalSpatialContext } from "./input";
import {
  worldPlacement,
  type PlacementPhase,
  snapWorld,
  type WorldPoint,
} from "./world-state";
import { useGoozzSpatialColors } from "./theme";

export function SpatialGrab({
  position,
  children,
  onMove,
  snap = 0.1,
  limit = 1,
}: {
  position: WorldPoint;
  children: React.ReactNode;
  onMove: (p: WorldPoint) => void;
  snap?: number;
  limit?: number;
}) {
  const input = useOptionalSpatialContext();
  const gl = useThree((s) => s.gl);
  const group = React.useRef<THREE.Group>(null);
  const [hover, setHover] = React.useState(false);
  const drag = React.useRef<{
    id: number;
    plane: THREE.Plane;
    offset: THREE.Vector3;
  } | null>(null);
  const release = input?.releaseNavigation;
  const end = React.useCallback(() => {
    if (drag.current) release?.(drag.current.id);
    drag.current = null;
  }, [release]);
  React.useEffect(() => end, [end]);
  const up = (e: ThreeEvent<PointerEvent>) => {
    if (drag.current?.id !== e.pointerId) return;
    end();
    (e.target as Element)?.releasePointerCapture?.(e.pointerId);
  };
  return (
    <group
      ref={group}
      position={position}
      scale={hover ? 1.06 : 1}
      onPointerOver={() => setHover(true)}
      onPointerOut={() => setHover(false)}
      onPointerDown={(e) => {
        const parent = group.current?.parent;
        if (!parent || drag.current) return;
        e.stopPropagation();
        const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(
          new THREE.Vector3(0, 1, 0).transformDirection(parent.matrixWorld),
          e.point,
        );
        drag.current = {
          id: e.pointerId,
          plane,
          offset: new THREE.Vector3(...position).sub(
            parent.worldToLocal(e.point.clone()),
          ),
        };
        input?.holdNavigation(e.pointerId);
        (e.target as Element)?.setPointerCapture?.(e.pointerId);
        const source = (
          e.nativeEvent as unknown as { inputSource?: XRInputSource }
        ).inputSource;
        if (gl.xr.isPresenting)
          void source?.gamepad?.hapticActuators?.[0]
            ?.pulse?.(0.25, 35)
            .catch(() => {});
      }}
      onPointerMove={(e) => {
        const state = drag.current,
          parent = group.current?.parent;
        if (!state || state.id !== e.pointerId || !parent) return;
        e.stopPropagation();
        const hit = e.ray.intersectPlane(state.plane, new THREE.Vector3());
        if (!hit) return;
        const point = parent.worldToLocal(hit).add(state.offset);
        const clamp = (v: number) =>
          THREE.MathUtils.clamp(snapWorld(v, snap), -limit, limit);
        onMove([clamp(point.x), position[1], clamp(point.z)]);
      }}
      onPointerUp={up}
      onPointerCancel={up}
      onLostPointerCapture={end}
    >
      {children}
    </group>
  );
}

export function SpatialBillboard({
  position,
  children,
}: {
  position?: WorldPoint;
  children: React.ReactNode;
}) {
  const ref = React.useRef<THREE.Group>(null);
  const q = React.useMemo(() => new THREE.Quaternion(), []);
  useFrame(({ camera }) => {
    const o = ref.current;
    if (o?.parent)
      o.quaternion
        .copy(o.parent.getWorldQuaternion(q).invert())
        .multiply(camera.getWorldQuaternion(q));
  });
  return (
    <group ref={ref} position={position}>
      {children}
    </group>
  );
}

export function WorldOrigin({
  reset,
  teleport,
}: {
  reset: number;
  teleport: boolean;
}) {
  const [feet, setFeet] = React.useState<WorldPoint>([0, 0, 3]);
  const c = useGoozzSpatialColors();
  React.useEffect(() => setFeet([0, 0, 3]), [reset]);
  return (
    <>
      <XROrigin position={feet} />
      {teleport &&
        [-1, 0, 1].map((x) => (
          <mesh
            key={x}
            rotation={[-Math.PI / 2, 0, 0]}
            position={[x, 0.015, 2]}
            onClick={() => setFeet([x, 0, 2])}
          >
            <ringGeometry args={[0.12, 0.17, 24]} />
            <meshBasicMaterial color={c.reward} />
          </mesh>
        ))}
    </>
  );
}
export function WorldHit({
  root,
  reset,
}: {
  root: React.RefObject<THREE.Group | null>;
  reset: number;
}) {
  const matrix = React.useMemo(() => new THREE.Matrix4(), []);
  const phase = React.useRef<PlacementPhase>("searching");
  React.useEffect(() => {
    phase.current = worldPlacement(phase.current, "reset");
    if (root.current) root.current.visible = false;
  }, [reset, root]);
  useXRHitTest((hits, resolve) => {
    if (!root.current || phase.current === "placed") return;
    const valid = hits.some(
      (hit) => resolve(matrix, hit) && matrix.elements[5] > 0.85,
    );
    phase.current = worldPlacement(phase.current, valid ? "hit" : "miss");
    root.current.visible = phase.current === "preview";
    if (valid) root.current.position.setFromMatrixPosition(matrix);
  }, "viewer");
  useXRInputSourceEvent(
    "all",
    "select",
    () => {
      phase.current = worldPlacement(phase.current, "select");
      if (root.current) root.current.visible = phase.current !== "searching";
    },
    [root],
  );
  return null;
}
`;export{e as default};