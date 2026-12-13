var e=`// The kit's skeleton with real depth (.gz-skeleton in components.css, drawn in 2D by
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
  /** How wide the placeholder is, in scene units (meters). Size it like the content it stands for, as the 2D docs say, so nothing jumps. \`box\` is read instead when it is given. */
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
  /** Where the placeholder stands in the frame around it (useSpatialFrame), in design px: as big as the box. \`width\`, \`height\` and \`position\` are then not read. */
  box?: SpatialBox;
  /** How far the placeholder stands off the face it is on, in design px, when \`box\` places it. */
  lift?: number;
};

/**
 * 3D skeleton, the .gz-skeleton of the kit with real depth: a sunken well whose sheen slides across it
 * round after round. Under \`prefers-reduced-motion\` the sheen stands still.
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
  // Without a box the placeholder is \`width\` x \`height\` metres, as the docs say: not design px to turn again.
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
`;export{e as default};