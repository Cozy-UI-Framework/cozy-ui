import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-display-text",
  title: "Spatial Display Text",
  file: "spatial-display-text",
  section: "Motion & video",
  order: 10,
  short: "3D Goozz display text: the kit's heaviest lettering, an outline and a solid wall under each letter, in four sizes and five tones.",
  card: {
    what: "Big outlined lettering for titles, callouts and game moments, with the kit's face, outline and wall drawn in depth.",
    props: "children, size, tone",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Goozz display text, the .gz-display of the kit: lettering at weight 900 and line-height 0.95, its face (--face) in the palette's surface or text colour, an outline in --edge and a solid wall under it, scaled to its size: a toy block, for \"LEVEL UP!\" and \"PERFECT!\". Four sizes (md, lg, xl and a hero that follows the board's width) and five tones (surface, reward, primary, success, info) take the rule's own colours, read through the theme. It is a canvas texture, so it draws in WebGL, VR and AR. Static: it takes no place on the mirror, as the 2D span has no role.",
  examples: [
    {
      id: "spatial-display-text-demo",
      description: "The three fixed sizes, and the five tones at the medium size. Orbit with the pointer; switch Liquid Glass on to see the same letters on glass.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialDisplayText, SpatialProvider } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0, 0.4, 1.7], fov: 38 }}>
    <SpatialDisplayText size="xl" tone="reward" position={[0, 0.3, 0]}>LEVEL UP!</SpatialDisplayText>
  </Canvas>
</SpatialProvider>`,
  props: [
    { name: "children", type: "string", default: "", description: "The text the piece shows." },
    { name: "size", type: '"md" | "lg" | "xl" | "hero"', default: '"lg"', description: "The size of the letters: 2.25rem, 3.5rem, 5rem, or the hero clamp of the 2D rule (4rem to 10rem, by the width of the board it sits on)." },
    { name: "tone", type: '"surface" | "reward" | "primary" | "success" | "info"', default: '"surface"', description: "The face and the wall of the letters: the rule's own --face and --edge for each tone. Surface is the light face of the palette, lit on a light palette and cream on a dark one." },
    { name: "fontSize", type: "number", default: "", description: "The size of the letters in design px: the 3D form of the 2D `style={{ fontSize }}`, for a title sized to its board (a cut-in's title is 9% of the view). Overrides `size`." },
    { name: "align", type: '"left" | "center" | "right"', default: '"left"', description: "How the lines sit against their anchor, as SpatialText." },
    { name: "maxWidth", type: "number", default: "", description: "Longest line in design px; the text wraps inside it." },
    { name: "scale", type: "number", default: "1", description: "Draws the text at this multiple of its size." },
    { name: "box", type: "{ x, y, width?, height? }", default: "", description: "Where the text goes in the nearest surface, in design px from its top-left corner." },
    { name: "lift", type: "number", default: "0", description: "How far the text stands off the face it is on, in design px, when `box` places it." },
    { name: "material", type: '"plastic" | "glass"', default: "inherits data-material", description: "Tactile plastic, or Liquid Glass." },
    { name: "position / rotation", type: "[number, number, number]", default: "[0, 0, 0]", description: "3D transform in scene units (meters), for text that does not sit on a surface." },
    { name: "id", type: "string", default: "", description: "The name of the piece in the scene." },
  ],
  notes: [
    "Carried from `.gz-display`: weight 900, line-height 0.95, the face of each tone (`--face`), the outline (`-webkit-text-stroke-width: max(3px, 0.075em)`) and the wall (`text-shadow: 0 0.07em 0 var(--edge)`), each resolved from em to design px at the size, as the reader resolves no em.",
    "The face is the rule's own `light-dark(var(--gz-surface), var(--gz-text))` on the surface tone, read through the theme and handed to the text as its ink, since a text takes a palette tone only.",
    "The hero size is the 2D clamp with its 12vw read as a share of the board: min(10rem, max(4rem, width * 0.12)) of the nearest surface's width. With no surface it is the 10rem cap. There is no viewport in 3D.",
    "Not carried: `letter-spacing: 0.01em` (the text is laid out at the kit's own tracking), and `paint-order` beyond stroke then fill, which the text draws in that order already. The 2D `asChild` and `className` have no meaning in 3D and are not taken.",
    "No icon, no mirror role: the 2D display text is a span with no role, so the text is read with the words around it.",
  ],
};
