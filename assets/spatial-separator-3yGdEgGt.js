var e=`// The kit's separator with real depth (.gz-separator in components.css, drawn in 2D by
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
  /** How long the groove is, in scene units (meters): across for a horizontal one, down for a vertical one. Default: the max-w-sm (384px) the 2D demos give their block. \`box\` is then read instead when it is given. */
  length?: number;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /** Where the groove stands in the frame around it (useSpatialFrame), in design px: as long as the box runs along its orientation, 2px across. \`length\` and \`position\` are then not read. */
  box?: SpatialBox;
  /** How far the groove stands off the face it is on, in design px, when \`box\` places it. */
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
    return entry ? \`\${entry.x}px \${entry.y}px \${entry.blur}px \${entry.spread}px \${colorWithAlpha(entry.color, entry.alpha)}\` : null;
  }, [lightWords, read]);

  return (
    <group position={placed.at} rotation={rotation} scale={scale}>
      {shadow && <SpatialCast size={size} shadow={shadow} />}
      <SpatialSurface size={size} material={material} finish="none" relief="flat" border={0} radius={0} animate={false} paint={paint} />
    </group>
  );
}

export { SpatialSeparator };
`;export{e as default};