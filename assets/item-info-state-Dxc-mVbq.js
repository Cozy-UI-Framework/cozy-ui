var e=`// The arithmetic of the kit's item card (.gz-iteminfo in components.css, its Liquid Glass half in glass.css,
// drawn in 2D by src/components/ui/item-info.tsx on the shared pieces of game-core.tsx): the numbers its rule
// lays its three variants out with, the words it paints itself and its icon tile, stats block, rarity chip and
// compare deltas with, the colours of the rarities, and the layout of the whole board from the measures of its
// texts. Dependency-free: pnpm test.
import { BUTTON, buttonWidth } from "./button-state";
import type { LayoutBox } from "./layout";

/** card (the 340px card), compact (the 260px card a tooltip shows) and panel (fills its container). */
export type ItemInfoVariant = "card" | "compact" | "panel";

/** One stat of an item, as game-core's ItemStat carries it, its label and value already read as strings. */
export type ItemInfoStat = { label: string; value: string; amount?: number; better?: "higher" | "lower" };

/** What a stat gains against the item it is compared with (the 2D component's delta() span). */
export type ItemInfoDelta = { text: string; good: boolean };

/** What the compare item carries of its own: the stats a delta looks up by their labels. */
export type ItemInfoCompare = { stats?: { label?: string; amount?: number }[] } | null | undefined;

/**
 * The +/- a stat gains against \`compareTo\`, as the 2D component's delta() computes it: nothing without a
 * compare item or a numeric amount, nothing when they are as much, good when it moves the way \`better\` says
 * is better (higher by default), written "+2" or "-1".
 */
export function itemInfoDelta(stat: { label?: string; amount?: number; better?: "higher" | "lower" }, compareTo?: ItemInfoCompare): ItemInfoDelta | null {
  if (!compareTo || stat.amount == null) return null;
  const other = compareTo.stats?.find((s) => s.label === stat.label)?.amount ?? 0;
  const d = stat.amount - other;
  if (d === 0) return null;
  const good = stat.better === "lower" ? d < 0 : d > 0;
  return { text: d > 0 ? \`+\${d}\` : \`\${d}\`, good };
}

/**
 * The 2D action's Button variant as the 3D kit's own button names it: default is the primary, and ghost —
 * which the 3D kit has no button of — falls back to the outline.
 */
export const ITEMINFO_ACTION_VARIANT: Record<NonNullable<ItemInfoAction["variant"]>, "primary" | "reward" | "success" | "secondary" | "outline" | "destructive"> = {
  default: "primary",
  secondary: "secondary",
  success: "success",
  reward: "reward",
  outline: "outline",
  ghost: "outline",
  destructive: "destructive",
};

/** One action under the card, as game-kit's ItemAction carries it, its label already read as a string. */
export type ItemInfoAction = {
  id: string;
  label: string;
  /** The 2D action's Button variant. ghost falls back to outline: the 3D kit has no ghost button. */
  variant?: "default" | "secondary" | "success" | "reward" | "outline" | "ghost" | "destructive";
  disabled?: boolean;
};

/**
 * What the board lays out, everything the 2D component reads off its item already read as strings: a flag for
 * the icon (which the component draws itself), the words of every line, the stats and the actions, and what
 * the value line says (the 2D component's formatValue: "{value} coins" by default).
 */
export type ItemInfoSpec = {
  name: string;
  icon: boolean;
  quantity?: number;
  rarityLabel?: string;
  type?: string;
  level?: number;
  description?: string;
  stats?: ItemInfoStat[];
  valueText?: string;
  compareTo?: ItemInfoCompare;
  actions?: ItemInfoAction[];
};

/** .gz-iteminfo and its three variants, as the rule lays them out (lengths in design px). */
export const ITEMINFO = {
  card: { width: 340, padding: 16, gap: 12, icon: 56 },
  /** compact: width 260px, padding var(--gz-space-3), gap var(--gz-space-2), icon 44px. */
  compact: { width: 260, padding: 12, gap: 8, icon: 44 },
  /** panel: as card, but no width of its own — it fills its container. */
  panel: { width: 340, padding: 16, gap: 12, icon: 56 },
  /** .gz-iteminfo__icon > *: the icon fills 76% of its tile. */
  iconFill: 0.76,
  /** .gz-iteminfo__head: gap var(--gz-space-3) between the icon and the titles. */
  headGap: 12,
  /** .gz-iteminfo__titles: gap 4px between the name and the meta line. */
  titlesGap: 4,
  /** .gz-iteminfo__meta: gap 6px 8px — one row here, so the 8px column gap stands, the 6px row gap has nothing to separate. */
  metaGapX: 8,
  /** .gz-iteminfo__stats: padding var(--gz-space-2) var(--gz-space-3), and gap 4px between its rows. */
  statsPadX: 12,
  statsPadY: 8,
  statsRowGap: 4,
  /** .gz-iteminfo__stat: gap var(--gz-space-3) between the label and the value. */
  statGap: 12,
  /** .gz-iteminfo__delta: margin-left 6px before it. */
  deltaMargin: 6,
  /** .gz-iteminfo__foot and __actions: gap var(--gz-space-2). */
  footGap: 8,
  actionsGap: 8,
  /** The action buttons: .gz-button--sm, min-height var(--gz-size-control-sm), padding 0 var(--gz-space-3). */
  buttonHeight: 36,
  actionPadX: 12,
  /** The room each action keeps under itself (.gz-button--sm margin-bottom), which makes the row as tall as it is. */
  buttonMargin: 8,
  /** .gz-rarity: height 22px, padding 0 8px. */
  rarityHeight: 22,
  rarityPadX: 8,
  /** .gz-iteminfo__name: font-size var(--gz-font-size-md) on a line the rule fixes at 1.25 (the kit has no token for it). */
  nameLine: 1.25,
  /** .gz-iteminfo__qty: " ×24", on the name's own line. */
  quantityPrefix: "×",
  /** .gz-iteminfo__meta: "Lv 8". */
  levelPrefix: "Lv",
  /** The 2D component's own formatValue: item.value as "{value} coins". */
  valueSuffix: " coins",
} as const;

/**
 * What .gz-iteminfo paints itself with in plastic, as its rule writes it: the rarity wash fading into the
 * surface 46px down, the 4px band of rarity along its top edge, and the 4px drop of outline under it.
 */
export const ITEMINFO_LOOK = {
  background:
    "linear-gradient(180deg, color-mix(in srgb, var(--rarity, var(--gz-surface-top)) 18%, var(--gz-surface-top)) 0, var(--gz-surface) 46px)",
  boxShadow: "inset 0 4px 0 color-mix(in srgb, var(--rarity, var(--gz-outline-soft)) 70%, transparent), 0 4px 0 var(--gz-outline)",
  /** The solid drop the box-shadow throws under the card. */
  drop: 4,
} as const;

/**
 * What .gz-iteminfo paints itself with under Liquid Glass: the sheen over the surface at --gz-glass-board,
 * and the box-shadow the cascade leaves — for card and panel the shared glass board's (glass.css, the rule
 * for \`.gz-iteminfo:not([data-variant="compact"])\`), for compact its own (glass.css, \`.gz-iteminfo\`), which
 * keeps the 4px band of rarity the board's does not. The backdrop blur of both has nothing to blur in a 3D
 * scene, and is not carried.
 */
export const ITEMINFO_GLASS = {
  background: "var(--gz-glass-sheen), color-mix(in srgb, var(--gz-surface) var(--gz-glass-board), transparent)",
  boardBoxShadow: "var(--gz-glass-rim), 0 18px 36px -16px rgb(0 0 0 / 0.3), 0 2px 6px rgb(0 0 0 / 0.06)",
  compactBoxShadow:
    "var(--gz-glass-rim), inset 0 4px 0 color-mix(in srgb, var(--rarity, transparent) 60%, transparent), 0 18px 36px -16px rgb(0 0 0 / 0.3)",
} as const;

/**
 * .gz-iteminfo__icon, as its rule writes it — the same under Liquid Glass, which says nothing of it: the
 * sunken face, the well's shadows, and a thin border of the rarity pulled toward the outline.
 */
export const ITEMINFO_ICON = {
  background: "var(--gz-surface-sunken)",
  boxShadow: "var(--gz-shadow-well)",
  border: "color-mix(in srgb, var(--rarity, var(--gz-outline-soft)) 80%, var(--gz-outline))",
} as const;

/** .gz-iteminfo__stats in plastic: the sunken face, no shadow of its own. */
export const ITEMINFO_STATS = {
  background: "var(--gz-surface-sunken)",
} as const;

/** .gz-iteminfo__stats under Liquid Glass (glass.css): the sunken face at half, and the glass rim. */
export const ITEMINFO_STATS_GLASS = {
  background: "color-mix(in srgb, var(--gz-surface-sunken) 50%, transparent)",
  boxShadow: "var(--gz-glass-rim)",
} as const;

/** .gz-rarity, the chip in the meta line: the rarity washed over the surface, and a thin border of it. */
export const ITEMINFO_RARITY_CHIP = {
  background: "color-mix(in srgb, var(--rarity, var(--gz-surface)) 24%, var(--gz-surface))",
  border: "color-mix(in srgb, var(--rarity, var(--gz-outline)) 75%, var(--gz-outline))",
} as const;

/**
 * The colour of a compare delta, as its two rules write it: danger pulled toward the text (--gz-danger-ink,
 * defined at the root of the sheet), and for one that moved the better way the success the kit's surfaces
 * read (--gz-success-text-on-surface, falling back on --gz-success).
 */
export const ITEMINFO_DELTA = {
  ink: "var(--gz-danger-ink)",
  good: "var(--gz-success-text-on-surface, var(--gz-success))",
} as const;

/** The five rarities of game-core's DEFAULT_RARITIES, as the sheet defines their colours at its root. */
export const ITEMINFO_RARITY_COLOUR: Record<string, string> = {
  common: "var(--gz-rarity-common)",
  uncommon: "var(--gz-rarity-uncommon)",
  rare: "var(--gz-rarity-rare)",
  epic: "var(--gz-rarity-epic)",
  legendary: "var(--gz-rarity-legendary)",
};

/** The five rarities' labels, as game-core's DEFAULT_RARITIES gives them. */
export const ITEMINFO_RARITY_LABEL: Record<string, string> = {
  common: "Common",
  uncommon: "Uncommon",
  rare: "Rare",
  epic: "Epic",
  legendary: "Legendary",
};

/**
 * The colour the rule's --rarity stands for, as the 2D component's rarityStyle() finds it: what the app's own
 * table says of the rarity, else the default one — undefined when there is no rarity, or none either knows.
 */
export function rarityColour(rarity: string | undefined, rarities?: Record<string, { color: string }>): string | undefined {
  if (!rarity) return undefined;
  return rarities?.[rarity]?.color ?? ITEMINFO_RARITY_COLOUR[rarity];
}

/** The name a rarity chip shows, as the 2D component's rarityLabel() finds it: the app's table, else the default, else the rarity itself. */
export function rarityLabel(rarity: string | undefined, rarities?: Record<string, { label: string }>): string | undefined {
  if (!rarity) return undefined;
  return rarities?.[rarity]?.label ?? ITEMINFO_RARITY_LABEL[rarity] ?? rarity;
}

/* ------------------------------------------------------------------ layout */

/** The roles the board measures its lines in: the name on its 1.25 line, the board's small text, the meta's xs text, and an action button's own label. */
export type ItemInfoRole = "name" | "small" | "meta" | "button";

/** Measures one line the way the component will draw it, in design px; a width wraps the line there. */
export type ItemInfoMeasure = (text: string, role: ItemInfoRole, maxWidth?: number) => { width: number; height: number };

/** The lengths the layout lays the board out with, in design px: one variant's own slice of ITEMINFO. */
export type ItemInfoMetrics = {
  padding: number;
  gap: number;
  icon: number;
  headGap: number;
  titlesGap: number;
  metaGapX: number;
  statsPadX: number;
  statsPadY: number;
  statsRowGap: number;
  statGap: number;
  deltaMargin: number;
  footGap: number;
  actionsGap: number;
  buttonHeight: number;
  actionPadX: number;
  buttonMargin: number;
  /** How wide an action's border is, in design px: --gz-border-thick in plastic, none under Liquid Glass (a capsule). */
  buttonBorder: number;
  rarityHeight: number;
  rarityPadX: number;
};

/**
 * The variant's own lengths: what .gz-iteminfo and its [data-variant] rule lay out. \`buttonBorder\` is how wide
 * the action buttons' border is where they stand: the kit's own in plastic (the default), none under Liquid Glass.
 */
export function itemInfoMetrics(variant: ItemInfoVariant, buttonBorder: number = BUTTON.border): ItemInfoMetrics {
  const own = ITEMINFO[variant];
  return {
    padding: own.padding,
    gap: own.gap,
    icon: own.icon,
    headGap: ITEMINFO.headGap,
    titlesGap: ITEMINFO.titlesGap,
    metaGapX: ITEMINFO.metaGapX,
    statsPadX: ITEMINFO.statsPadX,
    statsPadY: ITEMINFO.statsPadY,
    statsRowGap: ITEMINFO.statsRowGap,
    statGap: ITEMINFO.statGap,
    deltaMargin: ITEMINFO.deltaMargin,
    footGap: ITEMINFO.footGap,
    actionsGap: ITEMINFO.actionsGap,
    buttonHeight: ITEMINFO.buttonHeight,
    actionPadX: ITEMINFO.actionPadX,
    buttonMargin: ITEMINFO.buttonMargin,
    buttonBorder,
    rarityHeight: ITEMINFO.rarityHeight,
    rarityPadX: ITEMINFO.rarityPadX,
  };
}

/** One stat row: the muted label at the left, the value and its delta at the right (.gz-iteminfo__stat). */
export type ItemInfoRow = {
  label: LayoutBox;
  value: LayoutBox;
  /** The "+2" the compare item gives this stat, where it stands, and whether it moved the better way. */
  delta: LayoutBox | null;
  text: string;
  good: boolean;
  /** How far the label may run before it meets the value. */
  room: number;
};

/** The whole board, its boxes measured from its top-left corner, y down like a canvas. */
export type ItemInfoLayout = {
  /** How tall the board stands: the 2D card grows with its content, and so does this one. */
  height: number;
  head: LayoutBox;
  icon: LayoutBox | null;
  /** The name line whole: the name and, after it, the " ×n" of a stack. */
  name: LayoutBox;
  /** The name's own text, where the qty begins. */
  nameText: { width: number; height: number };
  qty: LayoutBox | null;
  rarity: LayoutBox | null;
  /** The type and the level after the chip, in the order the 2D meta line shows them. */
  meta: LayoutBox[];
  desc: LayoutBox | null;
  stats: LayoutBox | null;
  rows: ItemInfoRow[];
  foot: LayoutBox | null;
  value: LayoutBox | null;
  /** One box per action, from the right: the foot's margin-left auto puts them there. */
  actions: LayoutBox[];
  /** How far the name and the description may run before they wrap. */
  rooms: { name: number; desc: number };
};

/**
 * Lays a board of \`width\` design px out at kit sizes: the head (icon, name with its ×n, the rarity chip and
 * the meta line), the description, the sunken block of stats with their deltas, and the foot (the value at
 * the left, the actions from the right), the blocks a grid gap apart as .gz-iteminfo lays them. The name and
 * the description wrap at the room they are given; nothing is ever squeezed. Nothing fits inside a foot of
 * value and actions that together run wider than the board: the 2D foot wraps, this one keeps its row, and
 * the component says so.
 */
export function layoutItemInfo(width: number, spec: ItemInfoSpec, m: ItemInfoMetrics, measure: ItemInfoMeasure): ItemInfoLayout {
  const inner = Math.max(0, width - 2 * m.padding);
  let y = m.padding;
  let first = true;
  const place = (height: number) => {
    if (!first) y += m.gap;
    first = false;
    const top = y;
    y += height;
    return top;
  };

  // ---- the head: icon at the left, the titles beside it, both centred in the row (.gz-iteminfo__head)
  const titlesX = m.padding + (spec.icon ? m.icon + m.headGap : 0);
  const room = Math.max(0, inner - (spec.icon ? m.icon + m.headGap : 0));
  const nameText = measure(spec.name, "name", room);
  const qtyText = spec.quantity != null && spec.quantity > 1 ? measure(\`\${ITEMINFO.quantityPrefix}\${spec.quantity}\`, "name") : null;
  const chip = spec.rarityLabel ? measure(spec.rarityLabel, "meta") : null;
  const metaTexts = [
    ...(spec.type ? [measure(spec.type, "meta")] : []),
    ...(spec.level != null ? [measure(\`\${ITEMINFO.levelPrefix} \${spec.level}\`, "meta")] : []),
  ];
  const metaHeight = Math.max(chip ? m.rarityHeight : 0, ...metaTexts.map((text) => text.height));
  const hasMeta = Boolean(chip) || metaTexts.length > 0;
  const titlesHeight = nameText.height + (hasMeta ? m.titlesGap + metaHeight : 0);
  const headHeight = Math.max(spec.icon ? m.icon : 0, titlesHeight);
  const headTop = place(headHeight);
  const titlesTop = headTop + (headHeight - titlesHeight) / 2;
  const name: LayoutBox = { x: titlesX, y: titlesTop, width: nameText.width + (qtyText?.width ?? 0), height: nameText.height };
  const qty: LayoutBox | null = qtyText ? { x: titlesX + nameText.width, y: titlesTop, width: qtyText.width, height: qtyText.height } : null;
  const metaTop = titlesTop + nameText.height + m.titlesGap;
  const rarity: LayoutBox | null = chip ? { x: titlesX, y: metaTop + (metaHeight - m.rarityHeight) / 2, width: chip.width + 2 * m.rarityPadX, height: m.rarityHeight } : null;
  let cursor = titlesX + (rarity ? rarity.width + m.metaGapX : 0);
  const meta = metaTexts.map((text) => {
    const box: LayoutBox = { x: cursor, y: metaTop + (metaHeight - text.height) / 2, width: text.width, height: text.height };
    cursor += text.width + m.metaGapX;
    return box;
  });

  // ---- the description, wrapped across the board
  const descText = spec.description ? measure(spec.description, "small", inner) : null;
  const desc: LayoutBox | null = descText ? { x: m.padding, y: place(descText.height), width: inner, height: descText.height } : null;

  // ---- the sunken block of stats, each a label at the left and the value with its delta at the right
  let stats: LayoutBox | null = null;
  const rows: ItemInfoRow[] = [];
  if (spec.stats?.length) {
    const measured = spec.stats.map((stat) => {
      const delta = itemInfoDelta(stat, spec.compareTo);
      return {
        label: measure(stat.label, "small"),
        value: measure(stat.value, "small"),
        delta: delta ? measure(delta.text, "small") : null,
        text: delta?.text ?? "",
        good: delta?.good ?? false,
      };
    });
    const lineOf = (i: number) => Math.max(measured[i].label.height, measured[i].value.height, measured[i].delta?.height ?? 0);
    const statsHeight = 2 * m.statsPadY + measured.reduce((sum, _, i) => sum + lineOf(i), 0) + (measured.length - 1) * m.statsRowGap;
    const top = place(statsHeight);
    stats = { x: m.padding, y: top, width: inner, height: statsHeight };
    let row = top + m.statsPadY;
    measured.forEach((one, i) => {
      const right = m.padding + inner - m.statsPadX;
      const line = lineOf(i);
      const delta = one.delta ? { x: right - one.delta.width, y: row + (line - one.delta.height) / 2, width: one.delta.width, height: one.delta.height } : null;
      const value: LayoutBox = {
        x: right - (one.value.width + (delta ? m.deltaMargin + delta.width : 0)),
        y: row + (line - one.value.height) / 2,
        width: one.value.width,
        height: one.value.height,
      };
      const label: LayoutBox = { x: m.padding + m.statsPadX, y: row + (line - one.label.height) / 2, width: one.label.width, height: one.label.height };
      rows.push({ label, value, delta, text: one.text, good: one.good, room: Math.max(0, value.x - m.statGap - label.x) });
      row += line + m.statsRowGap;
    });
  }

  // ---- the foot: the value at the left, the actions from the right (margin-left auto)
  let foot: LayoutBox | null = null;
  let value: LayoutBox | null = null;
  const actions: LayoutBox[] = [];
  if (spec.valueText != null || spec.actions?.length) {
    const valueText = spec.valueText != null ? measure(spec.valueText, "small") : null;
    // Each button stands in the foot as its margin box: the button, and the room the rule keeps under its wall.
    const buttons = (spec.actions ?? []).map((action, at) => ({ at, text: measure(action.label, "button") }));
    const boxHeight = m.buttonHeight + m.buttonMargin;
    const footHeight = Math.max(valueText?.height ?? 0, buttons.length ? boxHeight : 0);
    const top = place(footHeight);
    foot = { x: m.padding, y: top, width: inner, height: footHeight };
    value = valueText ? { x: m.padding, y: top + (footHeight - valueText.height) / 2, width: valueText.width, height: valueText.height } : null;
    // The actions stand from the right, in the order they are given: the first is the outermost.
    let edge = m.padding + inner;
    for (const { at, text } of [...buttons].reverse()) {
      const width = buttonWidth(text.width, "sm", m.buttonBorder === 0);
      edge -= width;
      actions[at] = { x: edge, y: top + (footHeight - boxHeight) / 2, width, height: m.buttonHeight };
      edge -= m.actionsGap;
    }
  }

  return {
    height: y + m.padding,
    head: { x: m.padding, y: headTop, width: inner, height: headHeight },
    icon: spec.icon ? { x: m.padding, y: headTop + (headHeight - m.icon) / 2, width: m.icon, height: m.icon } : null,
    name,
    nameText,
    qty,
    rarity,
    meta,
    desc,
    stats,
    rows,
    foot,
    value,
    actions,
    rooms: { name: room, desc: inner },
  };
}
`;export{e as default};