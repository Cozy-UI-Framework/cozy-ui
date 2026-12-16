var e=`import * as React from "react";
import { cn } from "@/lib/utils";
import {
  sceneCamera,
  sceneLightVars,
  type SceneLight,
  type ShotOptions,
} from "@/lib/scene-math";
import {
  ParallaxLayer,
  ParallaxScene,
  type ParallaxSceneProps,
} from "./parallax-scene";
import { useMoment } from "./moment-core";

export type CameraRigProps = ParallaxSceneProps & ShotOptions;
/** Custom camera and path props take priority over motion presets. */
export function CameraRig(props: CameraRigProps) {
  const { shot = "still", duration, focus, loop, ...rest } = props;
  if (rest.camera || rest.path?.length) return <ParallaxScene {...rest} />;
  if (shot === "still" || shot === "follow")
    return <ParallaxScene {...rest} camera={sceneCamera(0, { shot, focus })} />;
  return <MovingCamera {...props} />;
}
function MovingCamera({
  shot,
  duration,
  focus,
  loop,
  at = 0,
  ...rest
}: CameraRigProps) {
  const m = useMoment({ at, rest: 0 });
  return (
    <ParallaxScene
      {...rest}
      at={at}
      camera={sceneCamera(m.t - at, { shot, duration, focus, loop })}
    />
  );
}

export type SceneProps = CameraRigProps & {
  hud?: React.ReactNode;
  light?: SceneLight;
  ratio?: React.CSSProperties["aspectRatio"];
};
/** The camera only transforms scene layers. HUD controls stay in the outer coordinate system. */
export function Scene({
  hud,
  light,
  ratio = "16 / 9",
  className,
  style,
  children,
  shot,
  duration,
  focus,
  loop,
  camera,
  path,
  at,
  tilt,
  handheld,
  shakes,
  ...props
}: SceneProps) {
  return (
    <div
      data-slot="scene"
      className={cn("gz-scene", className)}
      style={{ aspectRatio: ratio, ...style }}
      {...props}
    >
      <CameraRig
        shot={shot}
        duration={duration}
        focus={focus}
        loop={loop}
        camera={camera}
        path={path}
        at={at}
        tilt={tilt}
        handheld={handheld}
        shakes={shakes}
      >
        {children}
      </CameraRig>
      {light && <LightRig preset={light} />}
      {hud != null && <div className="gz-scene__hud">{hud}</div>}
    </div>
  );
}

export type DepthLayerProps = React.ComponentProps<typeof ParallaxLayer> & {
  overscan?: number;
};
/** Expand the artwork on every edge by this percentage of the stage. */
export function DepthLayer({
  overscan = 0,
  children,
  ...props
}: DepthLayerProps) {
  return (
    <ParallaxLayer {...props}>
      {overscan > 0 ? (
        <div
          className="gz-scene__bleed"
          style={{ inset: -Math.min(100, overscan) + "%" }}
        >
          {children}
        </div>
      ) : (
        children
      )}
    </ParallaxLayer>
  );
}

export function Diorama({
  layers,
  ...props
}: Omit<SceneProps, "children"> & {
  layers: readonly {
    id: string;
    depth: number;
    art: React.ReactNode;
    overscan?: number;
  }[];
}) {
  return (
    <Scene {...props}>
      {layers.map(({ id, art, depth, overscan }) => (
        <DepthLayer key={id} depth={depth} overscan={overscan}>
          {art}
        </DepthLayer>
      ))}
    </Scene>
  );
}

export function Backdrop({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("gz-backdrop", className)} {...props} />;
}

export function LightRig({
  preset = "morning",
  strength = 1,
}: {
  preset?: SceneLight;
  strength?: number;
}) {
  return (
    <div
      aria-hidden="true"
      data-light={preset}
      className="gz-light-rig"
      style={
        {
          opacity: strength,
          ...sceneLightVars(preset),
        } as React.CSSProperties
      }
    />
  );
}

export function ContactShadow({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return <div className={cn("gz-contact-shadow", className)} {...props} />;
}
`;export{e as default};