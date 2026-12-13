var e=`// A flat piece a component paints itself, once: the gloss of a progress fill, the face of a badge, the plot of a
// chart, a day of a calendar, a divider. What the piece shows is a canvas painted at the density of a face and
// laid on a plane the shape of the piece, so anything a 2D rule draws in 2D (a gradient, a line, a glyph, text)
// is drawn the same way in depth. What moves is not painted here: a layer a keyframe slides is a SpatialFlow,
// and a piece an animation carries whole is put inside a SpatialPoseGroup.
import * as React from "react";
import { disposeGpu } from "./geometry";
import { createFaceGeometry } from "./shapes";
import { SpatialUnlitMaterial } from "./materials";
import { createCanvas } from "./paint";
import { makeCanvasTexture } from "./texture";
import { SPATIAL_PLANE_GAP, SpatialOrderContext } from "./surface";
import { useGoozzSpatialTheme } from "./theme";
import { canvasSizeFor } from "./units";

export type SpatialPaintProps = {
  /** The piece's box, in design px, and the radius of its corners. */
  size: { width: number; height: number };
  radius?: number;
  /**
   * Paints the piece in canvas px, at \`k\` canvas px to a design px: transparent where it shows nothing, so what
   * lies under it stays visible. It runs once for each function it is given, so a component holds on to it
   * (useCallback) with everything it reads, and the piece is painted again when one of them changes.
   */
  paint: (ctx: CanvasRenderingContext2D, k: number) => void;
  /** One design px in metres at the scale of the piece. The theme's by default. */
  unit?: number;
  /** How far the piece stands off what it lies on, in metres. A plane's gap: enough for the depth buffer. */
  z?: number;
  /** Where it draws among the pieces of a face: by default a step above the face of the surface it belongs to. */
  renderOrder?: number;
};

/** A piece too small to be painted (a bar narrower than its two borders) is not drawn at all. */
const PAINTABLE = 1e-3;

/**
 * A flat piece centred on the origin of its group, \`size\` design px wide and tall, showing what \`paint\` paints.
 */
function SpatialPaint({ size, radius = 0, paint, unit, z = SPATIAL_PLANE_GAP, renderOrder }: SpatialPaintProps) {
  const theme = useGoozzSpatialTheme();
  const each = unit ?? theme.px(1);
  const order = React.useContext(SpatialOrderContext);
  const paintable = size.width > PAINTABLE && size.height > PAINTABLE;

  const geometry = React.useMemo(
    () => (paintable ? createFaceGeometry("rect", size.width * each, size.height * each, radius * each) : null),
    [paintable, size.width, size.height, radius, each],
  );
  React.useEffect(() => () => disposeGpu(geometry), [geometry]);

  // As fine as a face is, and never more than a canvas can hold.
  const texture = React.useMemo(() => {
    if (!paintable) return null;
    const [width, height] = canvasSizeFor(size.width * each, size.height * each, theme.scale);
    const made = createCanvas(width, height);
    if (!made) return null;
    paint(made.ctx, width / size.width);
    return makeCanvasTexture(made.canvas);
  }, [paintable, size.width, size.height, each, theme.scale, paint]);
  React.useEffect(() => () => texture?.dispose(), [texture]);

  if (!geometry || !texture) return null;
  return (
    <mesh geometry={geometry} position={[0, 0, z]} renderOrder={renderOrder ?? order + 2}>
      <SpatialUnlitMaterial map={texture} depthWrite={false} />
    </mesh>
  );
}

export { SpatialPaint };
`;export{e as default};