import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-tooltip",
  title: "Spatial Tooltip",
  file: "spatial-tooltip",
  section: "Overlays",
  order: 40,
  short: "3D Goozz tooltip: a little tag that swings in beside a control when the pointer rests on it, or at once when the keyboard reaches it.",
  card: {
    what: "The kit's tooltip in depth: a wooden tag with a real pointer, standing off what it explains.",
    props: "content, side, open, delay",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Goozz tooltip, the `.gz-tooltip` of the kit with real depth: a little tag in `--gz-tooltip` on a 4px outline, with an arrow to the control it explains, that swings in (`gz-swing`, on `--gz-motion-slow`) when the pointer has rested on the control for 120ms, or at once when the keyboard focus comes to it, and fades out when the pointer leaves. Wrap one control in it and say what the tooltip says: the board, where it stands beside the control, how it is read and how it moves are the floating layer's, from the rule.",
  examples: [
    {
      id: "spatial-tooltip-demo",
      description: "Three controls, each with its tag: above, to the right and below; and a line too long for one row. Rest the pointer on a control, or tab to it.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialButton, SpatialTooltip } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas shadows camera={{ position: [0, 0.5, 2.2], fov: 38 }}>
    <SpatialTooltip content="Save the village">
      <SpatialButton label="Save" variant="primary" />
    </SpatialTooltip>
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>`,
  props: [
    { name: "children", type: "ReactElement", default: "required", description: "The one control the tooltip explains (a SpatialButton, a SpatialCheckbox, ...). It stands where it would without the tooltip." },
    { name: "content", type: "string", default: "required", description: "What the tooltip says. The tag is as wide as this line, up to 260px (.gz-tooltip max-width); a longer one wraps. Assistive technology reads it as role=\"tooltip\"." },
    { name: "side", type: '"top" | "right" | "bottom" | "left"', default: '"top"', description: "The side of the control the tag stands on, 6px away (TooltipContent's sideOffset). Where it would leave the frame it is turned to the side that keeps it inside." },
    { name: "open", type: "boolean", default: "uncontrolled", description: "Opens and closes the tag yourself; leave it out and the pointer and the keyboard do." },
    { name: "defaultOpen", type: "boolean", default: "false", description: "Whether the tag is open when it first appears." },
    { name: "onOpenChange", type: "(open: boolean) => void", default: "", description: "Called when the tag opens or closes by itself." },
    { name: "delay", type: "number", default: "120", description: "How long the pointer rests on the control before the tag comes in, in ms (TooltipProvider's delayDuration). The keyboard does not wait." },
    { name: "material", type: '"plastic" | "glass"', default: "inherits data-material", description: "Tactile plastic: a tag on a 4px outline with an arrow. Liquid Glass: a clear pill with the glass rim and the floating shadow, with no border and no arrow (glass.css)." },
  ],
  notes: [
    "The tag is the kit's floating layer (`SpatialLayer`, kind `tooltip`): its look, its place, its swing in and its fade out are decided there from the rule, once, as they are for a popover, a menu, a dialog, a sheet and a toast.",
    "When it opens is the arithmetic of `tooltip-state.ts`, as the 2D tooltip does it: a pointer that rests opens it after `delay`, a pointer that leaves closes it whoever opened it, a focus opens it at once, a press on the control closes it.",
    "The control tells the tooltip what it is doing through `SpatialTriggerContext`, without knowing what wraps it: every control built on `useSpatialControl` can take a tooltip, and nothing in the control changes.",
    "The text is size-sm on a line 1.4 times its size, in `--gz-tooltip-text`, as `.gz-tooltip` writes it.",
    "Mount `<SpatialA11yMirror />` inside `<SpatialProvider>` so the tag is a real `role=\"tooltip\"` node for screen readers. While the tag is open the control names it in `aria-describedby` on the mirror, as the 2D trigger does.",
  ],
};
