# Scene

Build a layered 2.5D shot with a fixed HUD. Use Scene with DepthLayer children or give Diorama an ordered list of layers. Scrub a GoozzFrame to render a poster or video frame.

Docs: https://www.goozz.io/docs/components/scene/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/scene`

### Usage

```tsx
import { Scene, DepthLayer, Backdrop } from "@goozz-ui/ui"

<Scene shot="pan" loop light="golden-hour" hud={<button>Pause</button>}>
  <Backdrop />
  <DepthLayer depth={0.3} overscan={8}><img src="/hills.webp" alt="" /></DepthLayer>
  <DepthLayer depth={1} overscan={12}><img src="/cottage.webp" alt="Cottage" /></DepthLayer>
</Scene>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| shot | `still \| pan \| dolly \| orbit \| follow` | `still` | CameraRig prioritizes camera, then path, then this preset. Orbit moves in an ellipse. Follow tracks focus directly. |
| focus | `{ x?, y?, z? }` | – | Stage coordinates from 0 to 1000. Zoom ranges from 1 to 4. Pan sets its own horizontal position. |
| duration / loop / at | `number / boolean / number` | `8 / false / 0` | Shot length, repeat and start in seconds. Live motion pauses for reduced motion. |
| ratio / hud | `CSS aspect ratio / ReactNode` | `16 / 9` | Scene size and controls outside the camera and light. |
| light | `morning \| golden-hour \| moonlight` | – | LightRig paints a tint over the stage. Use ContactShadow around a prop for a soft grounding shadow. |
| layers | `{ id, depth, art, overscan? }[]` | – | Diorama draws back to front. DepthLayer takes the same depth and optional extra bleed in percent on each side. |

### Example

```tsx
import * as React from "react";
import { Diorama } from "@/components/ui/scene";
import { Atmosphere, SceneWeather } from "@/components/ui/scene-effects";
import { GoozzFrame } from "@/components/ui/goozz-frame";
import { Button } from "@/components/ui/button";
import {
  Sky,
  FarMountains,
  NearMountains,
  Clouds,
  CastleHill,
  Grass,
  DEPTHS,
} from "@/docs/art/parallax";

export default function SceneDemo() {
  const [time, setTime] = React.useState<number | null>(null);
  const [snow, setSnow] = React.useState(false);
  const world = (
    <Diorama
      shot="pan"
      loop
      duration={10}
      focus={{ z: 1.18 }}
      light={snow ? "morning" : "golden-hour"}
      hud={
        <Button
          className="absolute right-3 top-3"
          onClick={() => setSnow(!snow)}
        >
          {snow ? "Bring back autumn" : "Let it snow"}
        </Button>
      }
      layers={[
        { id: "sky", depth: DEPTHS.sky, art: <Sky /> },
        { id: "far", depth: DEPTHS.far, art: <FarMountains /> },
        { id: "mist", depth: 0.4, art: <Atmosphere /> },
        { id: "near", depth: DEPTHS.near, art: <NearMountains /> },
        { id: "clouds", depth: DEPTHS.clouds, art: <Clouds /> },
        { id: "hill", depth: 1, art: <CastleHill /> },
        { id: "grass", depth: DEPTHS.grass, art: <Grass /> },
        {
          id: "weather",
          depth: 0,
          art: (
            <SceneWeather
              kind={snow ? "snow" : "leaves"}
              count={48}
              wind={0.55}
            />
          ),
        },
      ]}
    />
  );
  return (
    <div className="grid w-full min-w-0 gap-4">
      {time === null ? world : <GoozzFrame time={time}>{world}</GoozzFrame>}
      <div className="flex items-center gap-3">
        <input
          className="min-w-0 flex-1"
          type="range"
          aria-label="Scene time in seconds"
          min={0}
          max={10}
          step={0.01}
          value={time ?? 0}
          onChange={(e) => setTime(e.currentTarget.valueAsNumber)}
        />
        <Button onClick={() => setTime(time === null ? 0 : null)}>
          {time === null ? "Scrub" : "Play"}
        </Button>
      </div>
    </div>
  );
}
```

### Source (components/ui/scene.tsx)

```tsx
import * as React from "react";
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
```

npm: `import { CameraRig, Scene, DepthLayer, Diorama, Backdrop, LightRig, ContactShadow } from "@goozz-ui/ui"` (after `npm install @goozz-ui/ui`, `import "@goozz-ui/ui/fonts.css"` and `import "@goozz-ui/ui/styles.css"`, or `"@goozz-ui/ui/goozz.css"` on Tailwind CSS v4).
