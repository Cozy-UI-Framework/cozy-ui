import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "parallax-layer", title: "Parallax Layer", file: "parallax-scene", extraFiles: ["lib/camera", "moment-core"], dependencies: [],
  description: "One plane of a ParallaxScene. It fills the scene and follows the camera by its depth: depth 1 moves with the camera, a far layer (below 1) moves and zooms less, a near layer (above 1) moves and zooms more. Give a near or far layer a blur for a shallow depth of field.",
  examples: [
    { id: "parallax-layer-demo", description: "One camera over six layers. Drag the camera, change how strongly depth separates the layers (0 flattens them) and switch the grass blur." },
  ],
  usage: `import { ParallaxLayer, ParallaxScene } from "@/components/ui/parallax-scene"\n\n<ParallaxScene camera={{ x: 300, y: 500, z: 1.5 }}>\n  <ParallaxLayer depth={0.3}><svg viewBox="0 0 1600 900">…mountains…</svg></ParallaxLayer>\n  <ParallaxLayer depth={1}><svg viewBox="0 0 1600 900">…the hill…</svg></ParallaxLayer>\n  <ParallaxLayer depth={1.8} blur={1}><svg viewBox="0 0 1600 900">…grass…</svg></ParallaxLayer>\n</ParallaxScene>`,
  props: [
    { name: "depth", type: "number", default: "1", description: "1 moves and zooms with the camera. Below 1 the layer is farther away: it moves and zooms less (0 never moves, like a sky). Above 1 it is nearer: it moves more. Zoom grows as z to the power of depth; a layer rolls with the camera up to depth 1." },
    { name: "blur", type: "number", default: "0", description: "Softens the layer, in steps of 0.3% of the scene width. 1 to 4 for a plane out of focus." },
    { name: "className / style", type: "string / CSSProperties", default: "", description: "Added to the layer. The camera sets its translate, rotate and scale; set your own style after them only for other properties." },
  ],
  notes: [
    "A layer must be a child of a ParallaxScene; outside one it stays where it is drawn.",
    "Layers are positioned over the whole scene (inset 0). A child SVG fills the layer and its overflow is visible, so art may spill past the frame.",
    "The same depths place layers at real distances in Goozz Spatial: see SpatialParallax.",
  ],
};
