import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-popover",
  title: "Spatial Popover",
  file: "spatial-popover",
  section: "Overlays",
  order: 35,
  short: "3D Goozz popover: a 300px board of whatever the app puts on it, anchored under its control, closed by Escape or a press outside.",
  card: {
    what: "The kit's popover in depth: a framed board that pops in under its control, with an arrow to it.",
    props: "trigger, label, side, align, open, width",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    '3D Goozz popover, the `.gz-popover` of the kit with real depth: a framed board 300px wide on a 3px outline — under Liquid Glass a clear pane with the glass rim and no arrow — that pops in (`gz-pop`, on `--gz-motion-base`) under the control that opens it, side bottom, align centre, 8px away, with an arrow of `--gz-outline` pointing at it, and fades out (`gz-fade-out`, on `--gz-motion-fast`) when it closes. Give it the one control and what the board holds, in design px of the room its rule keeps (useSpatialFrame): the board, its place beside the trigger, its arrow, how it is read and how it moves are the floating layer\'s, from the rule. It shows all of what it holds: `.gz-popover` scrolls nothing, so the board grows as tall as its content.',
  examples: [
    {
      id: "spatial-popover-demo",
      description: "The 2D demo's board — a title, the line under it, and two fields — open from the start on its trigger. Press the trigger again, strike Escape, or press anywhere outside: it closes.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialButton, SpatialPopover, SpatialText } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas shadows camera={{ position: [0, 0.5, 2.2], fov: 38 }}>
    <SpatialPopover trigger={<SpatialButton label="Plot size" />} label="Plot size">
      <SpatialText>Bigger plots take longer to till.</SpatialText>
    </SpatialPopover>
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>`,
  props: [
    { name: "trigger", type: "ReactElement", default: "required", description: 'The one control that opens and closes the board (a SpatialButton, a SpatialCheckbox, ...): pressing it toggles the popover, as PopoverTrigger does. It stands where it would without the popover.' },
    { name: "label", type: "string", default: "required", description: 'The accessible name of the board. The 2D one is named by what it holds: PopoverContent is role="dialog".' },
    { name: "children", type: "ReactNode", default: "", description: "What stands on the board, in design px of the room its rule keeps for it (useSpatialFrame), inside the border. The board shows all of it: its rule scrolls nothing." },
    { name: "open", type: "boolean", default: "uncontrolled", description: "Opens and closes the board yourself; leave it out and the trigger does." },
    { name: "defaultOpen", type: "boolean", default: "false", description: "Whether the board is open when it first appears." },
    { name: "onOpenChange", type: "(open: boolean) => void", default: "", description: "Called when the board opens or closes by itself — by the trigger, Escape or a press outside." },
    { name: "width", type: "number", default: "300", description: "The board's width, in design px: the 300px of .gz-popover." },
    { name: "side", type: '"top" | "right" | "bottom" | "left"', default: '"bottom"', description: "The side of the trigger the board stands on, 8px away (PopoverContent's sideOffset). Where it would leave the frame it is turned to the side that keeps it inside." },
    { name: "align", type: '"start" | "center" | "end"', default: '"center"', description: "How the board lines up with the trigger, as PopoverContent's align." },
    { name: "material", type: '"plastic" | "glass"', default: "inherits data-material", description: "Tactile plastic: a board on a 3px outline with the arrow. Liquid Glass: a clear pane with the glass rim and the floating shadow, with no border and no arrow (glass.css)." },
  ],
  notes: [
    "The board is the kit's floating layer (`SpatialLayer`, kind `popover`): its look, its place beside the trigger, its pop in and its fade out, its arrow, and the outside press and Escape that close it are decided there from the rule, once, as they are for a tooltip, a menu, a dialog, a sheet and a toast.",
    "When it opens is the arithmetic of `popover-state.ts`, as the 2D one does it (Radix Popover): the trigger toggles it, and whatever asks it to close closes it.",
    "The trigger tells the popover what it is doing through `SpatialTriggerContext`, without knowing what wraps it: every control built on `useSpatialControl` can open one, and nothing in the control changes.",
    "The board shows all of what it holds: `.gz-popover` scrolls nothing, so its window is not scrollable and the board grows as tall as its content (the floating layer's rule, LAYER_RULE.popover).",
    "Mount `<SpatialA11yMirror />` inside `<SpatialProvider>` so the board is a real `role=\"dialog\"` node that Escape closes. The trigger says on the mirror what the 2D one says: `aria-haspopup=\"dialog\"` and `aria-expanded` for whether the board is open, and Enter or Space on it opens and closes the board, as the 2D trigger's click does. `aria-controls` is not carried: the board's node has no id of its own on the mirror.",
  ],
};
