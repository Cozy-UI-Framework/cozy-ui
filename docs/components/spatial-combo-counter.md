# Spatial Combo Counter

3D combo counter, the .gz-combo of the kit: a raised badge that reads the label and the count (COMBO ×3), at 1.1em of the root size, in primary from three hits up and secondary below. Each time the count rises it pops from 40% to full size over a third of a second, as counterScale says from its clock. It draws nothing at zero unless you ask for it. It is a world piece: place it with position, or in a box of a surface.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/spatial-combo-counter/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/spatial-combo-counter`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
import { SpatialClock, SpatialComboCounter, SpatialProvider } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0, 0.3, 1.9], fov: 38 }}>
    <SpatialClock time={t}>
      <SpatialComboCounter count={3} changedAt={2.4} position={[0, 0.2, 0]} />
    </SpatialClock>
  </Canvas>
</SpatialProvider>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| count | `number` | – | The combo count. |
| changedAt | `number` | – | Clock time in seconds the count last changed. Given, the pop is the picture's; not given, it is noticed live. |
| label | `string` | `"COMBO"` | The word before the count. |
| tone | `BadgeVariant \| (count) => BadgeVariant` | `primary from 3, else secondary` | Badge colour: a variant, or a function of the count. |
| showZero | `boolean` | `false` | Whether to show the badge at 0. By default it draws nothing. |
| live | `boolean` | `false` | Announce each change to the mirror as a status. Live use only. |
| box / lift | `SpatialBox / number` | – | Where the badge stands in the frame around it (design px), and how far it stands off the face under it. |
| position / rotation / scale | `[number, number, number] / number` | `[0, 0, 0] / 1` | 3D transform in scene units (meters). Scale multiplies the badge about its centre, on top of the rule's font size. |
| material | `"plastic" \| "glass"` | `inherits data-material` | Override surface material. |
| id | `string` | – | The name of the piece in the scene. |

The badge is the kit's SpatialBadge, drawn at the size of `.gz-combo__badge`: its font is 1.1em of the root size (16px), so the badge is scaled from its own 14px font by 1.1 × 16 / 14. Its pop is counterScale of the clock: 0.4 at the change, springing to full over 0.35 s.

Not carried: the 2D badge's own padding (0.15em 0.8em) and font weight 900. The 3D badge keeps its own padding, and its label is the kit's badge weight.

The mirror: a status while `live` and not in a GoozzFrame, otherwise text. Nothing takes focus.

### Example

```tsx
import * as React from "react";
import { SpatialClock, SpatialComboCounter, SpatialSlider } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

/** A new hit every 0.8 s; the slider counts hundredths of a second, 0 to 4 s. */
const HIT_EVERY = 0.8;
const HUNDREDTHS = 400;

export default function SpatialComboCounterDemo() {
  const [time, setTime] = React.useState(2.0);
  const count = Math.floor(time / HIT_EVERY);
  return (
    <SpatialDemoFrame
      status={`The combo at ${time.toFixed(2)} s: ${count} hits, the last one at ${(count * HIT_EVERY).toFixed(2)} s, and the badge pops as it rises.`}
      camera={{ position: [0.05, 0.3, 1.9], fov: 38 }}
      target={[0, 0.2, 0]}
      orbit={{ minDistance: 0.7, maxDistance: 4.8 }}
    >
      <GoozzConsole />
      <SpatialSlider id="demo-combo-time" label="Time" value={Math.round(time * 100)} min={0} max={HUNDREDTHS} step={1} onValueChange={(value) => setTime(value / 100)} width={1} position={[0, 0.62, 0.02]} />
      <SpatialClock time={time}>
        <SpatialComboCounter count={count} changedAt={count * HIT_EVERY} position={[0, 0.2, 0.02]} />
      </SpatialClock>
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-combo-counter.tsx)

```tsx
// The combo counter of a game moment (.gz-combo in components.css, drawn in 2D by src/components/ui/combo-counter.tsx):
// a raised badge that pops each time the count rises, from 40% to full size in a third of a second. It is a
// SpatialBadge drawn at the font the combo rule gives it (1.1em of the root), its pop the counterScale of its clock.
// It draws nothing at 0 unless `showZero`. A world piece: position, box, rotation, scale.
import type { BadgeVariant } from "../badge-state";
import { counterScale } from "../moment-state";
import type { GoozzSpatialMaterial } from "../material";
import { useSpatialChangedAt, useSpatialMoment } from "../moment";
import { useSpatialNote } from "../input";
import type { SpatialBox } from "../surface";
import { useGoozzSpatialTheme } from "../theme";
import { comboFontScale, comboTone } from "../scoreboard-state";
import { SpatialBadge } from "./spatial-badge";

export type SpatialComboCounterProps = {
  /** The combo count. */
  count: number;
  /** Clock time in seconds the count last changed. Given, it is the picture's; not given, it is noticed live. */
  changedAt?: number;
  /** The word before the count. Default "COMBO". */
  label?: string;
  /** Badge colour: a variant, or a function of the count. Default: primary from 3 up, else secondary. */
  tone?: BadgeVariant | ((count: number) => BadgeVariant);
  /** Whether to show the badge at 0. Default false: it draws nothing at 0. */
  showZero?: boolean;
  /** Announce each change to screen readers as a polite live region. Live use only. Default false. */
  live?: boolean;
  box?: SpatialBox;
  lift?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  /** Multiplies the badge (its size, about its centre). Default 1. */
  scale?: number;
  material?: GoozzSpatialMaterial;
  id?: string;
};

function SpatialComboCounter({ count, changedAt: changedAtProp, label = "COMBO", tone, showZero = false, live = false, box, lift, position, rotation, scale = 1, material, id }: SpatialComboCounterProps) {
  const moment = useSpatialMoment();
  const { t, frame, reduced } = moment;
  const { tokens } = useGoozzSpatialTheme(material);
  const changedAt = useSpatialChangedAt(count, { t, frame, given: changedAtProp, initial: 0 });
  const pop = reduced ? 1 : counterScale(t, changedAt);
  const text = `${label} ×${count}`;
  useSpatialNote(id ?? "combo-counter", live && !frame ? "status" : "text", text);
  if (count <= 0 && !showZero) return null;
  const variant: BadgeVariant = typeof tone === "function" ? tone(count) : (tone ?? comboTone(count));
  const fontScale = comboFontScale(tokens.font.sizeMd, tokens.font.sizeSm);
  return <SpatialBadge label={text} variant={variant} box={box} lift={lift} position={position} rotation={rotation} scale={scale * fontScale * pop} material={material} />;
}

export { SpatialComboCounter };
```

npm: `import { SpatialComboCounter } from "@0xtrou/goozz-ui/spatial"` (after `npm install @0xtrou/goozz-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).
