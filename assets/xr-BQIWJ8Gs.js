var e=`import * as React from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { createXRStore, XR, XROrigin } from "@react-three/xr";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { useOptionalSpatialContext } from "./input";
import { sessionOriginPosition, type SessionKind } from "./session-origin";
import { useGoozzSpatialColors } from "./theme";

export type GoozzXRSessionState = {
  supportedVR: boolean;
  supportedAR: boolean;
  sessionMode: "none" | "immersive-vr" | "immersive-ar";
  error: string | null;
};

export type GoozzXRStore = ReturnType<typeof createXRStore>;

export type GoozzXRHandle = {
  store: GoozzXRStore;
  xrState: GoozzXRSessionState;
  enterVR: () => Promise<boolean>;
  enterAR: () => Promise<boolean>;
  exitXR: () => Promise<void>;
};

/** Creates a reusable WebXR store + session helpers for Desktop 3D, VR ray and AR placement. */
export function useGoozzXR(profileBase?: string): GoozzXRHandle {
  const store = React.useMemo(() => profileBase ? createXRStore({ emulate: false, baseAssetPath: profileBase, controller: { model: false } }) : createXRStore({ emulate: false }), [profileBase]);
  const [xrState, setXrState] = React.useState<GoozzXRSessionState>({
    supportedVR: false,
    supportedAR: false,
    sessionMode: "none",
    error: null,
  });

  React.useEffect(() => {
    let alive = true;
    const xr = typeof navigator !== "undefined" ? (navigator as Navigator & { xr?: XRSystem }).xr : undefined;
    if (xr?.isSessionSupported) {
      Promise.all([
        xr.isSessionSupported("immersive-vr").catch(() => false),
        xr.isSessionSupported("immersive-ar").catch(() => false),
      ]).then(([vr, ar]) => {
        if (alive) setXrState((s) => ({ ...s, supportedVR: vr, supportedAR: ar }));
      });
    }
    // Always follow the store: a page may get navigator.xr (a polyfill, a runtime added later) after this mounts.
    const unsub = store.subscribe((st) => {
      if (!alive) return;
      const mode = st.mode ?? null;
      setXrState((s) => ({
        ...s,
        sessionMode: mode === "immersive-vr" || mode === "immersive-ar" ? mode : "none",
      }));
    });
    return () => {
      alive = false;
      unsub();
    };
  }, [store]);

  const enterVR = React.useCallback(async () => {
    try {
      setXrState((s) => ({ ...s, error: null }));
      await store.enterVR();
      return true;
    } catch (e) {
      setXrState((s) => ({ ...s, error: e instanceof Error ? e.message : "WebXR VR unavailable" }));
      return false;
    }
  }, [store]);

  const enterAR = React.useCallback(async () => {
    try {
      setXrState((s) => ({ ...s, error: null }));
      await store.enterAR();
      return true;
    } catch (e) {
      setXrState((s) => ({ ...s, error: e instanceof Error ? e.message : "WebXR AR unavailable" }));
      return false;
    }
  }, [store]);

  const exitXR = React.useCallback(async () => {
    try {
      await store.getState().session?.end();
    } catch {
      // ignore
    }
  }, [store]);

  return { store, xrState, enterVR, enterAR, exitXR };
}

export type SpatialOrbitControlsProps = {
  target?: [number, number, number];
  cameraPosition?: [number, number, number];
  minDistance?: number;
  maxDistance?: number;
  /** false hands the camera to something else (a SpatialCameraPath). Default true. */
  enabled?: boolean;
};

/** Lightweight OrbitControls built directly on three/examples/jsm (zero drei dependency). */
function SpatialOrbitControls({
  target = [0, 0.7, 0],
  cameraPosition,
  minDistance = 1.6,
  maxDistance = 8,
  enabled = true,
}: SpatialOrbitControlsProps) {
  const { camera, gl } = useThree();
  const spatial = useOptionalSpatialContext();
  const navigationHeld = spatial?.navigationHeld;
  const releasePress = spatial?.releasePress;
  const releaseNavigation = spatial?.releaseNavigation;
  /** The pointers that are down on the canvas, as the page itself tells of them going down and coming up. */
  const down = React.useRef(new Set<number>());
  const controlsRef = React.useRef<OrbitControls | null>(null);
  const desiredPos = React.useRef<THREE.Vector3 | null>(null);

  /** Whether a pointer that is down holds something that is not the camera's to drag: it went down on a control, on the thumb of a scrollbar, or inside a window that scrolls. */
  const still = React.useCallback(() => {
    for (const pointerId of down.current) if (navigationHeld?.(pointerId)) return true;
    return false;
  }, [navigationHeld]);

  React.useEffect(() => {
    const canvas = gl.domElement;
    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = minDistance;
    controls.maxDistance = maxDistance;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.target.set(target[0], target[1], target[2]);
    controls.update();
    controlsRef.current = controls;

    // The camera orbits from a press that is its own — empty space. A pointer that went down on a control, on the
    // thumb of a scrollbar or inside a window that scrolls holds what it went down on: dragging it moves that, not
    // the camera. The scene's controls hear of a press from the canvas's own pointer listeners, which stand before
    // this one; the controls' listeners stand after it. So the controls are told to stand still before they hear
    // the press at all, and not a frame later, once they have begun to turn.
    const press = (event: PointerEvent) => {
      down.current.add(event.pointerId);
      if (still()) controls.enabled = false;
    };
    const lift = (event: PointerEvent) => void down.current.delete(event.pointerId);
    // A pointer that goes down again holds nothing from before: what it held was let go by an up the page never saw.
    const again = (event: PointerEvent) => {
      releasePress?.(event.pointerId);
      releaseNavigation?.(event.pointerId);
    };
    canvas.addEventListener("pointerdown", press);
    window.addEventListener("pointerdown", again, true);
    window.addEventListener("pointerup", lift, true);
    window.addEventListener("pointercancel", lift, true);
    return () => {
      canvas.removeEventListener("pointerdown", press);
      window.removeEventListener("pointerdown", again, true);
      window.removeEventListener("pointerup", lift, true);
      window.removeEventListener("pointercancel", lift, true);
      controls.dispose();
      controlsRef.current = null;
    };
  }, [camera, gl, minDistance, maxDistance, target[0], target[1], target[2], still, releasePress, releaseNavigation]);

  React.useEffect(() => {
    if (cameraPosition) {
      desiredPos.current = new THREE.Vector3(...cameraPosition);
    }
  }, [cameraPosition?.[0], cameraPosition?.[1], cameraPosition?.[2]]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;
    if (!enabled || gl.xr.isPresenting) {
      controls.enabled = false;
      return;
    }
    controls.enabled = !still();
    if (desiredPos.current) {
      const alpha = Math.min(1, delta * 7);
      camera.position.lerp(desiredPos.current, alpha);
      if (camera.position.distanceTo(desiredPos.current) < 0.02) {
        camera.position.copy(desiredPos.current);
        desiredPos.current = null;
      }
    }
    controls.update();
  });

  return null;
}

export type SpatialArPlacementRigProps = {
  children: React.ReactNode;
};

/** AR placement rig: renders a tabletop preview footprint in AR preview mode, then locks the UI cluster on place. */
function SpatialArPlacementRig({ children }: SpatialArPlacementRigProps) {
  const spatial = useOptionalSpatialContext();
  const colors = useGoozzSpatialColors();
  const mode = spatial?.mode ?? "desktop";
  const ar = spatial?.arPlacement ?? { status: "idle", position: [0, 0, 0] as [number, number, number], rotationY: 0 };
  const ringRef = React.useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (ringRef.current && ar.status === "preview") {
      const s = 1 + Math.sin(clock.elapsedTime * 3) * 0.04;
      ringRef.current.scale.set(s, s, 1);
    }
  });

  if (mode !== "ar") {
    return <group>{children}</group>;
  }

  return (
    <group>
      {/* Tabletop hit-plane for desktop AR simulation and tap-to-place */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.002, 0]}
        onPointerMove={(e) => {
          if (ar.status !== "preview") return;
          e.stopPropagation();
          spatial?.dispatchAr({
            type: "movePreview",
            position: [
              Math.max(-1.8, Math.min(1.8, Number(e.point.x.toFixed(2)))),
              0,
              Math.max(-1.4, Math.min(1.4, Number(e.point.z.toFixed(2)))),
            ],
          });
        }}
        onClick={(e) => {
          if (ar.status !== "preview") return;
          e.stopPropagation();
          spatial?.dispatchAr({ type: "confirmPlace" });
          spatial?.announce("Spatial UI cluster placed on tabletop.");
        }}
      >
        <planeGeometry args={[6, 6]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>

      {/* Goozz AR reticle ring while previewing placement */}
      {ar.status === "preview" && (
        <mesh ref={ringRef} position={[ar.position[0], 0.015, ar.position[2]]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.78, 0.92, 48]} />
          <meshBasicMaterial color={colors.ring} transparent opacity={0.85} side={THREE.DoubleSide} />
        </mesh>
      )}

      {/* Anchored 3D UI + machine cluster */}
      <group position={ar.position} rotation={[0, ar.rotationY, 0]} scale={ar.status === "preview" ? 0.96 : 1}>
        {children}
      </group>
    </group>
  );
}

export type SpatialSessionOriginProps = {
  /** The session the app is in (GoozzXRHandle xrState.sessionMode). "none" renders nothing. */
  session: GoozzXRSessionState["sessionMode"];
  /** The point of the scene to bring in front of the user, in metres. Only x and z are read: the user stands on the floor. Default [0, 0, 0]. */
  aim?: [number, number, number];
  /** Metres between the user and aim. Default 2 in VR, 1.8 in AR. */
  distance?: number;
};

/**
 * Puts the user in front of the scene when a WebXR session starts. In a session the user's feet are the XR origin,
 * the world origin unless this moves it, so a scene modelled around the origin would surround them. Render it inside
 * <XR>; it moves the user, never the scene, so scene coordinates and AR placement keep their meaning.
 */
function SpatialSessionOrigin({ session, aim = [0, 0, 0], distance }: SpatialSessionOriginProps) {
  if (session === "none") return null;
  const kind: SessionKind = session === "immersive-ar" ? "ar" : "vr";
  return <XROrigin position={sessionOriginPosition(aim, kind, distance)} />;
}

export { XR, SpatialOrbitControls, SpatialArPlacementRig, SpatialSessionOrigin };
`;export{e as default};