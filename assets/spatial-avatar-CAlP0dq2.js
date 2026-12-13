var e=`// The kit's avatar with real depth (.gz-avatar in components.css, drawn in 2D by src/components/ui/avatar.tsx):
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
  /** Where the disc stands in the frame around it (useSpatialFrame), in design px: as big as the box. \`position\` is then not read. */
  box?: SpatialBox;
  /** How far the disc stands off the face it is on, in design px, when \`box\` places it. */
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
`;export{e as default};