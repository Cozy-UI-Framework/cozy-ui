var e=`// The kit's badge with real depth (.gz-badge in components.css, drawn in 2D by src/components/ui/badge.tsx):
// a small raised chip in --gz-border-thin and --gz-radius-sm, its face the rule's own --face under the satin
// dome, with the two inset lines and the 3px drop of outline its box-shadow throws. A bouncing badge plays
// gz-bob, the rule's own shorthand, read by kitAnimation. Under Liquid Glass the chip is a flat capsule cut
// --gz-radius-full: the surface paints the tint of --face (deepened for the prominent set, at
// --gz-glass-tint-info for info), the kit's sheen and its rim, and the rule's soft drop falls behind the piece.
// It shows one line of text in --fg, as the 2D chip does; it is no control, and takes no place on the mirror.
import * as React from "react";
import { withVars } from "../css";
import { paintBackground } from "../gradient";
import { drawRoundedRect } from "../paint";
import { parseInsetShadows, paintInsetShadows } from "../shadows";
import { BADGE, BADGE_ANIMATION, BADGE_FACE, BADGE_FG, BADGE_GLASS, BADGE_OUTLINE, BADGE_PLASTIC, BADGE_TONE, badgeSize, type BadgeVariant } from "../badge-state";
import { SpatialCast } from "../cast";
import { SpatialPoseGroup } from "../pose-group";
import { SpatialSurface, useSpatialPlacement, type SpatialBox } from "../surface";
import { SpatialText, useSpatialMeasure } from "../text";
import { useGoozzSpatialTheme } from "../theme";
import { useKitAnimation, useSpatialLoop } from "../use-motion";
import type { GoozzSpatialMaterial } from "../material";

export type SpatialBadgeProps = {
  /** The one line the chip shows, in --fg (.gz-badge's own text). */
  label: string;
  /** .gz-badge--*: the face and label colour of the chip. Default is the reward colour. */
  variant?: BadgeVariant;
  /** .gz-badge--bounce: the chip bobs gently to draw the eye. Use one at a time, as the 2D docs say. */
  bounce?: boolean;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /**
   * Where the chip stands in the frame around it (useSpatialFrame: a board, a window that scrolls), in design
   * px: as big as the box, the way a chip is laid on a board. \`position\` is then not read.
   */
  box?: SpatialBox;
  /** How far the chip stands off the face it is on, in design px, when \`box\` places it. */
  lift?: number;
};

/**
 * 3D badge, the .gz-badge of the kit with real depth: the nine variants on their faces (reward and default
 * share one), the drop of outline under the chip in plastic, and a flat tinted capsule under Liquid Glass.
 * \`bounce\` plays gz-bob.
 */
function SpatialBadge({
  label,
  variant = "default",
  bounce = false,
  material,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  box,
  lift = 0,
}: SpatialBadgeProps) {
  const { tokens, px, colors, read } = useGoozzSpatialTheme(material);
  const measure = useSpatialMeasure();
  const glass = colors.isGlass;
  // .gz-badge: border var(--gz-border-thin) solid var(--gz-outline); glass.css: border-width 0.
  const border = glass ? 0 : tokens.border.thin;
  const padX = tokens.space["3"];
  // .gz-badge: font-size var(--gz-font-size-sm) on a line 1.4 times it, the tag's own measure.
  const text = measure(label, "tooltip");
  const own = badgeSize(text, padX, BADGE.padY, border);
  // On a board the chip is as big as its box says, in design px of the board; on its own it hugs its label.
  const placed = useSpatialPlacement(box, lift, position, px(1));
  const each = px(1);
  const size: [number, number] = placed.size ?? [px(own.width), px(own.height)];
  const width = size[0] / each;
  const height = size[1] / each;
  // .gz-badge: border-radius var(--gz-radius-sm); under Liquid Glass var(--gz-radius-full).
  const radius = glass ? tokens.radius.full : tokens.radius.sm;
  // The rule sets --face and --fg on the chip; the painters read its words through them.
  const reads = withVars(read, { "--face": BADGE_FACE[variant], "--fg": BADGE_FG[variant] });

  // The rule's own shorthand, played round after round while the chip bounces.
  const bob = useSpatialLoop(useKitAnimation(BADGE_ANIMATION.bounce), undefined, bounce);

  // What the face carries over the surface's own paint, in plastic alone: the dome over --face (or the plain
  // face of .gz-badge--outline) and the rule's two inset lines, laid from the padding edge as the 2D background
  // is. Under Liquid Glass the surface paints the tint, the sheen and the rim the glass rule gives.
  const paint = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      if (glass) return;
      const pad = { x: border * k, y: border * k, w: (width - 2 * border) * k, h: (height - 2 * border) * k };
      // Laid out on the padding box and cut to the chip's own corners, as a background image is.
      ctx.save();
      drawRoundedRect(ctx, 0, 0, width * k, height * k, radius * k);
      ctx.clip();
      paintBackground(ctx, variant === "outline" ? BADGE_OUTLINE.background : BADGE_PLASTIC.background, reads, pad, k);
      paintInsetShadows(ctx, parseInsetShadows(variant === "outline" ? BADGE_OUTLINE.boxShadow : BADGE_PLASTIC.boxShadow), pad, k, Math.max(0, radius - border) * k);
      ctx.restore();
    },
    [glass, border, width, height, variant, reads, radius],
  );

  return (
    <SpatialPoseGroup pose={bob} unit={each}>
      <group position={placed.at} rotation={rotation} scale={scale}>
        {glass && variant !== "outline" && (
          // glass.css: box-shadow var(--gz-glass-rim), 0 3px 8px -3px rgb(0 0 0 / 0.25) — the rim is the
          // surface's own; the soft drop falls behind the flat capsule. The outline chip's rule gives no drop.
          <SpatialCast size={size} radius={radius} shadow={BADGE_GLASS.drop} />
        )}
        <SpatialSurface
          size={size}
          tone={BADGE_TONE[variant]}
          material={material}
          finish="plain"
          relief={glass ? "flat" : "raised"}
          // .gz-badge: 0 3px 0 var(--gz-outline) — the drop is the outline, as on every block whose wall it names.
          depth={BADGE.drop}
          wall={colors.outline}
          band={0}
          border={border}
          radius={radius}
          // glass.css .gz-badge--outline: background var(--gz-glass-fill), box-shadow var(--gz-glass-rim): the
          // white veil, not the tinted board the other chips are cut from.
          veil={glass && variant === "outline" ? "fill" : undefined}
          animate={false}
          paint={paint}
        >
          <SpatialText variant="tooltip" box={{ x: (width - text.width) / 2, y: 0, width: text.width, height }}>
            {label}
          </SpatialText>
        </SpatialSurface>
      </group>
    </SpatialPoseGroup>
  );
}

export { SpatialBadge };
`;export{e as default};