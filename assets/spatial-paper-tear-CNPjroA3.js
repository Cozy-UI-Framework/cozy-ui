var e=`// The paper tear in depth (the 2D PaperTear in src/components/ui/paper-tear.tsx): a sheet of paper that rips away along a
// ragged edge, with the torn rim, the shadow and the dashed fibre of the 2D rule, and shows what is behind it. The sheet is
// one painted plane, repainted as the edge travels; the edge is the 2D one (cam.ts, the copy of src/lib/camera.ts), so the
// same seed rips the same way. Time is \`progress\`, else \`t\`, else the nearest SpatialClock, else the live clock. Under reduced
// motion without a time the sheet is already gone.
import * as React from "react";
import { cssColorText } from "../css";
import type { GoozzSpatialMaterial } from "../material";
import { SpatialPaint } from "../paint-plane";
import { useSpatialTime } from "../clock";
import type { TearDirection } from "../cam";
import { paintTornSheet } from "../paper-tear-paint";
import { TEAR_DEFAULT, TEAR_EDGE, TEAR_SHEET, tearSheet } from "../paper-tear-state";
import { useGoozzSpatialTheme } from "../theme";

export type SpatialPaperTearProps = {
  /** Seconds at which the tear starts. Default 0. */
  at?: number;
  /** Seconds the tear takes to cross the sheet. Default 0.6. */
  duration?: number;
  /** Drive the tear yourself, 0 (whole) to 1 (gone). It replaces the clock. */
  progress?: number;
  /** Seconds. Else the nearest SpatialClock, else the live clock. */
  t?: number;
  /** The way the tear travels. Default right. */
  direction?: TearDirection;
  /** Another seed is another ragged line. Default 5. */
  seed?: number;
  /** The sheet in metres, width then height. Default 1.6 by 0.9. */
  size?: readonly [number, number];
  /** Where the sheet's centre stands. Put it in front of what it covers. */
  position?: [number, number, number];
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
  /** The name of the piece in the scene. */
  id?: string;
};

function SpatialPaperTear({ at = 0, duration = TEAR_DEFAULT.duration, progress, t, direction = TEAR_DEFAULT.direction, seed = TEAR_DEFAULT.seed, size = TEAR_DEFAULT.size, position, material, id }: SpatialPaperTearProps) {
  const { read, px } = useGoozzSpatialTheme(material);
  const time = useSpatialTime(t, { rest: at + duration, active: progress === undefined });
  const sheet = tearSheet(time, { at, duration, progress, seed, direction });
  const width = size[0] / px(1);
  const height = size[1] / px(1);
  const colour = (text: string) => {
    const read1 = cssColorText(text, read);
    if (!read1) throw new Error(\`Goozz Spatial: "\${text}" cannot be read as a colour of the paper tear\`);
    return read1;
  };
  const colours = {
    sheet: colour(TEAR_SHEET),
    shadow: colour(TEAR_EDGE.shadow.color),
    rim: colour(TEAR_EDGE.rim.color),
    fibre: colour(TEAR_EDGE.fibre.color),
  };
  const { edge, shadow } = sheet;
  const paint = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => paintTornSheet(ctx, k, width, height, edge, shadow, direction, colours),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [width, height, edge, shadow, direction, colours.sheet, colours.shadow, colours.rim, colours.fibre],
  );
  if (sheet.phase === "gone") return null;
  return (
    <group name={id} position={position}>
      <SpatialPaint size={{ width, height }} paint={paint} />
    </group>
  );
}

export { SpatialPaperTear };
`;export{e as default};