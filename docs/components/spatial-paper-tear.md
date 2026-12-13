# Spatial Paper Tear

The 2D PaperTear as a scene transition in depth. A sheet of paper stands in front of what it covers and rips away along a ragged edge that travels across it, with the pale torn rim, the dashed fibre line and the shadow of the 2D rule. The edge is the 2D one, so the same seed tears the same way. Put it in front of a scene, give it a time, and the scene behind is revealed.

Docs: https://www.goozz.io/docs/components/spatial-paper-tear/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/spatial-paper-tear`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
import { SpatialClock, SpatialPaperTear } from "@goozz-ui/ui/spatial"

<Canvas>
  <SpatialClock time={t}>
    <NextScene />
    <SpatialPaperTear at={1} duration={0.6} direction="down" position={[0, 0, 0.7]} size={[1.6, 0.9]} />
  </SpatialClock>
</Canvas>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| at | `number` | `0` | Seconds at which the tear starts. |
| duration | `number` | `0.6` | Seconds the tear takes to cross the sheet. |
| progress | `number` | – | Drive the tear yourself, 0 (whole) to 1 (gone). It replaces the clock. |
| t | `number` | – | Time in seconds. Left out, it is the nearest SpatialClock, else the live clock. |
| direction | `"right" \| "left" \| "down" \| "up"` | `"right"` | The way the tear travels. |
| seed | `number` | `5` | Another seed is another ragged line. |
| size | `[number, number]` | `[1.6, 0.9]` | The sheet in metres, width then height. |
| position | `[number, number, number]` | – | Where the centre of the sheet stands. Put it in front of what it covers. |
| material | `"plastic" \| "glass"` | `inherited` | Override the surface material. |
| id | `string` | – | The name of the group in the scene. |

The sheet is one painted plane, repainted as the edge travels; once the tear is over it renders nothing.

The colours are the 2D rule's: the sheet is --gz-surface, the rim --gz-surface-top, the fibre and the shadow mixes of --gz-text and --gz-outline, so it follows the palette (Lantern tears a dark sheet).

Under prefers-reduced-motion without a time the sheet is already gone: the next scene shows at once.

The ragged edge is tearEdge, pure and seeded; the sheet's state at a time is tearSheet.

### Example

```tsx
import * as React from "react";
import { SpatialClock, SpatialPaperTear, type TearDirection } from "@/spatial";
import { DemoField, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { VillageLayers } from "@/docs/spatial/village-art";
import { useGoozzSpatialColors } from "@/spatial";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { SpatialParallax } from "@/spatial";

const DIRECTIONS: TearDirection[] = ["right", "left", "down", "up"];

function Sky() {
  const colors = useGoozzSpatialColors();
  return <color attach="background" args={[colors.pageSky]} />;
}

/** A sheet of paper in front of the village rips away. Scrub the tear or press Tear; pick the way it travels. */
export default function SpatialPaperTearDemo() {
  const [time, setTime] = React.useState(0.9);
  const [playing, setPlaying] = React.useState(false);
  const [direction, setDirection] = React.useState<TearDirection>("right");

  React.useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let last = performance.now();
    const step = (now: number) => {
      const delta = (now - last) / 1000;
      last = now;
      setTime((t) => {
        if (t + delta >= 1.8) {
          setPlaying(false);
          return 1.8;
        }
        return t + delta;
      });
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  return (
    <SpatialDemoFrame
      controls={
        <>
          <DemoField label="Time">
            <div className="w-40">
              <Slider value={[time]} min={0} max={1.8} step={0.01} aria-label="Time in seconds" onValueChange={([v]) => { setPlaying(false); setTime(v); }} />
            </div>
            <Button size="sm" variant="outline" onClick={() => { setTime(0); setPlaying(true); }}>
              Tear
            </Button>
          </DemoField>
          <DemoField label="Direction">
            <ToggleGroup type="single" value={direction} onValueChange={(v) => v && setDirection(v as TearDirection)} aria-label="Direction of the tear">
              {DIRECTIONS.map((d) => <ToggleGroupItem key={d} value={d}>{d}</ToggleGroupItem>)}
            </ToggleGroup>
          </DemoField>
        </>
      }
      status={`t = ${time.toFixed(2)} s, the tear runs from 0.6 s to 1.2 s`}
      camera={{ position: [0, 0, 1.2], fov: 41 }}
      target={[0, 0, 0]}
      orbit={{ minDistance: 0.6, maxDistance: 5 }}
    >
      <Sky />
      <SpatialClock time={time}>
        <SpatialParallax camera={{ x: 500, y: 500, z: 1 }}>
          <VillageLayers />
        </SpatialParallax>
        <SpatialPaperTear at={0.6} duration={0.6} direction={direction} position={[0, 0, 0.7]} size={[1.6, 0.9]} />
      </SpatialClock>
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-paper-tear.tsx)

```tsx
// The paper tear in depth (the 2D PaperTear in src/components/ui/paper-tear.tsx): a sheet of paper that rips away along a
// ragged edge, with the torn rim, the shadow and the dashed fibre of the 2D rule, and shows what is behind it. The sheet is
// one painted plane, repainted as the edge travels; the edge is the 2D one (cam.ts, the copy of src/lib/camera.ts), so the
// same seed rips the same way. Time is `progress`, else `t`, else the nearest SpatialClock, else the live clock. Under reduced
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
    if (!read1) throw new Error(`Goozz Spatial: "${text}" cannot be read as a colour of the paper tear`);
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
```

npm: `import { SpatialPaperTear } from "@goozz-ui/ui/spatial"` (after `npm install @goozz-ui/ui three @react-three/fiber @react-three/xr`, `import "@goozz-ui/ui/fonts.css"` and `import "@goozz-ui/ui/styles.css"`, or `"@goozz-ui/ui/goozz.css"` on Tailwind CSS v4).
