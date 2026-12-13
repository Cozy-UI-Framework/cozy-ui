# Spatial Parallax

The 2D ParallaxScene in depth. Each SpatialParallaxLayer stands at a real distance behind or in front of the focus plane, scaled to keep the size it is drawn, and the same camera keys, cuts, hand-held drift and kicks move the diorama, so near layers slide past far ones by their distance. The scene moves, not the viewer: orbit it, walk round it in VR or place it on a table in AR while it plays, and your own movement adds true parallax on top.

Docs: https://www.goozz.io/docs/components/spatial-parallax/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/spatial-parallax`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
import { SpatialClock, SpatialParallax, SpatialParallaxLayer, type CamKey } from "@goozz-ui/ui/spatial"

// The same keys as the 2D <ParallaxScene path>: the stage is 1000 by 1000 units, z is the zoom.
const PATH: CamKey[] = [
  { at: 0, cam: { x: 500, y: 500, z: 1 } },
  { at: 2, cam: { x: 650, y: 560, z: 2.2 } },
  { at: 3, cam: { x: 200, y: 780, z: 1.6 }, cut: true },
];

<Canvas>
  <SpatialClock time={t}>
    <SpatialParallax path={PATH} handheld shakes={[{ at: 3, amount: 14 }]}>
      <SpatialParallaxLayer depth={0.3}>{/* mountains, laid out in metres */}</SpatialParallaxLayer>
      <SpatialParallaxLayer depth={1}>{/* the hill */}</SpatialParallaxLayer>
      <SpatialParallaxLayer depth={1.8}>{/* grass */}</SpatialParallaxLayer>
    </SpatialParallax>
  </SpatialClock>
</Canvas>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| camera | `Cam` | – | A camera you control: { x, y, z, rx?, ry?, roll? } on the 1000 by 1000 stage, z the zoom. It wins over path. |
| path | `readonly CamKey[]` | – | Keyframes in seconds: { at, cam, cut?, ease? }, eased with log zoom; a cut key jumps. The same keys as the 2D ParallaxScene. |
| t | `number` | – | Time in seconds. Left out, it is the nearest SpatialClock, else the live clock. |
| handheld | `boolean \| number \| { amount, seed }` | `off` | Hand-held drift. Deterministic: the same time draws the same drift. |
| shakes | `readonly CamKick[]` | – | Impact shakes: { at, amount (stage units), duration (seconds, default 0.7) }. |
| tilt | `number` | `1` | How much the camera's rx and ry tilt the diorama. 0 turns it off. |
| size | `[number, number]` | `[1.6, 0.9]` | The frame of the diorama in metres, width then height. |
| distance | `number` | `1.2` | How far the camera stands from the focus plane at zoom 1, in metres. Layers stand at distance * (1 - 1 / depth). |
| position | `[number, number, number]` | – | Where the middle of the focus plane stands. |
| id | `string` | – | The name of the group in the scene. |
| SpatialParallaxLayer: depth | `number` | `1` | 1 stands on the focus plane. Below 1 it stands behind, above 1 in front (depth 0.5 is 1.2 m behind at the default distance). Its content is laid out in metres as at depth 1 and scaled by 1 / depth to keep its drawn size. Depths below 0.2 are held at 0.2. |

The scene moves, not the viewer, so the orbit controls, a headset or a hand can look at it while the camera path plays. There is nothing to switch off, unlike SpatialCameraPath.

