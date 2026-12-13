var e=`// The kit's character portrait with real depth (.gz-portrait in components.css, glass.css, drawn in 2D by
// src/components/ui/character-portrait.tsx): the toy face with its big round head, its cheeks and eyes, its four moods and
// five toppers, drawn by the 2D component's own svg through SpatialIcon. Framed, it sits in a round plastic badge with
// the rule's padding. It is static: no press, no clock. Labelled, it is an image on the mirror; unlabelled, it is hidden,
// as the 2D one is. Not carried: a string size (only design px), and the badge's glass float beyond the kit's own rim.
import * as React from "react";
import { CharacterPortrait, type CharacterPortraitProps } from "@/components/ui/character-portrait";
import { useSpatialNote } from "../input";
import { SpatialIcon } from "../icon";
import type { GoozzSpatialMaterial } from "../material";
import { PORTRAIT_CLASSES, PORTRAIT_KIT, PORTRAIT_SIDE, portraitArtSide, portraitVars } from "../portrait-state";
import { SpatialSurface, useSpatialFrame, useSpatialPlacement, type SpatialBox } from "../surface";
import { useGoozzSpatialTheme } from "../theme";

export type SpatialCharacterPortraitProps = {
  /** Stable id for SpatialA11yMirror, used when the portrait is labelled. Automatic when omitted. */
  id?: string;
  /** Expression of the face. Default \`neutral\`. */
  mood?: CharacterPortraitProps["mood"];
  /** Something worn or grown on the head. Default \`none\`. */
  topper?: CharacterPortraitProps["topper"];
  /** Skin colour, any CSS colour. */
  skin?: string;
  /** Hair colour, any CSS colour. */
  hair?: string;
  /** Colour of the beanie, cap, ears' inner and the pompom band. */
  topperColor?: string;
  /** Sit the face in a round plastic badge. Default \`false\`. */
  framed?: boolean;
  /** Width and height in design px. Default 96. */
  size?: number;
  /** Accessible name. Without it the portrait is decorative and not on the mirror. */
  label?: string;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /** Where the portrait stands in the frame around it, in design px: its centre. \`position\` is then not read. */
  box?: SpatialBox;
  /** How far the portrait stands off the face it is on, in design px, when \`box\` places it. */
  lift?: number;
};

/** The face of the portrait, as the 2D component draws it: the svg, through SpatialIcon. */
function PortraitFace({ side, props }: { side: number; props: CharacterPortraitProps }) {
  const frame = useSpatialFrame();
  // The kit's classes and the portrait's own colours, written into the svg: a rasterised icon reads neither the sheet nor the props.
  const vars = React.useMemo(() => portraitVars(props), [props.skin, props.hair, props.topperColor]);
  if (!frame) return null;
  return (
    <SpatialIcon icon={<CharacterPortrait {...props} />} size={side} at={{ x: frame.width / 2, y: frame.height / 2 }} classes={PORTRAIT_CLASSES} kit={PORTRAIT_KIT} vars={vars} />
  );
}

/** A labelled portrait is an image on the mirror, named as the 2D one is. */
function PortraitNote({ id, label }: { id: string; label: string }) {
  useSpatialNote(id, "img", label);
  return null;
}

/**
 * 3D character portrait: the kit's toy face with its moods and toppers, framed or bare.
 */
function SpatialCharacterPortrait({
  id,
  mood = "neutral",
  topper = "none",
  skin,
  hair,
  topperColor,
  framed = false,
  size = PORTRAIT_SIDE,
  label,
  material,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  box,
  lift = 0,
}: SpatialCharacterPortraitProps) {
  const { px } = useGoozzSpatialTheme(material);
  const generated = React.useId();
  const portraitId = id ?? \`spatial-portrait-\${generated}\`;
  const placed = useSpatialPlacement(box, lift, position, px(1));
  const props: CharacterPortraitProps = { mood, topper, skin, hair, topperColor, label };
  const art = portraitArtSide(size, framed);
  return (
    <group position={placed.at} rotation={rotation} scale={scale}>
      {framed ? (
        <SpatialSurface size={[size * px(1), size * px(1)]} shape="circle" tone="surface" material={material} finish="plain" relief="raised" border={0} band={0} radius={size / 2} name={portraitId} userData={{ spatialLabel: label }}>
          <PortraitFace side={art} props={props} />
          {label != null && <PortraitNote id={\`\${portraitId}-img\`} label={label} />}
        </SpatialSurface>
      ) : (
        <SpatialSurface size={[size * px(1), size * px(1)]} finish="none" relief="flat" border={0} band={0} name={portraitId} userData={{ spatialLabel: label }}>
          <PortraitFace side={size} props={props} />
          {label != null && <PortraitNote id={\`\${portraitId}-img\`} label={label} />}
        </SpatialSurface>
      )}
    </group>
  );
}

export { SpatialCharacterPortrait };
`;export{e as default};