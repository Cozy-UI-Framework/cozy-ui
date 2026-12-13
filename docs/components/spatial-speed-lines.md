# Spatial Speed Lines

3D speed lines, the .gz-speed-lines of the kit: lines fanning out from the centre of the view (radial, 64 by default) or streaks running across it (streak, 26 by default), in the surface top colour at 55%. They are one painted plane on a moment layer in front of the camera, sized to the view, drawn from a clock so a moment replays and scrubs the same way every time. Under reduced motion they hold still.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/spatial-speed-lines/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/spatial-speed-lines`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialSpeedLines } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0, 0.3, 1.9], fov: 38 }}>
    <SpatialSpeedLines kind="radial" at={0.2} />
  </Canvas>
</SpatialProvider>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| kind | `"radial" \| "streak"` | `"radial"` | Lines fanning out from the centre of the view, or horizontal streaks moving across it. |
| count | `number` | `64 radial, 26 streak` | How many lines. |
| speed | `number` | `1` | Speed multiplier of the lines. |
| color | `string` | `the stylesheet's colour` | Line colour, any CSS colour the kit reads (a var() of the palette, or a literal). |
| at | `number` | `0` | Clock time in seconds at which the lines start. Their time is the clock minus `at`. |
| material | `"plastic" \| "glass"` | `inherits data-material` | Override surface material. Speed lines are the same under both: the rule has no glass version. |
| id | `string` | – | The name of the piece in the scene. |

Carried from `.gz-speed-lines`: the colour `color-mix(in srgb, var(--gz-surface-top) 55%, transparent)`, the fill of the lines, and the 2D geometry: 64 radial rays (thin triangles from the rim to a point 28% to 40% of the way in) or 26 streaks (rounded bars with the 2D lengths and thicknesses), drawn from the same hash of each line's index, so the same time gives the same lines.

The 2D lines are stretched over their parent box (a 100 by 100 viewBox, preserveAspectRatio none). In 3D the plane is the view at the moment layer's distance, so the rays are as wide as the view and as tall as it: the same stretch as the page.

Clock: `at` starts the lines, and the time is the clock minus `at`. The lines are repainted 30 times a second and the time is rounded down to that step, since a full-frame texture is made again on each change. Under reduced motion with no clock the lines hold still.

Not carried: the edge fade of the moment's lines in the design brief (the 2D rule has none). Used alone the piece stands its own moment layer; inside a SpatialMomentLayer it draws into that one.

No mirror role: the 2D lines are `aria-hidden`, so the mirror has no node for them.

### Example

```tsx
import * as React from "react";
import { SpatialSpeedLines } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

export default function SpatialSpeedLinesDemo() {
  const [streak, setStreak] = React.useState(false);
  return (
    <SpatialDemoFrame
      status={streak ? "Streaks: the lines run across the view from right to left." : "Radial: the lines fan out from the centre of the view."}
      camera={{ position: [0.05, 0.3, 1.9], fov: 38 }}
      target={[0, 0.2, 0]}
      orbit={{ minDistance: 0.7, maxDistance: 4.8 }}
      toggles={[{ id: "streak", label: "Streaks", checked: streak, onChange: setStreak }]}
    >
      <GoozzConsole />
      <SpatialSpeedLines kind={streak ? "streak" : "radial"} />
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-speed-lines.tsx)

```tsx
// The speed lines of a game moment (.gz-speed-lines, drawn in 2D by src/components/ui/speed-lines.tsx): lines fanning
// out from the centre of the view (radial) or streaks running across it, in the surface top colour at 55%. One painted
// plane on the moment layer, its time from the moment clock (`at` starts it), repainted at the lines' step rate. Used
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
  if (!colour) throw new Error(`Goozz Spatial: "${color ?? SPEED_LINES_COLOR}" cannot be read as the colour of speed lines`);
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
```

npm: `import { SpatialSpeedLines } from "@0xtrou/goozz-ui/spatial"` (after `npm install @0xtrou/goozz-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).
