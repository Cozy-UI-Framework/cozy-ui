var e=`import * as THREE from "three";
import * as React from "react";
import { useGoozzSpatialColors } from "./theme";
import { SpatialGlow, SpatialSurface, WorldContext } from "./world-render";
import { SpatialGrab } from "./world-input";
import { worldBudget, type WorldPoint, type WorldMaterial } from "./world-state";
export type WorldPreset =
  "forest-cottage" | "paper-kingdom" | "toy-workshop" | "tea-room";
type PartProps = {
  p: WorldPoint;
  s: WorldPoint;
  c: string;
  shape?: "ball" | "cylinder" | "cone" | "box";
  kind?: WorldMaterial;
  roll?: number;
};
function Part({ p, s, c, shape = "box", kind, roll = 0 }: PartProps) {
  const { quality } = React.useContext(WorldContext);
  const n = worldBudget(quality).segments;
  return (
    <mesh
      position={p}
      scale={s}
      rotation={[0, 0, roll]}
      castShadow
      receiveShadow
    >
      {shape === "ball" ? (
        <sphereGeometry args={[0.5, n, 10]} />
      ) : shape === "cone" ? (
        <coneGeometry args={[0.5, 1, n]} />
      ) : shape === "cylinder" ? (
        <cylinderGeometry args={[0.5, 0.5, 1, n]} />
      ) : (
        <boxGeometry />
      )}
      <SpatialSurface kind={kind} color={c} />
    </mesh>
  );
}
export function SpatialGround({ color }: { color?: string }) {
  const c = useGoozzSpatialColors();
  return (
    <>
      <Part
        p={[0, -0.18, 0]}
        s={[3.48, 0.28, 3.48]}
        c={c.surfaceWall}
        shape="cylinder"
        kind="wood"
      />
      <Part
        p={[0, -0.05, 0]}
        s={[3.54, 0.11, 3.54]}
        c={color ?? c.success}
        shape="cylinder"
      />
    </>
  );
}
function Gable({ color }: { color: string }) {
  const shape = React.useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.68, 0);
    s.lineTo(0, 0.53);
    s.lineTo(0.68, 0);
    s.closePath();
    return s;
  }, []);
  return (
    <mesh position={[0, 0.8, -0.5]} castShadow>
      <extrudeGeometry args={[shape, { depth: 1, bevelEnabled: false }]} />
      <SpatialSurface color={color} />
    </mesh>
  );
}
function Cottage({ castle }: { castle: boolean }) {
  const c = useGoozzSpatialColors();
  const roof = castle ? c.accent : c.primary;
  return (
    <group position={[0, 0, -0.27]}>
      <Part
        p={[0, 0.4, 0]}
        s={[1.36, 0.8, 1]}
        c={castle ? c.surfaceBottom : c.surface}
      />
      <Gable color={c.surface} />
      {[-1, 1].map((side) => (
        <group key={side}>
          <SpatialGlow position={[side * 0.44, 0.47, 0.62]} size={0.72} />
          <Part
            p={[side * 0.4, 1.02, 0]}
            s={[1.08, 0.12, 1.32]}
            c={roof}
            roll={-side * 0.66}
          />
          <Part
            p={[side * 0.44, 0.47, 0.52]}
            s={[0.29, 0.32, 0.055]}
            c={c.surfaceWall}
          />
          <Part
            p={[side * 0.44, 0.47, 0.56]}
            s={[0.24, 0.27, 0.03]}
            c={c.reward}
          />
          <Part
            p={[side * 0.44, 0.47, 0.59]}
            s={[0.022, 0.28, 0.03]}
            c={c.surface}
          />
          <Part
            p={[side * 0.44, 0.47, 0.59]}
            s={[0.25, 0.022, 0.03]}
            c={c.surface}
          />
          {castle && (
            <group position={[side * 0.77, 0, 0.05]}>
              <Part
                p={[0, 0.62, 0]}
                s={[0.48, 1.24, 0.48]}
                shape="cylinder"
                c={c.surface}
              />
              <Part
                p={[0, 1.59, 0]}
                s={[0.66, 0.91, 0.66]}
                shape="cone"
                c={roof}
              />
              <Part p={[0, 1, 0.24]} s={[0.075, 0.19, 0.03]} c={c.reward} />
              <Part
                p={[0, 2.05, 0]}
                s={[0.1, 0.1, 0.1]}
                shape="ball"
                c={c.reward}
              />
            </group>
          )}
        </group>
      ))}
      <Part
        p={[0, 0.28, 0.53]}
        s={[0.37, 0.56, 0.065]}
        c={c.primaryWall}
        kind="wood"
      />
      <Part
        p={[0.105, 0.29, 0.58]}
        s={[0.06, 0.06, 0.06]}
        shape="ball"
        c={c.reward}
      />
      <Part
        p={[0, 0.93, 0.53]}
        s={[0.2, 0.2, 0.07]}
        shape="ball"
        c={c.reward}
      />
      {!castle && (
        <Part
          p={[-0.49, 1.15, -0.24]}
          s={[0.2, 0.64, 0.21]}
          c={c.surfaceWall}
        />
      )}
      {Array.from({ length: 5 }, (_, i) => (
        <Part
          key={i}
          p={[Math.sin(i) * 0.14, 0.012, 0.96 + i * 0.24]}
          s={[0.43, 0.065, 0.24]}
          shape="ball"
          c={c.surfaceBottom}
        />
      ))}
    </group>
  );
}
function Table({ tea }: { tea: boolean }) {
  const c = useGoozzSpatialColors();
  return (
    <>
      <Part
        p={[0, 0.4, -0.12]}
        s={[2.35, 0.14, 1.52]}
        c={c.surfaceBottom}
        kind="wood"
      />
      {[-1, 1].flatMap((x) =>
        [-1, 1].map((z) => (
          <Part
            key={x + ":" + z}
            p={[x * 0.95, 0.18, z * 0.59 - 0.12]}
            s={[0.14, 0.36, 0.14]}
            c={c.surfaceWall}
            kind="wood"
          />
        )),
      )}
      {tea ? (
        <group position={[-0.35, 0.49, -0.25]}>
          <Part
            p={[0, 0.29, 0]}
            s={[0.8, 0.62, 0.8]}
            shape="ball"
            c={c.primary}
          />
          <Part
            p={[0, 0.58, 0]}
            s={[0.45, 0.09, 0.45]}
            shape="cylinder"
            c={c.surfaceTop}
          />
          <Part
            p={[0, 0.66, 0]}
            s={[0.14, 0.14, 0.14]}
            shape="ball"
            c={c.reward}
          />
          <Part
            p={[0.4, 0.38, 0]}
            s={[0.21, 0.53, 0.21]}
            shape="cylinder"
            c={c.primary}
            roll={-0.97}
          />
          <mesh position={[-0.37, 0.32, 0]}>
            <torusGeometry args={[0.22, 0.05, 8, 20]} />
            <SpatialSurface color={c.primaryWall} />
          </mesh>
        </group>
      ) : (
        <group position={[-0.38, 0.48, -0.26]}>
          <Part p={[0, 0.23, 0]} s={[0.86, 0.19, 0.44]} c={c.primary} />
          <Part p={[-0.23, 0.52, 0]} s={[0.38, 0.44, 0.43]} c={c.info} />
          <Part p={[-0.23, 0.76, 0]} s={[0.52, 0.08, 0.51]} c={c.primary} />
          <Part
            p={[0.21, 0.44, 0]}
            s={[0.19, 0.3, 0.19]}
            shape="cylinder"
            c={c.reward}
          />
          {[-1, 1].flatMap((z) =>
            [-0.26, 0.07, 0.34].map((x) => (
              <Part
                key={z + ":" + x}
                p={[x, 0.15, z * 0.22]}
                s={[0.27, 0.27, 0.12]}
                shape="ball"
                c={c.outline}
              />
            )),
          )}
        </group>
      )}
    </>
  );
}
export function WorldArt({
  preset,
  itemX,
  onMove,
}: {
  preset: WorldPreset;
  itemX?: number;
  onMove?: (x: number) => void;
}) {
  const [local, setLocal] = React.useState(0.56);
  const c = useGoozzSpatialColors();
  const tea = preset === "tea-room",
    table = tea || preset === "toy-workshop",
    castle = preset === "paper-kingdom";
  return (
    <>
      <SpatialGlow contact position={[0, 0.012, -0.18]} size={3.5} />
      <SpatialGround
        color={table ? c.tintInfo : castle ? c.surfaceBottom : c.success}
      />
      {table ? <Table tea={tea} /> : <Cottage castle={castle} />}
      {table && (
        <SpatialGrab
          position={[itemX ?? local, 0.6, 0.29]}
          limit={0.93}
          onMove={([x]) => {
            setLocal(x);
            onMove?.(x);
          }}
        >
          <Part
            p={[0, 0, 0]}
            s={[0.29, 0.26, 0.29]}
            shape={tea ? "cylinder" : "box"}
            c={tea ? c.surface : c.reward}
          />
          {tea && (
            <>
              <Part
                p={[0, 0.13, 0]}
                s={[0.24, 0.012, 0.24]}
                shape="cylinder"
                c={c.surfaceWall}
              />
              <mesh position={[0.15, 0, 0]}>
                <torusGeometry args={[0.075, 0.022, 8, 16]} />
                <SpatialSurface color={c.surface} />
              </mesh>
            </>
          )}
        </SpatialGrab>
      )}
      {Array.from({ length: table ? 5 : 9 }, (_, i) => {
        const a = (i - (table ? 2 : 4)) * 0.56,
          r = 1.4,
          h =
            (0.6 + 0.45 * (1 + Math.cos(i * 4))) *
            (Math.abs(a) > 1.6 ? 0.57 : 1);
        return (
          <group
            key={i}
            position={[r * Math.sin(a), 0, -r * Math.cos(a)]}
            scale={h}
          >
            <Part
              p={[0, 0.29, 0]}
              s={[0.13, 0.58, 0.13]}
              shape="cylinder"
              c={c.surfaceWall}
            />
            <Part
              p={[0, 0.64, 0]}
              s={[0.55, 0.81, 0.55]}
              shape={castle || i % 2 ? "cone" : "ball"}
              c={castle ? c.info : i % 3 ? c.successBright : c.successWall}
            />
          </group>
        );
      })}
      {Array.from({ length: 12 }, (_, i) => (
        <Part
          key={i}
          p={[Math.sin(i * 0.48) * 1.55, 0.059, Math.cos(i * 0.48) * 1.55]}
          s={[0.15, 0.14, 0.15]}
          shape="ball"
          c={i % 3 ? c.reward : c.surfaceTop}
        />
      ))}
    </>
  );
}
`;export{e as default};