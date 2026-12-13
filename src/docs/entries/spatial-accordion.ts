import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-accordion",
  title: "Spatial Accordion",
  file: "spatial-accordion",
  section: "Layout",
  order: 5,
  short: "3D Goozz accordion: stacked boards on their 4px walls; the open row unfolds on the rule's own motion while its chevron flips with a bounce.",
  card: {
    what: "The kit's accordion with real depth: rows that open alone (or each on its own), the open one's content unfolding while the rows below follow the fold, and the chevron turning down to up.",
    props: "items, type, collapsible, value",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Goozz accordion, the `.gz-accordion` of the kit with real depth: rows stacked `--gz-space-3` apart on their 4px walls, each a board in `--gz-border-thick` and `--gz-radius-lg` with its trigger strip at the top and its content below. The open row's content unfolds on the rule's own `gz-unfold` and `gz-fold`, the rows below standing where the fold has reached, and the chevron turns from down to up on the rule's own transition. Single or multiple, collapsible or not, as Radix's root is.",
  examples: [
    {
      id: "spatial-accordion-demo",
      description: "The three rows of the 2D demo, one of them open. Press a trigger to unfold or fold it; switch Liquid Glass on to see the boards lie flat.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialAccordion, SpatialProvider } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0, 0.35, 1.7], fov: 38 }}>
    <SpatialAccordion
      type="single"
      collapsible
      defaultValue="grow"
      items={[
        { value: "grow", title: "How do crops grow while I'm away?", content: "They keep growing in real time. Ripe crops wait for you; nothing is lost." },
        { value: "visit", title: "Can friends visit my village?", content: "Yes. They can walk around, water a plot for you and leave a gift at the gate." },
        { value: "rain", title: "What happens when it rains?", content: "Bring drying rice inside. Fields love it: rain waters every plot at once." },
      ]}
      position={[0, 0.15, 0]}
    />
  </Canvas>
</SpatialProvider>`,
  props: [
    { name: "items", type: "{ value, title, content, disabled? }[]", default: "", description: "The rows: each its value, its trigger's title and its content. The 2D rows are AccordionItem / AccordionTrigger / AccordionContent." },
    { name: "type", type: '"single" | "multiple"', default: '"single"', description: '"single" opens the pressed row alone, as Radix\'s root does; "multiple" toggles each row among the open ones.' },
    { name: "collapsible", type: "boolean", default: "false", description: "Whether the single root closes its open row again when its trigger is pressed." },
    { name: "value / defaultValue / onValueChange", type: "string | string[]", default: "", description: "The open values, a list for multiple and the one value for single, as the 2D props take them." },
    { name: "width", type: "number", default: "448", description: "The width of the stack, in design px. The 2D accordion fills its container; the docs page caps it at max-w-md, 448px." },
    { name: "material", type: '"plastic" | "glass"', default: "inherits data-material", description: "Tactile plastic, or Liquid Glass: flat boards, transparent trigger strips and the clear fill on a hover." },
    { name: "position / rotation / scale", type: "[number, number, number] / number", default: "[0, 0, 0] / 1", description: "3D transform in scene units (meters)." },
  ],
  notes: [
    "Built from the same numbers as the 2D `.gz-accordion`: the grid's `var(--gz-space-3)` gap and the 4px every item keeps below itself, `var(--gz-border-thick)` of outline round each board (none under Liquid Glass), the 4px of `--gz-surface-wall` and the outline ring the rule spreads 3px round it, the 52px trigger with `var(--gz-space-3) var(--gz-space-4)` of padding, the 18px chevron, the content's `var(--gz-space-3) var(--gz-space-4) var(--gz-space-4)` inner, and the 2px of sunken surface inside an open trigger's bottom edge.",
    "The unfold and the fold are the rule's own animations, `gz-unfold` and `gz-fold`, read by `kitAnimation`: a pose carries their opacity, and — a height being no pose's to carry — the board's own tween takes the height, timed with the same tokens the rules time the two animations with (`--gz-motion-slow` with `--gz-motion-ease-out` opening, `--gz-motion-base` with the keyword `ease-in` closing). The rows below stand where the fold has reached, frame by frame. Under `prefers-reduced-motion` nothing moves.",
    "The chevron turns about its own centre on the rule's own transition (`rotate var(--gz-motion-slow) var(--gz-motion-ease-bounce)`), down while the row is closed and up while it is open, as the 2D `rotate: 90deg` and `-90deg` read.",
    "The rows are a SpatialList in a window of their own, from the first row, whatever their length. The 2D rule never scrolls an accordion, so the window cuts nothing away.",
    "Each trigger is on the SpatialA11yMirror as the 2D one is: a button with its title for a name, `aria-expanded` for its state, `aria-disabled` while its row is disabled. Press one with the pointer or Enter on its mirror item; the arrows, Home and End step through the rows.",
    "The content of a row is one text, as the demos write it; the 2D AccordionContent takes any markup. A mid-fold press that turns a row back starts its height from where the fold has reached, and its opacity from the rule's first keyframe.",
  ],
};
