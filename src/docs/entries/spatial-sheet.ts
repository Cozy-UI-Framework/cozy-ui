import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-sheet",
  title: "Spatial Sheet",
  file: "spatial-sheet",
  section: "Overlays",
  order: 30,
  short: "3D Goozz sheet: a framed board that slides in from an edge with a springy settle, and slides back out on close.",
  card: {
    what: "The kit's sheet in depth: a board along an edge of the view, sliding in on gz-slide-r, -l, -t or -b.",
    props: "trigger, side, title, description, open",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Goozz sheet, the `.gz-sheet` of the kit with real depth: a framed board along an edge of the view — 400px across from a side, running the edge's whole length, the whole width from the top or the bottom edge — that slides in (`gz-slide-r`, `-l`, `-t` or `-b`, on `--gz-motion-slow` on `--gz-motion-ease-bounce`) and slides back out when it closes. From the bottom edge it stands flush with it and wears the grabber. A press on the trigger opens it; the close control, Escape, or a press outside closes it.",
  examples: [
    {
      id: "spatial-sheet-demo",
      description: "A build sheet from each edge in turn: three options and a footer button on the board, open from the start. Choose the edge above the stage; the bottom sheet stands flush with the frame and wears its grabber.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialA11yMirror, SpatialButton, SpatialProvider, SpatialSheet } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas shadows camera={{ position: [0.1, 0.5, 1.55], fov: 38 }}>
    <SpatialSheet trigger={<SpatialButton label="Build" variant="reward" />} title="Build" side="right">
      <BuildRows />
    </SpatialSheet>
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>`,
  props: [
    { name: "trigger", type: "ReactElement", default: "required", description: "The one control that opens the sheet (a SpatialButton, ...): pressing it opens what is closed, as SheetTrigger does — with the pointer, or with Enter or Space on its node of the mirror, the 2D trigger's click. While the sheet is open the modal scrim holds the press, as the 2D one holds the page." },
    { name: "side", type: '"top" | "right" | "bottom" | "left"', default: '"right"', description: "The edge the sheet slides from and stands along. From a side it is 400px across (.gz-sheet--right: width min(400px, …)) and runs the edge's whole length; from the top or the bottom it runs the width, from the bottom flush with the frame, wearing the grabber (.gz-sheet--bottom::before)." },
    { name: "title", type: "string", default: "required", description: "The title (.gz-dialog__title, which the 2D sheet's content is given too). It names the board for a screen reader." },
    { name: "description", type: "string", default: "", description: "The line under the title (.gz-dialog__description). It wraps inside the board." },
    { name: "children", type: "ReactNode", default: "", description: "What stands on the board under them. Read useSpatialDialogFlow() inside it for the row they begin in and its width, in design px, and lay your controls out with box as on any board." },
    { name: "open", type: "boolean", default: "uncontrolled", description: "Opens and closes the sheet yourself; leave it out and the trigger, the close control, Escape and a press outside do." },
    { name: "defaultOpen", type: "boolean", default: "false", description: "Whether the sheet is open when it first appears." },
    { name: "onOpenChange", type: "(open: boolean) => void", default: "", description: "Called when the sheet opens or closes by itself." },
    { name: "showCloseButton", type: "boolean", default: "true", description: "Whether the board wears the kit's close control (.gz-sheet__close, an outline icon-sm button with the close glyph, 10px inside the border box)." },
    { name: "distance", type: "number", default: "1.2", description: "How far in front of the camera the board stands, in metres. Farther away, more of the view it has to stand in." },
    { name: "material", type: '"plastic" | "glass"', default: "inherits data-material", description: "Tactile plastic: the framed board on its --gz-border-frame with its inner 4px frame. Liquid Glass: a clear board with the glass rim and the floating shadow, with no border (glass.css)." },
  ],
  notes: [
    "The board is the kit's floating layer (`SpatialLayer`, kind `sheet`): its look, its place along the edge, the room it keeps there, its slide in and its slide out are decided there from the rule, once. Its width, its margins and its padding are the rule's own (`LAYER_RULE.sheet`), and the room it keeps at the edges of the frame is `sheetMargin(side)` from `dialog-state.ts` — 8px every way, but flush at the bottom edge from the bottom sheet, as `.gz-sheet--bottom` writes.",
    "When it opens is the arithmetic of `dialog-state.ts`: the sheet being Radix's Dialog, it opens and closes as the spatial dialog does.",
    "On the mirror it is a `role=\"dialog\"` node with `aria-modal`, named by the title; the focus comes into it when it opens and stays inside while it is, and Escape closes it.",
    "The 2D overlay dims and blurs the page behind the sheet (`backdrop-filter: blur(4px)`). A 3D scene has no page behind it to blur: the layer draws the scrim the overlay is — a plane in `--gz-overlay` (70% of it under Liquid Glass) that fades in and out — and nothing more.",
    "Not carried: the 2D caps of `max-height: 80dvh` (top sheet) and `85dvh` (bottom sheet) — the 3D sheet grows with its content up to the whole of the view, and past that the content scrolls; and the bottom sheet's square bottom corners (`border-radius: … 0 0` with `border-bottom: 0`), for a 3D board rounds all four of them the one `--gz-radius-xl`. The `env(safe-area-inset-*)` of the top and bottom paddings has no counterpart in a 3D view.",
  ],
};
