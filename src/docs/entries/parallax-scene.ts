import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "parallax-scene", title: "Parallax Scene", file: "parallax-scene", extraFiles: ["lib/camera", "moment-core"], dependencies: [],
  description: "A camera over layered art. Drop ParallaxLayer children in it and the camera pans, zooms, rolls and tilts them by depth, so near layers move more than far ones. Drive it with a camera you control, or a keyframed path with cuts, hand-held drift and impact shakes. The path reads the kit clock, so a GoozzFrame draws the same picture every time.",
  examples: [
    { id: "parallax-scene-demo", description: "Drag to pan, scroll or use the slider to zoom, and tilt the scene in perspective. Six layers: sky, two mountain ranges, clouds, a castle hill and blurred grass." },
    { id: "parallax-scene-path", title: "A camera path with a cut and a shake", description: "Wide, push in to the castle, cut to the grass with an impact shake, pull back. Hand-held drift is on. Drag the slider or press Play." },
  ],
  usage: `import { ParallaxLayer, ParallaxScene } from "@/components/ui/parallax-scene"\n\n// A camera you move yourself (the stage is 1000 by 1000 units; z is the zoom)\n<ParallaxScene camera={{ x: 620, y: 480, z: 1.6, ry: -4 }}>\n  <ParallaxLayer depth={0.3}><Mountains /></ParallaxLayer>\n  <ParallaxLayer depth={1}><Hill /></ParallaxLayer>\n  <ParallaxLayer depth={1.8} blur={1}><Grass /></ParallaxLayer>\n</ParallaxScene>\n\n// Or a path: eased keys, a cut (instant switch), drift and a shake\n<ParallaxScene\n  path={[\n    { at: 0, cam: { x: 500, y: 500, z: 1 } },\n    { at: 2, cam: { x: 650, y: 560, z: 2.6 } },\n    { at: 3, cam: { x: 200, y: 780, z: 1.8 }, cut: true },\n  ]}\n  handheld\n  shakes={[{ at: 3, amount: 14 }]}\n>\n  …\n</ParallaxScene>`,
  props: [
    { name: "camera", type: "{ x, y, z, rx?, ry?, roll? }", default: "", description: "A camera you control, for a drag, a slider or a game. x and y are where it looks on the 1000 by 1000 stage (500, 500 is the centre), z the zoom (1 shows all, 2 half of each side), rx and ry tilt the scene in degrees, roll turns it. It wins over path." },
    { name: "path", type: "CamKey[]", default: "", description: "Keyframes in seconds: { at, cam, cut?, ease? }. The camera eases from the key before to this one with ease (inOut, out, in or linear), zoom in log space; a cut key holds the key before until its time and then jumps. Sorted by at." },
    { name: "at", type: "number", default: "0", description: "Clock time in seconds at which the path starts. Outside a GoozzFrame the clock starts when the scene mounts." },
    { name: "handheld", type: "boolean | number | { amount, seed }", default: "off", description: "Hand-held drift: a slow wander of position and roll. true is 1; a number is more or less; seed picks another drift. Deterministic: the same time draws the same drift." },
    { name: "shakes", type: "{ at, amount?, duration? }[]", default: "", description: "Impact shakes: at the peak amount (default 10 stage units) falling away linearly over duration seconds (default 0.7)." },
    { name: "tilt", type: "number", default: "1", description: "How much rx and ry tilt the whole scene in perspective (2.5D). 0 turns the tilt off." },
    { name: "className / style", type: "string / CSSProperties", default: "", description: "Added to the scene's box, 16:9 and clipped by default. Any other div attribute is passed through." },
    { name: "ParallaxLayer: depth", type: "number", default: "1", description: "1 moves and zooms with the camera; below 1 is farther away and moves less, above 1 is nearer and moves more. Zoom grows as z to the power of depth." },
    { name: "ParallaxLayer: blur", type: "number", default: "0", description: "Softens the layer like a shallow depth of field, in steps of 0.3% of the scene width. 1 to 4 for a near or far plane out of focus." },
    { name: "useParallaxCamera()", type: "() => CamState", default: "", description: "The camera a layer reads, with drift and shake: for art that needs the camera (a label that stays upright, a sound that follows the zoom)." },
  ],
  notes: [
    "Draw each layer a little larger than the frame (an SVG whose art spills past its viewBox) so a pan or a zoom never shows an edge. A layer's SVG child fills it and its overflow is visible.",
    "The camera moves layers with the `translate`, `rotate` and `scale` properties, never `transform`, so a layer keeps its own transform free for the art inside it.",
    "Under `prefers-reduced-motion` a live scene holds on the first key of its path, with no drift or shake. A camera you pass in `camera` is yours and always applies. A GoozzFrame ignores the setting so renders stay identical.",
    "All the arithmetic is pure and exported: `camAt`, `camFrame`, `handheld`, `camKick`, `layerStyle`, `layerView`. Use it in a canvas, a video or a test.",
    "Works in Plastic, Liquid Glass and Paper and in every palette: the scene and its layers have no colour of their own, so the art you draw with `--gz-*` variables follows them.",
  ],
};
