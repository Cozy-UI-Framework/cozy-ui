var e=`// The round, snug tree of Goozz Spatial: a short trunk under a round crown in three greens of the palette. It takes its
// colours from treePaint and its materials from the kit, and it decides no colour or shape of its own. With sway 0 it
// reads no clock and stands still; with sway it rocks as a function of time (t, else the nearest SpatialClock, else the
// live clock), so a frame of a video draws the same tree. Not on the a11y mirror (decorative), plastic only.
import * as React from "react";
import { useGoozzSpatialColors } from "../theme";
import { SpatialLitMaterial, SpatialUnlitMaterial } from "../materials";
import { treePaint } from "../prop-look";
import { useSpatialTime } from "../clock";

export type SpatialTreeProps = {
  /** Time in seconds for the sway; else the nearest SpatialClock, else the live clock. Not read when \`sway\` is 0. */
  t?: number;
  position?: [number, number, number];
  /** Multiplies the whole tree (a tree is 2.9 tall at scale 1). */
  scale?: number;
  /** Which of three greens: 0, 1 or 2 (any integer; it wraps). */
  tone?: number;
  /** How far the crown rocks, in radians (0.03 is a breeze). 0 is a still tree. */
  sway?: number;
  /** The soft contact shadow on the ground. Default true. */
  shadow?: boolean;
};

function SpatialTree({ t, position = [0, 0, 0], scale = 1, tone = 0, sway = 0, shadow = true }: SpatialTreeProps) {
  const colors = useGoozzSpatialColors();
  const paint = React.useMemo(() => treePaint(colors, tone), [colors, tone]);
  const time = useSpatialTime(t, { active: sway > 0 });
  const rock = sway > 0 ? Math.sin(time * 1.3 + position[0] * 0.7) * sway : 0;
  return (
    <group position={position} scale={scale}>
      <group rotation={[0, 0, rock]}>
        <mesh position={[0, 0.7, 0]} castShadow>
          <cylinderGeometry args={[0.16, 0.22, 1.4, 10]} />
          <SpatialLitMaterial color={paint.trunk} />
        </mesh>
        <mesh position={[0, 1.9, 0]} castShadow>
          <sphereGeometry args={[1, 20, 16]} />
          <SpatialLitMaterial color={paint.leaf} />
        </mesh>
        <mesh position={[0.55, 1.6, 0.3]} castShadow>
          <sphereGeometry args={[0.65, 16, 12]} />
          <SpatialLitMaterial color={paint.leaf} />
        </mesh>
      </group>
      {shadow && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.011, 0]}>
          <circleGeometry args={[1.05, 24]} />
          <SpatialUnlitMaterial color={paint.shadow} opacity={0.18} />
        </mesh>
      )}
    </group>
  );
}
export { SpatialTree };
`;export{e as default};