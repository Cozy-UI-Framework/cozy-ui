var e=`// What stands on one chip of the buff bar (.gz-buffs__buff and its parts, spatial-buff-bar.tsx): the round face with its
// countdown ring, the icon at 64% or the first letter of the name, and the pills that hang off it: the time under it, the
// count at its top right, the debuff's minus at its top left. Every length is the rule's, read once in buff-bar-state.ts.
import * as React from "react";
import { cssColorText } from "./css";
import { BUFF_RING, BUFF_RULE, BUFF_TONE, REM, pillSize, type BuffKind } from "./buff-bar-state";
import { SpatialIcon } from "./icon";
import { SpatialImage } from "./image";
import type { GoozzSpatialMaterial, SpatialTone } from "./material";
import { paintRing } from "./ring-paint";
import { SpatialSurface, useSpatialFrame, type SpatialBox, type SpatialSurfaceHandlers } from "./surface";
import { SpatialText, useSpatialMeasure } from "./text";
import type { SpatialTextStyle } from "./text-style";
import { useGoozzSpatialTheme } from "./theme";

type PillSpec = { minEm: number; padX: number; border: number; rem: number; weight: number; lineHeight: number };

/** A pill hung on the chip: a surface of its own at \`box\`'s anchor, as wide as its text. \`anchor\` gives its left edge and top from its measured size. */
function Pill({ text, spec, tone, anchor, fixed, material }: { text: string; spec: PillSpec; tone: SpatialTone; anchor: (size: { width: number; height: number }) => { x: number; y: number }; /** A pill of a size the rule gives (the minus mark is 16px round). */ fixed?: { width: number; height: number }; material?: GoozzSpatialMaterial }) {
  const { tokens, px } = useGoozzSpatialTheme(material);
  const frame = useSpatialFrame();
  const measure = useSpatialMeasure();
  const style: SpatialTextStyle = { size: spec.rem * REM, weight: spec.weight, lineHeight: spec.lineHeight };
  const block = measure(text, style);
  const size = fixed ?? pillSize(block, spec);
  const at = anchor(size);
  if (!frame) return null;
  const box: SpatialBox = { ...at, ...size };
  return (
    <SpatialSurface size={[size.width * px(1), size.height * px(1)]} tone={tone} material={material} finish="plain" relief="flat" border={spec.border} band={0} radius={tokens.radius.full} animate={false} position={frame.place(box, 2)}>
      <SpatialText variant={style} box={{ x: 0, y: 0, width: size.width, height: size.height }} align="center">
        {text}
      </SpatialText>
    </SpatialSurface>
  );
}

export type BuffFaceProps = {
  /** The chip's diameter: --buff. */
  side: number;
  kind: BuffKind;
  /** How far round the ring's arc goes, 0 to 1. */
  fraction: number;
  permanent: boolean;
  icon?: React.ReactNode;
  /** The first letter of the name, shown where there is no icon. */
  letter: string;
  stacks?: number;
  time?: string;
  /** The "+3" chip: its words stand in the middle in place of an icon, on the sunken face, with no ring. */
  chip?: string;
  phase?: "rest" | "hovered" | "pressed";
  focused?: boolean;
  handlers?: SpatialSurfaceHandlers;
  material?: GoozzSpatialMaterial;
};

/** The chip: a round block on its 3px drop, which rises when hovered and sinks when pressed (the rule's :hover and :active). */
export function BuffFace({ side, kind, fraction, permanent, icon, letter, stacks, time, chip, phase = "rest", focused = false, handlers, material }: BuffFaceProps) {
  const { tokens, px, colors, read } = useGoozzSpatialTheme(material);
  const glass = colors.isGlass;
  const border = tokens.border.thin;
  const r = BUFF_RULE;
  const debuff = kind === "debuff";
  const paint = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      if (chip !== undefined) return;
      const read1 = (words: string) => {
        const colour = cssColorText(words, read);
        if (!colour) throw new Error(\`Goozz Spatial: "\${words}" cannot be read as a colour of a buff\`);
        return colour;
      };
      if (debuff) {
        ctx.fillStyle = read1(r.debuffFace);
        ctx.beginPath();
        ctx.arc((side / 2) * k, (side / 2) * k, (side / 2 - border) * k, 0, 2 * Math.PI);
        ctx.fill();
      }
      ctx.save();
      ctx.translate(border * k, border * k);
      paintRing(ctx, k, {
        side: side - 2 * border,
        ...BUFF_RING,
        dash: permanent ? BUFF_RING.permanentDash : undefined,
        fraction,
        track: read1(r.trackWords),
        arc: read1(\`var(--gz-\${BUFF_TONE[kind]})\`),
      });
      ctx.restore();
    },
    [chip, debuff, side, border, permanent, fraction, kind, read, r.debuffFace, r.trackWords],
  );
  const drop = phase === "pressed" ? r.dropPress : phase === "hovered" ? r.dropHover : r.drop;
  const centre = { x: side / 2, y: side / 2 };
  const letterStyle: SpatialTextStyle = { size: side * r.letterShare, weight: r.letterWeight, lineHeight: 1 };
  const chipStyle: SpatialTextStyle = { size: r.chipRem * REM, weight: r.chipWeight, lineHeight: 1.2 };
  return (
    <SpatialSurface
      size={[side * px(1), side * px(1)]}
      shape="circle"
      tone={chip !== undefined ? "sunken" : "surface"}
      material={material}
      finish="plain"
      relief={glass ? "flat" : "raised"}
      depth={Math.max(tokens.depth.press, drop)}
      wall={colors.outline}
      band={0}
      border={glass ? 0 : border}
      animate={false}
      focus={focused}
      paint={paint}
      handlers={handlers}
      hitPadding={0}
    >
      {chip !== undefined ? (
        <SpatialText variant={chipStyle} box={{ x: 0, y: 0, width: side, height: side }} align="center">
          {chip}
        </SpatialText>
      ) : typeof icon === "string" ? (
        <SpatialImage src={icon} fit="contain" size={{ width: side * r.iconShare, height: side * r.iconShare }} />
      ) : icon != null ? (
        <SpatialIcon icon={icon} size={side * r.iconShare} at={centre} lift={1} material={material} />
      ) : (
        <SpatialText variant={letterStyle} box={{ x: 0, y: 0, width: side, height: side }} align="center">
          {letter}
        </SpatialText>
      )}
      {debuff && chip === undefined && (
        <Pill text="−" spec={{ minEm: 0, padX: 0, border: r.mark.border, rem: r.mark.rem, weight: r.mark.weight, lineHeight: 1 }} fixed={{ width: r.mark.size, height: r.mark.size }} tone="danger" material={material} anchor={() => ({ x: border - r.mark.left, y: border - r.mark.top })} />
      )}
      {stacks != null && stacks > 1 && chip === undefined && (
        <Pill text={\`×\${stacks}\`} spec={r.stacks} tone="reward" material={material} anchor={(s) => ({ x: side - border + r.stacks.right - s.width, y: border - r.stacks.top })} />
      )}
      {time !== undefined && chip === undefined && <Pill text={time} spec={r.time} tone="surface" material={material} anchor={(s) => ({ x: (side - s.width) / 2, y: side - border + r.time.bottom - s.height })} />}
    </SpatialSurface>
  );
}
`;export{e as default};