import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-alert",
  title: "Spatial Alert",
  file: "spatial-alert",
  section: "Feedback",
  order: 10,
  short: "3D Goozz alert: an inline notice board on its 4px drop of outline, the kit's glyph in the ink its variant sets, the title and the muted line beside it.",
  card: {
    what: "The kit's notice board with real depth: four variants on their own tints, a glyph of the kit at the words' left, the title on a 1.35 line and the muted line under it.",
    props: "title, description, glyph, variant",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Goozz alert, the .gz-alert of the kit with real depth: a board in --gz-border-thick and --gz-radius-lg on its 4px drop of outline, its face the satin dome over the variant's --tone (surface, tint-success, tint-info, tint-danger), one of the kit's glyphs at the words' left in the --icon the variant names, the title (size-md on the rule's own 1.35 line) and the description (size-sm in --gz-text-muted) beside it in the rule's own grid. Under Liquid Glass it is a flat board the glass rule tints at --gz-glass-board, its two float shadows cast behind it.",
  examples: [
    {
      id: "spatial-alert-demo",
      description: "The four variants of the alert, each with its own glyph, as the 2D demo lays them out. Switch Liquid Glass on to see the boards lie flat.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialAlert, SpatialProvider } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0, 0.35, 1.7], fov: 38 }}>
    <SpatialAlert variant="success" glyph="rice" title="Good harvest" description="Your paddies produced 20% more grain this season." position={[0, 0.32, 0]} />
    <SpatialAlert variant="destructive" glyph="close" title="Couldn't save" description="You're offline. We'll try again when you're back." position={[0, -0.05, 0]} />
  </Canvas>
</SpatialProvider>`,
  props: [
    { name: "title", type: "string", default: "", description: "The title of the alert (.gz-alert__title), size-md on the rule's own 1.35 line. It names the alert for a screen reader." },
    { name: "description", type: "string", default: "", description: "The line under the title (.gz-alert__description), size-sm in --gz-text-muted, on the second row of the rule's grid." },
    { name: "glyph", type: "SpatialGlyphName", default: "", description: "One of the kit's glyphs, as the 2D alert is given an svg child: .gz-alert > svg, 28px, spanning the two rows, in the ink the variant names." },
    { name: "variant", type: '"default" | "success" | "info" | "destructive"', default: '"default"', description: "The tint of the board and the ink of its glyph, the rule's own --tone and --icon. Default is the plain surface board with an outline glyph." },
    { name: "width", type: "number", default: "448", description: "The width of the board, in design px. The 2D alert fills its container; the docs page caps it at max-w-md, 448px." },
    { name: "material", type: '"plastic" | "glass"', default: "inherits data-material", description: "Tactile plastic, or Liquid Glass: a flat board tinted like the glass rule tints it, with the kit's sheen and rim." },
    { name: "position / rotation / scale", type: "[number, number, number] / number", default: "[0, 0, 0] / 1", description: "3D transform in scene units (meters)." },
    { name: "box / lift", type: "SpatialBox / number", default: "", description: "Where the alert stands in the frame around it (useSpatialFrame), in design px: as big as the box. `position` and `width` are then not read." },
  ],
  notes: [
    "Built from the same numbers as the 2D `.gz-alert`: `var(--gz-space-3)` and `var(--gz-space-4)` of padding, `var(--gz-border-thick)` of outline (none under Liquid Glass), `var(--gz-radius-lg)`, the 28px glyph past the words with the `var(--gz-space-3)` gap, the 2px between the title and the description, the 4px of outline under the board, and the 4px a stacked alert keeps below itself — which the app lays out, as a 2D page's flow does.",
    "Every colour is the rule's own: the four variants are the `--tone` and `--icon` their rules set, read through the theme, and the face is `var(--gz-shadow-plastic), var(--tone)` — the dome over the tint — painted from the rule's own words.",
    "Under Liquid Glass the board keeps `--gz-radius-lg` (glass.css takes only the border away), keeps its `--tone` at `--gz-glass-board`, and casts the two float shadows of the panels row behind itself; the blurred one of the rule is the shadow the scene's directional light really casts.",
    "The alert is no control: nothing presses it, and it takes no place among the focusable pieces. It is read on the SpatialA11yMirror the moment it appears, as the 2D `role=\"alert\"` is, with its title and its description.",
    "An svg or img the app gives the 2D alert (anything but a kit glyph) is not carried: the 3D one takes a `glyph` of the kit, drawn at the rule's own 28px.",
  ],
};
