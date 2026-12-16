var e=`import * as React from "react";
import * as THREE from "three";
import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
import { useSpatialTime } from "./clock";
import { useGoozzSpatialColors } from "./theme";
import { SpatialOrbitControls } from "./xr";
import {
  worldBudget,
  worldMaterials,
  worldParticle,
  worldView,
  type WorldCamera,
  type WorldPoint,
  type WorldMood,
  type WorldQuality,
  type WorldWeather,
  type WorldMaterial,
} from "./world-state";

export const WorldContext = React.createContext<{
  quality: WorldQuality;
  material: WorldMaterial;
  comfort: boolean;
}>({ quality: "balanced", material: "clay", comfort: false });
function useBudget() {
  const { quality } = React.useContext(WorldContext);
  const small = useThree((s) => s.size.width < 600);
  const immersive = useThree((s) => s.gl.xr.isPresenting);
  return worldBudget(quality, small, immersive);
}
export function SpatialPerformance() {
  const { dpr } = useBudget();
  const { gl, setDpr } = useThree();
  React.useEffect(() => {
    const original = gl.getPixelRatio();
    if (gl.xr.isPresenting) return;
    const ceiling = Math.min(window.devicePixelRatio || 1, dpr);
    setDpr(ceiling);
    return () => {
      if (!gl.xr.isPresenting) setDpr(original);
    };
  }, [gl, dpr, setDpr]);
  const stats = React.useRef({ n: 0, sum: 0 });
  useFrame((_, dt) => {
    if (gl.xr.isPresenting || dt <= 0 || dt > 0.25) return;
    const m = stats.current;
    m.sum += dt;
    if (++m.n < 60) return;
    const ceiling = Math.min(window.devicePixelRatio || 1, dpr);
    const next = THREE.MathUtils.clamp(
      gl.getPixelRatio() + (m.sum > 1.45 ? -0.25 : m.sum < 1.08 ? 0.125 : 0),
      Math.min(0.75, ceiling),
      ceiling,
    );
    if (next !== gl.getPixelRatio()) setDpr(next);
    m.n = 0;
    m.sum = 0;
  });
  return null;
}
const aim: WorldPoint = [0, 0.52, 0];
export function SpatialCamera({
  preset = "orbit",
  target = aim,
  t,
  transition = 0.45,
}: {
  preset?: WorldCamera;
  target?: WorldPoint;
  t?: number;
  transition?: number;
}) {
  const { comfort } = React.useContext(WorldContext);
  const aspect = useThree((s) => s.size.width / Math.max(1, s.size.height));
  const motion = preset === "slow-orbit" || preset === "cinematic";
  const time = useSpatialTime(t, { active: motion && !comfort });
  const pos = worldView(preset, comfort ? 0 : time, aspect, target);
  const previous = React.useRef<WorldCamera>(preset);
  const moving = React.useRef(false);
  useFrame(({ gl, camera }, dt) => {
    if (gl.xr.isPresenting || preset === "orbit") {
      previous.current = preset;
      return;
    }
    if (previous.current !== preset) {
      previous.current = preset;
      moving.current = true;
    }
    const dest = new THREE.Vector3(...pos);
    if (moving.current && t === undefined && !comfort && transition > 0) {
      camera.position.lerp(dest, 1 - Math.exp((-6 * dt) / transition));
      if (camera.position.distanceToSquared(dest) < 0.0001)
        moving.current = false;
    } else camera.position.copy(dest);
    camera.lookAt(...target);
  });
  return preset === "orbit" ? (
    <SpatialOrbitControls
      cameraPosition={pos}
      target={target}
      maxDistance={20}
    />
  ) : null;
}
export function SpatialLighting({
  preset = "morning",
}: {
  preset?: WorldMood;
}) {
  const c = useGoozzSpatialColors();
  const { shadow } = useBudget();
  const night = preset === "moonlight",
    warm = preset === "golden-hour";
  return (
    <>
      <hemisphereLight
        args={[night ? c.info : c.surfaceTop, c.surfaceWall, night ? 1 : 1.6]}
      />
      <directionalLight
        key={shadow}
        color={night ? c.tintInfo : warm ? c.reward : c.surfaceTop}
        position={[warm ? -4 : 3, warm ? 3 : 6, 3]}
        intensity={night ? 1.4 : 2.5}
        castShadow
        shadow-mapSize-width={shadow}
        shadow-mapSize-height={shadow}
        shadow-normalBias={0.018}
        shadow-camera-left={-2.4}
        shadow-camera-right={2.4}
        shadow-camera-top={2.4}
        shadow-camera-bottom={-2.4}
      />
      <directionalLight
        intensity={night ? 0.6 : 0.9}
        color={c.surfaceTop}
        position={[-2, 3, -4]}
      />
    </>
  );
}
export function SpatialEnvironment({
  mood = "morning",
  fog = true,
}: {
  mood?: WorldMood;
  fog?: boolean;
}) {
  const c = useGoozzSpatialColors();
  const sky =
    mood === "moonlight"
      ? c.outline
      : mood === "golden-hour"
        ? c.surfaceBottom
        : c.pageSky;
  const { scene, gl } = useThree();
  const ar = gl.xr.getSession()?.environmentBlendMode === "alpha-blend";
  React.useLayoutEffect(() => {
    const before = scene.background,
      haze = scene.fog;
    scene.background = ar ? null : new THREE.Color(sky);
    scene.fog = ar || !fog ? null : new THREE.Fog(sky, 10, 24);
    return () => {
      scene.background = before;
      scene.fog = haze;
    };
  }, [scene, sky, ar, fog]);
  return <SpatialLighting preset={mood} />;
}
export function SpatialWeather({
  type = "leaves",
  seed = 1,
  t,
  at = 0,
}: {
  type?: WorldWeather;
  seed?: number;
  t?: number;
  at?: number;
}) {
  const c = useGoozzSpatialColors();
  const { comfort } = React.useContext(WorldContext);
  const { count } = useBudget();
  const time = useSpatialTime(t, { active: !comfort && type !== "none" });
  const ref = React.useRef<THREE.InstancedMesh>(null);
  React.useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const obj = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      const p = worldParticle(i, (comfort ? 0 : time) - at, type, seed);
      obj.position.set(p.x, p.y, p.z);
      obj.rotation.set(0, p.angle, type === "rain" ? 0 : p.angle);
      const k = p.size * 0.023;
      obj.scale.set(
        k * (type === "rain" ? 0.23 : 1),
        k * (type === "rain" ? 4 : type === "leaves" ? 0.49 : 1),
        k * 0.48,
      );
      obj.updateMatrix();
      mesh.setMatrixAt(i, obj.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [count, time, type, seed, comfort, at]);
  if (
    type === "none" ||
    time < at ||
    (type === "burst" && (comfort || time - at >= 0.95))
  )
    return null;
  return (
    <instancedMesh
      ref={ref}
      args={[undefined, undefined, count]}
      frustumCulled={false}
    >
      <octahedronGeometry />
      <meshBasicMaterial
        color={
          type === "rain" ? c.info : type === "snow" ? c.surfaceTop : c.reward
        }
        toneMapped={false}
      />
    </instancedMesh>
  );
}
function grain(kind: WorldMaterial) {
  const bytes = new Uint8Array(64 * 64 * 4);
  for (let i = 0; i < 4096; i++) {
    const x = i % 64,
      y = i >> 6;
    const value =
      kind === "wood"
        ? Math.sin(x * 0.5 + Math.sin(y * 0.2) * 2)
        : kind === "fabric"
          ? (x + y) % 2
            ? 1
            : -1
          : Math.sin(i * 478.13);
    bytes.fill(215 + value * 38, i * 4, i * 4 + 3);
    bytes[i * 4 + 3] = 255;
  }
  const map = new THREE.DataTexture(bytes, 64, 64);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.needsUpdate = true;
  return map;
}
export function SpatialSurface({
  kind,
  color,
}: {
  kind?: WorldMaterial;
  color?: string;
}) {
  const c = useGoozzSpatialColors();
  const ctx = React.useContext(WorldContext);
  const material = kind ?? ctx.material;
  const [roughness, metalness, opacity] = worldMaterials[material];
  const map = React.useMemo(
    () =>
      ["wood", "paper", "fabric"].includes(material) ? grain(material) : null,
    [material],
  );
  React.useEffect(() => () => map?.dispose(), [map]);
  const alpha = c.reducedTransparency ? 1 : opacity;
  return (
    <meshStandardMaterial
      color={color ?? c.primary}
      roughness={roughness}
      metalness={metalness}
      transparent={alpha < 1}
      opacity={alpha}
      depthWrite={alpha === 1}
      map={map}
      bumpMap={map}
      bumpScale={0.015}
    />
  );
}
export function SpatialModel({
  src,
  material,
  scale = 1,
  position,
}: {
  src: string;
  material?: WorldMaterial;
  scale?: number;
  position?: WorldPoint;
}) {
  const { scene } = useLoader(GLTFLoader, src);
  const object = React.useMemo(() => {
    const root = clone(scene);
    root.traverse((node) => {
      if (node instanceof THREE.Mesh) {
        node.castShadow = node.receiveShadow = true;
        if (material) {
          const [roughness, metalness, opacity] = worldMaterials[material];
          const cover = (m: THREE.MeshStandardMaterial) =>
            new THREE.MeshStandardMaterial({
              color: m.color,
              map: m.map,
              roughness,
              metalness,
              opacity,
              transparent: opacity < 1,
            });
          node.material = Array.isArray(node.material)
            ? node.material.map(cover)
            : cover(node.material);
        }
      }
    });
    return root;
  }, [scene, material]);
  React.useEffect(
    () => () => {
      if (material)
        object.traverse((node) => {
          if (node instanceof THREE.Mesh)
            for (const m of [node.material].flat()) m.dispose();
        });
    },
    [object, material],
  );
  return (
    <primitive
      object={object}
      position={position}
      scale={scale}
      dispose={null}
    />
  );
}

/** Fade a billboard or contact disc without a screen-space pass. */
export function SpatialGlow({
  position,
  color,
  size = 0.45,
  contact = false,
}: {
  position: WorldPoint;
  color?: string;
  size?: number;
  contact?: boolean;
}) {
  const c = useGoozzSpatialColors();
  const map = React.useMemo(() => {
    const bytes = new Uint8Array(64 * 64 * 4);
    for (let i = 0; i < 4096; i++) {
      const d = Math.hypot((i % 64) - 31.5, (i >> 6) - 31.5) / 32;
      bytes.fill(255, i * 4, i * 4 + 3);
      bytes[i * 4 + 3] = Math.max(0, 1 - d) ** 2 * 224;
    }
    const m = new THREE.DataTexture(bytes, 64, 64);
    m.magFilter = THREE.LinearFilter;
    m.needsUpdate = true;
    return m;
  }, []);
  React.useEffect(() => () => map.dispose(), [map]);
  return contact ? (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={position}>
      <planeGeometry args={[size, size]} />
      <meshBasicMaterial
        transparent
        map={map}
        color={color ?? c.outline}
        depthWrite={false}
      />
    </mesh>
  ) : (
    <sprite position={position} scale={[size, size, 1]}>
      <spriteMaterial
        transparent
        map={map}
        color={color ?? c.reward}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </sprite>
  );
}

/** Sample a path backwards instead of accumulating history between frames. */
export function SpatialTrail({
  path,
  t,
  duration = 0.55,
  color,
}: {
  path: (seconds: number) => WorldPoint;
  t?: number;
  duration?: number;
  color?: string;
}) {
  const { comfort } = React.useContext(WorldContext);
  const time = useSpatialTime(t, { active: !comfort });
  const { count } = useBudget();
  const c = useGoozzSpatialColors();
  const ref = React.useRef<THREE.InstancedMesh>(null);
  const n = Math.min(36, count);
  React.useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const obj = new THREE.Object3D();
    for (let i = 0; i < n; i++) {
      const u = i / n,
        at = time - duration * u;
      obj.position.set(...path(Math.max(0, at)));
      obj.scale.setScalar(at < 0 ? 0 : 0.045 * (1 - u));
      obj.updateMatrix();
      mesh.setMatrixAt(i, obj.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [path, n, duration, time, comfort]);
  return comfort ? null : (
    <instancedMesh
      ref={ref}
      args={[undefined, undefined, n]}
      frustumCulled={false}
    >
      <octahedronGeometry />
      <meshBasicMaterial color={color ?? c.reward} />
    </instancedMesh>
  );
}

export function SpatialLOD({
  near,
  far,
  distance = 5,
}: {
  near: React.ReactNode;
  far: React.ReactNode;
  distance?: number;
}) {
  const root = React.useRef<THREE.Group>(null);
  const p = React.useMemo(() => new THREE.Vector3(), []);
  const q = React.useMemo(() => new THREE.Vector3(), []);
  useFrame(({ camera }) => {
    const group = root.current;
    if (!group || group.children.length !== 2) return;
    const close =
      group.getWorldPosition(p).distanceTo(camera.getWorldPosition(q)) <
      distance;
    group.children[0].visible = close;
    group.children[1].visible = !close;
  });
  return (
    <group ref={root}>
      <group>{near}</group>
      <group>{far}</group>
    </group>
  );
}
`;export{e as default};