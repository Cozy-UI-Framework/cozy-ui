# Spatial Perk Picker

The 2D perk picker drawn in depth: a title, a row of perk cards (a column when the board is narrow) with their rarity edges, level lines and bodies, and a foot of Skip, Reroll and Take it. A card is chosen by a press and raised under a reward ring; a press on the chosen card, or Enter on it, confirms it. On the DOM mirror the cards are one radiogroup of radios, and the arrow keys choose the next card.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/spatial-perk-picker/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/spatial-perk-picker`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialPerkPicker } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0, 0.5, 1.6], fov: 38 }}>
    <SpatialPerkPicker
      perks={offers}
      value={chosen}
      onValueChange={(id) => setChosen(id)}
      onConfirm={(perk) => take(perk)}
      rerolls={rerolls}
      onReroll={reroll}
      onSkip={skip}
    />
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| perks | `SpatialPerk<T>[]` | `required` | The offers: id, name, label, icon (one svg), description, rarity, tags, level, maxLevel, stats, locked and your own data. A new array with different ids replays the reveal (use it after a reroll). |
| value / defaultValue | `string \| null` | `null` | The chosen perk's id: controlled with value, or initially chosen with defaultValue. |
| onValueChange | `(id, perk) => void` | – | Called when the choice changes, with the id (null when it is cleared). |
| onConfirm | `(perk) => void` | – | Confirms the chosen perk: the Take it button, a second press of the chosen card (a double press chooses and confirms), or Enter on it. Setting it shows the button. |
| confirmLabel | `string` | `"Take it"` | The Take it button's text. |
| title | `string` | `"Pick a perk"` | The heading. It names the group of cards when no label is given. |
| subtitle | `string` | – | A line under the heading. |
| rerolls | `number` | – | Rerolls left: shows "Reroll (2)", and the button is disabled at 0. |
| onReroll | `() => void` | – | Called by the Reroll button. The game should pass a new perks array. Setting it shows the button. |
| onSkip | `() => void` | – | Called by the Skip button (take coins instead, for example). Setting it shows the button. |
| skipLabel | `string` | `"Skip"` | The Skip button's text, e.g. "Skip, +50 coins". |
| variant | `"cards" \| "list"` | `by width` | cards forces a row of tall cards, list a column. By default a row when the board is at least 560px wide. |
| rarities | `Record<string, { label, color }>` | – | What each rarity is called and the colour of its card edge. |
| renderPerk | `(perk, state) => ReactNode` | – | Replaces the inside of a card: drawn on the card's own face, with its frame. The frame, the selection and the keyboard stay. |
| labels | `Partial<PerkPickerLabels>` | `English` | Overrides the built-in text: title, new, upgrade, max, confirm, reroll, skip, chosen, locked, empty. |
| label | `string` | `the title` | The accessible name of the group of cards on the mirror. |
| material | `"plastic" \| "glass"` | `inherits data-material` | Tactile plastic, or Liquid Glass: the rule's glass cards. |
| position / rotation / scale | `[number, number, number] / number` | `[0, 0, 0] / 1` | 3D transform in scene units (meters). |
| box | `SpatialBox` | – | Where the picker stands in the frame around it, in design px. Its width is the box's. |
| width | `number` | `560` | Width in design px when no box places it: the width at which the rule lays its cards in a row. |
| lift | `number` | `0` | How far the picker stands off the face it is on, in design px, when `box` places it. |
| id | `string` | `auto` | Stable id for SpatialA11yMirror. |

Carried from `.gz-perks`: the head and its gap, the padded row of cards with its 12px gap (16px in the wide row), the card's padding, its minimum height, its 4px rule and 3px border edge, its rarity edge, the 4px reward ring of the chosen card, its travel (6px up when chosen, 3px up when hovered, 2px down when pressed), the foot's 10px gap and the three buttons. Every number is held to the stylesheet by tests/spatial-perk-picker.test.mjs.

The rarity badge chip is carried as the first line of a card's text ("Rare · New"), not as a chip; the level line sits in that line. The stats and tags are lines of text, in the order the 2D card lists them.

A press chooses an unchosen card. A press on the chosen card confirms it, so a double press chooses and confirms as a double click does in 2D; Enter on the chosen card confirms it. The 2D click on the chosen card does nothing: that is the one departure, and it is how the keyboard confirms without a second key.

The 2D foot reorders its buttons in a narrow container (Take it first); the 3D foot keeps one order: Skip, Reroll, Take it.

Not carried yet: the 2D reveal's stagger and pop (`gz-perk-pop`) are not played; the cards are set in place. A card's icon is one svg as the 2D card takes it; an image URL is not drawn. The wide row's four-card wrap (two by two between 560 and 720px) is computed, not measured by a container query.

Not a `SpatialList` in a `SpatialScroller`: the picker is the few perks offered at one choice (a fixed set of three cards in the 2D demo), laid in rows of the rule's width and never scrolled. A choice of a handful of perks is a fixed set, not a list.

### Example

```tsx
import * as React from "react";
import { Gem, Hoe, Lantern } from "@/docs/art/game";
import { SpatialPerkPicker, type SpatialPerk } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { fitStage } from "@/docs/spatial/stage-fit";

