var e=`// The game moments of the 2D overview (moments-combo) on one clock: a moment layer in front of the camera, inside a
// SpatialClock at \`time\`. Every moment piece in it (cut-ins, a skill charge, a flash, a victory banner, the combo and
// the scoreboard) draws at that time, so the same time always draws the same combo, scrubbed or played.
import type { ReactNode } from "react";
import { SpatialClock } from "../clock";
import type { GoozzSpatialMaterial } from "../material";
import { SpatialMomentLayer } from "../moment";

export type SpatialGameMomentsProps = {
  /** The time in seconds every piece in the layer draws at. */
  time: number;
  /** The moment pieces. */
  children?: ReactNode;
  /** How far in front of the camera the layer stands, in metres. Default as the view-anchored layers. */
  distance?: number;
  /** Multiplies the layer's size. Default 1. */
  scale?: number;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
};

function SpatialGameMoments({ time, children, distance, scale, material }: SpatialGameMomentsProps) {
  return (
    <SpatialClock time={time}>
      <SpatialMomentLayer distance={distance} scale={scale} material={material}>
        {children}
      </SpatialMomentLayer>
    </SpatialClock>
  );
}

export { SpatialGameMoments };
`;export{e as default};