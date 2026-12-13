# Parallax Layer

One plane of a ParallaxScene. It fills the scene and follows the camera by its depth: depth 1 moves with the camera, a far layer (below 1) moves and zooms less, a near layer (above 1) moves and zooms more. Give a near or far layer a blur for a shallow depth of field.

Docs: https://www.goozz.io/docs/components/parallax-layer/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/parallax-scene`

### Usage

```tsx
import { ParallaxLayer, ParallaxScene } from "@/components/ui/parallax-scene"

<ParallaxScene camera={{ x: 300, y: 500, z: 1.5 }}>
  <ParallaxLayer depth={0.3}><svg viewBox="0 0 1600 900">…mountains…</svg></ParallaxLayer>
  <ParallaxLayer depth={1}><svg viewBox="0 0 1600 900">…the hill…</svg></ParallaxLayer>
  <ParallaxLayer depth={1.8} blur={1}><svg viewBox="0 0 1600 900">…grass…</svg></ParallaxLayer>
</ParallaxScene>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| depth | `number` | `1` | 1 moves and zooms with the camera. Below 1 the layer is farther away: it moves and zooms less (0 never moves, like a sky). Above 1 it is nearer: it moves more. Zoom grows as z to the power of depth; a layer rolls with the camera up to depth 1. |
| blur | `number` | `0` | Softens the layer, in steps of 0.3% of the scene width. 1 to 4 for a plane out of focus. |
| className / style | `string / CSSProperties` | – | Added to the layer. The camera sets its translate, rotate and scale; set your own style after them only for other properties. |

A layer must be a child of a ParallaxScene; outside one it stays where it is drawn.

Layers are positioned over the whole scene (inset 0). A child SVG fills the layer and its overflow is visible, so art may spill past the frame.

The same depths place layers at real distances in Goozz Spatial: see SpatialParallax.

### Example

```tsx
import * as React from "react";
import { ParallaxLayer, ParallaxScene } from "@/components/ui/parallax-scene";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { CastleHill, Clouds, DEPTHS, FarMountains, Grass, NearMountains, Sky } from "@/docs/art/parallax";

/** The same camera over the same layers; the depth strength scales every depth's distance from 1, and the grass can be put out of focus. */
export default function ParallaxLayerDemo() {
  const [strength, setStrength] = React.useState(1);
  const [pan, setPan] = React.useState(280);
  const [soft, setSoft] = React.useState(true);
  const depth = (d: number) => 1 + (d - 1) * strength;
  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      <ParallaxScene camera={{ x: pan, y: 500, z: 1.5 }} aria-label="Layers at different depths under one camera">
        <ParallaxLayer depth={depth(DEPTHS.sky)}><Sky /></ParallaxLayer>
        <ParallaxLayer depth={depth(DEPTHS.far)}><FarMountains /></ParallaxLayer>
        <ParallaxLayer depth={depth(DEPTHS.near)}><NearMountains /></ParallaxLayer>
        <ParallaxLayer depth={depth(DEPTHS.clouds)}><Clouds /></ParallaxLayer>
        <ParallaxLayer depth={depth(DEPTHS.hill)}><CastleHill /></ParallaxLayer>
        <ParallaxLayer depth={depth(DEPTHS.grass)} blur={soft ? 1 : 0}><Grass /></ParallaxLayer>
      </ParallaxScene>
      <div className="grid grid-cols-[6.5rem_1fr] items-center gap-x-3 gap-y-2 text-sm">
        <span>Camera x</span>
        <Slider aria-label="Camera x" min={250} max={750} step={1} value={[pan]} onValueChange={([v]) => setPan(v)} />
        <span>Depth strength</span>
        <Slider aria-label="Depth strength" min={0} max={2} step={0.01} value={[strength]} onValueChange={([v]) => setStrength(v)} />
        <Label htmlFor="parallax-soft">Blur the grass</Label>
        <Switch id="parallax-soft" checked={soft} onCheckedChange={setSoft} />
      </div>
    </div>
  );
}
```

### Source (components/ui/parallax-scene.tsx)

```tsx
import * as React from "react";
import { cn } from "@/lib/utils";
import { camFrame, camera, layerStyle, tiltOf, WIDE, type Cam, type CamKey, type CamKick, type CamState } from "@/lib/camera";
import { useMoment } from "@/components/ui/moment-core";

const ParallaxContext = React.createContext<CamState>(WIDE);

/** The camera a `ParallaxLayer` below reads: the scene's camera with its drift and shake. The whole-stage camera outside a scene. */
export function useParallaxCamera(): CamState {
  return React.useContext(ParallaxContext);
}

export type ParallaxSceneProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** A camera you move yourself (a drag, a slider). It wins over `path`. The stage is 1000 by 1000 units: x and y are where it looks, z the zoom. */
  camera?: Cam;
  /** A camera path: keyframes in seconds, eased, with `cut` keys for instant switches. Driven by the kit clock, so a GoozzFrame draws it exactly. */
  path?: readonly CamKey[];
  /** Clock time in seconds at which the path starts. Default 0. */
  at?: number;
  /** Hand-held drift: `true` for 1, a number for more or less, `{ amount, seed }` for another drift. Default off. */
  handheld?: boolean | number | { amount?: number; seed?: number };
  /** Impact shakes: `{ at, amount, duration }`, `amount` in stage units. */
  shakes?: readonly CamKick[];
  /** How much the camera's `rx` and `ry` tilt the whole scene in perspective (2.5D). 0 turns it off. Default 1. */
  tilt?: number;
  children?: React.ReactNode;
};

/**
 * A camera over layered art. Put `<ParallaxLayer depth>` children in it; the camera pans, zooms, rolls and tilts them
 * by depth, so near layers move more than far ones. Drive it with a `camera` you control or a keyframed `path`: the path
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
          <div className="gz-parallax__tilt" style={{ rotate: `1 0 0 ${t.rx.toFixed(3)}deg`, scale: t.cover.toFixed(4) }}>
            <div className="gz-parallax__tilt" style={{ rotate: `0 1 0 ${t.ry.toFixed(3)}deg` }}>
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
 * One plane of a `ParallaxScene`: it fills the scene and follows the camera by its depth. Draw it a little larger than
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
```

npm: `import { useParallaxCamera, ParallaxScene, ParallaxLayer } from "@goozz-ui/ui"` (after `npm install @goozz-ui/ui`, `import "@goozz-ui/ui/fonts.css"` and `import "@goozz-ui/ui/styles.css"`, or `"@goozz-ui/ui/goozz.css"` on Tailwind CSS v4).
