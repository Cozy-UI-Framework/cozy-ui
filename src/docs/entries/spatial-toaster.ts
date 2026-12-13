import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-toaster",
  title: "Spatial Toaster",
  file: "spatial-toaster",
  section: "Feedback",
  order: 50,
  short: "3D Goozz toaster: a stack of pale boards hung at the top of the view, the newest in front, each with its glyph, its own timer and the rule's gz-pop.",
  card: {
    what: "The kit's toast in depth: pale boards on a 6px drop, hung at the top of the view, a gap apart, each closing itself.",
    props: "toast(), toast.dismiss(), material",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Goozz toast, the `.gz-toast` of the kit with real depth: a 360px board in the tint its kind sets (`--gz-tint-success`, `--gz-tint-info` for info and warning, `--gz-tint-danger` for error), with the kit's satin dome, its dark lip and its 6px drop. Say `toast(\"Rice is ripe\")` or `toast.success`, `.info`, `.warning`, `.error`, `.loading`, and mount `<SpatialToaster />` once: it hangs the stack at the top of what the camera sees, the newest board in front, three shown and the rest waiting. A toast lasts 4s; resting the pointer on the stack expands it and pauses every timer.",
  examples: [
    {
      id: "spatial-toaster-demo",
      description: "A button for each kind, a loading one that stays until it is let go, three at once for the stack, and a dismiss-all. Press a board to close it; rest the pointer on the stack to expand it.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialToaster, toast } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas shadows camera={{ position: [0, 0.5, 2.2], fov: 38 }}>
    <SpatialButton label="Save" variant="primary" onPress={() => toast.success("Village saved")} />
    <SpatialToaster />
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>`,
  props: [
    { name: "toast(title, options?)", type: "(title, { description?, duration? }) => id", default: "", description: "Says a thing on the plain board, and returns its id. The title is size-md in --gz-text, the description size-sm in --gz-text-muted." },
    { name: "toast.success / .info / .warning / .error", type: "(title, options?) => id", default: "", description: "The four kinds the kit skins: the tint face of its class, with its glyph in the rule's 32px box — rice, info, rain, close." },
    { name: "toast.loading(title, options?)", type: "(title, options?) => id", default: "", description: "The plain board with the spinning ring; it never times out, and stays until it is dismissed." },
    { name: "toast.dismiss(id?)", type: "(id?) => void", default: "", description: "Closes one toast by id, or every toast of the stack with none." },
    { name: "material", type: '"plastic" | "glass"', default: "inherits data-material", description: "Tactile plastic: the satin dome over the tint on its thick outline, and the 6px drop. Liquid Glass: a board of tinted glass that keeps --tone at --gz-glass-board, with no border (glass.css)." },
    { name: "distance", type: "number", default: "1.2", description: "How far in front of the camera the boards stand, in metres. The stack hangs from the top of what the camera sees, as the 2D one hangs from the top of the window: give it the distance of what the scene shows, for boards the size they keep beside it." },
  ],
  notes: [
    "Each board is the kit's floating layer (`SpatialLayer`, kind `toast`): its face, its rim, its dark lip and its entrance are decided there from the rule, once, as they are for a popover, a menu, a dialog, a sheet and a tooltip.",
    "The stacking and the timers are the arithmetic of `toast-state.ts`, as sonner does them: the newest board in front, three shown and the rest waiting, a board a gap of 10px past the heights and the gaps before it, a run of 4s that a pointer on the stack or a hidden tab pauses, a loading toast that never times out, and a board that leaves kept 200ms for its exit while the stack closes up over it.",
    "The stack is eased nowhere it moves: sonner's boards take their new place on `transition: transform 400ms`, sonner's own stylesheet, and a SpatialLayer carries no tween of its place — a board that closes up, or the stack that expands under the pointer, jumps where it goes.",
    "A collapsed board behind the front is drawn the front's height, and stands right way up: sonner draws its collapsed copies flipped and grown (`scale(-1 * (index * 0.05 + 1))`, its own way of drawing a stack of cards), so their side edges peek out past the front board; a SpatialLayer's board carries no scale of its own, so the spatial copies keep the rule's 360px and no edges peek.",
    "A press on a board lets it go, and there is no swipe: sonner dismisses a toast by dragging it out of the stack, with velocity and threshold, and pauses its timer while the drag holds — a ray in 3D has no drag for it, so the press stands in for it.",
    "The mirror gives a toast no node, and no `aria-live` region: sonner reads its toasts to screen readers through one, and the layer's rule keeps role null, so a spatial toast is silent to assistive technology for now.",
    "The glyph inks are the AA ink of each status, as every glyph on a face takes its tone: a step darker than the exact `--gz-success`, `--gz-info` and `--gz-danger` the 2D icons are tinted with inline, and `--gz-text-muted` where the 2D info and loading icons take `--gz-outline` (a glyph has no outline tone).",
    "The achievement toast of the game kit (`.gz-toast--achievement`, its 52px glyph and its reward tint) is not carried; the four kinds and the plain board are.",
  ],
};
