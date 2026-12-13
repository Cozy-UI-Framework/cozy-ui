var e=`// A background layer that the keyframes of the kit move: the stripes of a progress (.gz-progress__fill), the sheen
// of a skeleton (.gz-skeleton), the foil of a card (.gz-tcard__foil). It is one image of the layer, a tile or a band,
// painted once and laid over the outline of the piece; a pose's flow slides it as background-position slides the
// layer of a 2D background. What stands under it and above it (the fill's colour, its gloss) is the piece's own.
import * as React from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { disposeGpu } from "./geometry";
import { createFaceGeometry } from "./shapes";
import type { SpatialPose } from "./material";
import { SpatialUnlitMaterial } from "./materials";
import { createCanvas } from "./paint";
import { makeCanvasTexture } from "./texture";
import { SPATIAL_PLANE_GAP } from "./surface";
import { useGoozzSpatialTheme } from "./theme";
import { SPATIAL_FINE_PX_PER_METER, SPATIAL_TEXTURE_MAX_PX } from "./units";

export type SpatialFlowProps = {
  /** The pose whose flow moves the image: useSpatialLoop on an animation that moves a background's position. */
  pose: React.RefObject<SpatialPose>;
  /** The box the layer covers, in design px, and the radius of its corners (a background clips to the box's radius). */
  size: { width: number; height: number };
  radius?: number;
  /**
   * One image of the layer, in design px: a tile of a repeating gradient, which tiles over the box
   * (.gz-progress__fill: 22.63px square), or the image a position in % moves inside the box (.gz-skeleton: 300% of
   * its width). It is what a position in % of the keyframes is taken of, so it is the pose's extent too.
   */
  image: { width: number; height: number };
  /**
   * Paints one image of the layer in canvas px, at \`k\` canvas px to a design px: transparent where it shows nothing.
   * It runs once for each function it is given, so a piece holds on to it (useCallback) with the colours it reads,
   * and the image is painted again when they change.
   */
  paint: (ctx: CanvasRenderingContext2D, k: number) => void;
  /** One design px in metres at the scale of the piece. The theme's by default. */
  unit?: number;
  /** How far the layer stands off what it lies on, in metres. A plane's gap: enough for the depth buffer. */
  z?: number;
  /** Where it draws among the pieces of a face: the order of the surface it lies on, a step above its face. */
  renderOrder?: number;
};

/**
 * One moving layer of a background, centred on the origin of its group: the image \`paint\` paints, tiled or spread
 * over the outline of \`size\` as its background-size says, and slid every frame by the flow of \`pose\` (gz-stripes,
 * gz-sheen, gz-foil). A piece gives its hook \`size\` and \`image\` as the extent, so a position in px and one in %
 * land where the stylesheet puts them.
 */
function SpatialFlow({ pose, size, radius = 0, image, paint, unit, z = SPATIAL_PLANE_GAP, renderOrder = 0 }: SpatialFlowProps) {
  const theme = useGoozzSpatialTheme();
  const each = unit ?? theme.px(1);
  const geometry = React.useMemo(() => createFaceGeometry("rect", size.width * each, size.height * each, radius * each), [size.width, size.height, radius, each]);
  React.useEffect(() => () => disposeGpu(geometry), [geometry]);

  // One image, at the density of a stroke and never longer than a canvas can be.
  const texture = React.useMemo(() => {
    const k = Math.min(SPATIAL_FINE_PX_PER_METER * each, SPATIAL_TEXTURE_MAX_PX / Math.max(image.width, image.height, 1e-6));
    const made = createCanvas(Math.max(1, Math.round(image.width * k)), Math.max(1, Math.round(image.height * k)));
    if (!made) return null;
    paint(made.ctx, made.canvas.width / image.width);
    const map = makeCanvasTexture(made.canvas);
    // A background repeats by default, and the image is as large over the box as its background-size says: the
    // box holds box/image images of it on each axis (twelve tiles of 22.63px across a 274px fill; a third of an
    // image 300% of its box's width).
    map.wrapS = THREE.RepeatWrapping;
    map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(size.width / image.width, size.height / image.height);
    return map;
  }, [image.width, image.height, size.width, size.height, each, paint]);
  React.useEffect(() => () => texture?.dispose(), [texture]);

  useFrame(() => {
    if (!texture) return;
    const carried = pose.current;
    // The image's corner stands flowX right and flowY down of the box's, as background-position puts it; the v of a
    // texture runs up, where the y of CSS runs down.
    texture.offset.set(-carried.flowX / image.width, carried.flowY / image.height);
  });

  return (
    <mesh geometry={geometry} position={[0, 0, z]} renderOrder={renderOrder}>
      <SpatialUnlitMaterial map={texture} />
    </mesh>
  );
}

export { SpatialFlow };
`;export{e as default};