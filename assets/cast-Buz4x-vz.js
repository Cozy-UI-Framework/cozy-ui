var e=`// SpatialCast: the outer box shadow of a flat piece of the kit, the way its 2D rule draws it: the piece's own
// shape, grown by the spread, moved by the offset and blurred by its blur, on a plane just behind the piece. A
// piece that stands on a wall (a raised block) has its band and the shadow the block really casts instead; this
// is for what is painted on a face, as a field is: .gz-input, 0 2px 0 color-mix(in srgb, var(--gz-surface-top)
// 70%, transparent), the light line under it.
import * as React from "react";
import { castLayout, parseOuterShadows, paintOuterShadows } from "./shadows";
import { canvasSizeFor } from "./units";
import { createCanvas } from "./paint";
import { makeCanvasTexture } from "./texture";
import { SpatialUnlitMaterial } from "./materials";
import { SPATIAL_PLANE_GAP, SpatialOrderContext, type SpatialFaceShape } from "./surface";
import { useGoozzSpatialTheme } from "./theme";

export type SpatialCastProps = {
  /** The size of the piece whose shadow it is, in metres. The plane is as big, with room all round for the shadow. */
  size: [number, number];
  /** The piece's corner radius, in design px. */
  radius?: number;
  shape?: SpatialFaceShape;
  /**
   * The shadow as its rule writes it, the lengths in design px: "0 2px 0 rgb(255 250 240 / 0.7)". A colour the
   * rule names with a color-mix is the caller's to resolve first (colorWithAlpha); an entry with no alpha to
   * fade is not drawn.
   */
  shadow: string;
  /** Where the plane stands in the piece's own space: half a plane's gap in front of where the piece stands and half behind its face, by default. */
  position?: [number, number, number];
};

function SpatialCast({ size, radius = 0, shape = "rect", shadow, position = [0, 0, SPATIAL_PLANE_GAP / 2] }: SpatialCastProps) {
  const { px, scale } = useGoozzSpatialTheme();
  const order = React.useContext(SpatialOrderContext);
  const shadows = React.useMemo(() => parseOuterShadows(shadow), [shadow]);
  const [width, height] = size;
  // Everything is laid out in design px (castLayout), and turned into canvas px by one factor.
  const layout = React.useMemo(() => castLayout(shadows, { width: width / px(1), height: height / px(1), radius }), [shadows, width, height, px, radius]);
  const plane = React.useMemo<[number, number]>(() => [(layout.box.w + 2 * layout.room) * px(1), (layout.box.h + 2 * layout.room) * px(1)], [layout, px]);

  const texture = React.useMemo(() => {
    if (!shadows.length || !(width > 0) || !(height > 0)) return null;
    const [canvasWidth, canvasHeight] = canvasSizeFor(plane[0], plane[1], scale);
    const made = createCanvas(canvasWidth, canvasHeight);
    if (!made) return null;
    // Design px to canvas px: the piece's box and its corners are laid out in the former, and painted in the latter.
    const k = (canvasWidth / plane[0]) * px(1);
    const { x, y, w, h } = layout.box;
    paintOuterShadows(made.ctx, shadows, { x: x * k, y: y * k, w: w * k, h: h * k }, k, layout.radius * k, shape);
    return makeCanvasTexture(made.canvas);
  }, [shadows, width, height, plane, layout, px, scale, shape]);
  React.useEffect(() => () => texture?.dispose(), [texture]);

  if (!texture) return null;
  // Drawn after the face it falls on and before the piece's own, which covers all of it but what lies outside.
  // The plane is room all round the piece it shadows: a window does not count it as how far its content
  // reaches (userData.spatialShadow), as a box-shadow never makes a page scroll.
  return (
    <mesh position={position} renderOrder={order + 1} userData={{ spatialShadow: true }}>
      <planeGeometry args={plane} />
      <SpatialUnlitMaterial map={texture} />
    </mesh>
  );
}

export { SpatialCast };
`;export{e as default};