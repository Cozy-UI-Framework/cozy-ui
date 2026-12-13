# Spatial Avatar

3D avatar, the .gz-avatar of the kit with real depth: a disc of --gz-accent in --gz-border-thick, standing on 4px of outline, with the picture fitted to the circle as the 2D img is (object-fit: cover). Until the picture is there, the fallback shows: the radial gem of --gz-secondary the rule paints, with the initials in --gz-secondary-text. Hovering leans the disc 6deg back and stands it 2px taller, on the rule's own transition. Under Liquid Glass the disc keeps its colour and floats on the glass token's shadow.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/spatial-avatar/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/spatial-avatar`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
import { SpatialAvatar, SpatialProvider } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0, 0.4, 1.7], fov: 38 }}>
    <SpatialAvatar fallback="Ox" position={[-0.3, 0.3, 0]} />
    <SpatialAvatar src="/favicon.svg" fallback="Cat" size="lg" position={[0.3, 0.3, 0]} />
  </Canvas>
</SpatialProvider>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| src | `string` | – | The picture in the disc, fitted as the 2D img is (object-fit: cover). Left out, or until it loads or if it cannot be, the fallback shows. |
| fallback | `string` | `"."` | The initials the fallback shows, in --gz-secondary-text over the rule's radial gem. |
| size | `"sm" \| "default" \| "lg"` | `"default"` | 36, 48 or 72 px, in a thin border for the small one, as .gz-avatar--sm and --lg write them. |
| material | `"plastic" \| "glass"` | `inherits data-material` | Tactile plastic, or Liquid Glass: the disc keeps its colour (the glass rule changes no fill) and floats on the glass token's shadow. |
| position / rotation / scale | `[number, number, number] / number` | `[0, 0, 0] / 1` | 3D transform in scene units (meters). |
| box | `SpatialBox` | – | Where the disc stands in the frame around it (useSpatialFrame), in design px: as big as the box. `position` is then not read. |
| lift | `number` | `0` | How far the disc stands off the face it is on, in design px, when `box` places it. |

Built from the same numbers as the 2D `.gz-avatar`: 36, 48 or 72px of disc in a thin or thick outline, 4px of outline thrown under it, and the fallback the rule's own radial (`radial-gradient(circle at 35% 25%, …)`) with initials at sm, md or xl at the weight it inherits.

The tilt of `:hover` (`rotate: -6deg; translate: 0 -2px`) is the rule's transition tweened by the kit's tokens: --gz-motion-base on ease-bounce, and it snaps when `prefers-reduced-motion` is set. It is the pointer's alone: the disc is no control, takes no key and no place on the SpatialA11yMirror, as the 2D one takes no role.

The 2D component composes AvatarRoot, AvatarImage and AvatarFallback; this one takes `src` and `fallback` initials. An arbitrary fallback node (the Barn of the 2D demo) is not carried yet — the initials are.

Under Liquid Glass the disc keeps the accent it is (glass.css changes only its border and shadow): the face is opaque, carries no sheen layer, and the glass token's own float (`0 8px 22px -8px rgb(0 0 0 / 0.28), 0 2px 5px rgb(0 0 0 / 0.08)`) falls behind it as a SpatialCast, the rim of the surface standing where the white border of the glass rule stands.

The blurred contact shadow of the rule (`0 10px 8px -5px var(--gz-contact)`) is not painted: it is the shadow the scene's directional light really casts on the block, as on every raised piece.

### Example

```tsx
import { withBase } from "../site/router";
import { SpatialAvatar } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

/** Where the discs of the row have their centres, in metres. */
const COLUMNS = [-0.75, -0.3, 0.18, 0.7];
const ROW = 0.3;

