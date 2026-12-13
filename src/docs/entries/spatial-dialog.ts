import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-dialog",
  title: "Spatial Dialog",
  file: "spatial-dialog",
  section: "Overlays",
  order: 20,
  short: "3D Goozz dialog: a framed board that bounces in over a dimmed scene, and drops away on close.",
  card: {
    what: "The kit's dialog in depth: a framed board centred in the view, bouncing in over the scene it dims.",
    props: "trigger, title, description, open",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Goozz dialog, the `.gz-dialog` of the kit with real depth: a framed board 440px wide, centred in the view, as tall as what it holds and no taller than the view (past that the content scrolls), that bounces in (`gz-bounce-in`, on `--gz-motion-slow`) over a dimmed scene and drops away (`gz-drop-out`) when it closes. A press on the trigger opens it; the close control in its corner, Escape, or a press outside closes it. The board, its scrim, where it stands and how it is read are the floating layer's, from the rule.",
  examples: [
    {
      id: "spatial-dialog-demo",
      description: "A rename dialog over the console: a named field and the footer of two buttons on the board, open from the start. Press the trigger, the control in the corner, Escape, or outside it.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialA11yMirror, SpatialButton, SpatialDialog, SpatialProvider, useSpatialDialogFlow } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas shadows camera={{ position: [0.1, 0.5, 1.55], fov: 38 }}>
    <SpatialDialog
      trigger={<SpatialButton label="Rename village" />}
      title="Rename your village"
      description="Friends will see the new name the next time they visit."
    >
      <RenameRows />
    </SpatialDialog>
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>

// The rows on the board stand where the board tells them to:
function RenameRows() {
  const flow = useSpatialDialogFlow() // { at, width }, in design px
  // ... lay the field and the buttons out from it
}`,
  props: [
    { name: "trigger", type: "ReactElement", default: "required", description: "The one control that opens the dialog (a SpatialButton, ...): pressing it opens what is closed, as DialogTrigger does — with the pointer, or with Enter or Space on its node of the mirror, the 2D trigger's click. While the dialog is open the modal scrim holds the press, as the 2D one holds the page." },
    { name: "title", type: "string", default: "required", description: "The title (.gz-dialog__title, size-xl on the heading line). It names the board for a screen reader." },
    { name: "description", type: "string", default: "", description: "The line under the title (.gz-dialog__description, size-sm in --gz-text-muted). It wraps inside the board." },
    { name: "children", type: "ReactNode", default: "", description: "What stands on the board under them. Read useSpatialDialogFlow() inside it for the row they begin in and its width, in design px, and lay your controls out with box as on any board." },
    { name: "open", type: "boolean", default: "uncontrolled", description: "Opens and closes the dialog yourself; leave it out and the trigger, the close control, Escape and a press outside do." },
    { name: "defaultOpen", type: "boolean", default: "false", description: "Whether the dialog is open when it first appears." },
    { name: "onOpenChange", type: "(open: boolean) => void", default: "", description: "Called when the dialog opens or closes by itself." },
    { name: "showCloseButton", type: "boolean", default: "true", description: "Whether the board wears the kit's close control (.gz-dialog__close, an outline icon-sm button with the close glyph, 10px inside the border box)." },
    { name: "distance", type: "number", default: "1.2", description: "How far in front of the camera the board stands, in metres. Farther away, more of the view it has to stand in." },
    { name: "material", type: '"plastic" | "glass"', default: "inherits data-material", description: "Tactile plastic: the framed board on its --gz-border-frame, its inner 4px frame and its solid 10px drop. Liquid Glass: a clear board with the glass rim and the floating shadow, with no border (glass.css)." },
  ],
  notes: [
    "The board is the kit's floating layer (`SpatialLayer`, kind `dialog`): its look, its place in the middle of the view, its bounce in and its drop out are decided there from the rule, once, as they are for a tooltip, a popover, a menu, a sheet and a toast. Its width, its margins and its padding are the rule's own (`LAYER_RULE.dialog`).",
    "When it opens is the arithmetic of `dialog-state.ts`, as the 2D one does it (Radix Dialog): a press on the trigger toggles — the pointer's, or Enter or Space on the trigger's node of the mirror — and whatever asks it to close closes it. Escape and a press outside arrive through the layer and the mirror.",
    "On the mirror it is a `role=\"dialog\"` node with `aria-modal`, named by the title. When it opens the focus comes into it, as the 2D content takes it (`tabIndex={-1}`), and while it is open the focus stays inside; Escape closes it and the focus goes back to what had it.",
    "The 2D overlay dims the page behind the dialog and blurs it (`backdrop-filter: blur(4px)`, `--gz-overlay`). A 3D scene has no page behind it to blur: the layer draws the scrim the overlay is — a plane in `--gz-overlay` (70% of it under Liquid Glass, as glass.css writes) that fades in and out with `gz-fade-in` and `gz-fade-out` — and nothing more. `prefers-reduced-transparency`, which the 2D overlay answers, is not carried either.",
    "The close control is the kit's own outline icon-sm button, drawn by the board: `useSpatialDialogFlow()` does not reach it, and the row it keeps free is yours to lay out.",
    "Not carried: the `--static` dialog of `.gz-dialog--static`, which stands inline on the page instead of floating — a 3D dialog is always a board in front of the camera.",
  ],
};
