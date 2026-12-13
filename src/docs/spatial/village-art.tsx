// Docs only. The village of the parallax docs as painted planes for Goozz Spatial: the same pictures as
// src/docs/art/parallax.tsx (sky, two ranges, clouds, a castle hill, grass) in the docs' material, one canvas per layer.
// Each layer is 2400 by 1350 art units (1.5 times the 1600 by 900 frame) so a camera move never shows its edge.
import * as React from "react";
import { SpatialPaint, SpatialParallaxLayer, useGoozzSpatialTheme } from "@/spatial";
import { useArt } from "../art/plate";
import { CLOUD_W, CLOUDS } from "../art/parallax";

const LAYERS = ["sky", "far", "near", "clouds", "hill", "grass"] as const;
export type VillageLayer = (typeof LAYERS)[number];
/** The depth of each layer, as in the 2D scene. */
export const VILLAGE_DEPTH: Record<VillageLayer, number> = { sky: 0.08, far: 0.3, near: 0.5, clouds: 0.65, hill: 1, grass: 1.8 };

const cache = new Map<string, Promise<HTMLImageElement>>();
const loadImage = (src: string) => {
  let p = cache.get(src);
  if (!p) {
    p = new Promise((resolve, reject) => {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
    cache.set(src, p);
  }
  return p;
};

/** The picture for a layer once it has loaded (the clouds layer draws one cloud piece several times). */
function useLayerImage(layer: VillageLayer) {
  const src = useArt()(`parallax/${layer}`);
  const [img, setImg] = React.useState<HTMLImageElement | null>(null);
  React.useEffect(() => {
    let live = true;
    loadImage(src).then((i) => live && setImg(i), () => {});
    return () => { live = false; };
  }, [src]);
  return img;
}

/** One layer of the village at its depth. The art is 2400 by 1350 units over 2.4 by 1.35 m. */
export function VillageLayerPlane({ layer, depth }: { layer: VillageLayer; depth?: number }) {
  const { px } = useGoozzSpatialTheme();
  const img = useLayerImage(layer);
  const width = 2.4 / px(1);
  const height = 1.35 / px(1);
  const paint = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      if (!img) return;
      const w = width * k;
      const h = height * k;
      if (layer !== "clouds") { ctx.drawImage(img, 0, 0, w, h); return; }
      const u = w / 2400;
      for (const c of CLOUDS) {
        const cw = c.s * CLOUD_W * u;
        const ch = (cw * img.height) / img.width;
        ctx.drawImage(img, (c.x + 400) * u - cw / 2, (c.y + 225) * u - ch / 2, cw, ch);
      }
    },
    [img, layer, width, height],
  );
  if (!img) return null;
  return (
    <SpatialParallaxLayer depth={depth ?? VILLAGE_DEPTH[layer]}>
      <SpatialPaint size={{ width, height }} paint={paint} />
    </SpatialParallaxLayer>
  );
}

/** All six layers; `spread` 1 is the depths of the 2D scene, 0 flattens them onto the focus plane. */
export function VillageLayers({ spread = 1 }: { spread?: number }) {
  return (
    <>
      {LAYERS.map((layer) => <VillageLayerPlane key={layer} layer={layer} depth={1 + (VILLAGE_DEPTH[layer] - 1) * spread} />)}
    </>
  );
}
