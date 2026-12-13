# Spatial Camera Path

A keyframed camera as a kit piece. Each key says where the camera stands, what it looks at and how wide it sees at time `at`; between keys all three ease with the kit's in-out curve. A portrait canvas pulls the camera back 1.55 times and adds 14 degrees of field of view, and shake impulses add a short wobble. The camera is a function of time alone, so the same frame always draws the same shot. It renders nothing: it assigns the canvas camera on every render, so the orbit controls must be off while it runs.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/spatial-camera-path/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/spatial-camera-path`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
import { SpatialCameraPath, SpatialClock, SpatialTree, type CameraKey } from "@0xtrou/goozz-ui/spatial"

const KEYS: CameraKey[] = [
  { at: 0, position: [-3.4, 1.3, 3.2], target: [0, 0.6, -0.5], fov: 42 },
  { at: 4, position: [-0.2, 0.55, 0.9], target: [0.8, 0.7, -1.2], fov: 52 },
  { at: 8, position: [3.4, 1.2, 2.6], target: [0, 0.6, -0.5], fov: 44 },
];

<Canvas shadows>
  <SpatialClock time={t}>
    <SpatialCameraPath keys={KEYS} shakes={[{ at: 4, amount: 0.015, width: 0.3 }]} />
  </SpatialClock>
  <SpatialTree position={[-0.9, 0, 0.4]} scale={0.3} />
</Canvas>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| keys | `readonly CameraKey[]` | `required` | The shots: at time at the camera is at position, looking at target, fov degrees wide, eased between keys. At least one, sorted by at. |
| t | `number` | – | Time in seconds. Left out, it is the nearest SpatialClock, else the live clock. Under reduced motion without t the camera rests on the last key. |
| shakes | `readonly CameraShake[]` | – | Impulses that rattle the camera, each { at, amount, width? }: amount is the wobble in metres at its peak, width how long it lasts in seconds. |
| portrait | `boolean \| "auto" \| CameraPortrait` | `"auto"` | "auto" pulls the camera back and widens it when the canvas is taller than wide; true or false force it; { pullBack, widen } tunes the two amounts. |
| enabled | `boolean` | `true` | false leaves the camera alone, so it can be orbited by hand. |
| loop | `number` | – | Seconds: the time wraps at this length, for a live loop. Left out, the time runs on. |
| keys[].at | `number` | `required` | The time, in seconds, at which the camera reaches this key. Keys are sorted by it. |
| keys[].position | `[number, number, number]` | `required` | Where the camera stands at this key, in scene units. |
| keys[].target | `[number, number, number]` | `required` | What the camera looks at at this key, in scene units. |
| keys[].fov | `number` | `40` | The vertical field of view at this key, in degrees. |
| shakes[].at | `number` | `required` | The time, in seconds, at which the impulse peaks. |
| shakes[].amount | `number` | `required` | The size of the wobble at its peak, in metres. |
| shakes[].width | `number` | `0.15` | How long the impulse lasts, in seconds, falling to nothing either side of its peak. |

It assigns the canvas camera on every render and renders nothing, so turn the orbit controls off while it is enabled (the docs demo does, with orbit.enabled).

The camera holds the first key before it and the last key after.

portrait: "auto" reads the canvas: taller than wide is a portrait frame.

The pure arithmetic is cameraAt, cameraShake, cameraPortrait and cameraFrame. They are exported and usable in a video composition or a test.

To drive it from a video frame give t={frame / fps}, or wrap the scene in <SpatialClock time={frame / fps}>. A GoozzFrame around the <Canvas> does not reach inside it: React context does not cross the canvas, which is why t and SpatialClock exist.

Under prefers-reduced-motion without t it rests on the last shot.

### Example

