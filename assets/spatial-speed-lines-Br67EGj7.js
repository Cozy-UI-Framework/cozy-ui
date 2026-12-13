var e=`// The speed lines of a game moment (.gz-speed-lines, drawn in 2D by src/components/ui/speed-lines.tsx): lines fanning
// out from the centre of the view (radial) or streaks running across it, in the surface top colour at 55%. One painted
// plane on the moment layer, its time from the moment clock (\`at\` starts it), repainted at the lines' step rate. Used
// alone it stands its own layer in front of the camera; inside a SpatialMomentLayer it draws into that one.
import * as React from "react";
import { cssColorText } from "../css";
import { SpatialPaint } from "../paint-plane";
import type { GoozzSpatialMaterial } from "../material";
import { useInSpatialMomentLayer, useSpatialMoment, useSpatialMomentFrame, SpatialMomentLayer } from "../moment";
import { paintRadialLines, paintStreakLines } from "../speed-lines-paint";
import { SPEED_LINES_COLOR, SPEED_LINES_DEFAULT, speedLinesRadial, speedLinesStreak, speedLinesTime } from "../speed-lines-state";
import { useGoozzSpatialTheme } from "../theme";

export type SpatialSpeedLinesProps = {
  /** Lines fanning out from the centre, or horizontal streaks moving across. Default radial. */
  kind?: "radial" | "streak";
  /** How many lines. Default 64 for radial, 26 for streak. */
  count?: number;
  /** Speed multiplier. Default 1. */
  speed?: number;
  /** Line colour (any CSS colour). Default: the colour the stylesheet sets. */
  color?: string;
  /** Clock time in seconds at which the lines start. Default 0. */
  at?: number;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
  /** The name of the piece in the scene. */
  id?: string;
};

function SpeedLinesPiece({ kind, count, speed, color, time, material, id }: Omit<SpatialSpeedLinesProps, "at"> & { time: number }) {
  const frame = useSpatialMomentFrame();
  const { read } = useGoozzSpatialTheme(material);
  const colour = cssColorText(color ?? SPEED_LINES_COLOR, read);
  if (!colour) throw new Error(\`Goozz Spatial: "\${color ?? SPEED_LINES_COLOR}" cannot be read as the colour of speed lines\`);
  const radial = kind !== "streak";
  const rays = React.useMemo(() => (radial ? speedLinesRadial(count ?? SPEED_LINES_DEFAULT.radial, time, speed) : null), [radial, count, time, speed]);
  const streaks = React.useMemo(() => (radial ? null : speedLinesStreak(count ?? SPEED_LINES_DEFAULT.streak, time, speed)), [radial, count, time, speed]);
  const paint = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      if (rays) paintRadialLines(ctx, k, frame.width, frame.height, rays, colour);
      else if (streaks) paintStreakLines(ctx, k, frame.width, frame.height, streaks, colour);
    },
    [rays, streaks, colour, frame.width, frame.height],
  );
  return (
    <group name={id}>
      <SpatialPaint size={{ width: frame.width, height: frame.height }} unit={frame.unit} paint={paint} />
    </group>
  );
}

function SpatialSpeedLines({ at = 0, material, ...props }: SpatialSpeedLinesProps) {
  const inLayer = useInSpatialMomentLayer();
  const moment = useSpatialMoment({ at, rest: 0.5 });
  const piece = <SpeedLinesPiece {...props} material={material} time={speedLinesTime(moment.t, moment.at)} />;
  return inLayer ? piece : <SpatialMomentLayer material={material}>{piece}</SpatialMomentLayer>;
}

export { SpatialSpeedLines };
`;export{e as default};