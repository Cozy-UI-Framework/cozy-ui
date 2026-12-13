# Spatial Display Text

3D display text, the .gz-display of the kit: lettering at weight 900 and line-height 0.95, its face (--face) in the palette's surface or text colour, an outline in --edge and a solid wall under it, scaled to its size: a toy block, for "LEVEL UP!" and "PERFECT!". Four sizes (md, lg, xl and a hero that follows the board's width) and five tones (surface, reward, primary, success, info) take the rule's own colours, read through the theme. It is a canvas texture, so it draws in WebGL, VR and AR. Static: it takes no place on the mirror, as the 2D span has no role.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/spatial-display-text/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/spatial-display-text`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
import { SpatialDisplayText, SpatialProvider } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0, 0.4, 1.7], fov: 38 }}>
    <SpatialDisplayText size="xl" tone="reward" position={[0, 0.3, 0]}>LEVEL UP!</SpatialDisplayText>
  </Canvas>
</SpatialProvider>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| children | `string` | – | The text the piece shows. |
| size | `"md" \| "lg" \| "xl" \| "hero"` | `"lg"` | The size of the letters: 2.25rem, 3.5rem, 5rem, or the hero clamp of the 2D rule (4rem to 10rem, by the width of the board it sits on). |
| tone | `"surface" \| "reward" \| "primary" \| "success" \| "info"` | `"surface"` | The face and the wall of the letters: the rule's own --face and --edge for each tone. Surface is the light face of the palette, lit on a light palette and cream on a dark one. |
| fontSize | `number` | – | The size of the letters in design px: the 3D form of the 2D `style={{ fontSize }}`, for a title sized to its board (a cut-in's title is 9% of the view). Overrides `size`. |
| align | `"left" \| "center" \| "right"` | `"left"` | How the lines sit against their anchor, as SpatialText. |
| maxWidth | `number` | – | Longest line in design px; the text wraps inside it. |
| scale | `number` | `1` | Draws the text at this multiple of its size. |
| box | `{ x, y, width?, height? }` | – | Where the text goes in the nearest surface, in design px from its top-left corner. |
| lift | `number` | `0` | How far the text stands off the face it is on, in design px, when `box` places it. |
| material | `"plastic" \| "glass"` | `inherits data-material` | Tactile plastic, or Liquid Glass. |
| position / rotation | `[number, number, number]` | `[0, 0, 0]` | 3D transform in scene units (meters), for text that does not sit on a surface. |
| id | `string` | – | The name of the piece in the scene. |

Carried from `.gz-display`: weight 900, line-height 0.95, the face of each tone (`--face`), the outline (`-webkit-text-stroke-width: max(3px, 0.075em)`) and the wall (`text-shadow: 0 0.07em 0 var(--edge)`), each resolved from em to design px at the size, as the reader resolves no em.

The face is the rule's own `light-dark(var(--gz-surface), var(--gz-text))` on the surface tone, read through the theme and handed to the text as its ink, since a text takes a palette tone only.

The hero size is the 2D clamp with its 12vw read as a share of the board: min(10rem, max(4rem, width * 0.12)) of the nearest surface's width. With no surface it is the 10rem cap. There is no viewport in 3D.

Not carried: `letter-spacing: 0.01em` (the text is laid out at the kit's own tracking), and `paint-order` beyond stroke then fill, which the text draws in that order already. The 2D `asChild` and `className` have no meaning in 3D and are not taken.

No icon, no mirror role: the 2D display text is a span with no role, so the text is read with the words around it.

### Example

```tsx
import { SpatialDisplayText } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

/** The three fixed sizes, a column on the left (positions are the centres of the words). The hero follows a board, so the demo leaves it out. */
// Each line stands clear of the next: the xl words draw about 0.2 m tall, so the lines are 0.25 m apart.
const SIZES = [
  { size: "xl", y: 0.5 },
  { size: "lg", y: 0.25 },
  { size: "md", y: 0.0 },
] as const;

/** The five tones, a column on the right at the medium size. */
const TONES = [
  { tone: "surface", y: 0.42 },
  { tone: "reward", y: 0.28 },
  { tone: "primary", y: 0.14 },
  { tone: "success", y: 0 },
  { tone: "info", y: -0.14 },
] as const;

export default function SpatialDisplayTextDemo() {
  return (
    <SpatialDemoFrame
      status="The display text of the kit: three sizes, and five tones at the medium size."
      camera={{ position: [0.05, 0.3, 1.9], fov: 38 }}
      target={[0, 0.2, 0]}
      orbit={{ minDistance: 0.7, maxDistance: 4.8 }}
    >
      <GoozzConsole />
      {SIZES.map(({ size, y }) => (
        <SpatialDisplayText key={size} size={size} position={[-0.38, y, 0.02]}>
          {size === "xl" ? "PERFECT!" : size === "lg" ? "LEVEL UP!" : "Combo x3"}
        </SpatialDisplayText>
      ))}
      {TONES.map(({ tone, y }) => (
        <SpatialDisplayText key={tone} tone={tone} size="md" position={[0.66, y, 0.02]}>
          {tone}
        </SpatialDisplayText>
      ))}
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-display-text.tsx)

```tsx
// The kit's display text (.gz-display in components.css, drawn in 2D by src/components/ui/display-text.tsx): big,
// chunky lettering in the kit's heaviest weight, an outline in the tone's edge and a solid wall under it, like a toy
// block. It is a SpatialText whose ink is the rule's face (--face, read through the theme and handed down by
// SpatialInkContext, since a text takes a palette tone only), with the stroke and the wall written in px from its
// size. Static: it is a span in 2D with no role, so it takes no place on the mirror.
import { cssColorText } from "../css";
import { DISPLAY_LINE_HEIGHT, DISPLAY_TONE, DISPLAY_WEIGHT, displayShadow, displaySize, displayStroke, type DisplaySize, type DisplayTone } from "../display-text-state";
import type { GoozzSpatialMaterial } from "../material";
import { SpatialInkContext, useSpatialFrame } from "../surface";
import { SpatialText, type SpatialTextAnchor } from "../text";
import { useGoozzSpatialTheme } from "../theme";

export type SpatialDisplayTextProps = {
  /** The text the piece shows, in capitals or not as the app writes it ("LEVEL UP!", "PERFECT!"). */
  children: string;
  /** .gz-display--md, --lg, --xl, --hero: the size of the letters. Default lg. */
  size?: DisplaySize;
  /** .gz-display--reward, --primary, --success, --info: the face and the wall of the letters. Default surface. */
  tone?: DisplayTone;
  align?: "left" | "center" | "right";
  /** Longest line in design px; the text wraps inside it. */
  maxWidth?: number;
  /** Draws the text at this multiple of its size. */
  scale?: number;
  /** Where the text goes in the nearest surface, in design px from its top-left corner (see SpatialText). */
  box?: SpatialTextAnchor;
  /** Position in metres, for text that does not sit on a surface. */
  position?: [number, number, number];
  rotation?: [number, number, number];
  /** Lift above the face in design px, for text stacked over other content. */
  lift?: number;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
  /** The name of the piece in the scene (its mesh name). */
  id?: string;
  /** The size of the letters in design px: the 3D form of the 2D `style={{ fontSize }}`. Overrides `size`. */
  fontSize?: number;
};

function SpatialDisplayText({ children, size = "lg", tone = "surface", align = "left", maxWidth, scale, box, position, rotation, lift, material, id, fontSize }: SpatialDisplayTextProps) {
  const { read } = useGoozzSpatialTheme(material);
  const frame = useSpatialFrame();
  const px = fontSize ?? displaySize(size, size === "hero" ? (frame?.width ?? null) : null);
  const words = DISPLAY_TONE[tone];
  const face = cssColorText(words.face, read);
  if (!face) throw new Error(`Goozz Spatial: "${words.face}" cannot be read as the face of display text`);
  return (
    <SpatialInkContext.Provider value={face}>
      <SpatialText
        variant={{ size: px, weight: DISPLAY_WEIGHT, lineHeight: DISPLAY_LINE_HEIGHT }}
        tone="auto"
        stroke={displayStroke(px, words.edge)}
        shadow={displayShadow(px, words.edge)}
        align={align}
        maxWidth={maxWidth}
        scale={scale}
        box={box}
        position={position}
        rotation={rotation}
        lift={lift}
        material={material}
        name={id}
      >
        {children}
      </SpatialText>
    </SpatialInkContext.Provider>
  );
}

export { SpatialDisplayText };
```

npm: `import { SpatialDisplayText } from "@0xtrou/goozz-ui/spatial"` (after `npm install @0xtrou/goozz-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).