Nothing clips a layer: its edges are real edges in space. Make a layer larger than the frame (the demo's are 1.5 times) and keep the path inside it.

There is no depth-of-field blur in 3D; the viewer's own focus and distance do that work.

The camera arithmetic is the 2D one (cam.ts is a copy of src/lib/camera.ts, held to it by tests/spatial-parallax.test.mjs); the mapping to a diorama is parallaxRig and layerPlacement, pure and exported.

Under prefers-reduced-motion without t the camera holds on the first key, with no drift or shake.

### Example

```tsx
import * as React from "react";
import { SpatialClock, SpatialParallax, type CamKey, type CamKick } from "@/spatial";
import { DemoField, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { VillageLayers } from "@/docs/spatial/village-art";
import { stageOf } from "@/docs/art/parallax";
import { useGoozzSpatialColors } from "@/spatial";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";

const castle = stageOf(1050, 470);
/** The same path as the 2D scene: wide, push in to the castle, cut to the grass, pull back. */
const PATH: CamKey[] = [
  { at: 0, cam: { x: 500, y: 500, z: 1 } },
  { at: 2.4, cam: { x: castle.x, y: castle.y, z: 2.2, ry: -4 }, ease: "out" },
  { at: 3.6, cam: { x: castle.x, y: castle.y, z: 2.2, ry: -4 } },
  { at: 3.6, cam: { x: 250, y: 780, z: 1.6, roll: 2 }, cut: true },
  { at: 6, cam: { x: 500, y: 500, z: 1 } },
];
const SHAKES: CamKick[] = [{ at: 3.6, amount: 14, duration: 0.6 }];
const LENGTH = 6;

function Sky() {
  const colors = useGoozzSpatialColors();
  return <color attach="background" args={[colors.pageSky]} />;
}

/** The village in depth. The layers stand at real distances; the camera path moves the diorama, so orbit it while it plays. */
export default function SpatialParallaxDemo() {
  const [time, setTime] = React.useState(0);
  const [playing, setPlaying] = React.useState(false);
  const [handheld, setHandheld] = React.useState(false);
  const [shake, setShake] = React.useState(true);
  const [tilt, setTilt] = React.useState(true);

  React.useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let last = performance.now();
    const step = (now: number) => {
      const delta = (now - last) / 1000;
      last = now;
      setTime((t) => {
        if (t + delta >= LENGTH) {
          setPlaying(false);
          return LENGTH;
        }
        return t + delta;
      });
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  return (
    <SpatialDemoFrame
      toggles={[
        { id: "handheld", label: "Hand-held", checked: handheld, onChange: setHandheld },
        { id: "shake", label: "Impact shake", checked: shake, onChange: setShake },
        { id: "tilt", label: "Tilt", checked: tilt, onChange: setTilt },
      ]}
      controls={
        <DemoField label="Camera path">
          <div className="w-44">
            <Slider value={[time]} min={0} max={LENGTH} step={0.01} aria-label="Time in seconds" onValueChange={([v]) => { setPlaying(false); setTime(v); }} />
          </div>
          <Button size="sm" variant="outline" onClick={() => { if (time >= LENGTH) setTime(0); setPlaying((p) => !p); }}>
            {playing ? "Pause" : "Play camera path"}
          </Button>
        </DemoField>
      }
      status={`t = ${time.toFixed(2)} s`}
      camera={{ position: [0, 0, 1.2], fov: 41 }}
      target={[0, 0, 0]}
      orbit={{ minDistance: 0.6, maxDistance: 5 }}
    >
      <Sky />
      <SpatialClock time={time}>
        <SpatialParallax path={PATH} shakes={shake ? SHAKES : undefined} handheld={handheld} tilt={tilt ? 1 : 0}>
          <VillageLayers />
        </SpatialParallax>
      </SpatialClock>
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-parallax.tsx)

```tsx
// A parallax scene in depth (the 2D ParallaxScene in src/components/ui/parallax-scene.tsx): layers stand at real z
// depths in a diorama and the same camera path, kicks and hand-held drift (cam.ts, the copy of src/lib/camera.ts) move
// them, so the layers separate by their distance as they do by their depth in 2D. The scene moves, not the viewer: the
// orbit, a headset or a hand look at a diorama that is already framed, and the viewer's own movement adds true parallax.
// Time is `t`, else the nearest SpatialClock, else the live clock. Under reduced motion without `t` the camera holds on
// the first key with no drift or shake. Nothing here is drawn: layers hold what the app puts in them.
import * as React from "react";
import { camFrame, camera, type Cam, type CamKey, type CamKick } from "../cam";
import { useSpatialTime } from "../clock";
import { prefersReducedMotion } from "../material";
import { layerPlacement, PARALLAX, parallaxRig } from "../parallax-state";

export type SpatialParallaxProps = {
  /** A camera you control (a drag, a slider). It wins over `path`. The stage is 1000 by 1000 units: x and y are where it looks, z the zoom. */
  camera?: Cam;
  /** A camera path in seconds: eased keys, `cut` keys jump. The same keys as the 2D ParallaxScene. */
  path?: readonly CamKey[];
  /** Seconds. Else the nearest SpatialClock, else the live clock. */
  t?: number;
  /** Hand-held drift: true for 1, a number for more or less, `{ amount, seed }` for another drift. Default off. */
  handheld?: boolean | number | { amount?: number; seed?: number };
  /** Impact shakes: { at, amount (stage units), duration (seconds) }. */
  shakes?: readonly CamKick[];
  /** How much the camera's rx and ry tilt the whole diorama. 0 turns it off. Default 1. */
  tilt?: number;
  /** The frame of the diorama in metres, width then height. Default 1.6 by 0.9. */
  size?: readonly [number, number];
  /** How far the camera stands from the focus plane at zoom 1, in metres. Default 1.2. */
  distance?: number;
  /** Where the middle of the focus plane stands. Default the origin. */
  position?: [number, number, number];
  /** The name of the piece in the scene. */
  id?: string;
  children?: React.ReactNode;
};

const Context = React.createContext<number>(PARALLAX.distance);

function SpatialParallax({ camera: given, path, t, handheld: drift, shakes, tilt = 1, size = PARALLAX.size, distance = PARALLAX.distance, position, id, children }: SpatialParallaxProps) {
  const timed = !!path?.length || !!drift || !!shakes?.length;
  const time = useSpatialTime(t, { rest: 0, active: timed });
  const reduced = prefersReducedMotion() && t === undefined;
  const amount = typeof drift === "object" ? (drift.amount ?? 1) : drift === true ? 1 : drift || 0;
  const seed = typeof drift === "object" ? (drift.seed ?? 0) : 0;
  const held = given ? camera(given) : camFrame(time, path ?? []);
  const cam = reduced ? held : camFrame(time, [{ at: 0, cam: held }], { handheld: amount, seed, kicks: shakes });
  const rig = parallaxRig(cam, { size, distance, tilt });
  return (
    <Context.Provider value={distance}>
      <group name={id} position={position}>
        <group rotation={rig.tilt}>
          <group rotation={rig.roll} position={rig.position}>
            {children}
          </group>
        </group>
      </group>
    </Context.Provider>
  );
}

export type SpatialParallaxLayerProps = {
  /** 1 stands on the focus plane and moves with the camera; below 1 is farther back, above 1 nearer. Default 1. */
  depth?: number;
  children?: React.ReactNode;
};

/** One plane of a SpatialParallax at its real distance. Its content is laid out in metres as if at depth 1: the layer scales it to keep its drawn size. */
function SpatialParallaxLayer({ depth = 1, children }: SpatialParallaxLayerProps) {
  const distance = React.useContext(Context);
  const place = layerPlacement(depth, distance);
  return (
    <group position={[0, 0, place.z]} scale={place.scale} userData={{ depth }}>
      {children}
    </group>
  );
}

export { SpatialParallax, SpatialParallaxLayer };
```

npm: `import { SpatialParallax, SpatialParallaxLayer } from "@goozz-ui/ui/spatial"` (after `npm install @goozz-ui/ui three @react-three/fiber @react-three/xr`, `import "@goozz-ui/ui/fonts.css"` and `import "@goozz-ui/ui/styles.css"`, or `"@goozz-ui/ui/goozz.css"` on Tailwind CSS v4).