/** The board's width and its height, in design px: a row of three cards and the foot, as the rule stacks them. */
const WIDTH = 560;
const HEIGHT = 420;
const CAMERA = { distance: 1.5, height: 0.55 };
const STAND: [number, number, number] = [0, CAMERA.height, 0.01];
const FRAME = fitStage(WIDTH, HEIGHT, { centre: STAND, distance: CAMERA.distance });

const RARITIES = {
  common: { label: "Common", color: "var(--gz-rarity-common)" },
  uncommon: { label: "Uncommon", color: "var(--gz-rarity-uncommon)" },
  rare: { label: "Rare", color: "var(--gz-rarity-rare)" },
  epic: { label: "Epic", color: "var(--gz-rarity-epic)" },
  legendary: { label: "Legendary", color: "var(--gz-rarity-legendary)" },
};

const OFFERS: SpatialPerk<null>[] = [
  { id: "ring", name: "Fire Ring", rarity: "rare", icon: <Lantern />, description: "Ten per cent more damage to the cold.", level: 0, maxLevel: 3, stats: [{ label: "Damage", value: "+10%" }], tags: ["Combat"] },
  { id: "heart", name: "Iron Heart", rarity: "epic", icon: <Hoe />, description: "Hearts hold one more hit.", level: 2, maxLevel: 3, stats: [{ label: "Hearts", value: "+1" }] },
  { id: "dust", name: "Star Dust", rarity: "legendary", icon: <Gem />, description: "Every harvest drops a little more.", locked: "Needs level 5" },
];

/** Offers that replace the first set after a reroll: same perks, new ids, so the reveal plays again. */
function rerolled(round: number): SpatialPerk<null>[] {
  return [...OFFERS].reverse().map((perk) => ({ ...perk, id: `${perk.id}-${round}` }));
}

export default function SpatialPerkPickerDemo() {
  const [offers, setOffers] = React.useState(OFFERS);
  const [value, setValue] = React.useState<string | null>(null);
  const [rerolls, setRerolls] = React.useState(2);
  const [round, setRound] = React.useState(0);
  const [status, setStatus] = React.useState("Nothing chosen yet. Choose a perk.");

  return (
    <SpatialDemoFrame status={status} camera={FRAME.camera} target={FRAME.target} orbit={FRAME.orbit}>
      <GoozzConsole />
      <SpatialPerkPicker
        id="demo-perks"
        title="Pick a perk"
        subtitle="Level up: one perk for this season."
        perks={offers}
        rarities={RARITIES}
        value={value}
        rerolls={rerolls}
        onValueChange={(id, perk) => {
          setValue(id);
          setStatus(`Chosen: ${perk?.name ?? "none"}.`);
        }}
        onConfirm={(perk) => setStatus(`Confirmed: ${perk.name}.`)}
        onReroll={() => {
          const next = round + 1;
          setRound(next);
          setRerolls((left) => left - 1);
          setOffers(rerolled(next));
          setValue(null);
          setStatus(`Rerolled: ${rerolls - 1} left.`);
        }}
        onSkip={() => setStatus("Skipped: coins instead.")}
        skipLabel="Skip, +50 coins"
        position={FRAME.position}
        scale={FRAME.scale}
      />
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-perk-picker.tsx)

```tsx
// The kit's perk picker with real depth (.gz-perks in components.css, its Liquid Glass half in glass.css, drawn in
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

/** What `renderPerk` is told about a card. */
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
   * a box it is `width` design px wide, 560 by default: the width at which the rule lays its cards in a row.
   */
  box?: SpatialBox;
  /** How far the picker stands off the face it is on, in design px, when `box` places it. */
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
        <SpatialCast size={[px(width), px(height)]} radius={tokens.radius.lg} shadow={`0 0 0 ${PERK_PICKER.selectedRing}px ${reward}`} />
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
  const groupId = id ?? `spatial-perk-picker-${React.useId()}`;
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
  if (showReroll) footItems.push({ key: "reroll", text: rerolls != null ? `${labels.reroll} (${rerolls})` : labels.reroll, width: 0 });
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
            id={`${groupId}-${card.perk.id}`}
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
          if (item.key === "skip") return <SpatialButton key="skip" id={`${groupId}-skip`} label={item.text} variant="outline" box={at} material={material} onPress={() => onSkip?.()} />;
          if (item.key === "reroll") return <SpatialButton key="reroll" id={`${groupId}-reroll`} label={item.text} variant="secondary" box={at} material={material} disabled={rerolls != null && rerolls <= 0} onPress={() => onReroll?.()} />;
          return <SpatialButton key="confirm" id={`${groupId}-confirm`} label={item.text} variant="reward" box={at} material={material} disabled={!selected || !!selected.locked} onPress={() => confirm(selected as SpatialPerk<T> | null)} />;
        })}
      </SpatialSurfaceFrameContext.Provider>
    </group>
  );
}

export { SpatialPerkPicker };
```

npm: `import { SpatialPerkPicker } from "@0xtrou/goozz-ui/spatial"` (after `npm install @0xtrou/goozz-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).

Types: `import type { SpatialPerk, SpatialPerkState, SpatialPerkRarity } from "@0xtrou/goozz-ui/spatial"`
