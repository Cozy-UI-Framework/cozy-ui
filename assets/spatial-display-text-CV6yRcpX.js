var e=`// The kit's display text (.gz-display in components.css, drawn in 2D by src/components/ui/display-text.tsx): big,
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
  /** The size of the letters in design px: the 3D form of the 2D \`style={{ fontSize }}\`. Overrides \`size\`. */
  fontSize?: number;
};

function SpatialDisplayText({ children, size = "lg", tone = "surface", align = "left", maxWidth, scale, box, position, rotation, lift, material, id, fontSize }: SpatialDisplayTextProps) {
  const { read } = useGoozzSpatialTheme(material);
  const frame = useSpatialFrame();
  const px = fontSize ?? displaySize(size, size === "hero" ? (frame?.width ?? null) : null);
  const words = DISPLAY_TONE[tone];
  const face = cssColorText(words.face, read);
  if (!face) throw new Error(\`Goozz Spatial: "\${words.face}" cannot be read as the face of display text\`);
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
`;export{e as default};