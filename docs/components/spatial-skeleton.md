# Spatial Skeleton

3D skeleton, the .gz-skeleton of the kit with real depth: a sunken well in --gz-radius-md with the well's shadows, and over it the sheen layer of its rule — one image 300% of the placeholder's width, slid from 100% to -50% by gz-sheen, round after round. Under Liquid Glass it is the clear fill with the rim, the white sheen sliding over it. Size it like the content it stands for, so nothing jumps.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/spatial-skeleton/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/spatial-skeleton`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
import { SpatialSkeleton, SpatialProvider } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0, 0.4, 1.7], fov: 38 }}>
    <SpatialSkeleton width={0.21} height={0.21} radius={999} position={[-0.5, 0.3, 0]} />
    <SpatialSkeleton width={0.72} height={0.075} position={[0.1, 0.36, 0]} />
  </Canvas>
</SpatialProvider>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| width / height | `number` | – | How wide and how tall the placeholder is, in scene units (meters). Size it like the content it stands for, as the 2D docs say. |
| radius | `number` | `--gz-radius-md (12)` | The corners, in design px. The 2D demos round a whole placeholder with a class: give --gz-radius-full (999) for a disc. |
| material | `"plastic" \| "glass"` | `inherits data-material` | Tactile plastic, or Liquid Glass: the clear fill with the rim, the white sheen sliding over it. |
| position / rotation / scale | `[number, number, number] / number` | `[0, 0, 0] / 1` | 3D transform in scene units (meters). |
| box | `SpatialBox` | – | Where the placeholder stands in the frame around it (useSpatialFrame), in design px: as big as the box. `width`, `height` and `position` are then not read. |
| lift | `number` | `0` | How far the placeholder stands off the face it is on, in design px, when `box` places it. |

Built from the same numbers as the 2D `.gz-skeleton`: --gz-radius-md corners, the well's shadows (`var(--gz-shadow-well)`) cut into a sunken face of --gz-surface-sunken, and the sheen layer read from the rule — `linear-gradient(100deg, transparent 30%, color-mix(in srgb, var(--gz-surface-top) 70%, transparent) 50%, transparent 70%)` on one image 300% of the placeholder's width and its whole height (`background-size: 300% 100%`).

The sheen slides on gz-sheen, the rule's own shorthand (`gz-sheen 1.6s ease-in-out infinite`) read by `kitAnimation` and carried by a SpatialFlow, as `background-position` slides the layer of a 2D background: from 100% (the image's right edge on the box's right edge) to -50%. Under `prefers-reduced-motion` the sheen stands still.

Under Liquid Glass the face is the clear fill (`var(--gz-glass-fill)`, the veil of the glass surface) with the rim, and the rule's white sheen (`rgb(255 255 255 / 0.45)` at 50%) slides over it. The surface lays none of its own sheen: the glass rule names none.

It takes no place on the SpatialA11yMirror, as the 2D one is aria-hidden: a skeleton holds the place of content that is not there yet.

A placeholder of any shape the 2D classes make of one is not carried yet: this one is a rounded rectangle, or a whole disc with --gz-radius-full.

The 2D one is sized by classes (`h-5 w-3/4`, `size-14 rounded-full`); this one takes `width` and `height` in scene units, or a `box` on a board, so what it stands for decides its size, as the 2D docs tell.

### Example

```tsx
import { SpatialSkeleton, SpatialText } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

/** The block of the 2D demo (max-w-sm) and the disc of its left column, in metres. */
const BLOCK = 1.44;
const DISC = 0.21;
/** tokens.radius.full: the whole placeholder of the 2D demo's `rounded-full`. */
const FULL = 999;

