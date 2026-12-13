import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-slider",
  title: "Spatial Slider",
  file: "spatial-slider",
  section: "Forms",
  order: 50,
  short: "3D Goozz slider with real depth: a sunken track, a reward-coloured run and a jewel thumb to drag, click or step with the keyboard; pending, error and disabled states.",
  card: {
    what: "A sunken track with a reward-coloured run and a jewel thumb to drag, click or step with the keyboard.",
    props: "label, value, min, max, step, onValueChange, pending, error, disabled, width",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Goozz slider, the .gz-slider of the kit with real depth: a sunken track with the reward-coloured run up to its jewel thumb. Drag the thumb or the track with the pointer, a touch or a controller ray; the keyboard steps it. With pending, error and disabled states. Tactile plastic or Liquid Glass.",
  examples: [
    {
      id: "spatial-slider-demo",
      description: "Two sliders in a column on a 3D console. Drag a thumb or click a track, orbit with the pointer, or toggle Pending, Error, Disabled and Liquid Glass.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialSlider } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas shadows camera={{ position: [0, 0.5, 2.2], fov: 38 }}>
    <SpatialSlider label="Volume" value={volume} onValueChange={setVolume} position={[0, 0.2, 0]} />
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>`,
  props: [
    { name: "label", type: "string", default: "required", description: "The accessible name of the slider. It shows no text of its own: set the words around it with SpatialText." },
    { name: "value / defaultValue", type: "number", default: "min", description: "The value of the thumb: controlled with `value`, kept by the slider from `defaultValue`." },
    { name: "onValueChange", type: "(value: number) => void", default: "", description: "Called each time the thumb lands on a new value, by a drag, a click on the track or a key." },
    { name: "min / max / step", type: "number", default: "0 / 100 / 1", description: "Its range and the step the thumb snaps to, as the Radix slider takes them." },
    { name: "disabled", type: "boolean", default: "false", description: "Dims the whole slider to 0.55 (.gz-slider[data-disabled]) and blocks dragging and the keyboard." },
    { name: "pending", type: "boolean", default: "false", description: "Blocks the slider while something is in flight (.gz-slider[data-pending]): its thumb breathes gz-pulse-soft. Sets aria-busy on the DOM mirror." },
    { name: "error", type: "boolean", default: "false", description: "Marks the slider invalid (.gz-slider[data-error]): a --gz-danger track border with a flush 3px ring at 25%, and the run in --gz-danger." },
    { name: "material", type: '"plastic" | "glass"', default: "inherits data-material", description: "Tactile plastic, or Liquid Glass: a strip of tinted glass and a clear drop for a thumb." },
    { name: "width", type: "number", default: "1.44", description: "Physical width in scene units. Default: the 384px (max-w-sm) the kit's own slider demo is given." },
    { name: "position / rotation / scale", type: "[number, number, number] / number", default: "[0, 0, 0] / 1", description: "3D transform in scene units (meters)." },
    { name: "sound", type: "boolean", default: "true", description: "Plays the GoozzSound tick while the value changes, at most every 45ms as the 2D slider does." },
    { name: "id", type: "string", default: "auto", description: "Stable control id for SpatialA11yMirror focus sync." },
  ],
  notes: [
    "Built from the same numbers as the 2D `.gz-slider`: a 44px row holding a 16px track inside a `--gz-border-thick` outline with the well shadows, the run up to the thumb in `--gz-reward` under the rule's own shade, and a 32px jewel thumb with a 4px lower lip standing on 4px of outline.",
    "Hovered, the thumb scales to 1.1; dragged, it squashes to 1.12 by 0.92 and sinks 2px, and it eases back on `--gz-motion-fast` with ease-bounce. Under `prefers-reduced-motion` it only is where it belongs.",
    "Mount `<SpatialA11yMirror />` inside `<SpatialProvider>` and the thumb is a real `role=\"slider\"` with its value, minimum and maximum: Left, Right, Up and Down step, ten steps with Shift and for Page Up and Page Down, Home and End go to the ends. The focus ring in `--gz-ring` shows for the keyboard only.",
    "The thumb snaps to its step and its value is written exactly: a step of 0.1 lands on 0.3, never on 0.30000000000000004.",
    "One slider carries one thumb. A range of two thumbs, which the 2D slider also offers, is not built yet.",
  ],
};