export default function SpatialAvatarDemo() {
  return (
    <SpatialDemoFrame
      status="Hover a disc: it leans 6deg back and stands 2px taller."
      camera={{ position: [0.02, 0.42, 1.62], fov: 38 }}
      target={[0, 0.26, 0]}
      orbit={{ minDistance: 0.7, maxDistance: 4.8 }}
    >
      <GoozzConsole />
      {/* The three sizes with their initials, as the 2D demo lays them out. */}
      <SpatialAvatar fallback="M" size="sm" position={[COLUMNS[0], ROW, 0.02]} />
      <SpatialAvatar fallback="Ox" position={[COLUMNS[1], ROW, 0.02]} />
      <SpatialAvatar fallback="Cat" size="lg" position={[COLUMNS[2], ROW, 0.02]} />
      {/* A disc with a picture in it, the kit's own mark fitted to the circle. */}
      <SpatialAvatar src={withBase("/favicon.svg")} fallback="Barn" size="lg" position={[COLUMNS[3], ROW, 0.02]} />
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-avatar.tsx)

```tsx
// The kit's avatar with real depth (.gz-avatar in components.css, drawn in 2D by src/components/ui/avatar.tsx):
// a round disc in a thick outline, standing on 4px of it, with the image fitted to the disc (SpatialImage, the
// 2D img's object-fit: cover) and, until the image is there, the radial gem of the fallback and its initials.
// Hovering it leans the disc 6deg back and stands it 2px taller, on the rule's own transition, tweened by the
// kit's tokens. Under Liquid Glass the disc stays the accent it is and floats on the glass token's shadow.
// It is no control, and takes no place on the mirror.
import * as React from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { cssColorText } from "../css";
import { drawRoundedRect } from "../paint";
import { SpatialCast } from "../cast";
import { SpatialImage } from "../image";
import { AVATAR, AVATAR_FALLBACK, AVATAR_GLASS, AVATAR_HOVER, AVATAR_SIZE_RULE, type AvatarSize } from "../avatar-state";
import { paintBackground } from "../gradient";
import { SpatialInkContext, SpatialSurface, useSpatialFrame, useSpatialPlacement, type SpatialBox } from "../surface";
import { SpatialText } from "../text";
import { useGoozzSpatialTheme } from "../theme";
import { useSpatialTween } from "../use-motion";
import type { GoozzSpatialMaterial } from "../material";

export type SpatialAvatarProps = {
  /** The picture in the disc, fitted as the 2D img is (object-fit: cover). Left out, or until it loads, the fallback shows. */
  src?: string;
  /** The initials the fallback shows, in --gz-secondary-text (.gz-avatar__fallback's own text). */
  fallback?: string;
  /** .gz-avatar--sm / --lg: 36px in a thin border, or 72px. Default is 48px in a thick one. */
  size?: AvatarSize;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /** Where the disc stands in the frame around it (useSpatialFrame), in design px: as big as the box. `position` is then not read. */
  box?: SpatialBox;
  /** How far the disc stands off the face it is on, in design px, when `box` places it. */
  lift?: number;
};

/**
 * 3D avatar, the .gz-avatar of the kit with real depth: a disc of --gz-accent in an outline, a picture or
 * a pair of initials in it, and the tilt of :hover. Under Liquid Glass it keeps its colour and floats.
 */
function SpatialAvatar({
  src,
  fallback = "",
  size = "default",
  material,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  box,
  lift = 0,
}: SpatialAvatarProps) {
  const { tokens, px, colors, read } = useGoozzSpatialTheme(material);
  const frame = useSpatialFrame();
  const each = px(1);
  const glass = colors.isGlass;
  // .gz-avatar: border var(--gz-border-thick) solid var(--gz-outline); the small one a thin one.
  const border = tokens.border[AVATAR_SIZE_RULE[size].border];
  const disc = AVATAR.size[size];
  const radius = tokens.radius.full;
  // On a board the disc is as big as its box says, in design px of the board; on its own it is its size.
  const placed = useSpatialPlacement(box, lift, position, each);
  const at = placed.at;
  const sizeM: [number, number] = placed.size ?? [px(disc), px(disc)];
  const width = sizeM[0] / each;
  const height = sizeM[1] / each;
  const inner = width - 2 * border;

  // .gz-avatar:hover: rotate: -6deg; translate: 0 -2px — the rule's transition (rotate and translate on
  // --gz-motion-base with ease-bounce) is the tween the kit's tokens time.
  const [hovered, setHovered] = React.useState(false);
  const turn = useSpatialTween(hovered ? AVATAR_HOVER.turn : 0, tokens.motion.base, tokens.motion.easeBounce);
  const rise = useSpatialTween(hovered ? AVATAR_HOVER.rise : 0, tokens.motion.base, tokens.motion.easeBounce);
  const lean = React.useRef<THREE.Group>(null);
  useFrame(() => {
    if (!lean.current) return;
    // A CSS turn is clockwise on the screen, where a turn about +z is against it; the rule's -6deg leans back.
    lean.current.rotation.z = (-turn.current * Math.PI) / 180;
    lean.current.position.y = rise.current * each;
  });

  // The gem of the fallback, always under the disc's content: the 2D fallback fills the disc until the image
  // is there, and shows again when the image cannot be loaded.
  const paint = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      // .gz-avatar { overflow: hidden }: the gem is cut to the round padding box, as the 2D one is.
      const wide = (width - 2 * border) * k;
      const tall = (height - 2 * border) * k;
      ctx.save();
      drawRoundedRect(ctx, border * k, border * k, wide, tall, (Math.min(width, height) - 2 * border) / 2 * k);
      ctx.clip();
      paintBackground(ctx, AVATAR_FALLBACK.background, read, { x: border * k, y: border * k, w: wide, h: tall }, k);
      ctx.restore();
    },
    [border, width, height, read],
  );

  const initials = (
    <SpatialInkContext.Provider value={cssColorText(AVATAR_FALLBACK.ink, read)}>
      <SpatialText variant={AVATAR_SIZE_RULE[size].initials} box={{ x: border, y: border, width: inner, height: height - 2 * border }}>
        {fallback}
      </SpatialText>
    </SpatialInkContext.Provider>
  );

  return (
    <group position={at} rotation={rotation} scale={scale}>
      <group ref={lean}>
        {glass && (
          // glass.css: box-shadow var(--gz-glass-rim), var(--gz-glass-float) — the rim is the surface's own,
          // the float is the glass token's shadow behind the disc.
          <SpatialCast size={sizeM} radius={radius} shadow={AVATAR_GLASS.float} />
        )}
        <SpatialSurface
          size={sizeM}
          tone="accent"
          material={material}
          finish="plain"
          relief={glass ? "flat" : "raised"}
          // .gz-avatar: box-shadow 0 4px 0 var(--gz-outline) — the drop is the outline.
          depth={AVATAR.drop}
          wall={colors.outline}
          band={0}
          border={border}
          radius={radius}
          // glass.css keeps .gz-avatar's background: the disc is opaque, and carries no sheen layer.
          fillAlpha={glass ? 1 : undefined}
          sheen={false}
          animate={false}
          paint={paint}
          handlers={{
            onPointerOver: () => setHovered(true),
            onPointerOut: () => setHovered(false),
          }}
        >
          {frame &&
            (src ? (
              <group position={frame.place({ x: border, y: border, width: inner, height: height - 2 * border })}>
                <SpatialImage src={src} fit="cover" size={{ width: inner, height: height - 2 * border }} radius={inner / 2} fallback={initials} />
              </group>
            ) : (
              initials
            ))}
        </SpatialSurface>
      </group>
    </group>
  );
}

export { SpatialAvatar };
```

npm: `import { SpatialAvatar } from "@0xtrou/goozz-ui/spatial"` (after `npm install @0xtrou/goozz-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).
