import type { ComponentDoc } from "../content";
export const doc: ComponentDoc = {
  slug: "scene",
  title: "Scene",
  file: "scene",
  extraFiles: ["lib/scene-math", "parallax-scene", "moment-core"],
  dependencies: [],
  description:
    "Build a layered 2.5D shot with a fixed HUD. Use Scene with DepthLayer children or give Diorama an ordered list of layers. Scrub a GoozzFrame to render a poster or video frame.",
  examples: [
    {
      id: "scene-demo",
      description:
        "Follow the castle through six planes of painted scenery. Change seasons from the fixed button or drag the timeline.",
    },
  ],
  usage: `import { Scene, DepthLayer, Backdrop } from "@goozz-ui/ui"

<Scene shot="pan" loop light="golden-hour" hud={<button>Pause</button>}>
  <Backdrop />
  <DepthLayer depth={0.3} overscan={8}><img src="/hills.webp" alt="" /></DepthLayer>
  <DepthLayer depth={1} overscan={12}><img src="/cottage.webp" alt="Cottage" /></DepthLayer>
</Scene>`,
  props: [
    {
      name: "shot",
      type: "still | pan | dolly | orbit | follow",
      default: "still",
      description:
        "CameraRig prioritizes camera, then path, then this preset. Orbit moves in an ellipse. Follow tracks focus directly.",
    },
    {
      name: "focus",
      type: "{ x?, y?, z? }",
      default: "",
      description:
        "Stage coordinates from 0 to 1000. Zoom ranges from 1 to 4. Pan sets its own horizontal position.",
    },
    {
      name: "duration / loop / at",
      type: "number / boolean / number",
      default: "8 / false / 0",
      description:
        "Shot length, repeat and start in seconds. Live motion pauses for reduced motion.",
    },
    {
      name: "ratio / hud",
      type: "CSS aspect ratio / ReactNode",
      default: "16 / 9",
      description: "Scene size and controls outside the camera and light.",
    },
    {
      name: "light",
      type: "morning | golden-hour | moonlight",
      default: "",
      description:
        "LightRig paints a tint over the stage. Use ContactShadow around a prop for a soft grounding shadow.",
    },
    {
      name: "layers",
      type: "{ id, depth, art, overscan? }[]",
      default: "",
      description:
        "Diorama draws back to front. DepthLayer takes the same depth and optional extra bleed in percent on each side.",
    },
  ],
};
