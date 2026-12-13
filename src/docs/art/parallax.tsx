// The layered landscape of the parallax docs and demos: a sky with a sun, two ranges of mountains, drifting clouds, a hill
// with a castle and a front row of grass, painted in coloured pencil (src/docs/art/plate.tsx; the castle, clouds and grass
// come from the Goozz UI story video). Each layer is a 2400 by 1350 picture over the 1600 by 900 frame, spilling 400 and 225
// past each side, so a pan or a zoom never shows an edge.
import type { Cam } from "@/lib/camera";
import { Plate } from "./plate";
import { cn } from "@/lib/utils";
import { useMoment } from "@/components/ui/moment-core";
import { ParallaxLayer, ParallaxScene } from "@/components/ui/parallax-scene";

/** Where things stand, in the 1600 by 900 art. Cameras are in stage units: art x / 1.6, art y / 0.9. */
export const VILLAGE = { castle: { x: 1050, y: 590 }, sun: { x: 360, y: 200 } } as const;
/** An art point as the stage point a camera looks at it from. */
export const stageOf = (x: number, y: number) => ({ x: x / 1.6, y: y / 0.9 });

type Art = { className?: string };

/** One painted layer: a 2400 by 1350 picture over the art box (-400 to 2000 by -225 to 1125), so it spills past the frame
 *  exactly as the old SVG did and covers the layer however its box is shaped. */
const Layer = ({ name, className }: Art & { name: string }) => (
  <Plate name={`parallax/${name}`} fit="cover" className={cn("absolute", className)} style={{ left: "-25%", top: "-25%", width: "150%", height: "150%" }} />
);

export function Sky(props: Art) {
  return <Layer name="sky" {...props} />;
}

export function FarMountains(props: Art) {
  return <Layer name="far" {...props} />;
}

export function NearMountains(props: Art) {
  return <Layer name="near" {...props} />;
}

/** Where each cloud starts (art units), its size and its speed. */
export const CLOUDS = [
  { x: 120, y: 120, s: 1.1, v: 9 }, { x: 640, y: 210, s: 0.8, v: 6 }, { x: 1180, y: 110, s: 1.3, v: 11 }, { x: 1650, y: 250, s: 0.9, v: 7 },
  { x: -300, y: 260, s: 1, v: 8 },
];
/** Width of one cloud piece in art units at scale 1. */
export const CLOUD_W = 300;

/** Clouds that drift to the right on the kit clock (still under reduced motion) and wrap round past the art. */
export function Clouds({ className }: Art) {
  const { t } = useMoment({ rest: 0 });
  return (
    <div aria-hidden className={cn("absolute", className)} style={{ left: "-25%", top: "-25%", width: "150%", height: "150%" }}>
      {CLOUDS.map((c, i) => {
        const x = ((((c.x + c.v * t * 4 + 400) % 2400) + 2400) % 2400) - 400;
        return (
          <Plate
            key={i}
            name="parallax/clouds"
            className="absolute"
            style={{ left: `${((x + 400) / 24).toFixed(3)}%`, top: `${((c.y + 225) / 13.5).toFixed(3)}%`, width: `${((c.s * CLOUD_W) / 24).toFixed(3)}%`, height: "auto", translate: "-50% -50%" }}
          />
        );
      })}
    </div>
  );
}

/** The hill with the castle on it. The castle stands at VILLAGE.castle. */
export function CastleHill(props: Art) {
  return <Layer name="hill" {...props} />;
}

/** A front row of grass and flowers, for the near layer (blur it a step to put it out of focus). */
export function Grass(props: Art) {
  return <Layer name="grass" {...props} />;
}

/** The scene's layers by depth, for the examples that do not care to list them. */
export const DEPTHS = { sky: 0.08, far: 0.3, near: 0.5, clouds: 0.65, hill: 1, grass: 1.8 } as const;

/** The whole village as one scene, for demos that are about something else (a tear between two views of it). */
export function Village({ camera, className }: { camera?: Cam; className?: string }) {
  return (
    <ParallaxScene camera={camera} className={cn("absolute inset-0 !rounded-none", className)}>
      <ParallaxLayer depth={DEPTHS.sky}><Sky /></ParallaxLayer>
      <ParallaxLayer depth={DEPTHS.far}><FarMountains /></ParallaxLayer>
      <ParallaxLayer depth={DEPTHS.near}><NearMountains /></ParallaxLayer>
      <ParallaxLayer depth={DEPTHS.clouds}><Clouds /></ParallaxLayer>
      <ParallaxLayer depth={DEPTHS.hill}><CastleHill /></ParallaxLayer>
      <ParallaxLayer depth={DEPTHS.grass} blur={1}><Grass /></ParallaxLayer>
    </ParallaxScene>
  );
}
