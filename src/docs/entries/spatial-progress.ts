import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-progress",
  title: "Spatial Progress",
  file: "spatial-progress",
  section: "Feedback",
  order: 30,
  short: "3D Goozz progress: a sunken tube whose fill springs to its value while stripes roll across it, glints when full and sweeps while pending.",
  card: {
    what: "The kit's progress with real depth: a fill that springs along a sunken tube, stripes rolling across it.",
    props: "label, value, max, tone, size, pending, error",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Goozz progress, the .gz-progress of the kit with real depth: a sunken tube in a thick outline, and in it a fill that springs to its value on --gz-motion-slow with ease-bounce while stripes roll across it. A full bar glints; a pending one narrows and sweeps the tube; an invalid one turns to danger behind a flush ring. It reads to screen readers as a progressbar on its SpatialA11yMirror. Under Liquid Glass the tube is a strip of tinted glass and the fill wears an inner light along its top edge.",
  examples: [
    {
      id: "spatial-progress-demo",
      description: "A bar that fills a step at a time, the tones of the kit, a small bar, one that glints, one that is pending and one in error, on a 3D console. Orbit with the pointer; switch Pending and Error on the first bar.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialProgress, SpatialText } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas shadows camera={{ position: [0, 0.5, 2.2], fov: 38 }}>
    <SpatialText variant="small" tone="muted" position={[-0.46, 0.07, 0]}>Experience · 64%</SpatialText>
    <SpatialProgress label="Experience" value={64} width={1.12} />
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>`,
  props: [
    { name: "label", type: "string", default: "required", description: "The accessible name of the bar. It shows no text of its own: set the words beside it with SpatialText." },
    { name: "value", type: "number", default: "0", description: "How far the value has got, 0 to max. It is the value as given that fills the bar; what assistive technology reads is brought into the range. Left out, the bar is empty." },
    { name: "max", type: "number", default: "100", description: "The value that fills the bar." },
    { name: "tone", type: '"reward" | "success" | "primary" | "danger"', default: '"reward"', description: "The colour of the fill (--gz-reward, --gz-success-bright, --gz-primary, --gz-danger)." },
    { name: "size", type: '"default" | "sm"', default: '"default"', description: "Small is 14px tall in a thin border (.gz-progress--sm); default is 22px in a thick one." },
    { name: "pending", type: "boolean", default: "false", description: "The fill narrows to 45% of the tube and sweeps across it over and over (gz-indeterminate), its stripes rolling faster. Sets aria-busy on the DOM mirror, which then reads no value." },
    { name: "error", type: "boolean", default: "false", description: "Marks the bar invalid (.gz-progress[data-error]): a --gz-danger border with a flush 3px ring at 24%, and a danger fill. Sets aria-invalid on the DOM mirror." },
    { name: "material", type: '"plastic" | "glass"', default: "inherits data-material", description: "Tactile plastic, or Liquid Glass: a strip of tinted glass for the tube, and a fill with an inner light along its top edge in place of the edge it throws in plastic." },
    { name: "position / rotation / scale", type: "[number, number, number] / number", default: "[0, 0, 0] / 1", description: "3D transform in scene units (meters)." },
    { name: "width", type: "number", default: "1.44", description: "Physical width in scene units (meters): the 384px (max-w-sm) the kit's own progress demos are given. How tall the bar is stays its own." },
    { name: "box", type: "SpatialBox", default: "", description: "Where the bar stands in the frame around it (useSpatialFrame: a board, a window that scrolls), in design px: as long as the box is wide, centred on the box's height. `width` and `position` are then not read." },
    { name: "lift", type: "number", default: "0", description: "How far the bar stands off the face it is on, in design px, when `box` places it." },
    { name: "id", type: "string", default: "auto", description: "Stable id for SpatialA11yMirror." },
  ],
  notes: [
    "Built from the same numbers as the 2D `.gz-progress`: a 22px tube in a 3px outline with the well shadows, and a fill whose background is three layers: `linear-gradient(180deg, rgb(255 255 255 / 0.55) 0 22%, …)` over stripes of 8px clear and 8px white at 18% on a 22.63px tile, over `--fill`. In plastic the fill throws 2px of `--gz-outline` before its right end.",
    "Every animation is the rule's own shorthand read by `kitAnimation`: `gz-stripes` slides the stripe layer (a `SpatialFlow`), `gz-indeterminate` sweeps a pending fill and `gz-glint` brightens a full one (loops through `useSpatialLoop`). The tube's `overflow: hidden` is a `SpatialWindow`: what leaves the tube is not drawn, however it moves.",
    "The fill slides to its value on `--gz-motion-slow` with ease-bounce. While the bar is pending the transform is the identity and the animation translates the fill instead, as the two properties read in CSS. Under `prefers-reduced-motion` nothing rolls, sweeps or glints, and the fill is simply where it belongs.",
    "In Liquid Glass the tube wears the rim and `inset 0 2px 6px rgb(0 0 0 / 0.12)` in place of the well, and the fill `inset 0 1px 0 rgb(255 255 255 / 0.6)` in place of its edge.",
    "Mount `<SpatialA11yMirror />` inside `<SpatialProvider>` so it is a real `role=\"progressbar\"` with `aria-valuenow`, `aria-valuemin` and `aria-valuemax` for screen readers. Nothing can focus it or change it by key.",
  ],
};
