# Parallax Scene

A camera over layered art. Drop ParallaxLayer children in it and the camera pans, zooms, rolls and tilts them by depth, so near layers move more than far ones. Drive it with a camera you control, or a keyframed path with cuts, hand-held drift and impact shakes. The path reads the kit clock, so a GoozzFrame draws the same picture every time.

Docs: https://www.goozz.io/docs/components/parallax-scene/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/parallax-scene`

### Usage

```tsx
import { ParallaxLayer, ParallaxScene } from "@/components/ui/parallax-scene"

// A camera you move yourself (the stage is 1000 by 1000 units; z is the zoom)
<ParallaxScene camera={{ x: 620, y: 480, z: 1.6, ry: -4 }}>
  <ParallaxLayer depth={0.3}><Mountains /></ParallaxLayer>
  <ParallaxLayer depth={1}><Hill /></ParallaxLayer>
  <ParallaxLayer depth={1.8} blur={1}><Grass /></ParallaxLayer>
</ParallaxScene>

// Or a path: eased keys, a cut (instant switch), drift and a shake
<ParallaxScene
  path={[
    { at: 0, cam: { x: 500, y: 500, z: 1 } },
    { at: 2, cam: { x: 650, y: 560, z: 2.6 } },
    { at: 3, cam: { x: 200, y: 780, z: 1.8 }, cut: true },
  ]}
  handheld
  shakes={[{ at: 3, amount: 14 }]}
>
  …
</ParallaxScene>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| camera | `{ x, y, z, rx?, ry?, roll? }` | – | A camera you control, for a drag, a slider or a game. x and y are where it looks on the 1000 by 1000 stage (500, 500 is the centre), z the zoom (1 shows all, 2 half of each side), rx and ry tilt the scene in degrees, roll turns it. It wins over path. |
| path | `CamKey[]` | – | Keyframes in seconds: { at, cam, cut?, ease? }. The camera eases from the key before to this one with ease (inOut, out, in or linear), zoom in log space; a cut key holds the key before until its time and then jumps. Sorted by at. |
| at | `number` | `0` | Clock time in seconds at which the path starts. Outside a GoozzFrame the clock starts when the scene mounts. |
| handheld | `boolean \| number \| { amount, seed }` | `off` | Hand-held drift: a slow wander of position and roll. true is 1; a number is more or less; seed picks another drift. Deterministic: the same time draws the same drift. |
| shakes | `{ at, amount?, duration? }[]` | – | Impact shakes: at the peak amount (default 10 stage units) falling away linearly over duration seconds (default 0.7). |
| tilt | `number` | `1` | How much rx and ry tilt the whole scene in perspective (2.5D). 0 turns the tilt off. |
| className / style | `string / CSSProperties` | – | Added to the scene's box, 16:9 and clipped by default. Any other div attribute is passed through. |
| ParallaxLayer: depth | `number` | `1` | 1 moves and zooms with the camera; below 1 is farther away and moves less, above 1 is nearer and moves more. Zoom grows as z to the power of depth. |
| ParallaxLayer: blur | `number` | `0` | Softens the layer like a shallow depth of field, in steps of 0.3% of the scene width. 1 to 4 for a near or far plane out of focus. |
| useParallaxCamera() | `() => CamState` | – | The camera a layer reads, with drift and shake: for art that needs the camera (a label that stays upright, a sound that follows the zoom). |

Draw each layer a little larger than the frame (an SVG whose art spills past its viewBox) so a pan or a zoom never shows an edge. A layer's SVG child fills it and its overflow is visible.

The camera moves layers with the `translate`, `rotate` and `scale` properties, never `transform`, so a layer keeps its own transform free for the art inside it.

Under `prefers-reduced-motion` a live scene holds on the first key of its path, with no drift or shake. A camera you pass in `camera` is yours and always applies. A GoozzFrame ignores the setting so renders stay identical.

All the arithmetic is pure and exported: `camAt`, `camFrame`, `handheld`, `camKick`, `layerStyle`, `layerView`. Use it in a canvas, a video or a test.

Works in Plastic, Liquid Glass and Paper and in every palette: the scene and its layers have no colour of their own, so the art you draw with `--gz-*` variables follows them.

### Example

```tsx
import * as React from "react";
import { ParallaxLayer, ParallaxScene } from "@/components/ui/parallax-scene";
import { Slider } from "@/components/ui/slider";
import { Clouds, DEPTHS, CastleHill, FarMountains, Grass, NearMountains, Sky } from "@/docs/art/parallax";

/** Drag to pan, scroll (or the slider) to zoom, tilt in perspective: near layers move more than far ones. */
export default function ParallaxSceneDemo() {
  const [cam, setCam] = React.useState({ x: 500, y: 500, z: 1, rx: 0, ry: 0 });
  const drag = React.useRef<{ x: number; y: number } | null>(null);
  const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      <div
        className="touch-none cursor-grab active:cursor-grabbing"
        onPointerDown={(e) => { drag.current = { x: e.clientX, y: e.clientY }; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerUp={() => { drag.current = null; }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          const box = e.currentTarget.getBoundingClientRect();
          const dx = ((e.clientX - drag.current.x) / box.width) * 1000;
          const dy = ((e.clientY - drag.current.y) / box.height) * 1000;
          drag.current = { x: e.clientX, y: e.clientY };
          setCam((c) => ({ ...c, x: clamp(c.x - dx / c.z, 150, 850), y: clamp(c.y - dy / c.z, 250, 750) }));
        }}
        onWheel={(e) => setCam((c) => ({ ...c, z: clamp(c.z * (e.deltaY < 0 ? 1.08 : 0.92), 1, 3) }))}
      >
        <ParallaxScene camera={cam} aria-label="A hill with a castle under mountains. Drag to move the camera.">
          <ParallaxLayer depth={DEPTHS.sky}><Sky /></ParallaxLayer>
          <ParallaxLayer depth={DEPTHS.far}><FarMountains /></ParallaxLayer>
          <ParallaxLayer depth={DEPTHS.near}><NearMountains /></ParallaxLayer>
          <ParallaxLayer depth={DEPTHS.clouds}><Clouds /></ParallaxLayer>
          <ParallaxLayer depth={DEPTHS.hill}><CastleHill /></ParallaxLayer>
          <ParallaxLayer depth={DEPTHS.grass} blur={1}><Grass /></ParallaxLayer>
        </ParallaxScene>
      </div>
      <div className="grid grid-cols-[4.5rem_1fr] items-center gap-x-3 gap-y-2 text-sm">
        <span>Zoom</span>
        <Slider aria-label="Zoom" min={1} max={3} step={0.01} value={[cam.z]} onValueChange={([z]) => setCam((c) => ({ ...c, z }))} />
        <span>Tilt up</span>
        <Slider aria-label="Tilt up and down" min={-10} max={10} step={0.1} value={[cam.rx]} onValueChange={([rx]) => setCam((c) => ({ ...c, rx }))} />
        <span>Tilt side</span>
        <Slider aria-label="Tilt left and right" min={-10} max={10} step={0.1} value={[cam.ry]} onValueChange={([ry]) => setCam((c) => ({ ...c, ry }))} />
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