```tsx
import * as React from "react";
import { SpatialCameraPath, SpatialClock, SpatialLabel, SpatialTree, type CameraKey, type CameraShake } from "@/spatial";
import { DemoField, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { PropStage } from "@/docs/spatial/prop-stage";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";

/** The grove: [x, z] of each tree, in metres. */
const GROVE: [number, number][] = [[-2.2, -0.6], [-1.2, -1.8], [0.2, -1.5], [1.5, -1.9], [2.4, -0.4], [2.2, 1.9], [-2.5, 0.9], [-0.9, 0.4], [0.6, -0.2], [1.0, 2.0]];
/** A quiet walk: in from the left, through the aisle, out on the right, round and back to where it began. */
const KEYS: CameraKey[] = [
  { at: 0, position: [-3.4, 1.3, 3.2], target: [0, 0.6, -0.5], fov: 42 },
  { at: 2, position: [-1.6, 0.9, 2.6], target: [0, 0.6, -0.4], fov: 46 },
  { at: 4, position: [-0.2, 0.55, 0.9], target: [0.8, 0.7, -1.2], fov: 52 },
  { at: 6, position: [3.0, 0.9, 0.9], target: [0, 0.7, -0.5], fov: 46 },
  { at: 7, position: [3.4, 1.2, 2.6], target: [0, 0.6, -0.5], fov: 44 },
  { at: 8, position: [-3.4, 1.3, 3.2], target: [0, 0.6, -0.5], fov: 42 },
];
const SHAKES: CameraShake[] = [{ at: 4, amount: 0.015, width: 0.3 }];

export default function GroveDemo() {
  const [time, setTime] = React.useState(0);
  const [playing, setPlaying] = React.useState(false);
  const [ride, setRide] = React.useState(true);
  const [portrait, setPortrait] = React.useState(false);
  const [breeze, setBreeze] = React.useState(false);

  React.useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let last = performance.now();
    const step = (now: number) => {
      const delta = (now - last) / 1000;
      last = now;
      setTime((t) => (t + delta) % 8);
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  return (
    <SpatialDemoFrame
      toggles={[
        { id: "ride", label: "Ride the path", checked: ride, onChange: setRide },
        { id: "portrait", label: "Portrait", checked: portrait, onChange: setPortrait },
        { id: "breeze", label: "Breeze", checked: breeze, onChange: setBreeze },
      ]}
      controls={
        <DemoField label="Time">
          <div className="w-44">
            <Slider value={[time]} min={0} max={8} step={0.01} aria-label="Time in seconds" onValueChange={([v]) => setTime(v)} />
          </div>
          <Button size="sm" variant="outline" onClick={() => setPlaying((p) => !p)}>
            {playing ? "Pause" : "Play"}
          </Button>
        </DemoField>
      }
      status={`t = ${time.toFixed(2)} s`}
      camera={{ position: [-3.4, 1.3, 3.2], fov: 42 }}
      target={[0, 0.6, -0.5]}
      orbit={{ minDistance: 0.8, maxDistance: 10, enabled: !ride }}
    >
      <PropStage radius={6} />
      <SpatialClock time={time}>
        {GROVE.map(([x, z], i) => (
          <SpatialTree key={i} position={[x, 0, z]} scale={0.3} tone={i} sway={breeze ? 0.04 : 0} />
        ))}
        <SpatialLabel text="Grove" subtitle={`t = ${time.toFixed(1)} s`} position={[0, 1.15, -0.5]} />
        <SpatialCameraPath keys={KEYS} shakes={SHAKES} portrait={portrait ? true : "auto"} enabled={ride} />
      </SpatialClock>
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-camera-path.tsx)

```tsx
// The keyframed camera of Goozz Spatial: keys of position, target and field of view, eased in time, with a portrait
// pull-back and shake impulses. It takes its time from t, else the nearest SpatialClock, else the live clock, and
// assigns the canvas camera on every render; it renders nothing. So it needs the orbit controls off while it is
// enabled (SpatialOrbitControls enabled={false}), or the two fight over the camera. enabled={false} leaves the camera
// alone, to orbit by hand. Under reduced motion without t the camera rests on the last key.
import * as React from "react";
import type * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { useSpatialTime } from "../clock";
import { cameraFrame, type CameraKey, type CameraPortrait, type CameraShake } from "../camera-state";

export type SpatialCameraPathProps = {
  /** The shots: at time `at` the camera is at `position`, looking at `target`, `fov` degrees wide (default 40); eased between keys. At least one, sorted by `at`. */
  keys: readonly CameraKey[];
  /** Seconds. Else the nearest SpatialClock, else the live clock. Under reduced motion without `t` the camera rests on the last key. */
  t?: number;
  /** Impulses that rattle the camera: { at, amount (metres), width? (seconds, default 0.15) }. */
  shakes?: readonly CameraShake[];
  /** "auto" (default): a portrait canvas pulls back and widens; true or false force it; { pullBack, widen } tunes it. */
  portrait?: boolean | "auto" | CameraPortrait;
  /** false leaves the camera alone, to orbit by hand. Default true. */
  enabled?: boolean;
  /** Seconds: the time wraps at this length (a live loop). Default none. */
  loop?: number;
};

function SpatialCameraPath({ keys, t, shakes, portrait = "auto", enabled = true, loop }: SpatialCameraPathProps) {
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);
  const invalidate = useThree((state) => state.invalidate);
  const last = keys.length ? keys[keys.length - 1].at : 0;
  const raw = useSpatialTime(t, { rest: last, active: enabled });
  const time = loop && loop > 0 ? raw % loop : raw;
  const tall = portrait === "auto" ? size.height > size.width : portrait;
  const shot = cameraFrame(time, keys, { shakes, portrait: tall });
  // No dependency array on purpose: the camera follows every render, and a render happens when the time changes.
  React.useLayoutEffect(() => {
    const lens = camera as THREE.PerspectiveCamera;
    if (!enabled || !lens.isPerspectiveCamera) return;
    lens.position.set(shot.position[0], shot.position[1], shot.position[2]);
    lens.fov = shot.fov;
    lens.updateProjectionMatrix();
    lens.lookAt(shot.target[0], shot.target[1], shot.target[2]);
    invalidate();
  });
  return null;
}
export { SpatialCameraPath };
```

npm: `import { SpatialCameraPath } from "@0xtrou/goozz-ui/spatial"` (after `npm install @0xtrou/goozz-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).
