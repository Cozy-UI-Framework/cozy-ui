var e=`// The arithmetic of the kit's character sheet (.gz-character in components.css, its Liquid Glass half in
// glass.css, drawn in 2D by src/components/ui/character-info.tsx on game-core.tsx and item-info.tsx): the
// lengths its two variants and every block lay out with, the words its portrait, level chip, attribute tiles
// and equipment slots paint themselves with, and the layout of the whole board from the measures of its texts.
// The bars of the sheet are the kit's own progress bars (SpatialProgress, tone of .gz-statbar's --fill), the
// status chips are the kit's own badges (SpatialBadge), and the numbers their layout needs come from
// badge-state and progress-state, not from here. Dependency-free: pnpm test.
import { BUTTON, buttonWidth } from "./button-state";
import type { LayoutBox } from "./layout";
import { badgeSize, BADGE } from "./badge-state";

/** full (460px, everything) and compact (300px, portrait, name, title, xp and bars). */
export type CharacterVariant = "full" | "compact";

/** One bar of the sheet, its label and value text already read as strings. The tone is .gz-statbar's --fill. */
export type CharacterBarSpec = { id: string; label: string; value: number; max: number; tone?: CharacterBarTone; valueText?: string; icon?: boolean };

/** The tones .gz-statbar's --fill names that the kit's own progress bar fills with (spatialAccent). */
export type CharacterBarTone = "success" | "info" | "reward" | "primary" | "danger";

/** One status chip: the 2D component's CharacterStatus, its tone a badge variant. */
export type CharacterStatusSpec = { id: string; label: string; tone?: "default" | "primary" | "secondary" | "success" | "info" | "accent" | "destructive" };

/** One attribute tile: the 2D component's CharacterAttribute, its label and value already read as strings. */
export type CharacterAttributeSpec = { id: string; label: string; value: string; icon?: boolean; bonus?: number };

/** One equipment cell: the 2D component's EquipmentSlot as the sheet lays it out — a slot tile and its label. */
export type CharacterEquipSpec = { id: string; label: string };

/** What the board lays out, everything the 2D component reads off its Character already read as strings. */
export type CharacterSpec = {
  name: string;
  portrait: boolean;
  rarityLabel?: string;
  title?: string;
  level?: number;
  xp?: { value: number; max: number } | null;
  bars?: CharacterBarSpec[];
  status?: CharacterStatusSpec[];
  description?: string;
  attrs?: CharacterAttributeSpec[];
  equip?: CharacterEquipSpec[];
  /** The app's actions under the sheet (.gz-character__actions), each by the words of its button. */
  actions?: { label: string }[];
};

/** .gz-character and its two variants, as the rules lay them out (lengths in design px). */
export const CHARACTER = {
  full: { width: 460, padding: 16, gap: 12 },
  compact: { width: 300, padding: 12, gap: 8 },
  /** .gz-character__top: gap var(--gz-space-4) between the portrait and the id block. */
  topGap: 16,
  /** .gz-character__portrait: 96px (64px on compact), the art filling 84% of it. */
  portraitSide: 96,
  compactPortraitSide: 64,
  portraitFill: 0.84,
  /** .gz-character__level: the 32px chip standing right -10px bottom -10px, --gz-space-3 of side padding. */
  levelSide: 32,
  levelOffset: 10,
  levelPadX: 6,
  /** .gz-character__id: gap 6px between the name, the title line and the xp bar. */
  idGap: 6,
  /** .gz-character__name: font-size var(--gz-font-size-xl) on a line the rule fixes at 1.15. */
  nameLine: 1.15,
  /** .gz-character__title: gap 6px between the title and the rarity chip. */
  titleGap: 6,
  /** .gz-character__bars: gap var(--gz-space-2) between the bars. */
  barsGap: 8,
  /** .gz-statbar: gap 4px between the head and the track; __head: gap 6px, an 18px icon, the kit's sm type. */
  statbarGap: 4,
  statbarHeadGap: 6,
  statbarIconSide: 18,
  /** .gz-character__status: gap 6px between the chips. */
  statusGap: 6,
  /** .gz-character__attrs: repeat(auto-fill, minmax(118px, 1fr)), gap 6px; __attr: padding 6px 10px, gap 6px, a 16px icon. */
  attrsMin: 118,
  attrsGap: 6,
  attrPadX: 10,
  attrPadY: 6,
  attrGap: 6,
  attrIconSide: 16,
  /** .gz-character__bonus: margin-left 4px before it. */
  bonusMargin: 4,
  /** .gz-character__equip: repeat(auto-fill, minmax(calc(var(--slot) + 8px), 1fr)), gap var(--gz-space-2); __equip-slot: gap 4px. */
  equipGap: 8,
  equipSlotGap: 4,
  /** The equipment tile: --slot 56px as the 2D slotSize defaults to; __icon fills 72% of it. */
  slot: 56,
  /** .gz-character__actions: display flex, flex-wrap wrap, gap var(--gz-space-2). */
  actionsGap: 8,
  slotIconFill: 0.72,
  slotLockFill: 0.38,
  slotPlaceholderFill: 0.54,
  /** .gz-slot__qty: right 4px bottom 2px; __corner: left 3px top 3px, 16px tall, 4px of side padding; __meter: left 5px right 5px bottom 4px, 4px tall. */
  qtyRight: 4,
  qtyBottom: 2,
  cornerLeft: 3,
  cornerTop: 3,
  cornerSide: 16,
  cornerPadX: 4,
  meterInsetX: 5,
  meterBottom: 4,
  meterHeight: 4,
} as const;

/**
 * What .gz-character paints itself with in plastic, as the shared game board's rule writes it: the surface
 * fading from top through 40% to the bottom, the 3px light along the top edge, and the drop — the block's own
 * wall, the outline ring grown 3px round it, and the contact shadow the scene's directional light casts for
 * real (the rule's blur is the one shadow a raised block does not paint).
 */
export const CHARACTER_BOARD = {
  background: "linear-gradient(180deg, var(--gz-surface-top) 0%, var(--gz-surface) 40%, var(--gz-surface-bottom) 100%)",
  boxShadow:
    "inset 0 3px 0 color-mix(in srgb, var(--gz-surface-top) 80%, transparent), 0 var(--gz-depth-lift) 0 var(--gz-surface-wall), 0 var(--gz-depth-lift) 0 var(--gz-border-thick) var(--gz-outline), 0 calc(var(--gz-depth-lift) + 10px) 16px -6px var(--gz-contact)",
} as const;

/** What .gz-character paints itself with under Liquid Glass (glass.css): the glass board, rim and soft drops. */
export const CHARACTER_GLASS = {
  background: "var(--gz-glass-sheen), color-mix(in srgb, var(--gz-surface) var(--gz-glass-board), transparent)",
  boxShadow: "var(--gz-glass-rim), 0 18px 36px -16px rgb(0 0 0 / 0.3), 0 2px 6px rgb(0 0 0 / 0.06)",
} as const;

/** .gz-character__portrait: the rarity-tinted ring round the radial stage the art stands on. */
export const CHARACTER_PORTRAIT = {
  border: "color-mix(in srgb, var(--rarity, var(--gz-outline)) 70%, var(--gz-outline))",
  background: "radial-gradient(circle at 50% 35%, var(--gz-surface-top), var(--gz-page-sky, var(--gz-surface-sunken)))",
  boxShadow: "0 4px 0 var(--gz-outline)",
} as const;

/** .gz-character__portrait under Liquid Glass (glass.css): the rarity pulled to white, the rim and the float. */
export const CHARACTER_PORTRAIT_GLASS = {
  border: "color-mix(in srgb, var(--rarity, rgb(255 255 255)) 60%, transparent)",
  boxShadow: "var(--gz-glass-rim), var(--gz-glass-float)",
} as const;

/** The value of glass.css's own --gz-glass-float, which the portrait's rule names: the float it casts under glass. */
export const GLASS_FLOAT = "0 8px 22px -8px rgb(0 0 0 / 0.28), 0 2px 5px rgb(0 0 0 / 0.08)";

/** .gz-character__level: the dome of the kit over --gz-reward, the level in --gz-reward-text, 2px of outline under it. */
export const CHARACTER_LEVEL = {
  background: "var(--gz-shadow-plastic), var(--gz-reward)",
  ink: "var(--gz-reward-text)",
  border: "var(--gz-outline)",
  boxShadow: "0 2px 0 var(--gz-outline)",
  /** The solid drop of the rule's box-shadow. */
  drop: 2,
} as const;

/** .gz-character__attr: the sunken tile and its well — the same words .gz-iteminfo__stats keeps. */
export const CHARACTER_ATTR = {
  background: "var(--gz-surface-sunken)",
  boxShadow: "var(--gz-shadow-well)",
} as const;

/** .gz-character__attr under Liquid Glass (glass.css): the sunken tile at half over the glass, and the rim. */
export const CHARACTER_ATTR_GLASS = {
  background: "color-mix(in srgb, var(--gz-surface-sunken) 50%, transparent)",
  boxShadow: "var(--gz-glass-rim)",
} as const;

/** .gz-character__bonus: the gear's +/- in danger pulled to the text, or the plain success of a good one. */
export const CHARACTER_BONUS = {
  ink: "var(--gz-danger-ink)",
  good: "var(--gz-success)",
} as const;

/** .gz-slot, as its rule writes it: the rarity-tinted edge and the radial wash over the sunken face, the well. */
export const CHARACTER_SLOT = {
  border: "color-mix(in srgb, var(--edge) 80%, var(--gz-outline))",
  background: "radial-gradient(circle at 50% 38%, color-mix(in srgb, var(--rarity, transparent) 22%, transparent), transparent 70%), var(--gz-surface-sunken)",
  boxShadow: "var(--gz-shadow-well)",
  /** .gz-slot[data-selected]: the reward edge and its 3px ring at 55%. */
  selectedBorder: "var(--gz-reward)",
  selectedRing: "0 0 0 3px color-mix(in srgb, var(--gz-reward) 55%, transparent)",
  /** .gz-slot__meter: the 4px strip of outline at 25% over the success that fills it to --meter. */
  meterTrack: "color-mix(in srgb, var(--gz-outline) 25%, transparent)",
  meterFill: "var(--gz-success)",
  /** .gz-slot__corner: the outline chip, its mark in white. */
  cornerBackground: "var(--gz-outline)",
  cornerInk: "#fff",
  /** .gz-slot__qty: white over a 3px stroke of the kit's own #2a1c12 (paint-order: stroke). */
  qtyInk: "#fff",
  qtyStrokeWidth: 3,
  qtyStrokeColour: "#2a1c12",
  /** .gz-slot[data-locked]: the dashed tile of stripes at 8%, its pieces in the muted ink pulled to 70%. */
  lockedBackground: "repeating-linear-gradient(-45deg, transparent 0 6px, color-mix(in srgb, var(--gz-outline) 8%, transparent) 6px 12px), var(--gz-surface-sunken)",
  lockedInk: "color-mix(in srgb, var(--gz-text-muted) 70%, transparent)",
} as const;

/** .gz-slot under Liquid Glass (glass.css): the rarity pulled to white over the clear fill, rim and inner light. */
export const CHARACTER_SLOT_GLASS = {
  border: "color-mix(in srgb, var(--rarity, rgb(255 255 255)) 55%, transparent)",
  background: "radial-gradient(circle at 50% 38%, color-mix(in srgb, var(--rarity, transparent) 26%, transparent), transparent 70%), var(--gz-glass-fill)",
  boxShadow: "var(--gz-glass-rim), inset 0 2px 6px rgb(0 0 0 / 0.08)",
  /** glass.css: border-radius calc(var(--gz-radius-md) + 4px). */
  radiusExtra: 4,
  selectedRing: "var(--gz-glass-rim), 0 0 0 3px color-mix(in srgb, var(--gz-reward) 55%, transparent), var(--gz-glass-float)",
} as const;

/** The +n a piece of gear gives, as the 2D component writes it: "+2" or "-1", good when it is positive. */
export function characterBonus(bonus: number): { text: string; good: boolean } {
  return { text: bonus > 0 ? \`+\${bonus}\` : \`\${bonus}\`, good: bonus > 0 };
}

/* ------------------------------------------------------------------ layout */

/** The line heights the sheet's type stands in: the name on its 1.15 line, the sm and xs text on the kit's own, a badge's label on its 1.4. */
export const LINE = { name: 24 * 1.15, title: 14 * 1.45, meta: 12 * 1.45, badge: 14 * 1.4 };

/** How tall one bar of the sheet stands: the head's line, the statbar gap, and the 14px track the rule writes. */
export function barHeight(m: CharacterMetrics): number {
  return LINE.title + m.statbarGap + 14;
}

/**
 * The roles the board measures its lines in: the name on its 1.15 line, the sheet's sm text (the title line,
 * the statbar head, the attributes), the xs text (the equip labels and a bonus), and a badge's own label, at
 * the sm size on the 1.4 line the badge sets its text in (what SpatialBadge measures it by).
 */
export type CharacterRole = "name" | "title" | "meta" | "badge" | "label";

/** Measures one line the way the component will draw it, in design px; a width wraps the line there. */
export type CharacterMeasure = (text: string, role: CharacterRole, maxWidth?: number) => { width: number; height: number };

/** The lengths the layout lays the board out with, in design px: one variant's own slice of CHARACTER. */
export type CharacterMetrics = {
  padding: number;
  gap: number;
  /** The compact sheet carries no status, description, attributes or equipment, as the 2D one renders none. */
  compact: boolean;
  portraitSide: number;
  topGap: number;
  levelSide: number;
  levelOffset: number;
  levelPadX: number;
  idGap: number;
  titleGap: number;
  barsGap: number;
  statbarGap: number;
  statusGap: number;
  attrsMin: number;
  attrsGap: number;
  attrPadX: number;
  attrPadY: number;
  attrGap: number;
  bonusMargin: number;
  equipGap: number;
  equipSlotGap: number;
  slot: number;
  actionsGap: number;
  /** The action buttons, as button-state keeps .gz-button--sm: how tall, the room under each, and how wide their border is. */
  actionHeight: number;
  actionMargin: number;
  actionBorder: number;
  /** The badge's own side padding and border, as badge-state lays it out (the status chips are badges). */
  badgePadX: number;
  badgePadY: number;
  badgeBorder: number;
};

/**
 * The variant's own lengths: what .gz-character and its [data-variant] rule lay out. The chips' and the action
 * buttons' borders are as wide as the material draws them: the kit's own in plastic (the default), none under
 * Liquid Glass.
 */
export function characterMetrics(variant: CharacterVariant, slot: number, badgeBorder: number, actionBorder: number = BUTTON.border): CharacterMetrics {
  const own = CHARACTER[variant];
  return {
    padding: own.padding,
    gap: own.gap,
    compact: variant === "compact",
    portraitSide: variant === "compact" ? CHARACTER.compactPortraitSide : CHARACTER.portraitSide,
    topGap: CHARACTER.topGap,
    levelSide: CHARACTER.levelSide,
    levelOffset: CHARACTER.levelOffset,
    levelPadX: CHARACTER.levelPadX,
    idGap: CHARACTER.idGap,
    titleGap: CHARACTER.titleGap,
    barsGap: CHARACTER.barsGap,
    statbarGap: CHARACTER.statbarGap,
    statusGap: CHARACTER.statusGap,
    attrsMin: CHARACTER.attrsMin,
    attrsGap: CHARACTER.attrsGap,
    attrPadX: CHARACTER.attrPadX,
    attrPadY: CHARACTER.attrPadY,
    attrGap: CHARACTER.attrGap,
    bonusMargin: CHARACTER.bonusMargin,
    equipGap: CHARACTER.equipGap,
    equipSlotGap: CHARACTER.equipSlotGap,
    slot,
    actionsGap: CHARACTER.actionsGap,
    actionHeight: BUTTON.minHeight.sm,
    actionMargin: BUTTON.marginBottom.sm,
    actionBorder,
    badgePadX: 12,
    badgePadY: BADGE.padY,
    badgeBorder,
  };
}

/** One bar of the sheet: the head (label at the left, the value at the right) and the track under it. */
export type CharacterBarLayout = { label: LayoutBox; value: LayoutBox; icon: LayoutBox | null; track: LayoutBox };

/** One attribute tile: the icon and label at the left, the value and its bonus at the right. */
export type CharacterAttrLayout = { tile: LayoutBox; icon: LayoutBox | null; label: LayoutBox; value: LayoutBox; bonus: LayoutBox | null; good: boolean };

/** One equipment cell: the slot tile and its label under it. */
export type CharacterEquipLayout = { slot: LayoutBox; label: LayoutBox };

/** The whole board, its boxes measured from its top-left corner, y down like a canvas. */
export type CharacterLayout = {
  /** How tall the board stands: the 2D sheet grows with its content, and so does this one. */
  height: number;
  top: LayoutBox;
  portrait: LayoutBox | null;
  /** The level chip, standing right -10px bottom -10px of the portrait, as the 2D absolute places it. */
  level: LayoutBox | null;
  name: LayoutBox;
  /** The title line: the title text and the rarity chip after it. */
  title: LayoutBox | null;
  rarity: LayoutBox | null;
  /** The xp bar of the id block (a StatBar labelled XP), as wide as the room the portrait leaves. */
  xp: CharacterBarLayout | null;
  bars: CharacterBarLayout[];
  status: LayoutBox[];
  desc: LayoutBox | null;
  /** The tiles of the attributes, as the auto-fill grid lays them out. */
  attrs: CharacterAttrLayout[];
  equip: CharacterEquipLayout[];
  /** The app's action buttons, each where its wrapped row (.gz-character__actions) lays it. */
  actions: LayoutBox[];
  /** How far the name and the description may run before they wrap. */
  rooms: { name: number; desc: number };
};

/** The columns an auto-fill grid of \`min\` px, \`gap\` apart, lays across \`width\`: as layout.ts's autoFill finds. */
function columns(width: number, min: number, gap: number): number {
  return Math.max(1, Math.floor((width + gap) / (min + gap)));
}

/** The width of one \`fr\` of an auto-fill grid: the room split evenly between the columns, never under \`min\`. */
function trackWidth(width: number, min: number, gap: number): number {
  const count = columns(width, min, gap);
  return (width - gap * (count - 1)) / count;
}

/**
 * Lays a sheet of \`width\` design px out at kit sizes: the top row (portrait, name, title line with the rarity
 * chip, the level chip standing out of the portrait's corner, and the xp bar), the bars, the status chips, the
 * description, the grid of attribute tiles and the grid of equipment cells, a grid gap apart as .gz-character
 * lays them. The compact sheet carries no status, description, attributes or equipment, as the 2D component
 * renders none. The name and the description wrap at the room they are given; nothing is ever squeezed.
 */
export function layoutCharacter(width: number, spec: CharacterSpec, m: CharacterMetrics, measure: CharacterMeasure): CharacterLayout {
  const inner = Math.max(0, width - 2 * m.padding);
  const compact = m.compact;
  let y = m.padding;
  let first = true;
  const place = (height: number) => {
    if (!first) y += m.gap;
    first = false;
    const top = y;
    y += height;
    return top;
  };

  // ---- the top row: portrait at the left, the id block beside it (.gz-character__top)
  const idX = m.padding + m.portraitSide + m.topGap;
  const idRoom = Math.max(0, inner - m.portraitSide - m.topGap);
  const nameText = measure(spec.name, "name", idRoom);
  const titleText = spec.title ? measure(spec.title, "title", idRoom) : null;
  const chip = spec.rarityLabel ? measure(spec.rarityLabel, "meta") : null;
  const rarity: LayoutBox | null = chip ? { x: 0, y: 0, width: chip.width + 2 * 8, height: 22 } : null;
  // The title line stands as tall as the taller of the text and the chip (.gz-character__title aligns centre).
  const titleHeight = Math.max(titleText?.height ?? 0, rarity?.height ?? 0);
  const xp = spec.xp ? { text: measure(XP_BAR.label, "title"), head: measure(\`\${spec.xp.value} / \${spec.xp.max}\`, "title") } : null;
  const idHeight = nameText.height + (titleText || chip ? m.idGap + titleHeight : 0) + (xp ? m.idGap + barHeight(m) : 0);
  const topHeight = Math.max(m.portraitSide, idHeight);
  const topTop = place(topHeight);
  const portrait: LayoutBox | null = spec.portrait ? { x: m.padding, y: topTop + (topHeight - m.portraitSide) / 2, width: m.portraitSide, height: m.portraitSide } : null;
  // right: -10px bottom -10px: the chip's far corner stands 10px past the portrait's own.
  const levelWidth = spec.level != null ? Math.max(m.levelSide, measure(\`\${spec.level}\`, "title").width + 2 * m.levelPadX) : 0;
  const level: LayoutBox | null =
    portrait && spec.level != null
      ? { x: portrait.x + portrait.width + m.levelOffset - levelWidth, y: portrait.y + portrait.height + m.levelOffset - m.levelSide, width: levelWidth, height: m.levelSide }
      : null;
  const idTop = topTop + (topHeight - idHeight) / 2;
  const name: LayoutBox = { x: idX, y: idTop, width: nameText.width, height: nameText.height };
  const titleTop = name.y + name.height + (titleText || chip ? m.idGap : 0);
  const title: LayoutBox | null = titleText ? { x: idX, y: titleTop + (titleHeight - titleText.height) / 2, width: titleText.width, height: titleText.height } : null;
  if (rarity && (titleText || chip)) {
    rarity.x = idX + (titleText ? titleText.width + m.titleGap : 0);
    rarity.y = titleTop + (titleHeight - rarity.height) / 2;
  }
  const xpBox: CharacterBarLayout | null = xp
    ? {
        label: { x: idX, y: titleTop + titleHeight + m.idGap, width: xp.text.width, height: xp.text.height },
        value: { x: idX + idRoom - xp.head.width, y: titleTop + titleHeight + m.idGap, width: xp.head.width, height: xp.head.height },
        icon: null,
        track: { x: idX, y: titleTop + titleHeight + m.idGap + LINE.title + m.statbarGap, width: idRoom, height: 14 },
      }
    : null;

  // ---- the bars, a grid gap under the top row, --gz-space-2 between them (.gz-character__bars)
  const bars: CharacterBarLayout[] = [];
  if (spec.bars?.length) {
    const top = place(spec.bars.length * barHeight(m) + (spec.bars.length - 1) * m.barsGap);
    spec.bars.forEach((bar, i) => {
      const at = top + i * (barHeight(m) + m.barsGap);
      const head = measure(bar.valueText ?? \`\${bar.value} / \${bar.max}\`, "title");
      const label = measure(bar.label, "title");
      bars.push({
        label: { x: m.padding + (bar.icon ? CHARACTER.statbarIconSide + CHARACTER.statbarHeadGap : 0), y: at + (LINE.title - label.height) / 2, width: label.width, height: label.height },
        value: { x: m.padding + inner - head.width, y: at + (LINE.title - head.height) / 2, width: head.width, height: head.height },
        icon: bar.icon ? { x: m.padding, y: at + (LINE.title - CHARACTER.statbarIconSide) / 2, width: CHARACTER.statbarIconSide, height: CHARACTER.statbarIconSide } : null,
        track: { x: m.padding, y: at + LINE.title + m.statbarGap, width: inner, height: 14 },
      });
    });
  }

  // ---- the status chips, one row of the sheet's own badges (.gz-character__status)
  const status: LayoutBox[] = [];
  if (!compact && spec.status?.length) {
    const sizes = spec.status.map((chipSpec) => badgeSize(measure(chipSpec.label, "badge"), m.badgePadX, m.badgePadY, m.badgeBorder));
    const rowHeight = Math.max(...sizes.map((size) => size.height));
    const top = place(rowHeight);
    let cursor = m.padding;
    for (const size of sizes) {
      status.push({ x: cursor, y: top + (rowHeight - size.height) / 2, width: size.width, height: size.height });
      cursor += size.width + m.statusGap;
    }
  }

  // ---- the description, wrapped across the board
  const descText = !compact && spec.description ? measure(spec.description, "title", inner) : null;
  const desc: LayoutBox | null = descText ? { x: m.padding, y: place(descText.height), width: inner, height: descText.height } : null;

  // ---- the grid of attribute tiles (.gz-character__attrs: repeat(auto-fill, minmax(118px, 1fr)))
  const attrs: CharacterAttrLayout[] = [];
  if (!compact && spec.attrs?.length) {
    const track = trackWidth(inner, m.attrsMin, m.attrsGap);
    const count = columns(inner, m.attrsMin, m.attrsGap);
    const tileHeight = 2 * m.attrPadY + LINE.title;
    const rowsCount = Math.ceil(spec.attrs.length / count);
    const top = place(rowsCount * tileHeight + (rowsCount - 1) * m.attrsGap);
    spec.attrs.forEach((attr, i) => {
      const row = Math.floor(i / count);
      const column = i % count;
      const tile: LayoutBox = { x: m.padding + column * (track + m.attrsGap), y: top + row * (tileHeight + m.attrsGap), width: track, height: tileHeight };
      const bonus = attr.bonus != null && attr.bonus !== 0 ? measure(characterBonus(attr.bonus).text, "meta") : null;
      const value = measure(attr.value, "title");
      const label = measure(attr.label, "title");
      const right = tile.x + tile.width - m.attrPadX;
      const midY = tile.y + tile.height / 2;
      attrs.push({
        tile,
        icon: attr.icon ? { x: tile.x + m.attrPadX, y: midY - 8, width: 16, height: 16 } : null,
        label: { x: tile.x + m.attrPadX + (attr.icon ? 16 + m.attrGap : 0), y: midY - label.height / 2, width: label.width, height: label.height },
        value: { x: right - (value.width + (bonus ? m.bonusMargin + bonus.width : 0)), y: midY - value.height / 2, width: value.width, height: value.height },
        bonus: bonus ? { x: right - bonus.width, y: midY - bonus.height / 2, width: bonus.width, height: bonus.height } : null,
        good: attr.bonus != null ? attr.bonus > 0 : false,
      });
    });
  }

  // ---- the grid of equipment cells (.gz-character__equip: minmax(calc(var(--slot) + 8px), 1fr))
  const equip: CharacterEquipLayout[] = [];
  if (!compact && spec.equip?.length) {
    const track = trackWidth(inner, m.slot + 8, m.equipGap);
    const count = columns(inner, m.slot + 8, m.equipGap);
    const cellHeight = m.slot + m.equipSlotGap + LINE.meta;
    const rowsCount = Math.ceil(spec.equip.length / count);
    const top = place(rowsCount * cellHeight + (rowsCount - 1) * m.equipGap);
    spec.equip.forEach((cell, i) => {
      const row = Math.floor(i / count);
      const column = i % count;
      const cellX = m.padding + column * (track + m.equipGap);
      const slotX = cellX + (track - m.slot) / 2;
      const label = measure(cell.label, "meta");
      equip.push({
        slot: { x: slotX, y: top + row * (cellHeight + m.equipGap), width: m.slot, height: m.slot },
        label: { x: cellX + (track - label.width) / 2, y: top + row * (cellHeight + m.equipGap) + m.slot + m.equipSlotGap, width: label.width, height: label.height },
      });
    });
  }

  // ---- the actions, the app's own small buttons (.gz-character__actions: flex-wrap, gap var(--gz-space-2))
  const actions: LayoutBox[] = [];
  if (spec.actions?.length) {
    const side = m.actionHeight + m.actionMargin;
    const widths = spec.actions.map((action) => buttonWidth(measure(action.label, "label").width, "sm", m.actionBorder === 0));
    // A button stands after the last while the row holds it with the gap between them; one the row does not
    // hold starts the next row, as flex-wrap carries it.
    const rows: number[][] = [];
    let cursor = m.padding;
    widths.forEach((width, i) => {
      if (rows.length && cursor + m.actionsGap + width <= m.padding + inner) cursor += m.actionsGap;
      else {
        rows.push([]);
        cursor = m.padding;
      }
      rows[rows.length - 1].push(i);
      cursor += width;
    });
    const top = place(rows.length * side + (rows.length - 1) * m.actionsGap);
    rows.forEach((row, r) => {
      let x = m.padding;
      row.forEach((i) => {
        actions[i] = { x, y: top + r * (side + m.actionsGap), width: widths[i], height: m.actionHeight };
        x += widths[i] + m.actionsGap;
      });
    });
  }

  return {
    height: y + m.padding,
    actions,
    top: { x: m.padding, y: topTop, width: inner, height: topHeight },
    portrait,
    level,
    name,
    title,
    rarity,
    xp: xpBox,
    bars,
    status,
    desc,
    attrs,
    equip,
    rooms: { name: idRoom, desc: inner },
  };
}

/** The xp bar of the 2D component: a StatBar labelled XP, filled in the reward tone. */
export const XP_BAR = { label: "XP", tone: "reward" as const };
`;export{e as default};