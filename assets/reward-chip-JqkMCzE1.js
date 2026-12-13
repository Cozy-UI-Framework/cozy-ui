var e=`// The kit's reward chip with real depth (.gz-rwd in components.css, drawn in 2D by RewardChip in src/components/ui/reward-core.tsx):
// one reward, a currency amount or an item, with its icon. "inline" shows the icon, then the amount and the name; "stack"
// shows the icon over a short amount ("+12.5K", "×3"). The face is the rule's sunken pill with its 2px outline; under
// Liquid Glass the outline goes and the surface paints the glass tint. It is a piece of a board, not a board: it stands
// where \`at\` says on the face it is on (its left edge, its vertical centre), and \`useRewardChipSize\` tells a board how
// much room it takes so the board can lay out round it. It is an image on the mirror, named by its reward, as the 2D chip is.
import * as React from "react";
import { cssColor, cssColorString } from "./css";
import { SpatialIcon } from "./icon";
import { SpatialImage } from "./image";
import { SpatialPaint } from "./paint-plane";
import { useSpatialNote } from "./input";
import { RWD_RULE, isCurrencyReward, isItemReward, rewardChipSize, rewardIconBox, rewardLabel, rewardParts, type Reward, type RewardChipLayout } from "./reward-state";
import { SpatialSurface, useSpatialFrame } from "./surface";
import { SpatialText, useSpatialMeasure } from "./text";
import type { SpatialTextStyle } from "./text-style";
import { useGoozzSpatialTheme } from "./theme";
import type { GoozzSpatialMaterial } from "./material";

/** A currency as a chip reads it: its label, its icon (a node or an image URL) and its colour. The 2D \`Currency\` fits. */
export type RewardChipCurrency = { label: string; icon?: unknown; color?: string };

export type SpatialRewardChipProps = {
  reward: Reward;
  /** Currency definitions by id (label, icon, colour), as the 2D \`Currency\`. */
  currencies?: Record<string, RewardChipCurrency>;
  /** "inline": icon, then amount and name. "stack": icon above a short amount, for tiles. Default "inline". */
  layout?: RewardChipLayout;
  /** Where the chip stands on the face it is on, in design px: its left edge \`x\` and its vertical centre \`y\`. */
  at: { x: number; y: number };
  /** How far the chip stands off the face it is on, in design px. */
  lift?: number;
  material?: GoozzSpatialMaterial;
};

const chipStyle = (size: number, weight: number): SpatialTextStyle => ({ size, weight, lineHeight: RWD_RULE.lineHeight });

/** The strings a chip draws and their measured widths, in design px, under the material the chip is on. */
function useChipText(reward: Reward, currencies: Record<string, RewardChipCurrency>, layout: RewardChipLayout, material?: GoozzSpatialMaterial) {
  const theme = useGoozzSpatialTheme(material);
  const measure = useSpatialMeasure();
  const parts = rewardParts(reward, currencies);
  // Inline: the head is the amount (bold) of a currency, or the name of an item; the tail is " Name" of a currency
  // (the 2D space is part of its text), or " ×n" of a stack of an item (bold).
  const currency = isCurrencyReward(reward);
  const head = currency ? parts.amount : parts.name;
  const headWeight = currency ? 800 : 700;
  const tail = currency ? \` \${parts.name}\` : isItemReward(reward) && parts.count ? \` \${parts.count}\` : "";
  const tailWeight = currency ? 700 : 800;
  const headW = measure(head, chipStyle(RWD_RULE.fontPx, headWeight)).width;
  const tailW = tail ? measure(tail, chipStyle(RWD_RULE.fontPx, tailWeight)).width : 0;
  const shortW = layout === "stack" && parts.short ? measure(parts.short, chipStyle(RWD_RULE.stackFontPx, 700)).width : 0;
  const box = rewardChipSize(layout, parts, { amountWidth: headW, nameWidth: tailW, shortWidth: shortW });
  return { theme, parts, head, headWeight, tail, tailWeight, headW, tailW, shortW, box };
}

/** How wide and tall a reward chip is for these props: what a board needs to lay out round it. */
export function useRewardChipSize(reward: Reward, currencies: Record<string, RewardChipCurrency> = {}, layout: RewardChipLayout = "inline", material?: GoozzSpatialMaterial) {
  const { box } = useChipText(reward, currencies, layout, material);
  return { width: box.width, height: box.height };
}

/** The chip's content on its face: the icon (or the letter's disc), then the text. Its placements are the surface's own. */
function ChipContent({ text, layout, reward, currencies, material }: { text: ReturnType<typeof useChipText>; layout: RewardChipLayout; reward: Reward; currencies: Record<string, RewardChipCurrency>; material?: GoozzSpatialMaterial }) {
  const frame = useSpatialFrame();
  const { theme, parts, box } = text;
  const iconBox = rewardIconBox(layout, box);
  const iconNode = parts.icon;
  const curColor = isCurrencyReward(reward) ? currencies[reward.currency]?.color : undefined;
  // The letter's disc is the currency's colour, or the surface top: the rule's var(--cur, var(--gz-surface-top)).
  const discColour = React.useMemo(() => {
    const c = cssColor(curColor ?? "var(--gz-surface-top)", theme.read);
    return c ? cssColorString(c) : null;
  }, [curColor, theme.read]);
  const disc = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      if (!discColour) return;
      const r = (iconBox.size / 2) * k;
      ctx.fillStyle = discColour;
      ctx.beginPath();
      ctx.arc(r, r, r, 0, Math.PI * 2);
      ctx.fill();
    },
    [discColour, iconBox.size],
  );
  if (!frame) return null;
  const iconRect = { x: iconBox.x, y: iconBox.y, width: iconBox.size, height: iconBox.size };
  const iconCentre = { x: iconBox.x + iconBox.size / 2, y: iconBox.y + iconBox.size / 2 };
  const headBox = layout === "stack" ? null : { x: iconBox.x + iconBox.size + RWD_RULE.gapPx, y: 0, width: text.headW, height: box.height };
  const tailBox = headBox && text.tail ? { x: headBox.x + text.headW, y: 0, width: text.tailW, height: box.height } : null;
  return (
    <>
      {iconNode != null && typeof iconNode === "string" && (
        <group position={frame.place(iconRect, 1)}>
          <SpatialImage src={iconNode} fit="contain" size={{ width: iconBox.size, height: iconBox.size }} />
        </group>
      )}
      {iconNode != null && typeof iconNode !== "string" && <SpatialIcon icon={iconNode as React.ReactNode} size={iconBox.size} at={iconCentre} lift={1} material={material} />}
      {iconNode == null && (
        <>
          <group position={frame.place(iconRect, 0)}>
            <SpatialPaint size={{ width: iconBox.size, height: iconBox.size }} paint={disc} />
          </group>
          <SpatialText variant={chipStyle(RWD_RULE.letterPx, 800)} box={iconRect} lift={1}>
            {parts.letter}
          </SpatialText>
        </>
      )}
      {layout === "stack"
        ? parts.short && (
            <SpatialText variant={chipStyle(RWD_RULE.stackFontPx, 700)} box={{ x: (box.width - text.shortW) / 2, y: iconBox.size + RWD_RULE.stackGapPx, width: text.shortW, height: RWD_RULE.stackFontPx * RWD_RULE.lineHeight }} lift={1}>
              {parts.short}
            </SpatialText>
          )
        : (
            <>
              {headBox && (
                <SpatialText variant={chipStyle(RWD_RULE.fontPx, text.headWeight)} box={headBox} lift={1}>
                  {text.head}
                </SpatialText>
              )}
              {tailBox && (
                <SpatialText variant={chipStyle(RWD_RULE.fontPx, text.tailWeight)} box={tailBox} lift={1}>
                  {text.tail}
                </SpatialText>
              )}
            </>
          )}
    </>
  );
}

/** One reward with its icon, on the face it is on. */
function SpatialRewardChip({ reward, currencies = {}, layout = "inline", at, lift = 1, material }: SpatialRewardChipProps) {
  const frame = useSpatialFrame();
  const text = useChipText(reward, currencies, layout, material);
  const { theme, box } = text;
  const glass = theme.colors.isGlass;
  const id = \`spatial-reward-chip-\${React.useId()}\`;
  useSpatialNote(id, "img", rewardLabel(reward, currencies));
  if (!frame) return null;
  // \`at\` is the left edge and the vertical centre; frame.place takes the centre of the box.
  const centre = frame.place({ x: at.x, y: at.y - box.height / 2, width: box.width, height: box.height }, lift);
  return (
    <group position={centre}>
      <SpatialSurface
        size={[theme.px(box.width), theme.px(box.height)]}
        tone="sunken"
        finish="plain"
        relief="flat"
        depth={0}
        border={glass ? 0 : RWD_RULE.borderPx}
        radius={theme.tokens.radius.full}
        band={0}
        animate={false}
        material={material}
      >
        <ChipContent text={text} layout={layout} reward={reward} currencies={currencies} material={material} />
      </SpatialSurface>
    </group>
  );
}

export { SpatialRewardChip };
`;export{e as default};