# Spatial Screen Flash

3D screen flash, the .gz-flash of the kit: a full-frame wash that peaks at each clock time in `at` and fades over `width` seconds either side, in the surface top colour lightened toward white, or in the reward colour for the reward tone. One plane on a moment layer in front of the camera, its opacity the flash's own curve of the clock. It draws nothing between its peaks, and nothing under reduced motion. In a WebXR session its peak is halved.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/spatial-screen-flash/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/spatial-screen-flash`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialScreenFlash } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0, 0.3, 1.9], fov: 38 }}>
    <SpatialScreenFlash at={[0.4, 2.4]} tone="reward" />
  </Canvas>
</SpatialProvider>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| at | `number \| number[]` | `0` | Clock time in seconds at which the flash peaks, or several times. |
| width | `number` | `0.1` | Seconds the flash takes to fade in and out either side of each peak. |
| peak | `number` | `0.85` | Peak opacity, 0 to 1. Halved in an immersive session. |
| tone | `"surface" \| "reward"` | `"surface"` | The wash: the surface top colour lightened to white, or the reward colour lightened. |
| material | `"plastic" \| "glass"` | `inherits data-material` | Override surface material. The flash is the same under both. |
| id | `string` | – | The name of the piece in the scene. |

Carried from `.gz-flash` and `flashOpacity`: the two backgrounds (`color-mix(in srgb, var(--gz-surface-top) 55%, white)` and the reward one at 45%), and the curve of the peak (a pulse of `width` seconds on each side, times `peak`), copied from src/lib/moments.ts and held to it by a test.

The 2D rule blends the wash with `mix-blend-mode: screen`. A plane in the scene blends normally, so over a light scene the wash is a little less bright than the page's. Not carried: the screen blend.

Immersive: in a WebXR session the peak is halved (`FLASH_IMMERSIVE_SHARE` in speed-lines-state.ts), so a full-eye flash is not blinding. The 2D page has no session: this is a 3D decision, the one the plan asked for.

Under reduced motion with no clock the flash draws nothing, as the 2D one does (it returns no element while live and reduced).

No mirror role: the 2D flash is `aria-hidden`.

### Example

```tsx
import * as React from "react";
import { SpatialScreenFlash } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

/** The flash peaks at these clock times, in seconds from mount: one every two seconds. */
const PEAKS = [0.4, 2.4, 4.4, 6.4];

export default function SpatialScreenFlashDemo() {
  const [reward, setReward] = React.useState(false);
  return (
    <SpatialDemoFrame
      status={`The flash peaks at ${PEAKS.join(", ")} s, and fades either side of each: ${reward ? "reward" : "surface"} wash.`}
      camera={{ position: [0.05, 0.3, 1.9], fov: 38 }}
      target={[0, 0.2, 0]}
      orbit={{ minDistance: 0.7, maxDistance: 4.8 }}
      toggles={[{ id: "reward", label: "Reward wash", checked: reward, onChange: setReward }]}
    >
      <GoozzConsole />
      <SpatialScreenFlash at={PEAKS} tone={reward ? "reward" : "surface"} />
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-screen-flash.tsx)

```tsx
// The screen flash of a game moment (.gz-flash, drawn in 2D by src/components/ui/screen-flash.tsx): a full-frame wash
// that peaks at each time in `at` and fades over `width` seconds either side. One plane on the moment layer whose
// opacity is flashOpacity of the clock. It draws nothing between its peaks, and nothing under reduced motion. In an
// immersive session its peak is halved (flashPeak). The 2D rule blends the wash "screen"; a plane blends normally, so
// the wash is a little less bright than the page's over a light scene.
import * as React from "react";
import { cssColorText } from "../css";
import { SpatialUnlitMaterial } from "../materials";
import { SpatialSessionContext } from "../layer";
import type { GoozzSpatialMaterial } from "../material";
import { useInSpatialMomentLayer, useSpatialMoment, useSpatialMomentFrame, SpatialMomentLayer } from "../moment";
import { FLASH_COLOR, FLASH_DEFAULT, flashAlpha } from "../speed-lines-state";
import { useGoozzSpatialTheme } from "../theme";

export type SpatialScreenFlashProps = {
  /** Clock time in seconds at which the flash peaks, or several times. Default 0. */
  at?: number | readonly number[];
  /** Seconds the flash takes to fade in and out either side of each peak. Default 0.1. */
  width?: number;
  /** Peak opacity, 0 to 1. Default 0.85 (halved in an immersive session). */
  peak?: number;
  /** `surface` washes the frame in the surface colour, `reward` in the reward colour. Default `surface`. */
  tone?: "surface" | "reward";
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
  /** The name of the piece in the scene. */
  id?: string;
};

function FlashPiece({ at, width, peak, tone, t, reduced, id, material }: SpatialScreenFlashProps & { t: number; reduced: boolean }) {
  const frame = useSpatialMomentFrame();
  const immersive = React.useContext(SpatialSessionContext);
  const { read } = useGoozzSpatialTheme(material);
  const alpha = flashAlpha(t, at ?? 0, { width: width ?? FLASH_DEFAULT.width, peak: peak ?? FLASH_DEFAULT.peak, immersive });
  if (reduced || alpha <= 0.01) return null;
  const colour = cssColorText(FLASH_COLOR[tone ?? "surface"], read);
  if (!colour) throw new Error(`Goozz Spatial: "${FLASH_COLOR[tone ?? "surface"]}" cannot be read as the colour of a flash`);
  return (
    <mesh name={id}>
      <planeGeometry args={[frame.width * frame.unit, frame.height * frame.unit]} />
      <SpatialUnlitMaterial color={colour} opacity={alpha} depthWrite={false} />
    </mesh>
  );
}

function SpatialScreenFlash({ material, ...props }: SpatialScreenFlashProps) {
  const inLayer = useInSpatialMomentLayer();
  const moment = useSpatialMoment({ at: 0, rest: 0 });
  const piece = <FlashPiece {...props} material={material} t={moment.t} reduced={moment.reduced} />;
  return inLayer ? piece : <SpatialMomentLayer material={material}>{piece}</SpatialMomentLayer>;
}

export { SpatialScreenFlash };
```

npm: `import { SpatialScreenFlash } from "@0xtrou/goozz-ui/spatial"` (after `npm install @0xtrou/goozz-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).
