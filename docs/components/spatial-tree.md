# Spatial Tree

A snug tree as a kit piece: a short trunk under a round crown, with a smaller lobe on one side. The leaves mix the palette's success and bright success, so the tree reads in every palette and in Lantern; the trunk is the soft outline colour. With sway above 0 the crown rocks gently as a function of t, so in a video the same frame draws the same breeze; with sway 0 the tree is still and reads no clock.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/spatial-tree/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/spatial-tree`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
import { SpatialTree } from "@0xtrou/goozz-ui/spatial"

<Canvas shadows camera={{ position: [0, 3, 8], fov: 38 }}>
  <ambientLight intensity={0.6} />
  <directionalLight position={[-6, 10, 8]} intensity={1.6} castShadow />
  <SpatialTree position={[-1.5, 0, 0]} tone={0} />
  <SpatialTree position={[1.5, 0, 0]} tone={2} scale={1.2} sway={0.03} />
</Canvas>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| t | `number` | – | Time in seconds for the sway. Left out, it is the nearest SpatialClock, else the live clock. It is not read when sway is 0. |
| position | `[number, number, number]` | `[0, 0, 0]` | The spot the tree stands on, in scene units. |
| scale | `number` | `1` | Multiplies the whole tree. A tree is 2.9 units tall at scale 1. |
| tone | `number` | `0` | Which of the three greens: 0, 1 or 2. Any integer works and it wraps, so tone 3 is tone 0. |
| sway | `number` | `0` | How far the crown rocks, in radians: 0.03 is a breeze. 0 is a still tree. |
| shadow | `boolean` | `true` | The soft contact shadow on the ground under the tree. |

The three tones wrap: tone 3 is tone 0, and -1 is tone 2. Each tone is a different share of the palette's success and bright success.

With sway 0 the tree needs no clock and nothing re-renders. Only a tree with sway above 0 reads time.

Inside a video, pass t or wrap the scene in SpatialClock: a GoozzFrame's time does not cross a Canvas.

Under prefers-reduced-motion a swaying tree without t stands still.

Plastic only: Liquid Glass changes nothing on a tree. It is decorative and is not on the SpatialA11yMirror.

### Example

```tsx
import * as React from "react";
import { SpatialTree } from "@/spatial";
import { SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { PropStage } from "@/docs/spatial/prop-stage";

/** The grove: seven trees along the back, each with its own tone and scale, so the three greens show side by side. */
const GROVE = [
  { x: -6, tone: 0, scale: 1 },
  { x: -4, tone: 1, scale: 1.2 },
  { x: -2, tone: 2, scale: 0.9 },
  { x: 0, tone: 0, scale: 1.35 },
  { x: 2, tone: 1, scale: 1 },
  { x: 4, tone: 2, scale: 1.1 },
  { x: 6, tone: 0, scale: 0.95 },
] as const;

export default function SpatialTreeDemo() {
  const [breeze, setBreeze] = React.useState(false);
  return (
    <SpatialDemoFrame
      toggles={[{ id: "breeze", label: "Breeze", checked: breeze, onChange: setBreeze }]}
      status={`Breeze: ${breeze ? "on" : "off"}`}
      camera={{ position: [0, 3, 11], fov: 38 }}
      target={[0, 1.4, 0]}
      orbit={{ minDistance: 3, maxDistance: 20 }}
    >
      <PropStage />
      {GROVE.map(({ x, tone, scale }) => (
        <SpatialTree key={x} position={[x, 0, -2]} tone={tone} scale={scale} sway={breeze ? 0.03 : 0} />
      ))}
      <SpatialTree position={[-1, 0, 2]} tone={1} scale={0.6} />
      <SpatialTree position={[1.4, 0, 2.4]} tone={2} scale={0.5} />
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-tree.tsx)

```tsx
// The round, snug tree of Goozz Spatial: a short trunk under a round crown in three greens of the palette. It takes its
// colours from treePaint and its materials from the kit, and it decides no colour or shape of its own. With sway 0 it
// reads no clock and stands still; with sway it rocks as a function of time (t, else the nearest SpatialClock, else the
// live clock), so a frame of a video draws the same tree. Not on the a11y mirror (decorative), plastic only.
import * as React from "react";
import { useGoozzSpatialColors } from "../theme";
import { SpatialLitMaterial, SpatialUnlitMaterial } from "../materials";
import { treePaint } from "../prop-look";
import { useSpatialTime } from "../clock";

export type SpatialTreeProps = {
  /** Time in seconds for the sway; else the nearest SpatialClock, else the live clock. Not read when `sway` is 0. */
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
```

npm: `import { SpatialTree } from "@0xtrou/goozz-ui/spatial"` (after `npm install @0xtrou/goozz-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).
