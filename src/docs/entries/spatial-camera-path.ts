import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-camera-path",
  title: "Spatial Camera Path",
  file: "spatial-camera-path",
  section: "Props & camera",
  order: 30,
  short: "3D Goozz camera path: keyed shots eased in time, a portrait widening and shake impulses, driven by a clock you control.",
  card: {
    what: "A keyframed camera: shots eased between, a portrait pull-back and shake impulses, all functions of time.",
    props: "keys, t, shakes, portrait, loop, enabled",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "A keyframed camera as a kit piece. Each key says where the camera stands, what it looks at and how wide it sees at time `at`; between keys all three ease with the kit's in-out curve. A portrait canvas pulls the camera back 1.55 times and adds 14 degrees of field of view, and shake impulses add a short wobble. The camera is a function of time alone, so the same frame always draws the same shot. It renders nothing: it assigns the canvas camera on every render, so the orbit controls must be off while it runs.",
  examples: [
    {
      id: "spatial-camera-path-demo",
      description: "A camera drifting through a small grove of trees past a label. Scrub Time or press Play. Ride the path hands the camera over (the orbit stops); Portrait forces the tall framing; Breeze rocks the trees from the same clock.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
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
</Canvas>`,
  props: [
    { name: "keys", type: "readonly CameraKey[]", default: "required", description: "The shots: at time at the camera is at position, looking at target, fov degrees wide, eased between keys. At least one, sorted by at." },
    { name: "t", type: "number", default: "", description: "Time in seconds. Left out, it is the nearest SpatialClock, else the live clock. Under reduced motion without t the camera rests on the last key." },
    { name: "shakes", type: "readonly CameraShake[]", default: "", description: "Impulses that rattle the camera, each { at, amount, width? }: amount is the wobble in metres at its peak, width how long it lasts in seconds." },
    { name: "portrait", type: 'boolean | "auto" | CameraPortrait', default: '"auto"', description: '"auto" pulls the camera back and widens it when the canvas is taller than wide; true or false force it; { pullBack, widen } tunes the two amounts.' },
    { name: "enabled", type: "boolean", default: "true", description: "false leaves the camera alone, so it can be orbited by hand." },
    { name: "loop", type: "number", default: "", description: "Seconds: the time wraps at this length, for a live loop. Left out, the time runs on." },
    { name: "keys[].at", type: "number", default: "required", description: "The time, in seconds, at which the camera reaches this key. Keys are sorted by it." },
    { name: "keys[].position", type: "[number, number, number]", default: "required", description: "Where the camera stands at this key, in scene units." },
    { name: "keys[].target", type: "[number, number, number]", default: "required", description: "What the camera looks at at this key, in scene units." },
    { name: "keys[].fov", type: "number", default: "40", description: "The vertical field of view at this key, in degrees." },
    { name: "shakes[].at", type: "number", default: "required", description: "The time, in seconds, at which the impulse peaks." },
    { name: "shakes[].amount", type: "number", default: "required", description: "The size of the wobble at its peak, in metres." },
    { name: "shakes[].width", type: "number", default: "0.15", description: "How long the impulse lasts, in seconds, falling to nothing either side of its peak." },
  ],
  notes: [
    "It assigns the canvas camera on every render and renders nothing, so turn the orbit controls off while it is enabled (the docs demo does, with orbit.enabled).",
    "The camera holds the first key before it and the last key after.",
    "portrait: \"auto\" reads the canvas: taller than wide is a portrait frame.",
    "The pure arithmetic is cameraAt, cameraShake, cameraPortrait and cameraFrame. They are exported and usable in a video composition or a test.",
    "To drive it from a video frame give t={frame / fps}, or wrap the scene in <SpatialClock time={frame / fps}>. A GoozzFrame around the <Canvas> does not reach inside it: React context does not cross the canvas, which is why t and SpatialClock exist.",
    "Under prefers-reduced-motion without t it rests on the last shot.",
  ],
};
