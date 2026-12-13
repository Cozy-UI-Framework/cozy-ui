var e=`// SpatialGlyph: a glyph of the kit (components/ui/glyphs.tsx) painted to a canvas texture on a plane, so a
// check mark or a chevron sits on a face in WebGL and in WebXR the way it sits on a 2D control.
import * as React from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { spatialInk, type GoozzSpatialMaterial, type SpatialAccent, type SpatialPose } from "./material";
import { createCanvas, paintGlyph, type SpatialGlyphName } from "./paint";
import { makeCanvasTexture } from "./texture";
import { SPATIAL_FINE_PX_PER_METER, SPATIAL_METERS_PER_PX, SPATIAL_TEXTURE_MAX_PX } from "./units";
import { SpatialInkContext, SpatialOrderContext, useSpatialFrame } from "./surface";
import { useGoozzSpatialTheme } from "./theme";
import { SpatialDimContext, SpatialUnlitMaterial } from "./materials";

export type SpatialGlyphProps = {
  glyph: SpatialGlyphName;
  /** Width of the glyph's box in design px, the size the 2D <svg> is given. The stroke follows it. */
  size: number;
  /** "auto" is the label colour of the surface the glyph sits on, "muted" is --gz-text-muted, a status tone is its AA ink. */
  tone?: "auto" | "muted" | SpatialAccent;
  /** Turn about the centre, in degrees, as the chevron of a select points right and down while it is open. */
  rotation?: number;
  /** Centre of the glyph in design px from the top-left corner of the nearest surface. The centre of the face by default. */
  at?: { x: number; y: number };
  /** Lift above the face in design px, for a glyph stacked over other content. */
  lift?: number;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
  /** Carries the glyph through a one-shot animation of the kit (useSpatialPose): gz-stamp as a check mark appears. */
  pose?: React.RefObject<SpatialPose>;
};

/** Empty margin around the strokes, in design px, so the round caps are not clipped. */
const GLYPH_MARGIN = 1;

function SpatialGlyph({ glyph, size, tone = "auto", rotation = 0, at, lift = 0, material, pose }: SpatialGlyphProps) {
  const theme = useGoozzSpatialTheme(material);
  const { colors, px, scale } = theme;
  const frame = useSpatialFrame();
  const surfaceInk = React.useContext(SpatialInkContext);
  const order = React.useContext(SpatialOrderContext);
  const strength = React.useContext(SpatialDimContext);
  const meshRef = React.useRef<THREE.Mesh>(null);

  const color = tone === "auto" ? (surfaceInk ?? colors.text) : tone === "muted" ? colors.textMuted : spatialInk(colors, tone);
  const side = size + 2 * GLYPH_MARGIN;
  const k = Math.max(0.5, Math.min(SPATIAL_FINE_PX_PER_METER * SPATIAL_METERS_PER_PX * scale, SPATIAL_TEXTURE_MAX_PX / side));

  const texture = React.useMemo(() => {
    const made = createCanvas(side * k, side * k);
    if (!made) return null;
    paintGlyph(made.ctx, k, glyph, side / 2, side / 2, size, color, rotation);
    return makeCanvasTexture(made.canvas);
  }, [glyph, color, rotation, side, size, k]);
  React.useEffect(() => () => texture?.dispose(), [texture]);

  if (!frame) return null;
  const centre = at ?? { x: frame.width / 2, y: frame.height / 2 };
  const position = frame.place({ x: centre.x - side / 2, y: centre.y - side / 2, width: side, height: side }, lift);

  return (
    <mesh ref={meshRef} position={position} renderOrder={order + 2}>
      <planeGeometry args={[side * px(1), side * px(1)]} />
      <SpatialUnlitMaterial map={texture} depthWrite={false} />
      {pose && <Carried mesh={meshRef} pose={pose} strength={strength} />}
    </mesh>
  );
}

/** Keeps a glyph in the pose its animation has carried it to, on the frame loop: its size, its turn and how solid its ink is. */
function Carried({ mesh, pose, strength }: { mesh: React.RefObject<THREE.Mesh | null>; pose: React.RefObject<SpatialPose>; strength: number }) {
  useFrame(() => {
    const target = mesh.current;
    if (!target) return;
    const carried = pose.current;
    target.scale.set(carried.scaleX, carried.scaleY, 1);
    target.rotation.z = (-carried.turn * Math.PI) / 180;
    const paint = target.material as THREE.MeshBasicMaterial;
    paint.transparent = true;
    paint.opacity = strength * carried.opacity;
  });
  return null;
}

export { SpatialGlyph };
`;export{e as default};