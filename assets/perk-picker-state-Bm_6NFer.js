var e=`// The arithmetic of the kit's perk picker (.gz-perks in components.css, its Liquid Glass half in glass.css, drawn
// in 2D by src/components/ui/perk-picker.tsx): the lengths its rule writes, the declarations its cards are drawn
// with (held to the stylesheet by tests/spatial-perk-picker.test.mjs), the 2D pure helpers (the labels, the level
// line, the card's aria label, the press that chooses or confirms, the tab stop), and the layout of the cards row
// and its foot. Dependency-free: pnpm test.

/** The words every built-in string of the picker has (PerkPickerLabels in the 2D file). \`{name}\`, \`{from}\`, \`{to}\` are filled. */
export type PerkPickerLabels = {
  title: string;
  new: string;
  upgrade: string;
  max: string;
  confirm: string;
  reroll: string;
  skip: string;
  chosen: string;
  locked: string;
  empty: string;
};

export const PERK_PICKER_LABELS: PerkPickerLabels = {
  title: "Pick a perk",
  new: "New",
  upgrade: "Lv {from} → {to}",
  max: "Max",
  confirm: "Take it",
  reroll: "Reroll",
  skip: "Skip",
  chosen: "{name} chosen",
  locked: "Locked",
  empty: "No perks to offer.",
};

/**
 * The numbers .gz-perks writes, in design px. A rem is 16px (the kit's root size). The container breakpoint of the
 * rule (560px) is the width the picker lays its cards in a row at, and the width it stands at when nothing places it.
 */
export const PERK_PICKER = {
  /** @container gz-perks (min-width: 560px): the row of tall cards; below it a column of rows. */
  wideWidth: 560,
  /** @container (min-width: 560px) and (max-width: 719px): four cards sit two by two. */
  twoColumnsBelow: 720,
  /** .gz-perks { gap: 16px } and .gz-perks__head { gap: 4px } */
  gap: 16,
  headGap: 4,
  /** .gz-perks__title: 1.5rem on a 1.15 line; .gz-perks__subtitle sits under it. */
  titleSize: 24,
  titleLine: 1.15,
  /** .gz-perks__cards { gap: 12px; padding: 10px 10px 8px } */
  cardsGap: 12,
  cardsPadX: 10,
  cardsPadTop: 10,
  cardsPadBottom: 8,
  /** The wide row: repeat(var(--n), minmax(0, 240px)) with a 16px gap. */
  wideCardMax: 240,
  wideCardsGap: 16,
  /** .gz-perks__card: min-height 56px, padding 12px 14px, grid gap 12px; in the wide row 18px 14px 16px and gap 12px. */
  cardMinHeight: 56,
  cardPadY: 12,
  cardPadX: 14,
  cardGap: 12,
  wideCardPadTop: 18,
  wideCardPadBottom: 16,
  /** .gz-perks__icon: 64px square, padding 8px; 84px and 10px in the wide row. */
  iconSize: 64,
  iconPad: 8,
  wideIconSize: 84,
  wideIconPad: 10,
  /** .gz-perks__body { gap: 4px }, .gz-perks__meta { gap: 6px } */
  bodyGap: 4,
  metaGap: 6,
  /** .gz-perks__level: padding 1px 8px, 0.75rem on a 1.4 line. */
  levelSize: 12,
  levelLine: 1.4,
  levelPadX: 8,
  /** .gz-perks__name: 1.1rem on a 1.2 line. */
  nameSize: 17.6,
  nameLine: 1.2,
  /** .gz-perks__desc: 0.9rem on a 1.35 line. */
  descSize: 14.4,
  descLine: 1.35,
  /** .gz-perks__stats: 0.85rem; .gz-perks__tag: 0.72rem; .gz-perks__lock: 0.85rem bold. */
  statSize: 13.6,
  tagSize: 11.52,
  lockSize: 13.6,
  /** .gz-perks__check: 28px round, lifted 11px off the card's corner, its tick 16px. */
  checkSize: 28,
  checkOffset: 11,
  checkTick: 16,
  /** .gz-perks__foot { gap: 10px } */
  footGap: 10,
  /** The card's travel (translate): hover 3px up, pressed 2px down, chosen 6px up. */
  hoverLift: 3,
  pressLift: 2,
  selectedLift: 6,
  /** .gz-perks__card[data-selected] box-shadow: a 4px ring of --gz-reward. */
  selectedRing: 4,
  /** .gz-perks__card:focus-visible: a 3px ring 3px off the card. */
  focusRing: 3,
  focusOffset: 3,
  /** .gz-perks__card: gz-perk-pop 440ms, each card 90ms after the one before it (--i). */
  popDuration: 440,
  popStagger: 90,
  /** The rule caps the row at four cards (--n is min(count, 4)). */
  maxRow: 4,
} as const;

/**
 * The declarations of .gz-perks__card and its states, as the rule writes them (plastic). The test holds each to the
 * stylesheet; the component draws the card from the same numbers, never from a retyped one.
 */
export const PERK_CARD_RULE = {
  base: [
    "--edge: var(--rarity, var(--gz-outline-soft))",
    "min-height: 56px",
    "padding: 12px 14px",
    "border: var(--gz-border-thick) solid color-mix(in srgb, var(--edge) 80%, var(--gz-outline))",
    "border-radius: var(--gz-radius-lg)",
    "background: linear-gradient(180deg, color-mix(in srgb, var(--rarity, var(--gz-surface)) 16%, var(--gz-surface)), var(--gz-surface) 60%)",
    "box-shadow: 0 4px 0 var(--gz-outline)",
    "color: var(--gz-text)",
    "animation: gz-perk-pop 440ms var(--gz-motion-ease-bounce) both",
    "animation-delay: calc(var(--i, 0) * 90ms)",
  ],
  selected: "box-shadow: 0 0 0 4px var(--gz-reward), 0 10px 0 var(--gz-outline), 0 0 18px color-mix(in srgb, var(--gz-reward) 55%, transparent)",
  locked: "background: var(--gz-surface-sunken)",
  lockedShadow: "box-shadow: none",
  hover: "box-shadow: 0 7px 0 var(--gz-outline)",
  press: "box-shadow: 0 2px 0 var(--gz-outline)",
  focus: "outline: 1px solid var(--gz-text)",
  check: "border: 2.5px solid var(--gz-outline)",
  checkBackground: "background: var(--gz-reward)",
  checkColour: "color: var(--gz-reward-text)",
  checkBox: "box-shadow: 0 2px 0 var(--gz-outline)",
  wideCards: "grid-template-columns: repeat(var(--n, 3), minmax(0, 240px))",
  level: "padding: 1px 8px",
  levelNew: "background: var(--gz-success)",
} as const;

/** The 2D \`levelText\`, \`plainName\`, \`isLocked\`: the pure helpers the picker's cards are read by. Copied from the 2D file. */
export const fill = (text: string, vars: Record<string, string | number>) => text.replace(/\\{(\\w+)\\}/g, (m, k) => (k in vars ? String(vars[k]) : m));

export type PerkBase = {
  id: string;
  name: string;
  label?: string;
  locked?: boolean | string;
  level?: number;
  maxLevel?: number;
  rarity?: string;
};

export const plainName = (p: PerkBase) => p.label ?? p.name ?? p.id;
export const isLocked = (p: PerkBase) => !!p.locked;

/** The line that says where a perk stands: New, Lv 2 → 3, or Max. Null when the perk has no level at all. */
export function levelText(p: PerkBase, labels: PerkPickerLabels = PERK_PICKER_LABELS): string | null {
  if (p.level == null && p.maxLevel == null) return null;
  const lv = p.level ?? 0;
  if (p.maxLevel != null && lv >= p.maxLevel) return labels.max;
  return lv <= 0 ? labels.new : fill(labels.upgrade, { from: lv, to: lv + 1 });
}

/** A locked perk shows its reason when it is a string, else the locked label. */
export function lockReason(p: PerkBase, labels: PerkPickerLabels = PERK_PICKER_LABELS): string {
  return typeof p.locked === "string" ? p.locked : labels.locked;
}

/** The accessible name of a card on the mirror: the name, the level line, the reason when it is locked (the 2D aria-label). */
export function cardLabel(p: PerkBase, labels: PerkPickerLabels = PERK_PICKER_LABELS): string {
  const lvl = levelText(p, labels);
  return \`\${plainName(p)}\${lvl ? \`, \${lvl}\` : ""}\${isLocked(p) ? \`, \${lockReason(p, labels)}\` : ""}\`;
}

/** The words the picker speaks when a card is chosen: "{name} chosen". */
export function chosenText(p: PerkBase, labels: PerkPickerLabels = PERK_PICKER_LABELS): string {
  return fill(labels.chosen, { name: plainName(p) });
}

/** The card that is in the tab order: the chosen one when it can be chosen, else the first one that can. */
export function tabStopId(perks: readonly PerkBase[], selectedId: string | null | undefined): string | undefined {
  const enabled = perks.filter((p) => !isLocked(p));
  const selected = perks.find((p) => p.id === selectedId);
  return selected && !isLocked(selected) ? selected.id : enabled[0]?.id;
}

/**
 * What a press on a card does. A locked card does nothing. A card that is not chosen is chosen (the 2D click). The
 * chosen card confirms, so a double press is a choice then a confirm (the 2D double click, with no window of its own),
 * and Enter on the chosen card confirms it. The 2D click on a chosen card does nothing; here it confirms: the one departure.
 */
export function pressOutcome(p: PerkBase, selectedId: string | null | undefined): "none" | "select" | "confirm" {
  if (isLocked(p)) return "none";
  return p.id === selectedId ? "confirm" : "select";
}

/** Where the arrow keys take the choice (ArrowRight, ArrowDown forward; the 2D wraps round): the next card that can be chosen. */
export function stepChoice(perks: readonly PerkBase[], fromId: string, step: 1 | -1 | "first" | "last"): string | undefined {
  const enabled = perks.filter((p) => !isLocked(p));
  if (!enabled.length) return undefined;
  const at = enabled.findIndex((p) => p.id === fromId);
  if (step === "first") return enabled[0].id;
  if (step === "last") return enabled[enabled.length - 1].id;
  return enabled[(at + step + enabled.length) % enabled.length].id;
}

/** The key the offer set is replayed by: a new set of ids makes a new reveal (the 2D revealKey). */
export const revealKey = (perks: readonly PerkBase[]) => perks.map((p) => p.id).join("\\u0001");

/** Whether the cards stand in a row. "cards" always does, "list" never, and by default when the picker is wide enough. */
export function cardsInRow(variant: "cards" | "list" | undefined, width: number): boolean {
  if (variant === "cards") return true;
  if (variant === "list") return false;
  return width >= PERK_PICKER.wideWidth;
}

/** How many cards the row holds across: --n, the count held to four; four cards sit two by two between 560 and 720px. */
export function rowColumns(count: number, width: number): number {
  if (count === 4 && width >= PERK_PICKER.wideWidth && width < PERK_PICKER.twoColumnsBelow) return 2;
  return Math.min(count, PERK_PICKER.maxRow);
}

/** The width of one card of the row: minmax(0, 240px) of what the columns leave, the cards centred. */
export function rowCardWidth(columns: number, width: number, inRow: boolean): number {
  if (!inRow) return width - 2 * PERK_PICKER.cardsPadX;
  const inner = width - 2 * PERK_PICKER.cardsPadX;
  const each = (inner - PERK_PICKER.wideCardsGap * (columns - 1)) / columns;
  return Math.max(0, Math.min(PERK_PICKER.wideCardMax, each));
}

/** The rows of cards, in order, as the grid lays them: each row holds \`columns\` cards. */
export function rowsOf<T>(items: readonly T[], columns: number): T[][] {
  const rows: T[][] = [];
  for (let i = 0; i < items.length; i += Math.max(1, columns)) rows.push(items.slice(i, i + Math.max(1, columns)));
  return rows;
}

/** The lift a card stands at, in design px, up is positive: the chosen one 6px up, the one under the pointer 3px, the one pressed 2px down (translate: 0 2px). */
export function cardLift(state: { selected: boolean; hovered: boolean; pressed: boolean; locked: boolean }): number {
  if (state.locked) return 0;
  if (state.selected) return PERK_PICKER.selectedLift;
  if (state.pressed) return -PERK_PICKER.pressLift;
  if (state.hovered) return PERK_PICKER.hoverLift;
  return 0;
}

/** A box in design px from the top-left corner of the frame it is laid in (y down). */
export type PerkBox = { x: number; y: number; width: number; height: number };

/** The card's layout in design px: its height, its icon's box and each line's box, from the lines' measured heights. */
export type PerkCardLayout = { height: number; icon: PerkBox | null; lines: PerkBox[] };

/**
 * Lays one card out, as .gz-perks__card does: in a list, the icon on the left and the body beside it, the body
 * centred on the card's height; in the wide row, the icon on top and the body under it, centred on the card's width.
 * The card is never shorter than its minimum height. \`lines\` are the measured heights of the body's lines, top to bottom.
 */
export function layoutPerkCard(width: number, lines: readonly number[], hasIcon: boolean, wide: boolean): PerkCardLayout {
  const P = PERK_PICKER;
  const gap = P.bodyGap;
  const stack = lines.reduce((sum, h) => sum + h, 0) + gap * Math.max(0, lines.length - 1);
  if (!wide) {
    const pad = P.cardPadY;
    const icon = hasIcon ? P.iconSize : 0;
    const bodyX = P.cardPadX + (hasIcon ? icon + P.cardGap : 0);
    const bodyW = Math.max(0, width - bodyX - P.cardPadX);
    const height = Math.max(P.cardMinHeight, stack + 2 * pad, hasIcon ? icon + 2 * pad : 0);
    const top = (height - stack) / 2;
    let y = top;
    const boxes = lines.map((h) => {
      const box = { x: bodyX, y, width: bodyW, height: h };
      y += h + gap;
      return box;
    });
    return { height, icon: hasIcon ? { x: P.cardPadX, y: (height - icon) / 2, width: icon, height: icon } : null, lines: boxes };
  }
  const iconSize = P.wideIconSize;
  const top = P.wideCardPadTop;
  const iconBox = hasIcon ? { x: (width - iconSize) / 2, y: top, width: iconSize, height: iconSize } : null;
  const bodyTop = top + (hasIcon ? iconSize + P.cardGap : 0);
  const bodyW = Math.max(0, width - 2 * P.cardPadX);
  let y = bodyTop;
  const boxes = lines.map((h) => {
    const box = { x: P.cardPadX, y, width: bodyW, height: h };
    y += h + gap;
    return box;
  });
  const height = Math.max(P.cardMinHeight, y - gap + P.wideCardPadBottom);
  return { height, icon: iconBox, lines: boxes };
}


/** A line of a card's body, measured by its variant and wrapped at the body's width. */
export type PerkLine = { text: string; variant: "label-sm" | "strong" | "small" | "tiny"; tone: "auto" | "muted" };

/**
 * The lines a card's body holds, top to bottom: its meta (rarity and level), its name, its description, its stats,
 * its tags, and its lock reason. The 2D card draws the rarity as a badge chip; here it is the first line's text.
 */
export function cardLines(p: PerkBase & { description?: string; stats?: { label: string; value: string }[]; tags?: string[] }, labels: PerkPickerLabels = PERK_PICKER_LABELS, rarityLabels?: Record<string, { label: string }>): PerkLine[] {
  const lines: PerkLine[] = [];
  const rarity = p.rarity ? (rarityLabels?.[p.rarity]?.label ?? p.rarity) : null;
  const meta = [rarity, levelText(p, labels)].filter(Boolean).join(" · ");
  if (meta) lines.push({ text: meta, variant: "label-sm", tone: "muted" });
  lines.push({ text: plainName(p), variant: "strong", tone: "auto" });
  if (p.description) lines.push({ text: p.description, variant: "small", tone: "muted" });
  for (const stat of p.stats ?? []) lines.push({ text: \`\${stat.label}  \${stat.value}\`, variant: "small", tone: "muted" });
  if (p.tags?.length) lines.push({ text: p.tags.join(" · "), variant: "tiny", tone: "muted" });
  if (isLocked(p)) lines.push({ text: lockReason(p, labels), variant: "strong", tone: "auto" });
  return lines;
}
`;export{e as default};