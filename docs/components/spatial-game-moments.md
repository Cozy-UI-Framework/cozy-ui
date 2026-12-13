# Spatial Game Moments

3D game moments, the overview of the moment pieces on one timeline: a moment layer in front of the camera inside one clock. Its children (the cut-in, the skill charge, the screen flash, the victory banner, the combo counter, the scoreboard) draw at the `time` it is given, so a combo is scrubbed, played, or rendered frame by frame from one number.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/spatial-game-moments/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/spatial-game-moments`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
import { SpatialCutIn, SpatialGameMoments, SpatialProvider, SpatialScreenFlash } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0, 0.3, 1.9], fov: 38 }}>
    <SpatialGameMoments time={t}>
      <SpatialCutIn at={0.6} title="PETAL BURST!" />
      <SpatialScreenFlash at={[5.7, 6]} />
    </SpatialGameMoments>
  </Canvas>
</SpatialProvider>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| time | `number` | – | The time in seconds every piece in the layer draws at. |
| children | `ReactNode` | – | The moment pieces: SpatialCutIn, SpatialSkillCharge, SpatialScreenFlash, SpatialVictoryBanner, SpatialComboCounter, SpatialScoreboard, SpatialSpeedLines. |
| distance | `number` | `1.2` | How far in front of the camera the layer stands, in metres. |
| scale | `number` | `1` | Multiplies the layer's size. |
| material | `"plastic" \| "glass"` | `inherits data-material` | Override surface material. |

The clock and the layer are the kit's own: a SpatialClock at `time`, and a SpatialMomentLayer inside it. A piece inside the layer draws in it, and a piece with its own `t` keeps it.

The overview is the 2D combo's timeline (0.6 s, 2.0 s, 3.4 s, 5.7 s, 6.0 s), so the 3D page and the 2D page draw the same moments at the same times.

Not carried: the 2D page's sky and ground gradient, which is the page's backdrop (the scene is the backdrop in 3D), and the card under the banner, which the demo replaces by a badge.

### Example

```tsx
import * as React from "react";
import { SpatialBadge, SpatialComboCounter, SpatialCutIn, SpatialGameMoments, SpatialButton, SpatialScoreboard, SpatialScreenFlash, SpatialSkillCharge, SpatialSlider, SpatialVictoryBanner } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

/** The combo of the 2D overview: 7.5 s, with two cut-ins, a counter that climbs, a charge, a flash and a banner. */
const DURATION = 7.5;
const HUNDREDTHS = 750;

export default function SpatialGameMomentsDemo() {
  const [time, setTime] = React.useState(4.4);
  const [playing, setPlaying] = React.useState(false);

  // Play runs the clock forward from where it is and wraps to the start at the end.
  React.useEffect(() => {
    if (!playing) return undefined;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const step = (now - last) / 1000;
      last = now;
      setTime((t) => (t + step >= DURATION ? 0 : t + step));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  const combo = time >= 3.4 ? 3 : time >= 2.0 ? 2 : time >= 0.6 ? 1 : 0;
  const comboAt = [undefined, 0.6, 2.0, 3.4][combo];
  return (
    <SpatialDemoFrame
      status={`The combo at ${time.toFixed(2)} s of ${DURATION.toFixed(2)} s, ${playing ? "playing" : "paused"}.`}
      camera={{ position: [0.05, 0.3, 1.9], fov: 38 }}
      target={[0, 0.2, 0]}
      orbit={{ minDistance: 0.7, maxDistance: 4.8 }}
    >
      <GoozzConsole />
      <SpatialSlider id="demo-moments-time" label="Time" value={Math.round(time * 100)} min={0} max={HUNDREDTHS} step={1} onValueChange={(value) => setTime(value / 100)} width={1} position={[0, 0.62, 0.02]} />
      <SpatialButton id="demo-moments-play" label={playing ? "Pause" : "Play"} variant="primary" onPress={() => setPlaying((on) => !on)} position={[0.72, 0.62, 0.02]} />
      <SpatialGameMoments time={time}>
        <SpatialScoreboard home={{ name: "Sun", score: time >= 6.0 ? 1 : 0, changedAt: 6.0 }} away={{ name: "Moon", score: 0, tone: "info" }} position={[-0.22, 0.3, 0]} scale={0.5} />
        <SpatialComboCounter count={combo} changedAt={comboAt} position={[0.24, 0.3, 0]} scale={0.5} />
        <SpatialCutIn at={0.6} tone="primary" title="PETAL BURST!" badges={<SpatialBadge label="COMBO ×1" variant="secondary" />} />
        <SpatialCutIn at={2.0} side="right" tone="info" title="MOON DASH" badges={<SpatialBadge label="COMBO ×2" variant="secondary" />} />
        <SpatialSkillCharge at={3.4} from={3.7} to={5.3} until={5.7} name={["SUN", "BLAZE!!"]} />
        <SpatialScreenFlash at={[5.7, 6.0]} />
        <SpatialVictoryBanner at={6.0} text="LEVEL UP!" scale={0.55}>
          <SpatialBadge label="COMBO ×3" variant="secondary" />
        </SpatialVictoryBanner>
      </SpatialGameMoments>
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-game-moments.tsx)

```tsx
// The game moments of the 2D overview (moments-combo) on one clock: a moment layer in front of the camera, inside a
// SpatialClock at `time`. Every moment piece in it (cut-ins, a skill charge, a flash, a victory banner, the combo and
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
```

npm: `import { SpatialGameMoments } from "@0xtrou/goozz-ui/spatial"` (after `npm install @0xtrou/goozz-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).
