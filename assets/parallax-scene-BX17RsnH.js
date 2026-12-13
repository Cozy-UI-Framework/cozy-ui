var e=`import * as React from "react";
import { cn } from "@/lib/utils";
import { camFrame, camera, layerStyle, tiltOf, WIDE, type Cam, type CamKey, type CamKick, type CamState } from "@/lib/camera";
import { useMoment } from "@/components/ui/moment-core";

const ParallaxContext = React.createContext<CamState>(WIDE);

/** The camera a \`ParallaxLayer\` below reads: the scene's camera with its drift and shake. The whole-stage camera outside a scene. */
export function useParallaxCamera(): CamState {
  return React.useContext(ParallaxContext);
}

export type ParallaxSceneProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** A camera you move yourself (a drag, a slider). It wins over \`path\`. The stage is 1000 by 1000 units: x and y are where it looks, z the zoom. */
  camera?: Cam;
  /** A camera path: keyframes in seconds, eased, with \`cut\` keys for instant switches. Driven by the kit clock, so a GoozzFrame draws it exactly. */
  path?: readonly CamKey[];
  /** Clock time in seconds at which the path starts. Default 0. */
  at?: number;
  /** Hand-held drift: \`true\` for 1, a number for more or less, \`{ amount, seed }\` for another drift. Default off. */
  handheld?: boolean | number | { amount?: number; seed?: number };
  /** Impact shakes: \`{ at, amount, duration }\`, \`amount\` in stage units. */
  shakes?: readonly CamKick[];
  /** How much the camera's \`rx\` and \`ry\` tilt the whole scene in perspective (2.5D). 0 turns it off. Default 1. */
  tilt?: number;
  children?: React.ReactNode;
};

/**
 * A camera over layered art. Put \`<ParallaxLayer depth>\` children in it; the camera pans, zooms, rolls and tilts them
 * by depth, so near layers move more than far ones. Drive it with a \`camera\` you control or a keyframed \`path\`: the path
 * reads the kit clock, so inside a GoozzFrame the same time draws the same picture. Under reduced motion the camera
 * holds on the path's first key, with no drift or shake.
 */
export function ParallaxScene({ camera: given, path, at = 0, handheld: drift, shakes, tilt = 1, className, children, ...props }: ParallaxSceneProps) {
  const timed = !!path?.length || !!drift || !!shakes?.length;
  const sceneProps = { ...props, className, tilt, children };
  if (!timed) return <Stage {...sceneProps} cam={camera(given ?? WIDE)} />;
  return <TimedScene {...sceneProps} given={given} path={path} at={at} drift={drift} shakes={shakes} />;
}

type StageProps = Omit<ParallaxSceneProps, "camera" | "path" | "at" | "handheld" | "shakes"> & { cam: CamState };

function TimedScene({ given, path, at, drift, shakes, ...props }: Omit<StageProps, "cam"> & Pick<ParallaxSceneProps, "path" | "shakes"> & { given?: Cam; at: number; drift: ParallaxSceneProps["handheld"] }) {
  const m = useMoment({ at, rest: 0 });
  const t = m.t - m.at;
  const amount = typeof drift === "object" ? (drift.amount ?? 1) : drift === true ? 1 : drift || 0;
  const seed = typeof drift === "object" ? (drift.seed ?? 0) : 0;
  const base = path?.length ? camFrame(t, path) : camera(WIDE);
  // The camera you hold wins over the path; drift and shake ride on either. Reduced motion shows neither.
  const held = given ? camera(given) : base;
  const cam = m.reduced ? held : camFrame(t, [{ at: 0, cam: held }], { handheld: amount, seed, kicks: shakes });
  return <Stage {...props} cam={cam} />;
}

function Stage({ cam, tilt = 1, className, style, children, ...props }: StageProps) {
  const t = tiltOf(cam, tilt);
  return (
    <ParallaxContext.Provider value={cam}>
      <div data-slot="parallax-scene" className={cn("gz-parallax", className)} style={style} {...props}>
        <div className="gz-parallax__stage">
          <div className="gz-parallax__tilt" style={{ rotate: \`1 0 0 \${t.rx.toFixed(3)}deg\`, scale: t.cover.toFixed(4) }}>
            <div className="gz-parallax__tilt" style={{ rotate: \`0 1 0 \${t.ry.toFixed(3)}deg\` }}>
              {children}
            </div>
          </div>
        </div>
      </div>
    </ParallaxContext.Provider>
  );
}

export type ParallaxLayerProps = React.ComponentProps<"div"> & {
  /** 1 moves and zooms with the camera; below 1 is farther away (it moves less), above 1 is nearer (it moves more). Default 1. */
  depth?: number;
  /** Softens the layer like a shallow depth of field: 0 sharp, 1 to 4 for a near or far plane out of focus. Default 0. */
  blur?: number;
};

/**
 * One plane of a \`ParallaxScene\`: it fills the scene and follows the camera by its depth. Draw it a little larger than
 * the frame (an SVG with a viewBox that spills past 0..1000) so a pan never shows its edge.
 */
export function ParallaxLayer({ depth = 1, blur = 0, className, style, children, ...props }: ParallaxLayerProps) {
  const cam = useParallaxCamera();
  return (
    <div
      data-slot="parallax-layer"
      data-depth={depth}
      data-blur={blur || undefined}
      className={cn("gz-parallax__layer", className)}
      style={{ ...layerStyle(cam, depth), ...(blur ? { ["--gz-parallax-blur-steps" as string]: blur } : null), ...style }}
      {...props}
    >
      {children}
    </div>
  );
}
`;export{e as default};