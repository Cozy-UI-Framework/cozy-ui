var e=`// The kit's accordion (.gz-accordion in components.css, under Liquid Glass in glass.css, drawn in 2D by
// src/components/ui/accordion.tsx on Radix): the stacked boards, the trigger of each with its chevron, the
// unfolding of the open one, and the single/multiple choice of the root. Dependency-free: pnpm test.

/** A row of the accordion, as the 2D component takes it: its value, its trigger's title and its content. */
export type AccordionRow = {
  /** The value the root holds while the row is open. */
  value: string;
  /** The words of the trigger (.gz-accordion__trigger). */
  title: string;
  /** The words of the content (.gz-accordion__content). */
  content: string;
  /** A row whose trigger cannot be pressed or focused. */
  disabled?: boolean;
};

/** .gz-accordion__trigger: min-height 52px; its svg 18px (.gz-accordion__trigger svg); the 4px every
 * .gz-accordion__item keeps below itself; and the 4px of \`--gz-surface-wall\` the item stands on. */
export const ACCORDION = { triggerMin: 52, chevron: 18, margin: 4, drop: 4 } as const;

/** .gz-accordion__item, as its rule writes it: the plain surface face, and the two 4px shadows it stands on —
 * the 4px of --gz-surface-wall under it, and the ring of --gz-outline 3px (var(--gz-border-thick)) larger
 * behind that. */
export const ACCORDION_ITEM = {
  background: "var(--gz-surface)",
  boxShadow: "0 4px 0 var(--gz-surface-wall), 0 4px 0 var(--gz-border-thick) var(--gz-outline)",
} as const;

/** What the glass item keeps apart from what a glass surface paints (its tint, its sheen, its rim): the two
 * float shadows its rule adds, and none else (glass.css, the panels row). */
export const ACCORDION_GLASS = {
  drop: "0 18px 36px -16px rgb(0 0 0 / 0.3), 0 2px 6px rgb(0 0 0 / 0.06)",
} as const;

/** What .gz-accordion__trigger paints itself with, as its rule writes it: the satin dome over the plain surface,
 * over \`--gz-secondary\` 30% toward the surface while hovered, and the 2px of sunken surface the open one keeps
 * inside its bottom edge. Under Liquid Glass the face is transparent, and the hover is the clear fill. */
export const ACCORDION_TRIGGER = {
  background: "var(--gz-shadow-plastic), var(--gz-surface)",
  hover: "var(--gz-shadow-plastic), color-mix(in srgb, var(--gz-secondary) 30%, var(--gz-surface))",
  hoverGlass: "var(--gz-glass-fill)",
  openInset: "inset 0 -2px 0 var(--gz-surface-sunken)",
} as const;

/** The animations the open and the closing content play, as their rules write them (\`.gz-accordion__content[data-state]\`).
 * A pose carries their opacity; the height they unfold and fold is the board's own, tweened with the same tokens. */
export const ACCORDION_ANIMATION = {
  open: "gz-unfold var(--gz-motion-slow) var(--gz-motion-ease-out)",
  close: "gz-fold var(--gz-motion-base) ease-in",
} as const;

/** .gz-accordion__trigger svg: \`rotate: 90deg\` closed and -90deg open — the chevron of the kit points right, so
 * it reads down while the row is closed and up while it is open. */
export const CHEVRON_TURN = { closed: 90, open: -90 } as const;

/** A block of text measured the way SpatialText draws it, in design px. */
export type AccordionText = { width: number; height: number };

/** How tall a trigger stands, in design px: its title and \`var(--gz-space-3)\` of padding above and below, but
 * never less than the 52px the rule keeps for it. */
export function triggerHeight(title: AccordionText, padY: number): number {
  return Math.max(ACCORDION.triggerMin, 2 * padY + title.height);
}

/** How tall a content stands at its full, in design px: its words inside \`.gz-accordion__inner\`, which keeps
 * \`var(--gz-space-3)\` above them, \`var(--gz-space-4)\` at the sides and below. */
export function contentHeight(content: AccordionText, padTop: number, padBottom: number): number {
  return padTop + content.height + padBottom;
}

/** How tall a row's board stands now, in design px: its trigger, and the share of its content the unfold has
 * opened (a closed row keeps none of it). */
export function itemHeightOf(trigger: number, content: number, share: number): number {
  return trigger + Math.max(0, Math.min(1, share)) * content;
}

/** How far one row reaches down its list, in design px: its board and the gap of \`.gz-accordion\`
 * (\`var(--gz-space-3)\`) plus the 4px each item keeps below itself, which the row carries under its board. */
export function rowSizeOf(itemHeight: number, gap: number): number {
  return itemHeight + gap;
}

/** How far the whole stack goes, in design px: the rows together, less the trailing gap no row shows. */
export function stackHeight(rows: readonly number[], gap: number): number {
  const total = rows.reduce((sum, row) => sum + row, 0);
  return rows.length > 0 ? total - gap : 0;
}

/** A row measured as the rule lays it out: how tall its trigger stands, and how tall its content stands at its full, in design px. */
export type AccordionLaidRow = {
  row: AccordionRow;
  /** The title measured as the trigger sets it (md on the body line). */
  title: AccordionText;
  trigger: number;
  /** The content measured as the rule sets it (sm on the body line). */
  content: AccordionText;
  full: number;
};

/** The room the rule gives the words of a row, in design px: the trigger's padding at the sides and above and below its title, the gap before its chevron, and the inner's padding above its words, at their sides and below them. */
export type AccordionRoom = { padX: number; chevronGap: number; innerPadTop: number; innerPadX: number; padY: number; innerPadBottom: number };

/** Measures a block of text the way SpatialText draws it, in design px, inside a longest line. */
export type AccordionMeasure = (text: string, variant: "body" | "small", maxWidth: number) => AccordionText;

/**
 * The rows of a stack \`width\` design px wide, inside its \`border\`, measured as the rule lays them out: the title
 * beside the room the chevron takes, the content inside the inner's own padding. The stack lays itself out by
 * it, and so may whoever frames the stack before it stands.
 */
export function layoutAccordionRows(rows: readonly AccordionRow[], width: number, border: number, room: AccordionRoom, measure: AccordionMeasure): AccordionLaidRow[] {
  const innerWidth = Math.max(0, width - 2 * border);
  const wordsWidth = Math.max(0, innerWidth - 2 * room.padX - ACCORDION.chevron - room.chevronGap);
  return rows.map((row) => {
    const title = measure(row.title, "body", wordsWidth);
    const content = measure(row.content, "small", Math.max(0, innerWidth - 2 * room.innerPadX));
    return { row, title, content, trigger: triggerHeight(title, room.padY), full: contentHeight(content, room.innerPadTop, room.innerPadBottom) };
  });
}

/** How tall the stack stands with the rows in \`open\` open and the rest closed, in design px. */
export function accordionHeight(laid: readonly AccordionLaidRow[], open: readonly string[], gap: number): number {
  return stackHeight(
    laid.map((row) => rowSizeOf(itemHeightOf(row.trigger, row.full, accordionIsOpen(open, row.row.value) ? 1 : 0), gap)),
    gap,
  );
}

/** The open values as the root holds them, a list whichever type it is: a single choice of "" is none. */
export const toOpenList = (value: string | string[] | undefined): string[] | undefined =>
  value === undefined ? undefined : Array.isArray(value) ? value : value === "" ? [] : [value];

/** Whether a row is open. */
export function accordionIsOpen(open: readonly string[], value: string): boolean {
  return open.includes(value);
}

/**
 * The open values after a row's trigger is pressed, as Radix's root keeps them: a single root opens the pressed
 * row alone — and closes it again only when the root is collapsible; a multiple root toggles the row among the
 * open ones.
 */
export function accordionPress(type: "single" | "multiple", collapsible: boolean, open: readonly string[], value: string): string[] {
  if (type === "multiple") return open.includes(value) ? open.filter((held) => held !== value) : [...open, value];
  if (open.includes(value)) return collapsible ? [] : [...open];
  return [value];
}
`;export{e as default};