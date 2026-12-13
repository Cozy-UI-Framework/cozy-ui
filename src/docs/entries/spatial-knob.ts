import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-knob",
  title: "Spatial Knob",
  file: "spatial-knob",
  section: "Simulation & controls",
  order: 10,
  short: "3D Goozz knob: a jewel cap that turns over its painted ring as you drag it up, wheel it or step it by key, its ticks lighting as the value passes them.",
  card: {
    what: "The kit's rotary dial with real depth: a cap that turns from -135° to 135° over the arc it paints.",
    props: "label, value, min, max, step, ticks, size, tone, pending, error, disabled",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Goozz knob, the `.gz-knob` of the kit with real depth: a jewel cap on a 5px wall inside a 3px outline band, turning from 135 degrees left of the top, through the top, to 135 degrees right of it. Its ring, arc and ticks are painted where the 2D one draws them. Drag the dial up and down (Shift holds a fine one), wheel it, or step it by key on its SpatialA11yMirror slider. An invalid knob shakes and turns its arc to danger; a pending one spins; a disabled one dims.",
  examples: [
    {
      id: "spatial-knob-demo",
      description: "A dial you drive — drag it up and down, hold Shift for a fine one, wheel it, or step it by key — the tones of the kit and the three sizes of the rule. Switch Pending, Error and Disabled on the first dial.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialKnob } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas shadows camera={{ position: [0, 0.4, 1.6], fov: 38 }}>
    <SpatialKnob label="Pump speed" defaultValue={45} unit="%" step={5} />
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>`,
  props: [
    { name: "label", type: "string", default: "", description: "The accessible name of the dial and the words beneath it. Left out, the dial reads as \"Rotary knob\" and shows no words." },
    { name: "ariaLabel", type: "string", default: "", description: "The name the dial reads as, when it is not the label shown beneath it." },
    { name: "value / defaultValue", type: "number", default: "min", description: "Controlled or uncontrolled dial value, snapped onto a step of its range as the 2D knob holds it." },
    { name: "min / max / step", type: "number", default: "0 / 100 / 1", description: "Scale bounds and snap increment." },
    { name: "onValueChange / onValueCommit", type: "(value: number) => void", default: "", description: "Live callback while the dial turns, and the value a drag, a wheel step or a key step lands on." },
    { name: "ticks", type: "number", default: "11", description: "The tick marks round the collar, from 46 out to 49 in the dial's 100-unit box (0 hides them)." },
    { name: "unit / formatValue", type: "string / (value: number) => string", default: "", description: "The unit appended to the readout (\"45 %\"), or a formatter of your own." },
    { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "--knob-size: 68px, 86px or 108px (.gz-knob--sm, --lg)." },
    { name: "tone", type: '"reward" | "primary" | "success" | "info"', default: '"reward"', description: "--tone: the colour of the arc and the pointer." },
    { name: "pending / error / disabled", type: "boolean / boolean | string / boolean", default: "false", description: "A spinner over the dial and nothing to turn; the danger ring and arc with one shake of the dial (gz-shake); or the whole knob dimmed to 55% and blocked." },
    { name: "selected", type: "boolean", default: "false", description: "The flush ring of .gz-knob[data-selected=\"true\"] round the dial." },
    { name: "sound", type: "boolean", default: "true", description: "The kit's tick while the value moves." },
    { name: "material", type: '"plastic" | "glass"', default: "inherits data-material", description: "Tactile plastic, or Liquid Glass. glass.css says nothing of the knob: its dial and cap follow the material as the kit's other controls do." },
    { name: "position / rotation / scale", type: "[number, number, number] / number", default: "[0, 0, 0] / 1", description: "3D transform in scene units (meters)." },
    { name: "box / lift", type: "SpatialBox / number", default: "", description: "Where the knob stands in the frame around it (useSpatialFrame), in design px, as long and as tall as the box, centred in it; and how far it stands off the face it is on." },
    { name: "id", type: "string", default: "auto", description: "Stable id for SpatialA11yMirror." },
  ],
  notes: [
    "Built from the same numbers as the 2D `.gz-knob` (knob-state.ts, the foundation's own table): a dial of 68, 86 or 108px whose ring is read in the 100-unit viewBox the 2D one draws — a track and an arc 7 wide at 42, ticks 2 wide from 46 out to 49, the arc left out under 0.2% of the range. The cap is 64% of the dial on a 5px wall inside a 3px outline band, with the bevel's flat 4px lip under it.",
    "A drag turns the dial by how far the pointer rose — 160px to the whole range, 360 with Shift — not by where the pointer is, so it can be dragged past its own size, as the 2D one does. The value is snapped onto a step of its range at every turn (knobSnapped), a wheel step raises or lowers it one step, and the keys of a slider step it by one, by ten, or to its ends.",
    "The cap's rotate snaps with the value, as the 2D `rotate` does — only its scale tweens, on `--gz-motion-fast` with ease-bounce (1.04 hovered, 0.96 dragged). Each animation is the rule's own shorthand read by `kitAnimation`: `gz-shake` shakes an invalid dial once, `gz-spin` turns a pending spinner. Under `prefers-reduced-motion` nothing shakes or spins.",
    "The ring is painted on the dial's face with the kit's own strokes (paintArc, paintSegment); the catchlight of the cap is the top layer of its background, read by the kit's reader from the rule's own words. Under Liquid Glass the sunken track keeps the board's tint, as the gauge's track does.",
    "To assistive technology the knob is a role=\"slider\" on its SpatialA11yMirror (arrows, Page Up and Down, Home and End, Shift for the pages). Every change lands on the slider's onChange, and one that did not come from a drag is its own final one, as the 2D commit(next, true) is: the mirror's keys and a step of the wheel commit as they land, a drag commits the value it lands on when the pointer lets the dial go. The DOM mirror itself reads the value as a number: the 2D aria-valuetext (\"45 %\", or a formatter's words) is not carried.",
    "Not carried from the 2D component, with its SelectionProvider sync: `entityId` has no counterpart, so `selected` is a prop of its own. The selection ring is the kit's shared flush ring (3px): the 2D knob draws its own at 4px. The readout and label are drawn as the kit's ramp sets them (size-sm strong, size-xs strong) — the 2D meta's line-height of 1.25 and the label's regular weight have no tokens of their own. The blurred run of the cap's bevel and its contact shadow stand as the kit's walls and cast shadows do.",
  ],
};
