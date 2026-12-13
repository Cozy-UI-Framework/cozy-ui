var e=`// The kit's order board (.gz-orders in components.css, its Liquid Glass half in glass.css, drawn in 2D by OrderBoard in
// src/components/ui/order-board.tsx): what an order is, the status and urgency the 2D board derives from the clock, the
// labels it reads, the rule's own words and lengths, and the arithmetic of its notes (columns, rows, heights). The 2D
// helpers are copied here, because the foundation cannot import a module that loads React: tests/spatial-order-board.test.mjs
// runs the 2D functions' own source against these. Dependency-free: pnpm test.
import { autoFill } from "./layout";
import { formatDuration } from "./game-time";

export type OrderStatus = "open" | "delivered" | "expired";

/** An item an order asks for, or a reward. \`icon\` is a node or an image URL, as the 2D component takes it. */
export type OrderItemLike = { id: string; name: string; icon?: unknown; qty: number };

/** An order as the 2D board reads it: its customer, what it needs, what it pays, when it runs out and its status. */
export type OrderLike<T = unknown> = {
  id: string;
  customer: { name: string; portrait?: unknown };
  items: OrderItemLike[];
  reward: { currencies?: Record<string, number>; items?: OrderItemLike[] };
  endsAt?: number;
  status?: OrderStatus;
  data?: T;
};

/** Every built-in string of the board, as the 2D labels are. \`{time}\` and \`{name}\` are replaced. */
export type OrderBoardLabels = {
  board: string;
  deliver: string;
  needs: string;
  reward: string;
  timeLeft: string;
  noLimit: string;
  delivered: string;
  expired: string;
  discard: string;
  missing: string;
  newOrdersIn: string;
  empty: string;
};

/** The 2D DEFAULT_LABELS, word for word. */
export const DEFAULT_ORDER_BOARD_LABELS: OrderBoardLabels = {
  board: "Orders",
  deliver: "Deliver",
  needs: "Needs",
  reward: "Reward",
  timeLeft: "{time} left",
  noLimit: "No time limit",
  delivered: "Delivered",
  expired: "Expired",
  discard: "Discard order from {name}",
  missing: "Missing items",
  newOrdersIn: "New orders in {time}",
  empty: "No orders right now.",
};

/** The 2D fill: every {key} of the text that the vars name is replaced, the rest is kept. */
export function fillOrderText(text: string, vars: Record<string, string | number>): string {
  return text.replace(/\\{(\\w+)\\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
}

/** True when \`have\` covers every item of the order (the 2D canDeliver). */
export function canDeliver(order: Pick<OrderLike<unknown>, "items">, have: Record<string, number>): boolean {
  return order.items.every((it) => (have[it.id] ?? 0) >= it.qty);
}

/** Milliseconds left on an order at \`now\`, or null when it has no time limit. */
export function timeLeftOf(order: Pick<OrderLike<unknown>, "endsAt">, now: number): number | null {
  return order.endsAt != null ? order.endsAt - now : null;
}

/**
 * The status the board draws: delivered when it is marked so; expired when it is marked expired or its time has run out;
 * open otherwise (the 2D status line).
 */
export function orderStatus(order: Pick<OrderLike<unknown>, "endsAt" | "status">, now: number): OrderStatus {
  const left = timeLeftOf(order, now);
  if (order.status === "delivered") return "delivered";
  if (order.status === "expired" || (left != null && left <= 0)) return "expired";
  return "open";
}

/** An open order is urgent when less than \`urgentBelow\` ms are left (the 2D urgent flag). */
export function isUrgent(status: OrderStatus, left: number | null, urgentBelow: number): boolean {
  return status === "open" && left != null && left < urgentBelow;
}

/** The time text of an order: what is left while it is open, nothing once it is closed, "No time limit" without a limit. */
export function timeText(status: OrderStatus, left: number | null, labels: OrderBoardLabels): string {
  if (left == null) return labels.noLimit;
  return status === "open" ? fillOrderText(labels.timeLeft, { time: formatDuration(left, "short") }) : "";
}

/** The header's countdown text, while the next batch of orders is still to come (the 2D refresh chip). */
export function refreshText(refreshAt: number, now: number, labels: OrderBoardLabels): string {
  return fillOrderText(labels.newOrdersIn, { time: formatDuration(refreshAt - now, "short") });
}

/** The tilt of a note: one of six, by its place in the board (the 2D --tilt). */
export const ORDER_TILT = [-1.2, 0.8, -0.5, 1.1, -0.9, 0.5] as const;
export function tiltOf(index: number): number {
  return ORDER_TILT[index % ORDER_TILT.length];
}

/** The line each item of a note says of itself, as the 2D item row's aria-label does. */
export function itemLabel(item: OrderItemLike, have: Record<string, number>, labels: OrderBoardLabels): string {
  const got = have[item.id] ?? 0;
  const short = got < item.qty;
  return \`\${item.name}, \${got} of \${item.qty}\${short ? \`, \${labels.missing}\` : ""}\`;
}

/** Whether an item row is short of what the order needs (the 2D data-short). */
export function isShort(item: OrderItemLike, have: Record<string, number>): boolean {
  return (have[item.id] ?? 0) < item.qty;
}

/** The rule's own numbers, as .gz-orders writes them (px unless it says em or a token). */
export const ORDER_RULE = {
  /** .gz-orders__grid: gap 22px 16px, padding 10px 4px 4px. */
  gapY: 22,
  gapX: 16,
  padTop: 10,
  padX: 4,
  padBottom: 4,
  /** .gz-orders: gap var(--gz-space-3). */
  headGap: 12,
  /** .gz-orders__note: gap var(--gz-space-2), padding var(--gz-space-4) var(--gz-space-3) var(--gz-space-3), margin-bottom 4px, a 0 4px 0 drop. */
  noteGap: 8,
  notePadTop: 16,
  notePadX: 12,
  notePadBottom: 12,
  noteMarginBottom: 4,
  noteDrop: 4,
  /** .gz-orders__pin: 16px, top -9px, centred on the note's top edge. */
  pin: 16,
  pinTop: -9,
  /** .gz-orders__discard: 44px at the top right; its glyph 16px. */
  discard: 44,
  discardGlyph: 16,
  /** .gz-orders__who: gap var(--gz-space-2), padding-right 36px; its portrait 44px; the text gap 2px. */
  whoGap: 8,
  whoPadRight: 36,
  portrait: 44,
  whoTextGap: 2,
  /** .gz-orders__items: gap 6px; .gz-orders__slot 44px beside the name. */
  itemsGap: 6,
  slot: 44,
  itemGap: 8,
  /** .gz-orders__reward: padding-top var(--gz-space-2), border-top 2px dashed; gap 4px var(--gz-space-3). */
  rewardPadTop: 8,
  rewardBorder: 2,
  rewardGapY: 4,
  rewardGapX: 12,
  /** .gz-orders__prize-icon: 20px; .gz-orders__prizes gap 4px 10px; .gz-orders__prize gap 4px. */
  prizeIcon: 20,
  prizesGapY: 4,
  prizesGapX: 10,
  prizeGap: 4,
  /** .gz-orders__deliver: width 100%, min-height 44px. */
  deliverMinHeight: 44,
  /** .gz-orders__stamp > span: padding 4px 18px, border 4px, rotate -10deg. */
  stampPadY: 4,
  stampPadX: 18,
  stampBorder: 4,
  stampRotate: -10,
  /** .gz-orders__refresh: padding 4px 12px, a pill. */
  refreshPadY: 4,
  refreshPadX: 12,
  /** The type, in px: .gz-orders__title font-size lg (20); the customer's name at the body size (16); the time and the
   * label, font-size xs (12); the item name and count, the prize, the refresh chip, font-size sm (14); the stamp, font-size xl (24).
   * Every line is at 1.2. */
  titleFontPx: 20,
  nameFontPx: 16,
  timeFontPx: 12,
  labelFontPx: 12,
  itemFontPx: 14,
  refreshFontPx: 14,
  stampFontPx: 24,
  textLineHeight: 1.2,
  /** Letter spacing (em) of the label (0.04em) and of the stamp (0.08em). */
  labelLetterSpacing: 0.04,
  stampLetterSpacing: 0.08,
  /** The discard button sits 2px from the note's top and right edges. */
  discardInset: 2,
  /** The gap between the item rows of a note: the items' own gap 6px. */
  itemRowGap: 6,
} as const;

/** The words the note paints with: the gradient over the note's own tint of --gz-reward, and the drop it throws. */
export const ORDER_PAINT = {
  /** .gz-orders__note: background var(--gz-shadow-plastic), then the gradient. */
  note: "var(--gz-shadow-plastic), linear-gradient(180deg, color-mix(in srgb, var(--gz-reward) 16%, var(--gz-surface-top)), color-mix(in srgb, var(--gz-reward) 6%, var(--gz-surface)))",
  /** .gz-orders__note[data-status="delivered"|"expired"]: background var(--gz-surface-sunken). */
  closed: "var(--gz-surface-sunken)",
  /** .gz-orders__note: box-shadow inset 0 3px 0 rgb(255 255 255 / 0.4), 0 4px 0 var(--gz-outline). */
  noteShadow: "inset 0 3px 0 rgb(255 255 255 / 0.4), 0 4px 0 var(--gz-outline)",
  /** The light inside the top edge of a note: the inset of noteShadow, painted over the note's background. */
  noteLight: "inset 0 3px 0 rgb(255 255 255 / 0.4)",
  /** .gz-orders__reward: border-top 2px dashed color-mix(in srgb, var(--gz-text-muted) 45%, transparent). */
  dashed: "color-mix(in srgb, var(--gz-text-muted) 45%, transparent)",
  /** .gz-orders__note[data-ready]: the border turns toward success. */
  ready: "color-mix(in srgb, var(--gz-success) 70%, var(--gz-outline))",
  /** .gz-orders__stamp > span: the border and ink of a delivered stamp; an expired one is danger. */
  stampBorder: "var(--gz-success)",
  stampInk: "color-mix(in srgb, var(--gz-success) 55%, var(--gz-text))",
  expiredBorder: "var(--gz-danger)",
  expiredInk: "var(--gz-danger-ink)",
} as const;

/** The animations the board plays, as its rule writes them. */
export const ORDER_ANIMATION = {
  /** .gz-orders__time[data-urgent]: gz-glint 1.2s ease-in-out infinite. */
  glint: "gz-glint 1.2s ease-in-out infinite",
  /** .gz-orders__stamp > span: gz-stamp 420ms var(--gz-motion-ease-bounce) both. */
  stamp: "gz-stamp 420ms var(--gz-motion-ease-bounce) both",
} as const;

/** The opacity of what a closed note holds, but its stamp and its pin (.gz-orders__note[data-status] > :not(...)). */
export const ORDER_CLOSED_OPACITY = 0.45;

/**
 * How many notes a row of the board holds: the 2D grid's repeat(auto-fill, minmax(min(var(--card), 100%), 1fr)), so the
 * same count as the kit's autoFill of the board's width, the card's smallest width and the grid's gap.
 */
export function noteColumns(width: number, cardSize: number, gapX = ORDER_RULE.gapX): number {
  return autoFill(width, cardSize, gapX);
}

/** The width of one note of a row of \`columns\`: the row's width, less the gaps, shared out. */
export function noteWidth(width: number, columns: number, gapX = ORDER_RULE.gapX): number {
  return (width - (columns - 1) * gapX) / columns;
}

/** The orders, cut into the rows of \`columns\` the board lays them in. */
export function rowsOfNotes<T>(orders: readonly T[], columns: number): T[][] {
  const rows: T[][] = [];
  for (let at = 0; at < orders.length; at += columns) rows.push(orders.slice(at, at + columns));
  return rows;
}

/**
 * The height of a note: its padding, its who-row (the portrait), the label of its needs, its item rows (one 44px slot
 * each, with the rule's 6px between them), its reward row (its dashed rule and the taller of a prize and the price, the
 * stamp aside), its deliver button, and the rule's 8px between the parts of the note. \`labelHeight\` is the measured line of
 * the label; \`prizeHeight\` the tallest prize or price of the reward (20px for an item icon).
 */
export function orderNoteHeight(items: number, labelHeight: number, prizeHeight: number): number {
  const parts = [ORDER_RULE.portrait, labelHeight, items > 0 ? items * ORDER_RULE.slot + (items - 1) * ORDER_RULE.itemRowGap : 0, ORDER_RULE.rewardBorder + ORDER_RULE.rewardPadTop + prizeHeight, ORDER_RULE.deliverMinHeight];
  const gaps = (parts.length - 1) * ORDER_RULE.noteGap;
  return ORDER_RULE.notePadTop + parts.reduce((sum, part) => sum + part, 0) + gaps + ORDER_RULE.notePadBottom;
}

/** The height of one row of notes: its tallest note, and the rule's gap below it (.gz-orders__grid's row gap). */
export function orderRowHeight(heights: readonly number[]): number {
  return Math.max(0, ...heights) + ORDER_RULE.gapY;
}
`;export{e as default};