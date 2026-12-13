import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-parallax",
  title: "Spatial Parallax",
  file: "spatial-parallax",
  section: "Props & camera",
  order: 40,
  short: "3D parallax diorama: layers at real depths moved by the same camera path as the 2D ParallaxScene.",
  card: {
    what: "Layers standing at real distances, moved by the same camera path, cuts, drift and kicks as the 2D ParallaxScene.",
    props: "camera, path, t, handheld, shakes, tilt, size, distance, position",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "The 2D ParallaxScene in depth. Each SpatialParallaxLayer stands at a real distance behind or in front of the focus plane, scaled to keep the size it is drawn, and the same camera keys, cuts, hand-held drift and kicks move the diorama, so near layers slide past far ones by their distance. The scene moves, not the viewer: orbit it, walk round it in VR or place it on a table in AR while it plays, and your own movement adds true parallax on top.",
  examples: [
    {
      id: "spatial-parallax-demo",
      description: "The village in six painted layers. Press Play camera path: wide, push in to the castle, cut to the grass with an impact shake, pull back. Orbit while it plays; Hand-held adds drift and Tilt turns the scene in perspective.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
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
</Canvas>`,
  props: [
    { name: "camera", type: "Cam", default: "", description: "A camera you control: { x, y, z, rx?, ry?, roll? } on the 1000 by 1000 stage, z the zoom. It wins over path." },
    { name: "path", type: "readonly CamKey[]", default: "", description: "Keyframes in seconds: { at, cam, cut?, ease? }, eased with log zoom; a cut key jumps. The same keys as the 2D ParallaxScene." },
    { name: "t", type: "number", default: "", description: "Time in seconds. Left out, it is the nearest SpatialClock, else the live clock." },
    { name: "handheld", type: "boolean | number | { amount, seed }", default: "off", description: "Hand-held drift. Deterministic: the same time draws the same drift." },
    { name: "shakes", type: "readonly CamKick[]", default: "", description: "Impact shakes: { at, amount (stage units), duration (seconds, default 0.7) }." },
    { name: "tilt", type: "number", default: "1", description: "How much the camera's rx and ry tilt the diorama. 0 turns it off." },
    { name: "size", type: "[number, number]", default: "[1.6, 0.9]", description: "The frame of the diorama in metres, width then height." },
    { name: "distance", type: "number", default: "1.2", description: "How far the camera stands from the focus plane at zoom 1, in metres. Layers stand at distance * (1 - 1 / depth)." },
    { name: "position", type: "[number, number, number]", default: "", description: "Where the middle of the focus plane stands." },
    { name: "id", type: "string", default: "", description: "The name of the group in the scene." },
    { name: "SpatialParallaxLayer: depth", type: "number", default: "1", description: "1 stands on the focus plane. Below 1 it stands behind, above 1 in front (depth 0.5 is 1.2 m behind at the default distance). Its content is laid out in metres as at depth 1 and scaled by 1 / depth to keep its drawn size. Depths below 0.2 are held at 0.2." },
  ],
  notes: [
    "The scene moves, not the viewer, so the orbit controls, a headset or a hand can look at it while the camera path plays. There is nothing to switch off, unlike SpatialCameraPath.",
    "Nothing clips a layer: its edges are real edges in space. Make a layer larger than the frame (the demo's are 1.5 times) and keep the path inside it.",
    "There is no depth-of-field blur in 3D; the viewer's own focus and distance do that work.",
    "The camera arithmetic is the 2D one (cam.ts is a copy of src/lib/camera.ts, held to it by tests/spatial-parallax.test.mjs); the mapping to a diorama is parallaxRig and layerPlacement, pure and exported.",
    "Under prefers-reduced-motion without t the camera holds on the first key, with no drift or shake.",
  ],
};
