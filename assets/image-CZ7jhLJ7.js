var e=`// An image on a face, as a 2D element shows one: fitted to its box under object-fit, clipped to the box's
// rounded corners, over the element's own background, and not drawn until it has loaded. It is one texture, so
// it turns with the board in VR and AR as a DOM image cannot.
import * as React from "react";
import { traceFace } from "./geometry";
import { fitImage, type ImageFit } from "./layout";
import { SpatialUnlitMaterial } from "./materials";
import { createCanvas } from "./paint";
import { makeCanvasTexture } from "./texture";
import { SPATIAL_PLANE_GAP, SpatialOrderContext } from "./surface";
import { useGoozzSpatialTheme } from "./theme";
import { canvasSizeFor } from "./units";

export type SpatialImageProps = {
  src: string;
  /** object-fit of the 2D element: cover, which fills the box and crops (an avatar, a card's media), or contain, which shows all of it. */
  fit?: ImageFit;
  /** The box of the image, in design px, and the radius of its corners. */
  size: { width: number; height: number };
  radius?: number;
  /** What shows where the image does not fill the box, and until it has loaded: the element's own background. */
  color?: string;
  /**
   * The element's filter, as its rule writes it ("grayscale(1) saturate(0.8)", the art of a gallery card that is
   * locked): handed to the canvas as it is, over the background and the image alike, as a filter lies over the
   * whole element. A canvas with no filter of its own draws the image unfiltered.
   */
  filter?: string;
  /** Drawn in place of the image while it loads and when it cannot be loaded (an avatar's initials). */
  fallback?: React.ReactNode;
  onLoad?: () => void;
  onError?: () => void;
  /** One design px in metres at the scale of the piece. The theme's by default. */
  unit?: number;
  /** How far the image stands off what it lies on, in metres. */
  z?: number;
  /**
   * Where it draws among the pieces of a face. The default is the order the surface gives what it holds: above
   * the face the image lies on and under the paint and the text of the same board (a card's art under its name)
   * — and inside a floating layer, whose face draws at the layer's own order, above that face.
   */
  renderOrder?: number;
};

/** Images by source, once loaded: a list of a hundred rows showing one portrait asks for it once. */
const loaded = new Map<string, Promise<HTMLImageElement>>();

/** Loads an image the canvas may read: asked for cross-origin, or the canvas would be tainted and could not be a texture. */
function load(src: string): Promise<HTMLImageElement> {
  const found = loaded.get(src);
  if (found) return found;
  const loading: Promise<HTMLImageElement> = new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    if (src.startsWith("http") || src.startsWith("//")) image.crossOrigin = "anonymous";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(\`Goozz Spatial: the image "\${src}" could not be loaded\`));
    image.src = src;
  }).catch((problem: unknown) => {
    // Not kept: the next piece that asks for it tries again.
    loaded.delete(src);
    throw problem;
  });
  loaded.set(src, loading);
  return loading;
}

/** An image once it has loaded, null while it loads, and false when it could not be. */
export function useSpatialImage(src: string, onLoad?: () => void, onError?: () => void): HTMLImageElement | null | false {
  const [state, setState] = React.useState<{ src: string; image: HTMLImageElement | null | false }>({ src, image: null });
  const done = React.useRef({ onLoad, onError });
  done.current = { onLoad, onError };
  React.useEffect(() => {
    let live = true;
    setState({ src, image: null });
    load(src).then(
      (image) => {
        if (!live) return;
        setState({ src, image });
        done.current.onLoad?.();
      },
      () => {
        if (!live) return;
        setState({ src, image: false });
        done.current.onError?.();
      },
    );
    return () => {
      live = false;
    };
  }, [src]);
  return state.src === src ? state.image : null;
}

/**
 * An image fitted to a box of \`size\` design px, centred on the origin of its group: the 2D \`<img>\` of the kit
 * with its object-fit, its border-radius and its background. It draws nothing until the image has loaded, and
 * then \`fallback\` no longer; when the image cannot be loaded, \`fallback\` stays. A failed load is not thrown at
 * the scene: onError hears of it.
 */
function SpatialImage({ src, fit = "cover", size, radius = 0, color, filter, fallback, onLoad, onError, unit, z = SPATIAL_PLANE_GAP, renderOrder }: SpatialImageProps) {
  const theme = useGoozzSpatialTheme();
  // Not a number of its own: at 2 it stood under the face of every layer (drawn at 100 and more), and the art of a
  // place was measured in the scene, loaded and whole, under the sheet that was to show it.
  const order = React.useContext(SpatialOrderContext);
  const each = unit ?? theme.px(1);
  const image = useSpatialImage(src, onLoad, onError);

  const texture = React.useMemo(() => {
    if (!image) return null;
    // As fine as a face needs, and never finer than the image itself has to give at two canvas px to one of it.
    const [faceWidth, faceHeight] = canvasSizeFor(size.width * each, size.height * each, theme.scale);
    const natural = Math.max(image.naturalWidth, image.naturalHeight, 1);
    const density = Math.min(1, ((natural * 2) / Math.max(faceWidth, faceHeight, 1)));
    const canvasWidth = Math.max(1, Math.round(faceWidth * density));
    const canvasHeight = Math.max(1, Math.round(faceHeight * density));
    const made = createCanvas(canvasWidth, canvasHeight);
    if (!made) return null;
    const ctx = made.ctx;
    if (filter) ctx.filter = filter;
    if (color) {
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, canvasWidth, canvasHeight);
    }
    // Clipped to the box's rounded corners, as a 2D element's content is by its border-radius.
    traceFace(ctx, "rect", 0, 0, canvasWidth, canvasHeight, (radius * each * canvasWidth) / (size.width * each));
    ctx.clip();
    const at = fitImage({ width: image.naturalWidth, height: image.naturalHeight }, { width: canvasWidth, height: canvasHeight }, fit);
    ctx.drawImage(image, at.x, at.y, at.width, at.height);
    return makeCanvasTexture(made.canvas);
    // \`image\` is one object for as long as it is shown, so the texture is made once for it.
  }, [image, fit, size.width, size.height, radius, color, filter, each, theme.scale]);
  React.useEffect(() => () => texture?.dispose(), [texture]);

  return (
    <>
      {texture ? (
        <mesh position={[0, 0, z]} renderOrder={renderOrder ?? order}>
          <planeGeometry args={[size.width * each, size.height * each]} />
          <SpatialUnlitMaterial map={texture} />
        </mesh>
      ) : (
        fallback
      )}
    </>
  );
}

export { SpatialImage };
`;export{e as default};