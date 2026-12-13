// Docs only. The village of the parallax docs as painted planes for Goozz Spatial: the same shapes as src/docs/art/parallax.tsx
// (sky, two ranges, clouds, a castle hill, grass), one canvas per layer, every colour a --gz-* value read through the theme.
// Each layer is 2400 by 1350 art units (1.5 times the 1600 by 900 frame) so a camera move never shows its edge.
import * as React from "react";
import { cssColorText, SpatialPaint, SpatialParallaxLayer, useGoozzSpatialTheme } from "@/spatial";
import { seeded } from "@/lib/camera";
import { FAR, HILL, NEAR, VILLAGE } from "../art/parallax";

type Colour = (text: string) => string;
type Painter = (ctx: CanvasRenderingContext2D, s: number, c: Colour) => void;

const stroke = (ctx: CanvasRenderingContext2D, s: number, c: Colour, width = 3) => {
  ctx.strokeStyle = c("var(--gz-outline)");
  ctx.lineWidth = width * s;
  ctx.lineJoin = "round";
  ctx.stroke();
};
const fillPath = (ctx: CanvasRenderingContext2D, _s: number, c: Colour, d: string, fill: string, width = 3) => {
  const path = new Path2D(d);
  ctx.fillStyle = c(fill);
  ctx.fill(path);
  ctx.strokeStyle = c("var(--gz-outline)");
  ctx.lineWidth = width;
  ctx.lineJoin = "round";
  ctx.stroke(path);
};

const sky: Painter = (ctx, _s, c) => {
  const g = ctx.createLinearGradient(0, -225, 0, 1125);
  g.addColorStop(0, c("color-mix(in srgb, var(--gz-info) 38%, var(--gz-page-sky))"));
  g.addColorStop(0.72, c("var(--gz-page-sky)"));
  g.addColorStop(1, c("color-mix(in srgb, var(--gz-reward) 22%, var(--gz-page-sky))"));
  ctx.fillStyle = g;
  ctx.fillRect(-400, -225, 2400, 1350);
  ctx.fillStyle = c("color-mix(in srgb, var(--gz-reward) 28%, transparent)");
  ctx.beginPath();
  ctx.arc(VILLAGE.sun.x, VILLAGE.sun.y, 92, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = c("var(--gz-reward)");
  ctx.beginPath();
  ctx.arc(VILLAGE.sun.x, VILLAGE.sun.y, 58, 0, Math.PI * 2);
  ctx.fill();
  stroke(ctx, 1, c);
};
const far: Painter = (ctx, s, c) => fillPath(ctx, s, c, FAR, "color-mix(in srgb, var(--gz-info) 52%, var(--gz-page-sky))");
const near: Painter = (ctx, s, c) => {
  fillPath(ctx, s, c, NEAR, "color-mix(in srgb, var(--gz-info) 72%, var(--gz-success) 14%)");
  fillPath(ctx, s, c, "M-400 900 L-400 780 C-100 740 200 790 520 760 C820 730 1000 790 1300 760 C1600 730 1800 780 2000 760 L2000 900 Z", "color-mix(in srgb, var(--gz-success) 55%, var(--gz-info))");
};
const clouds: Painter = (ctx, s, c) => {
  for (const [x, y, k] of [[120, 120, 1.1], [640, 210, 0.8], [1180, 110, 1.3], [1650, 250, 0.9], [-200, 260, 1]]) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(k, k);
    fillPath(ctx, s, c, "M-90 40 C-130 40 -130 -10 -80 -10 C-80 -60 -10 -70 10 -30 C40 -60 100 -40 90 0 C140 0 140 40 100 40 Z", "var(--gz-surface-top)");
    ctx.restore();
  }
};
const hill: Painter = (ctx, s, c) => {
  fillPath(ctx, s, c, HILL, "var(--gz-success)");
  const { x, y } = VILLAGE.castle;
  const box = (bx: number, by: number, w: number, h: number, fill = "var(--gz-surface)") => fillPath(ctx, s, c, `M${bx} ${by} h${w} v${h} h${-w} Z`, fill);
  const roof = (cx: number, top: number, half: number, base: number) => fillPath(ctx, s, c, `M${cx - half} ${base} L${cx} ${top} L${cx + half} ${base} Z`, "var(--gz-primary)");
  box(x - 100, y - 80, 200, 95);
  box(x - 40, y - 150, 80, 90);
  roof(x, y - 215, 52, y - 150);
  for (const side of [-1, 1]) {
    box(x + side * 100 - 24, y - 140, 48, 150);
    roof(x + side * 100, y - 196, 32, y - 140);
    fillPath(ctx, s, c, `M${x + side * 100 - 6} ${y - 110} h12 v22 h-12 Z`, "var(--gz-reward)", 2);
  }
  fillPath(ctx, s, c, `M${x - 8} ${y - 128} h16 v26 h-16 Z`, "var(--gz-reward)", 2);
  fillPath(ctx, s, c, `M${x - 24} ${y + 15} v-37 a24 24 0 0 1 48 0 v37 Z`, "var(--gz-surface-wall)");
  for (const [tx, ty] of [[560, 705], [620, 712], [1480, 700], [1560, 708]]) fillPath(ctx, s, c, `M${tx} ${ty - 110} L${tx - 36} ${ty - 22} L${tx + 36} ${ty - 22} Z`, "var(--gz-success-wall)");
};
const grass: Painter = (ctx, s, c) => {
  const rand = seeded(11);
  ctx.fillStyle = c("var(--gz-success-wall)");
  ctx.fillRect(-420, 880, 2400, 260);
  for (let i = 0; i < 70; i++) {
    const x = -420 + i * 36 + rand() * 20;
    const h = 70 + rand() * 90;
    const lean = (rand() - 0.5) * 40;
    fillPath(ctx, s, c, `M${x} 920 Q${x + lean * 0.4} ${920 - h * 0.5} ${x + lean} ${920 - h} Q${x + lean + 12} ${920 - h * 0.45} ${x + 30} 920 Z`, i % 2 === 0 ? "var(--gz-success)" : "var(--gz-success-bright)", 2.5);
  }
};

const PAINTERS = { sky, far, near, clouds, hill, grass } as const;
export type VillageLayer = keyof typeof PAINTERS;
/** The depth of each layer, as in the 2D scene. */
export const VILLAGE_DEPTH: Record<VillageLayer, number> = { sky: 0.08, far: 0.3, near: 0.5, clouds: 0.65, hill: 1, grass: 1.8 };

/** One layer of the village at its depth. The art is 2400 by 1350 units over 2.4 by 1.35 m. */
export function VillageLayerPlane({ layer, depth }: { layer: VillageLayer; depth?: number }) {
  const { read, px } = useGoozzSpatialTheme();
  const width = 2.4 / px(1);
  const height = 1.35 / px(1);
  const paint = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      const s = (width * k) / 2400;
      ctx.setTransform(s, 0, 0, s, 400 * s, 225 * s);
      PAINTERS[layer](ctx, s, (text) => cssColorText(text, read) ?? "#000");
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    },
    [layer, width, read],
  );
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
      {(Object.keys(PAINTERS) as VillageLayer[]).map((layer) => <VillageLayerPlane key={layer} layer={layer} depth={1 + (VILLAGE_DEPTH[layer] - 1) * spread} />)}
    </>
  );
}
