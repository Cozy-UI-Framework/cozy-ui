var e=`// The kit's perk picker with real depth (.gz-perks in components.css, its Liquid Glass half in glass.css, drawn in
// 2D by src/components/ui/perk-picker.tsx): a title and a line under it, a row of perk cards (a column when the board
// is narrow), each card a face with its rarity's edge and its lines, and a foot of Skip, Reroll and Take it. The
// arithmetic and the rule's numbers are in perk-picker-state.ts. On the DOM mirror the cards are one radiogroup (its
// name is the group's), each card a radio: the arrow keys choose the next card (the mirror clicks it), Enter on the
// chosen card confirms it. The buttons are SpatialButtons, so they are controls on the mirror too.
import * as React from "react";
import { BUTTON } from "../button-state";
import { cssColorText, withVars } from "../css";
import { SpatialCast } from "../cast";
import { centredFrame } from "../frame";
import { SpatialIcon } from "../icon";
import { useSpatialControl, useSpatialGroup } from "../input";
import { rarityColour } from "../item-info-state";
import type { GoozzSpatialMaterial } from "../material";
import { drawRoundedRect } from "../paint";
import {
  PERK_PICKER,
  PERK_PICKER_LABELS,
  cardLabel,
  cardLift,
  cardLines,
  cardsInRow,
  layoutPerkCard,
  pressOutcome,
  revealKey,
  rowCardWidth,
  rowColumns,
  rowsOf,
  type PerkBase,
  type PerkCardLayout,
  type PerkPickerLabels,
  type PerkLine,
} from "../perk-picker-state";
import { SpatialSurface, SpatialSurfaceFrameContext, useSpatialFrame, useSpatialPlacement, type SpatialBox } from "../surface";
import { SpatialText, useSpatialMeasure } from "../text";
import { useGoozzSpatialTheme } from "../theme";
import { SpatialButton } from "./spatial-button";

/** One perk offered: the strings the 2D Perk carries, and the icon as one <svg>. */
export type SpatialPerk<T = unknown> = PerkBase & {
  /** One <svg> (a lucide icon, a piece of the app's art). */
  icon?: React.ReactNode;
  description?: string;
  tags?: string[];
  stats?: { label: string; value: string }[];
  /** Your own object; passed back in every callback. */
  data?: T;
};

/** What \`renderPerk\` is told about a card. */
export type SpatialPerkState = { selected: boolean; locked: boolean; index: number };

export type SpatialPerkRarity = { label: string; color: string };

export type SpatialPerkPickerProps<T = unknown> = {
  /** Stable id for SpatialA11yMirror: automatic when omitted. */
  id?: string;
  /** The accessible name of the group of cards. Default: the title. */
  label?: string;
  /** The offers. A new array with different ids replays the reveal (use it after a reroll). */
  perks: SpatialPerk<T>[];
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (id: string | null, perk: SpatialPerk<T> | null) => void;
  /** Confirms the chosen perk: the Take it button, a double press, or Enter on the chosen card. Setting it shows the button. */
  onConfirm?: (perk: SpatialPerk<T>) => void;
  confirmLabel?: string;
  title?: string;
  subtitle?: string;
  /** Rerolls left: shows "Reroll (2)", disabled at 0. */
  rerolls?: number;
  onReroll?: () => void;
  onSkip?: () => void;
  skipLabel?: string;
  /** "cards" forces a row, "list" a column. Default: a row when the board is wide enough. */
  variant?: "cards" | "list";
  /** What each rarity is called and what colour its edge is. */
  rarities?: Record<string, SpatialPerkRarity>;
  /** Replaces the inside of a card: drawn on the card's own face, with its frame. */
  renderPerk?: (perk: SpatialPerk<T>, state: SpatialPerkState) => React.ReactNode;
  labels?: Partial<PerkPickerLabels>;
  material?: GoozzSpatialMaterial;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /**
   * Where the picker stands in the frame around it (useSpatialFrame), in design px, and how wide it is there. Without
   * a box it is \`width\` design px wide, 560 by default: the width at which the rule lays its cards in a row.
   */
  box?: SpatialBox;
  /** How far the picker stands off the face it is on, in design px, when \`box\` places it. */
  lift?: number;
  /** Width in design px when no box places it. Default 560. */
  width?: number;
};

/** The edge of an unlocked card: color-mix of --edge (the rarity) and the outline, as the rule writes it. */
const RARITY_EDGE = "color-mix(in srgb, var(--rarity, var(--gz-outline-soft)) 80%, var(--gz-outline))";

type CardPlace = { perk: SpatialPerk<unknown>; index: number; box: SpatialBox; layout: PerkCardLayout; lines: PerkLine[] };

type PerkCardProps = CardPlace & {
  id: string;
  /** The card's accessible name (its aria label); the press is found by it, as a control's own label. */
  label: string;
  labels: PerkPickerLabels;
  rarities?: Record<string, SpatialPerkRarity>;
  inRow: boolean;
  groupId: string;
  selected: boolean;
  material?: GoozzSpatialMaterial;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- the card does not know the app's own data type
  renderPerk?: (perk: SpatialPerk<any>, state: SpatialPerkState) => React.ReactNode;
  onPick: (perk: SpatialPerk<unknown>) => void;
};

/** One perk card: a radio of the radiogroup on the mirror, its face with the rarity's edge, its lines and its icon. */
function PerkCard({ id, label, perk, index, box, layout, lines, rarities, inRow, groupId, selected, material, renderPerk, onPick }: PerkCardProps) {
  const { tokens, px, colors, read } = useGoozzSpatialTheme(material);
  const locked = !!perk.locked;
  const { state, pointerHandlers } = useSpatialControl({
    id,
    label,
    role: "radio",
    checked: selected,
    group: groupId,
    disabled: locked,
    onPress: () => onPick(perk),
  });
  const each = px(1);
  const placed = useSpatialPlacement(box, 0, [0, 0, 0], each);
  // The rule's travel: the chosen card 6px up, a hovered one 3px, a pressed one 2px down.
  const rise = cardLift({ selected, hovered: state.phase === "hovered", pressed: state.phase === "pressed", locked });
  const at: [number, number, number] = [placed.at[0], placed.at[1] + rise * each, placed.at[2]];
  const { width, height } = { width: box.width, height: layout.height };
  const colour = rarityColour(perk.rarity, rarities);
  const reads = withVars(read, { "--rarity": colour ?? "var(--gz-outline-soft)" });
  const edge = cssColorText(RARITY_EDGE, reads);
  const reward = cssColorText("var(--gz-reward)", read);
  const face = React.useMemo(() => centredFrame(width, height, each), [width, height, each]);

  // The edge of an unlocked card, drawn over its face in the rarity's colour (the 2D border).
  const paint = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      if (!edge || locked) return;
      const line = tokens.border.thick;
      ctx.lineWidth = line * k;
      ctx.strokeStyle = edge;
      drawRoundedRect(ctx, (line / 2) * k, (line / 2) * k, (width - line) * k, (height - line) * k, (tokens.radius.lg - line / 2) * k);
      ctx.stroke();
    },
    [edge, locked, tokens.border.thick, tokens.radius.lg, width, height],
  );

  if (!useSpatialFrame()) return null;
  return (
    <group position={at} name={id} userData={{ spatialLabel: label }}>
      {selected && reward && (
        // .gz-perks__card[data-selected]: the 4px ring of --gz-reward round the card.
        <SpatialCast size={[px(width), px(height)]} radius={tokens.radius.lg} shadow={\`0 0 0 \${PERK_PICKER.selectedRing}px \${reward}\`} />
      )}
      <SpatialSurface
        size={[px(width), px(height)]}
        tone={locked ? "sunken" : "surface"}
        material={material}
        state={locked ? "disabled" : state.phase === "pressed" ? "pressed" : state.phase === "hovered" ? "hover" : "rest"}
        finish="card"
        relief={locked ? "flat" : "raised"}
        depth={locked ? 0 : 4}
        wall={colors.outline}
        border={tokens.border.thick}
        radius={tokens.radius.lg}
        band={0}
        animate={false}
        focus={state.focused}
        handlers={pointerHandlers}
        paint={paint}
      >
        <SpatialSurfaceFrameContext.Provider value={face}>
          {renderPerk ? (
            renderPerk(perk, { selected, locked, index })
          ) : (
            <>
              {layout.icon && perk.icon != null && (
                <group position={face.place(layout.icon, 2)}>
                  <SpatialIcon icon={perk.icon} size={layout.icon.width - 2 * PERK_PICKER.iconPad} />
                </group>
              )}
              {lines.map((line, i) => (
                <SpatialText key={i} variant={line.variant} tone={line.tone} align={inRow ? "center" : "left"} maxWidth={layout.lines[i].width} box={layout.lines[i]} lift={1}>
                  {line.text}
                </SpatialText>
              ))}
            </>
          )}
        </SpatialSurfaceFrameContext.Provider>
      </SpatialSurface>
    </group>
  );
}

/**
 * 3D perk picker: the 2D perk picker, drawn in depth. A radiogroup of perk cards with their rarity edges and the
 * chosen one raised under a reward ring, and the Skip, Reroll and Take it buttons under them.
 */
function SpatialPerkPicker<T = unknown>({
  id,
  label,
  perks,
  value,
  defaultValue = null,
  onValueChange,
  onConfirm,
  confirmLabel,
  title,
  subtitle,
  rerolls,
  onReroll,
  onSkip,
  skipLabel,
  variant,
  rarities,
  renderPerk,
  labels: labelsProp,
  material,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  box,
  lift = 0,
  width: widthProp,
}: SpatialPerkPickerProps<T>) {
  const groupId = id ?? \`spatial-perk-picker-\${React.useId()}\`;
  const { px } = useGoozzSpatialTheme(material);
  const measure = useSpatialMeasure();
  const labels: PerkPickerLabels = { ...PERK_PICKER_LABELS, ...labelsProp };
  const [innerValue, setInner] = React.useState<string | null>(defaultValue);
  const controlled = value !== undefined;
  const selectedId = controlled ? value : innerValue;
  const headline = title ?? labels.title;
  const groupLabel = label ?? headline;

  // A new offer set drops a choice that is no longer on the table (the 2D revealKey effect).
  React.useEffect(() => {
    if (!controlled && innerValue != null && !perks.some((p) => p.id === innerValue)) setInner(null);
  }, [revealKey(perks)]); // eslint-disable-line react-hooks/exhaustive-deps

  // The cards are one radiogroup on the mirror: one tab stop, the arrow keys inside it.
  useSpatialGroup(groupId, groupLabel, "radiogroup");

  const selected = perks.find((p) => p.id === selectedId) ?? null;
  const choose = (perk: SpatialPerk<T>) => {
    if (!controlled) setInner(perk.id);
    onValueChange?.(perk.id, perk);
  };
  const confirm = (perk: SpatialPerk<T> | null) => {
    if (perk && !perk.locked) onConfirm?.(perk);
  };
  const pick = (perk: SpatialPerk<unknown>) => {
    const outcome = pressOutcome(perk, selectedId);
    if (outcome === "select") choose(perk as SpatialPerk<T>);
    else if (outcome === "confirm") confirm(perk as SpatialPerk<T>);
  };

  // ----- layout, in design px of the picker's own board (y down, from its top-left corner) -----
  const boardWidth = box ? box.width : (widthProp ?? PERK_PICKER.wideWidth);
  const inRow = cardsInRow(variant, boardWidth);
  const columns = rowColumns(perks.length, boardWidth);
  const cardW = rowCardWidth(columns, boardWidth, inRow);
  const bodyW = inRow ? cardW - 2 * PERK_PICKER.cardPadX : cardW - 2 * PERK_PICKER.cardPadX - (PERK_PICKER.iconSize + PERK_PICKER.cardGap);
  const cards = perks.map((perk, index) => {
    const lines = cardLines(perk, labels, rarities);
    const heights = lines.map((line) => measure(line.text, line.variant, Math.max(0, bodyW)).height);
    return { perk: perk as SpatialPerk<unknown>, index, lines, layout: layoutPerkCard(cardW, heights, perk.icon != null, inRow) };
  });
  const rows = rowsOf(cards, columns);
  const rowGap = inRow ? PERK_PICKER.wideCardsGap : PERK_PICKER.cardsGap;
  const rowHeights = rows.map((row) => Math.max(...row.map((c) => c.layout.height)));

  const titleBlock = measure(headline, "heading", boardWidth);
  const subBlock = subtitle != null ? measure(subtitle, "small", boardWidth) : null;
  const showReroll = onReroll != null || rerolls != null;
  const showFoot = showReroll || onSkip != null || onConfirm != null;
  const footItems: { key: "skip" | "reroll" | "confirm"; text: string; width: number }[] = [];
  if (onSkip) footItems.push({ key: "skip", text: skipLabel ?? labels.skip, width: 0 });
  if (showReroll) footItems.push({ key: "reroll", text: rerolls != null ? \`\${labels.reroll} (\${rerolls})\` : labels.reroll, width: 0 });
  if (onConfirm) footItems.push({ key: "confirm", text: confirmLabel ?? labels.confirm, width: 0 });
  for (const item of footItems) item.width = Math.max(BUTTON.minWidth, measure(item.text, "label").width + 2 * BUTTON.padX.md);
  const footW = footItems.reduce((sum, item) => sum + item.width, 0) + PERK_PICKER.footGap * Math.max(0, footItems.length - 1);
  const footH = BUTTON.minHeight.md;

  // Stacked as the rule's grid stacks them: the head, the cards (a padded block of rows), the foot, each 16px apart.
  let y = titleBlock.height + (subBlock ? PERK_PICKER.headGap + subBlock.height : 0);
  const titleAt: SpatialBox = { x: 0, y: 0, width: boardWidth, height: titleBlock.height };
  const subAt: SpatialBox | null = subBlock ? { x: 0, y: titleBlock.height + PERK_PICKER.headGap, width: boardWidth, height: subBlock.height } : null;
  const cardPlaces: CardPlace[] = [];
  if (cards.length) {
    y += PERK_PICKER.gap;
    y += PERK_PICKER.cardsPadTop;
    rows.forEach((row, r) => {
      const rowW = row.length * cardW + PERK_PICKER.wideCardsGap * Math.max(0, row.length - 1);
      let x = inRow ? (boardWidth - rowW) / 2 : PERK_PICKER.cardsPadX;
      for (const card of row) {
        cardPlaces.push({ ...card, box: { x, y, width: cardW, height: rowHeights[r] } });
        x += cardW + (inRow ? PERK_PICKER.wideCardsGap : 0);
      }
      y += rowHeights[r] + (r < rows.length - 1 ? rowGap : 0);
    });
    y += PERK_PICKER.cardsPadBottom;
  }
  const footAt: SpatialBox[] = [];
  if (showFoot) {
    y += PERK_PICKER.gap;
    let x = (boardWidth - footW) / 2;
    for (const item of footItems) {
      footAt.push({ x, y, width: item.width, height: footH });
      x += item.width + PERK_PICKER.footGap;
    }
    y += footH;
  }
  const boardHeight = box ? box.height : y;

  // The picker's own board: its boxes are measured from its top-left corner, and it stands at its centre.
  const board = React.useMemo(() => centredFrame(boardWidth, boardHeight, px(1)), [boardWidth, boardHeight, px]);
  const placed = useSpatialPlacement(box, lift, position, px(1));

  return (
    <group position={placed.at} rotation={rotation} scale={scale} name={groupId} userData={{ spatialLabel: groupLabel }}>
      <SpatialSurfaceFrameContext.Provider value={board}>
        <SpatialText variant="heading" align="center" box={titleAt}>
          {headline}
        </SpatialText>
        {subAt && subtitle != null && (
          <SpatialText variant="small" tone="muted" align="center" maxWidth={boardWidth} box={subAt}>
            {subtitle}
          </SpatialText>
        )}
        {cardPlaces.map((card) => (
          <PerkCard
            key={card.perk.id}
            {...card}
            id={\`\${groupId}-\${card.perk.id}\`}
            label={cardLabel(card.perk, labels)}
            labels={labels}
            rarities={rarities}
            inRow={inRow}
            groupId={groupId}
            selected={card.perk.id === selectedId && !card.perk.locked}
            material={material}
            renderPerk={renderPerk}
            onPick={pick}
          />
        ))}
        {footItems.map((item, i) => {
          const at = footAt[i];
          if (item.key === "skip") return <SpatialButton key="skip" id={\`\${groupId}-skip\`} label={item.text} variant="outline" box={at} material={material} onPress={() => onSkip?.()} />;
          if (item.key === "reroll") return <SpatialButton key="reroll" id={\`\${groupId}-reroll\`} label={item.text} variant="secondary" box={at} material={material} disabled={rerolls != null && rerolls <= 0} onPress={() => onReroll?.()} />;
          return <SpatialButton key="confirm" id={\`\${groupId}-confirm\`} label={item.text} variant="reward" box={at} material={material} disabled={!selected || !!selected.locked} onPress={() => confirm(selected as SpatialPerk<T> | null)} />;
        })}
      </SpatialSurfaceFrameContext.Provider>
    </group>
  );
}

export { SpatialPerkPicker };
`;export{e as default};