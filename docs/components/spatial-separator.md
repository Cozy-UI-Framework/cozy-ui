# Spatial Separator

3D separator, the .gz-separator of the kit with real depth: a flat groove 2px thick, painted with the words of its rule — --gz-outline-soft in plastic, a strip of tinted glass under Liquid Glass — and the light line its box-shadow throws beside it, drawn on a plane just behind the piece. It runs across, or down. Decorative, as the 2D one is by default.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/spatial-separator/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/spatial-separator`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
import { SpatialSeparator, SpatialProvider } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0, 0.4, 1.7], fov: 38 }}>
    <SpatialText position={[-0.5, 0.4, 0]}>Cloudvale</SpatialText>
    <SpatialSeparator position={[0, 0.32, 0]} />
    <SpatialSeparator orientation="vertical" length={0.08} position={[0, 0.16, 0]} />
  </Canvas>
</SpatialProvider>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| orientation | `"horizontal" \| "vertical"` | `"horizontal"` | How the groove runs. Under Liquid Glass the sheet keeps one rule for both orientations, so the vertical groove keeps the light line under it, as it is written. |
| length | `number` | `1.44 (384px)` | How long the groove is, in scene units (meters): across for a horizontal one, down for a vertical one. The full width of a max-w-sm, the block the 2D demos give their separator. |
| material | `"plastic" \| "glass"` | `inherits data-material` | Tactile plastic, or Liquid Glass: a strip of tinted glass, --gz-outline at 18%. |
| position / rotation / scale | `[number, number, number] / number` | `[0, 0, 0] / 1` | 3D transform in scene units (meters). |
| box | `SpatialBox` | – | Where the groove stands in the frame around it (useSpatialFrame), in design px: as long as the box runs along its orientation, 2px across. `length` and `position` are then not read. |
| lift | `number` | `0` | How far the groove stands off the face it is on, in design px, when `box` places it. |

Built from the same numbers as the 2D `.gz-separator`: 2px of groove (height on a horizontal one, width on a vertical one), `--gz-outline-soft` in plastic and `color-mix(in srgb, var(--gz-outline) 18%, transparent)` under Liquid Glass.

The light line of the rule (`0 1px 0 color-mix(in srgb, var(--gz-surface-top) 80%, transparent)`; `1px 0 0 …` on a vertical one) is drawn as a SpatialCast on a plane just behind the piece, its colour resolved by the kit's own reader. glass.css keeps one rule for both orientations, so the vertical groove keeps the line under it there, exactly as it is written.

It is a flat piece: no relief, no border, no radius — it stands on the face it is laid on and casts no block of its own.

Decorative, as the 2D one is by default: it takes no place on the SpatialA11yMirror. A non-decorative separator's `role="separator"` is not carried on the mirror yet — the mirror has no kind for one.

### Example

```tsx
import * as React from "react";
import { SpatialSeparator, SpatialText, useGoozzSpatialTheme, useSpatialMeasure } from "@/spatial";
import { SEPARATOR, SEPARATOR_LENGTH } from "@/spatial/separator-state";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { lookAtWall } from "@/docs/spatial/stage-fit";

/** The camera: 1.55 m in front of the wall, where the stage shows the wall and the desk, and no page beyond the wall. */
const STAGE = lookAtWall(1.55);
/** The 2D demo's block stands in the middle of the wall the camera shows. */
const BLOCK_AT: [number, number, number] = [0, (STAGE.floor + STAGE.top) / 2, 0.02];

const TITLE = "Cloudvale";
const LINE = "A village in the clouds, population 12.";
const WORDS = ["Fields", "Barn", "Market"];

/**
 * The 2D demo's block (w-full max-w-sm): a title and a line under it a --gz-space-1 apart, the groove a
 * --gz-space-4 under them and above the row, and the row (h-6) of words a --gz-space-4 apart, parted by vertical
 * grooves as tall as itself. A text given only a position is centred on it, so each stands where its measured
 * width puts its left edge on the block's.
 */
function Block() {
  const { tokens, px } = useGoozzSpatialTheme();
  const measure = useSpatialMeasure();
  const title = measure(TITLE, "body");
  const line = measure(LINE, "small");
  const words = WORDS.map((word) => measure(word, "small"));
  const gap1 = tokens.space["1"];
  const gap4 = tokens.space["4"];
  const row = tokens.space["6"];
  const thick = SEPARATOR.thickness;
  const tall = title.height + gap1 + line.height + 2 * gap4 + thick + row;
  // Down from the block's top edge, in design px.
  const at = (x: number, down: number): [number, number, number] => [x * px(1), (tall / 2 - down) * px(1), 0];
  let down = title.height / 2;
  const titleAt = at(-SEPARATOR_LENGTH / 2 + title.width / 2, down);
  down += title.height / 2 + gap1 + line.height / 2;
  const lineAt = at(-SEPARATOR_LENGTH / 2 + line.width / 2, down);
  down += line.height / 2 + gap4 + thick / 2;
  const grooveAt = at(0, down);
  down += thick / 2 + gap4 + row / 2;
  // The row: a word, a groove, a word.
  const pieces: React.ReactNode[] = [];
  let x = -SEPARATOR_LENGTH / 2;
  WORDS.forEach((word, i) => {
    pieces.push(
      <SpatialText key={word} variant="small" position={at(x + words[i].width / 2, down)}>
        {word}
      </SpatialText>,
    );
    x += words[i].width + gap4;
    if (i < WORDS.length - 1) {
      pieces.push(<SpatialSeparator key={`${word}-groove`} orientation="vertical" length={row * px(1)} position={at(x + thick / 2, down)} />);
      x += thick + gap4;
    }
  });
  return (
    <group name="demo-separator" position={BLOCK_AT}>
      <SpatialText variant="body" position={titleAt}>
        {TITLE}
      </SpatialText>
      <SpatialText variant="small" tone="muted" position={lineAt}>
        {LINE}
      </SpatialText>
      <SpatialSeparator length={SEPARATOR_LENGTH * px(1)} position={grooveAt} />
      {pieces}
    </group>
  );
}