export default function SpatialSkeletonDemo() {
  return (
    <SpatialDemoFrame
      status="A sunken placeholder whose sheen slides across it, round after round."
      camera={{ position: [0.02, 0.42, 1.62], fov: 38 }}
      target={[0, 0.26, 0]}
      orbit={{ minDistance: 0.7, maxDistance: 4.8 }}
    >
      <GoozzConsole />
      {/* The shape the 2D demo lays out: a round placeholder and two lines, sized like the content they hold. */}
      <SpatialSkeleton width={DISC} height={DISC} radius={FULL} position={[-BLOCK / 2 + DISC / 2, 0.34, 0.02]} />
      <SpatialSkeleton width={0.72} height={0.075} position={[-BLOCK / 2 + DISC + 0.04 + 0.36, 0.375, 0.02]} />
      <SpatialSkeleton width={0.48} height={0.075} position={[-BLOCK / 2 + DISC + 0.04 + 0.24, 0.27, 0.02]} />
      {/* What the placeholder holds the place of, beside it. */}
      <SpatialText variant="small" tone="muted" position={[BLOCK / 2 - 0.12, 0.34, 0.02]}>
        loading…
      </SpatialText>
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-skeleton.tsx)

```tsx
// The kit's skeleton with real depth (.gz-skeleton in components.css, drawn in 2D by
// src/components/ui/skeleton.tsx): a sunken placeholder in --gz-radius-md with the well's shadows, and over it
// the sheen layer of its rule — one image 300% of the placeholder's width, slid from 100% to -50% by gz-sheen,
// the rule's own shorthand (SpatialFlow). Under Liquid Glass it is the clear fill with the rim, the white
// sheen sliding over it. It is aria-hidden in 2D and a placeholder here: no mirror, no control.
import * as React from "react";
import { paintGradient } from "../gradient";
import { SKELETON_ANIMATION, SKELETON_GLASS, SKELETON_PLASTIC, SKELETON_SHEEN_SHARE } from "../skeleton-state";
import { SpatialFlow } from "../flow";
import { SpatialOrderContext, SpatialSurface, useSpatialPlacement, type SpatialBox } from "../surface";
import { useGoozzSpatialTheme } from "../theme";
import { useKitAnimation, useSpatialLoop } from "../use-motion";
import type { GoozzSpatialMaterial } from "../material";

export type SpatialSkeletonProps = {
  /** How wide the placeholder is, in scene units (meters). Size it like the content it stands for, as the 2D docs say, so nothing jumps. `box` is read instead when it is given. */
  width: number;
  /** How tall the placeholder is, in scene units (meters). */
  height: number;
  /** The corners, in design px. Default: --gz-radius-md, the rule's own; the 2D demos round a whole one with a class. */
  radius?: number;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /** Where the placeholder stands in the frame around it (useSpatialFrame), in design px: as big as the box. `width`, `height` and `position` are then not read. */
  box?: SpatialBox;
  /** How far the placeholder stands off the face it is on, in design px, when `box` places it. */
  lift?: number;
};

/**
 * 3D skeleton, the .gz-skeleton of the kit with real depth: a sunken well whose sheen slides across it
 * round after round. Under `prefers-reduced-motion` the sheen stands still.
 */
function SpatialSkeleton({
  width,
  height,
  radius,
  material,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  box,
  lift = 0,
}: SpatialSkeletonProps) {
  const { tokens, px, colors, read } = useGoozzSpatialTheme(material);
  const glass = colors.isGlass;
  const each = px(1);
  const order = React.useContext(SpatialOrderContext);
  // On a board the placeholder is as big as its box says, in design px of the board.
  const placed = useSpatialPlacement(box, lift, position, each);
  // Without a box the placeholder is `width` x `height` metres, as the docs say: not design px to turn again.
  const sizeM: [number, number] = placed.size ?? [width, height];
  const wide = sizeM[0] / each;
  const tall = sizeM[1] / each;
  // .gz-skeleton: border-radius var(--gz-radius-md).
  const radiusPx = radius ?? tokens.radius.md;
  // The sheen is one image 300% of the placeholder's width, its whole height; gz-sheen slides it.
  const image = { width: wide * SKELETON_SHEEN_SHARE, height: tall };
  const sheen = useSpatialLoop(useKitAnimation(SKELETON_ANIMATION.sheen), { width: wide, height: tall, image });
  const paint = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      paintGradient(ctx, glass ? SKELETON_GLASS.sheen : SKELETON_PLASTIC.sheen, read, { x: 0, y: 0, w: image.width * k, h: image.height * k }, k);
    },
    [glass, read, image.width, image.height],
  );

  return (
    <group position={placed.at} rotation={rotation} scale={scale}>
      {/* In plastic the well of the placeholder is the rule's own box-shadow (plasticRecipe's well); under
          Liquid Glass the clear fill with the rim, and no sheen layer of the surface's own — the rule lays none. */}
      <SpatialSurface
        size={sizeM}
        tone="sunken"
        material={material}
        relief="sunken"
        finish="well"
        border={0}
        radius={radiusPx}
        animate={false}
        veil={glass ? "fill" : undefined}
        sheen={false}
      >
        <SpatialFlow pose={sheen} size={{ width: wide, height: tall }} radius={radiusPx} image={image} paint={paint} renderOrder={order + 3} />
      </SpatialSurface>
    </group>
  );
}

export { SpatialSkeleton };
```

npm: `import { SpatialSkeleton } from "@0xtrou/goozz-ui/spatial"` (after `npm install @0xtrou/goozz-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).
