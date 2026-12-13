var e=`// A window that clips what it holds to its rounded box: the overflow: hidden of a track (.gz-progress), of a stage
// of slides (.gz-gallery__stage), of a strip that scrolls. A mask of the box is painted once, and every unlit
// material under the window (a face, a text, a glyph, a flowing layer) reads it where that piece stands in the
// window's own frame, frame by frame: what leaves the box is not drawn, corners and all, however it moves.
import * as React from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { traceFace } from "./geometry";
import { createCanvas } from "./paint";
import { makeCanvasTexture } from "./texture";
import { useGoozzSpatialTheme } from "./theme";
import { canvasSizeFor } from "./units";

export type SpatialWindowProps = {
  /** The box what is held must stay inside, in design px, and the radius of its corners. */
  size: { width: number; height: number };
  radius?: number;
  /** One design px in metres at the scale of the piece. The theme's by default. */
  unit?: number;
  /**
   * What is clipped: pieces laid out about the window's origin (its centre), in metres, each a flat mesh whose
   * texture runs 0..1 across it, as a face, a text, a glyph and a SpatialFlow are. A piece is clipped where it
   * stands and however far it has slid; one turned inside the window is clipped as if it stood straight.
   */
  children?: React.ReactNode;
};

/** What a mesh under a window is, as far as the window is concerned: how wide and tall it is, in metres. */
type Extent = { width: number; height: number };

/**
 * Clips what it holds to a rounded box the size of \`size\`, as overflow: hidden clips the content of a 2D element
 * with a border-radius. The box is centred on the group's origin.
 */
function SpatialWindow({ size, radius = 0, unit, children }: SpatialWindowProps) {
  const theme = useGoozzSpatialTheme();
  const each = unit ?? theme.px(1);
  const width = size.width * each;
  const height = size.height * each;

  // The mask: white inside the box, black outside, as fine as a face, with a band of black eight canvas px wide all
  // round. A texture reads its last row and column beyond its end, and minified it reads its mipmaps, where the
  // bands of the smaller copies keep that edge black: what stands outside the window reads black there, at every
  // size, and never a share of a corner of the box.
  const PAD = 8;
  const { mask, box } = React.useMemo(() => {
    const [canvasWidth, canvasHeight] = canvasSizeFor(width, height, theme.scale);
    const made = createCanvas(canvasWidth + 2 * PAD, canvasHeight + 2 * PAD);
    if (!made) return { mask: null, box: { x: 1, y: 1 } };
    made.ctx.fillStyle = "#000000";
    made.ctx.fillRect(0, 0, made.canvas.width, made.canvas.height);
    made.ctx.fillStyle = "#ffffff";
    traceFace(made.ctx, "rect", PAD, PAD, canvasWidth, canvasHeight, (radius * each * canvasWidth) / width);
    made.ctx.fill();
    // A mask is read for what it holds, not for a colour: it must not be decoded as sRGB.
    const map = makeCanvasTexture(made.canvas);
    map.colorSpace = THREE.NoColorSpace;
    // The share of the canvas the box takes up on each axis: what a piece's reading is scaled to.
    return { mask: map, box: { x: canvasWidth / made.canvas.width, y: canvasHeight / made.canvas.height } };
  }, [width, height, radius, each, theme.scale]);
  React.useEffect(() => () => mask?.dispose(), [mask]);

  const root = React.useRef<THREE.Group>(null);
  const extents = React.useMemo(() => new WeakMap<THREE.BufferGeometry, Extent>(), []);
  // Every material reads the mask through a clone of its own: where it reads it is that material's to say.
  const masks = React.useMemo(() => new Map<THREE.Material, THREE.Texture>(), []);
  React.useEffect(
    () => () => {
      for (const clone of masks.values()) clone.dispose();
      masks.clear();
    },
    [masks],
  );
  const { inverse, local, position, quaternion, scale } = React.useMemo(
    () => ({ inverse: new THREE.Matrix4(), local: new THREE.Matrix4(), position: new THREE.Vector3(), quaternion: new THREE.Quaternion(), scale: new THREE.Vector3() }),
    [],
  );
  useFrame(() => {
    const group = root.current;
    if (!group || !mask) return;
    group.updateWorldMatrix(true, false);
    inverse.copy(group.matrixWorld).invert();
    group.traverse((node) => {
      const mesh = node as THREE.Mesh;
      // Paint and ink only (MeshBasicMaterial, what SpatialUnlitMaterial makes): the lit bodies of a surface have
      // a texture of their own and never leave the face they belong to.
      const material = mesh.material as (THREE.MeshBasicMaterial & { alphaMap: THREE.Texture | null }) | undefined;
      if (!mesh.isMesh || !material?.isMeshBasicMaterial) return;
      // By its geometry: a mesh that is given another one (a text that changed) is read again.
      const geometry = mesh.geometry;
      let extent = extents.get(geometry);
      if (!extent) {
        geometry.computeBoundingBox();
        const bounds = geometry.boundingBox;
        // A piece not laid out yet (a text before it is measured) is clipped once it has an extent.
        if (!bounds || bounds.isEmpty() || !(bounds.max.x > bounds.min.x) || !(bounds.max.y > bounds.min.y)) return;
        extent = { width: bounds.max.x - bounds.min.x, height: bounds.max.y - bounds.min.y };
        extents.set(geometry, extent);
      }
      let clone = masks.get(material);
      if (!clone) {
        clone = mask.clone();
        clone.needsUpdate = true;
        masks.set(material, clone);
        material.alphaMap = clone;
        material.needsUpdate = true;
      }
      // An alpha only counts for a material drawn in the transparent pass, whatever its own props said of it.
      material.transparent = true;
      // Where the piece's own box stands in the window's frame: there its texture must read the mask.
      mesh.updateWorldMatrix(true, false);
      local.multiplyMatrices(inverse, mesh.matrixWorld).decompose(position, quaternion, scale);
      const across = extent.width * Math.abs(scale.x);
      const down = extent.height * Math.abs(scale.y);
      clone.repeat.set((across / width) * box.x, (down / height) * box.y);
      clone.offset.set((1 - box.x) / 2 + ((position.x - across / 2) / width + 0.5) * box.x, (1 - box.y) / 2 + ((position.y - down / 2) / height + 0.5) * box.y);
    });
  });

  return <group ref={root}>{children}</group>;
}

export { SpatialWindow };
`;export{e as default};