export default function SpatialSeparatorDemo() {
  return (
    <SpatialDemoFrame
      status="A carved groove under a title, and a row parted by vertical grooves."
      camera={STAGE.camera}
      target={STAGE.target}
      orbit={{ minDistance: 0.7, maxDistance: 4.8 }}
    >
      <GoozzConsole />
      <Block />
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-separator.tsx)

```tsx
// The kit's separator with real depth (.gz-separator in components.css, drawn in 2D by
// src/components/ui/separator.tsx): a carved groove 2px thick, as long as it is given, painted with the words
// of its rule — the soft outline of the groove, or a strip of tinted glass — and the light line its box-shadow
// throws beside it, drawn on a plane behind the piece (SpatialCast). It is a flat piece: it stands on the face
// it is laid on, and casts no block of its own. Decorative, as the 2D one is by default: it takes no place on
// the mirror.
import * as React from "react";
import { cssOuterShadows } from "../css";
import { paintBackground } from "../gradient";
import { SEPARATOR, SEPARATOR_GLASS, SEPARATOR_LENGTH, SEPARATOR_PLASTIC, type SeparatorOrientation } from "../separator-state";
import { SpatialCast } from "../cast";
import { colorWithAlpha } from "../material";
import { SpatialSurface, useSpatialPlacement, type SpatialBox } from "../surface";
import { useGoozzSpatialTheme } from "../theme";
import type { GoozzSpatialMaterial } from "../material";

export type SpatialSeparatorProps = {
  /** .gz-separator[data-orientation]: the groove runs across, or down. */
  orientation?: SeparatorOrientation;
  /** How long the groove is, in scene units (meters): across for a horizontal one, down for a vertical one. Default: the max-w-sm (384px) the 2D demos give their block. `box` is then read instead when it is given. */
  length?: number;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /** Where the groove stands in the frame around it (useSpatialFrame), in design px: as long as the box runs along its orientation, 2px across. `length` and `position` are then not read. */
  box?: SpatialBox;
  /** How far the groove stands off the face it is on, in design px, when `box` places it. */
  lift?: number;
};

/**
 * 3D separator, the .gz-separator of the kit with real depth: a groove of --gz-outline-soft with the light
 * line of its box-shadow, or a strip of tinted glass under Liquid Glass.
 */
function SpatialSeparator({
  orientation = "horizontal",
  length,
  material,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  box,
  lift = 0,
}: SpatialSeparatorProps) {
  const { px, colors, read } = useGoozzSpatialTheme(material);
  const glass = colors.isGlass;
  const each = px(1);
  // On a board the groove is as long as its box runs along its orientation; on its own, its length.
  const placed = useSpatialPlacement(box, lift, position, each);
  const across = placed.size ? (orientation === "horizontal" ? placed.size[0] : placed.size[1]) : (length ?? px(SEPARATOR_LENGTH));
  const thick = px(SEPARATOR.thickness);
  const size: [number, number] = orientation === "horizontal" ? [across, thick] : [thick, across];
  const designWidth = size[0] / each;
  const designHeight = size[1] / each;
  // The words the rule paints this material's groove with, and the light line its box-shadow throws.
  const background = glass ? SEPARATOR_GLASS.background : SEPARATOR_PLASTIC.background;
  // Under Liquid Glass the sheet keeps one rule for both orientations, so the vertical groove keeps the line
  // under it, exactly as it is written.
  const lightWords = glass ? SEPARATOR_GLASS.light : orientation === "horizontal" ? SEPARATOR_PLASTIC.horizontalLight : SEPARATOR_PLASTIC.verticalLight;

  const paint = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      paintBackground(ctx, background, read, { x: 0, y: 0, w: designWidth * k, h: designHeight * k }, k);
    },
    [background, read, designWidth, designHeight],
  );
  // The light line: the rule's entry read whole by the kit's reader (a colour it names with a color-mix is
  // resolved there, where SpatialCast's own reader takes rgb() and hex), and drawn on the plane behind the piece.
  const shadow = React.useMemo(() => {
    const entry = cssOuterShadows(lightWords, read)?.[0];
    return entry ? `${entry.x}px ${entry.y}px ${entry.blur}px ${entry.spread}px ${colorWithAlpha(entry.color, entry.alpha)}` : null;
  }, [lightWords, read]);

  return (
    <group position={placed.at} rotation={rotation} scale={scale}>
      {shadow && <SpatialCast size={size} shadow={shadow} />}
      <SpatialSurface size={size} material={material} finish="none" relief="flat" border={0} radius={0} animate={false} paint={paint} />
    </group>
  );
}

export { SpatialSeparator };
```

npm: `import { SpatialSeparator } from "@0xtrou/goozz-ui/spatial"` (after `npm install @0xtrou/goozz-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).
