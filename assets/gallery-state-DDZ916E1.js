var e=`// The arithmetic of the kit's gallery (.gz-gallery in components.css, its Liquid Glass half in glass.css, drawn
// in 2D by src/components/ui/gallery.tsx on the shared pieces of game-core.tsx): the board is the shared game
// board's rule — the one \`.gz-inventory, .gz-character, .gz-gallery\` says together, kept once in
// inventory-state.ts and held here against the same selector — with the head of .gz-gallery__head (the title
// and the found/total progress of .gz-gallery__progress on .gz-statbar's track and fill) and the tools row the
// gallery shows with the bag's (layoutInventoryTools). The grid of cards, its auto-filled columns of at least
// --card, the card's own boxes, the viewer's stage and nav, the filter of the tabs and the search, and the
// viewer's step through what is openable are here. Dependency-free: pnpm test.
import { BUTTON, buttonWidth } from "./button-state";
import { autoFill, type LayoutBox } from "./layout";
import type { TextBlock } from "./paint";
import { ITEMINFO } from "./item-info-state";
import { INVENTORY_HEAD as GALLERY_HEAD_LOCAL, layoutInventoryTools, type InventoryToolsLayout, type InventoryToolsMeasure, type InventoryToolsSpec } from "./inventory-state";

/** The lengths and numbers of .gz-gallery and its pieces, each the rule's own figure. */
export const GALLERY = {
  /** The 2D cardSize default: the least width a column of the grid gives a card (--card). */
  card: 132,
  /** .gz-gallery__art: width var(--art, 74%), a square. */
  artFill: 0.74,
  /** .gz-gallery__grid: gap var(--gz-space-3). */
  gridGap: 12,
  /** .gz-gallery__card: gap 4px, padding var(--gz-space-3) var(--gz-space-2) var(--gz-space-2). */
  cellGap: 4,
  padTop: 12,
  padX: 8,
  padBottom: 8,
  /** .gz-gallery__card:hover — translate: 0 -3px; :active — translate: 0 2px; the solid drop its box-shadow
     throws (0 4px 0 var(--gz-outline), 2px while it is held). */
  hoverLift: 3,
  pressSink: 2,
  drop: 4,
  /** .gz-gallery__badge: right 6px top 6px, padding 1px 7px, at 11px. */
  badgeRight: 6,
  badgeTop: 6,
  badgePadX: 7,
  badgePadY: 1,
  badgeSize: 11,
  /** .gz-gallery__progress: gap 4px, flex 1 1 180px, max-width 280px. */
  progressGap: 4,
  progressMin: 180,
  progressMax: 280,
  /** .gz-statbar__track: height 14px. */
  trackHeight: 14,
  /** .gz-gallery__viewer: max-width 420px. */
  viewerWidth: 420,
  /** .gz-gallery__stage: 220px square; its art fills 78% of it. */
  stageSide: 220,
  stageArtFill: 0.78,
  /** .gz-gallery__name: font-size sm on a 1.25 line. */
  nameLine: 1.25,
  /** .gz-gallery__card[data-locked] .gz-gallery__art > *: brightness(0) at 28% of itself; the stage's: at 30%. */
  lockedArtFilter: "brightness(0)",
  lockedArtAlpha: 0.28,
  lockedStageFilter: "brightness(0)",
  lockedStageAlpha: 0.3,
  /** .gz-inventory__empty: the rule's --gz-space-4 round the muted line. */
  emptyPad: 16,
} as const;

/** The shared game board, as its rule paints it in plastic — the words are inventory-state's own (the same
   rule names all three boards); the tests hold them against \`.gz-gallery\` too. */
export { INVENTORY_BOARD as GALLERY_BOARD, INVENTORY_GLASS as GALLERY_GLASS, INVENTORY_PADDING as GALLERY_PADDING, INVENTORY_GAP as GALLERY_GAP, INVENTORY_HEAD as GALLERY_HEAD } from "./inventory-state";

/** .gz-statbar__track, as its rule paints it in plastic; the gallery's progress bar is one. */
export const GALLERY_TRACK = {
  border: "var(--gz-border-thin) solid var(--gz-outline)",
  background: "var(--gz-surface-sunken)",
  boxShadow: "var(--gz-shadow-well)",
} as const;

/** .gz-statbar__track under Liquid Glass (glass.css). */
export const GALLERY_TRACK_GLASS = {
  borderColor: "color-mix(in srgb, var(--gz-outline) 30%, transparent)",
  background: "color-mix(in srgb, var(--gz-surface-sunken) 46%, transparent)",
  boxShadow: "var(--gz-glass-rim), inset 0 2px 6px rgb(0 0 0 / 0.12)",
} as const;

/** .gz-statbar__fill, as its rule paints it; the gallery fills its progress in --gz-reward. */
export const GALLERY_FILL = {
  fill: "var(--gz-reward)",
  background: "linear-gradient(180deg, rgb(255 255 255 / 0.5) 0 25%, transparent 55%), var(--fill, var(--gz-success))",
  transition: "width var(--gz-motion-slow) var(--gz-motion-ease-bounce)",
} as const;

/** .gz-gallery__card, as its rule paints it in plastic: the rarity wash fading into the surface, the light
   along the top edge, the 4px drop of outline (2px while it is held, pressed 2px down). */
export const GALLERY_CARD = {
  border: "var(--gz-border-thick) solid color-mix(in srgb, var(--rarity, var(--gz-outline)) 65%, var(--gz-outline))",
  background: "linear-gradient(180deg, color-mix(in srgb, var(--rarity, var(--gz-surface-top)) 16%, var(--gz-surface-top)), var(--gz-surface) 70%)",
  boxShadow: "inset 0 3px 0 rgb(255 255 255 / 0.4), 0 4px 0 var(--gz-outline)",
  pressBoxShadow: "inset 0 3px 0 rgb(255 255 255 / 0.4), 0 2px 0 var(--gz-outline)",
  transition: "translate var(--gz-motion-fast) var(--gz-motion-ease-bounce)",
} as const;

/** .gz-gallery__card under Liquid Glass (glass.css), the rule for the cards that are not locked. */
export const GALLERY_CARD_GLASS = {
  border: "color-mix(in srgb, var(--rarity, rgb(255 255 255)) 50%, transparent)",
  background: "var(--gz-glass-sheen), color-mix(in srgb, var(--rarity, var(--gz-surface)) 12%, color-mix(in srgb, var(--gz-surface) var(--gz-glass-board), transparent))",
  boxShadow: "var(--gz-glass-rim), var(--gz-glass-float)",
} as const;

/** .gz-gallery__card[data-locked] in plastic: the sunken face on the rule's own well (its dashed border-style
   is a DOM border, which a canvas stroke has no rule-given pattern of). Under glass the locked card keeps the
   base rules: glass.css says nothing of it. */
export const GALLERY_CARD_LOCKED = {
  background: "var(--gz-surface-sunken)",
  boxShadow: "var(--gz-shadow-well)",
} as const;

/** .gz-gallery__badge: the reward chip in the card's corner. */
export const GALLERY_BADGE = {
  border: "var(--gz-border-thin) solid var(--gz-outline)",
  background: "var(--gz-reward)",
  color: "var(--gz-reward-text)",
} as const;

/** .gz-gallery__stage: the rarity's halo round the art, and the pop the rule plays on the art. */
export const GALLERY_STAGE = {
  background: "radial-gradient(circle at 50% 45%, color-mix(in srgb, var(--rarity, var(--gz-reward)) 40%, transparent), transparent 68%)",
  animation: "gz-pop var(--gz-motion-slow) var(--gz-motion-ease-out)",
} as const;

/* ------------------------------------------------------------------ what the tools and the filter show */

/** What of the 2D GalleryEntry the gallery reads, everything already read as strings (the React nodes are
   DOM, and the art's <svg> is the component's own SpatialGalleryEntry to carry). */
export type GalleryEntry = {
  id: string;
  name: string;
  /** Plain-text name for the search and the accessible labels (defaults to the name). */
  label?: string;
  /** The art as an image URL, as the 2D GameIcon draws a string. */
  image?: string;
  rarity?: string;
  /** The group id the tab of the same id filters by. */
  group?: string;
  /** false shows a silhouette and hides the name. Default true. */
  unlocked?: boolean;
  /** Small text under the name, e.g. "Spring · River". */
  caption?: string;
  description?: string;
  /** Shown on the card corner, e.g. "×3" or "New". */
  badge?: string;
  /** Anything the app needs, handed back in onOpenChange, as the 2D data is. */
  data?: unknown;
};

/** A group of the tablist, as the 2D GalleryGroup is, its label already read as a string. */
export type GalleryGroup = { id: string; label: string };

/** The 2D plain(): the label, or the name where it is a string, or the id. */
export function galleryPlain(entry: Pick<GalleryEntry, "name" | "label" | "id">): string {
  return entry.label ?? entry.name;
}

/** Whether an entry shows itself: unlocked, as the 2D (e.unlocked ?? true) reads it. */
export function galleryUnlocked(entry: Pick<GalleryEntry, "unlocked">): boolean {
  return entry.unlocked ?? true;
}

/** Whether an entry opens: openLocked lets the silhouettes open too, as the 2D openable is. */
export function galleryOpenable(entry: Pick<GalleryEntry, "unlocked">, openLocked: boolean): boolean {
  return openLocked || galleryUnlocked(entry);
}

/**
 * What the tools show, as the 2D visible is: every entry of the chosen group — "__all" for all of them — and,
 * where a query stands, only the found ones whose plain name carries its words (trimmed, caseless).
 */
export function galleryVisible(entries: readonly GalleryEntry[], groupId: string, query: string): GalleryEntry[] {
  const q = query.trim().toLowerCase();
  return entries.filter(
    (entry) => (groupId === "__all" || entry.group === groupId) && (!q || (galleryUnlocked(entry) && galleryPlain(entry).toLowerCase().includes(q))),
  );
}

/** How many of the collection are found, as the 2D found is. */
export function galleryFound(entries: readonly GalleryEntry[]): number {
  return entries.filter((entry) => galleryUnlocked(entry)).length;
}

/**
 * The entry the viewer steps to, as the 2D step is: the next one over — or back — that opens, wrapping round
 * the visible entries, skipping the locked where openLocked is false. -1 when none opens (an empty viewer).
 */
export function galleryStep(from: number, direction: number, openableAt: (index: number) => boolean, total: number): number {
  if (from < 0) return -1;
  for (let k = 1; k <= total; k++) {
    const at = (((from + direction * k) % total) + total) % total;
    if (openableAt(at)) return at;
  }
  return -1;
}

/* ------------------------------------------------------------------ the head and its progress */

/** Measures one line the way the gallery draws it, in design px. "display" is the viewer's name, at the kit's own xl. */
export type GalleryMeasure = (text: string, role: "title" | "name" | "display" | "small" | "meta" | "badge" | "button", maxWidth?: number) => TextBlock;

/** How many columns of at least \`card\` design px, \`gap\` apart, fill \`inner\` px: the 2D auto-fill. */
export function galleryColumns(inner: number, card: number, gap: number): number {
  return Math.max(1, autoFill(inner, card, gap));
}

/** How wide a card stands when the row's columns share it: the 1fr of \`minmax(var(--card), 1fr)\`. */
export function galleryCardWidth(inner: number, columns: number, gap: number): number {
  return Math.max(0, (inner - gap * (columns - 1)) / columns);
}

/** The head of the board: the title, with the found/total progress beside it when there is one. */
export type GalleryHeadSpec = {
  title: string | null;
  progress: { found: number; total: number } | null;
  /** The word before the count: the 2D progressLabel, "Found". */
  progressLabel: string;
};

export type GalleryHeadLayout = {
  /** How tall the head stands. */
  height: number;
  title: LayoutBox | null;
  /** The progress block: its label line and the track under it, at the row's right. */
  progress: LayoutBox | null;
  progressLabel: LayoutBox | null;
  progressText: string | null;
  track: LayoutBox | null;
};

/**
 * Lays the head out across \`width\` design px, as .gz-gallery__head wraps: the title at its own size, the
 * progress — its "Found n / total" line and the 14px track under it — at the row's right, from 180px and up to
 * 280px while the two share the row, all of its width under the title when they do not.
 */
export function layoutGalleryHead(width: number, spec: GalleryHeadSpec, measure: GalleryMeasure): GalleryHeadLayout {
  const titleBlock = spec.title != null ? measure(spec.title, "title") : null;
  const progressText = spec.progress ? \`\${spec.progressLabel} \${spec.progress.found} / \${spec.progress.total}\` : null;
  const labelBlock = progressText ? measure(progressText, "small") : null;
  const progressHeight = labelBlock ? labelBlock.height + GALLERY.progressGap + GALLERY.trackHeight : 0;
  const shares = titleBlock != null && labelBlock != null && titleBlock.width + GALLERY_HEAD_LOCAL.columnGap + GALLERY.progressMin <= width;
  const progressWidth = labelBlock
    ? shares
      ? Math.min(GALLERY.progressMax, Math.max(GALLERY.progressMin, width - (titleBlock?.width ?? 0) - GALLERY_HEAD_LOCAL.columnGap))
      : Math.min(GALLERY.progressMax, width)
    : 0;
  const height = Math.max(titleBlock?.height ?? 0, labelBlock ? progressHeight : 0);
  const under = !shares && labelBlock != null && titleBlock != null;
  const progressTop = under ? titleBlock.height + GALLERY_HEAD_LOCAL.rowGap : (height - progressHeight) / 2;
  return {
    height: under ? titleBlock.height + GALLERY_HEAD_LOCAL.rowGap + progressHeight : height,
    title: titleBlock ? { x: 0, y: under ? 0 : (height - titleBlock.height) / 2, width: titleBlock.width, height: titleBlock.height } : null,
    progress: labelBlock ? { x: width - progressWidth, y: progressTop, width: progressWidth, height: progressHeight } : null,
    progressLabel: labelBlock && progressText
      ? { x: width - progressWidth, y: progressTop, width: labelBlock.width, height: labelBlock.height }
      : null,
    progressText,
    track: labelBlock
      ? { x: width - progressWidth, y: progressTop + GALLERY.progressGap + labelBlock.height, width: progressWidth, height: GALLERY.trackHeight }
      : null,
  };
}

/* ------------------------------------------------------------------ a card of the grid */

/** What of an entry a card shows, as the 2D cell reads it: the locked one the lockedName and the silhouette
   (the art itself is the component's to draw). */
export type GalleryCardSpec = {
  name: string;
  locked: boolean;
  caption: string | null;
  badge: string | null;
};

export type GalleryCardLayout = {
  /** How tall the card stands: its rows and its padding. */
  height: number;
  art: LayoutBox;
  name: LayoutBox;
  caption: LayoutBox | null;
  badge: LayoutBox | null;
};

/** The lengths a card lays itself out with, in design px: GALLERY's own slice, resolved once by the component. */
export type GalleryCardMetrics = {
  padTop: number;
  padX: number;
  padBottom: number;
  gap: number;
  artFill: number;
  nameLine: number;
};

/** Lays a card of \`width\` design px out: the art at --art of the width, the name, the caption under it, and
   the badge in its corner — the rows .gz-gallery__card's own grid lays (auto, auto, 1fr), top-aligned. */
export function layoutGalleryCard(width: number, spec: GalleryCardSpec, m: GalleryCardMetrics, measure: GalleryMeasure): GalleryCardLayout {
  const inner = Math.max(0, width - 2 * m.padX);
  const side = inner * m.artFill;
  const art: LayoutBox = { x: m.padX + (inner - side) / 2, y: m.padTop, width: side, height: side };
  const nameBlock = measure(spec.name, "name", inner);
  const name: LayoutBox = { x: m.padX, y: art.y + side + m.gap, width: inner, height: nameBlock.height };
  const captionBlock = spec.caption != null && !spec.locked ? measure(spec.caption, "meta", inner) : null;
  const caption: LayoutBox | null = captionBlock ? { x: m.padX, y: name.y + nameBlock.height + m.gap, width: inner, height: captionBlock.height } : null;
  const badgeBlock = spec.badge != null && !spec.locked ? measure(spec.badge, "badge") : null;
  const badge: LayoutBox | null = badgeBlock
    ? {
        x: width - GALLERY.badgeRight - (badgeBlock.width + 2 * GALLERY.badgePadX),
        y: GALLERY.badgeTop,
        width: badgeBlock.width + 2 * GALLERY.badgePadX,
        height: badgeBlock.height + 2 * GALLERY.badgePadY,
      }
    : null;
  return {
    height: m.padTop + side + m.gap + nameBlock.height + (captionBlock ? m.gap + captionBlock.height : 0) + m.padBottom,
    art,
    name,
    caption,
    badge,
  };
}

/* ------------------------------------------------------------------ the board */

/** The lengths the board lays itself out with, in design px: the shared rule's padding and gap, the grid's. */
export type GalleryMetrics = {
  /** --gz-space-4 of padding round the board's rows. */
  padding: number;
  /** --gz-space-3, the gap of the shared board: between the head, the tools and the grid. */
  gap: number;
  /** .gz-gallery__grid's gap: var(--gz-space-3). */
  gridGap: number;
  /** --card: the least width a column gives a card. */
  card: number;
};

/** What the board lays out: the head and the tools laid out already, the cards, a fixed height, the empty line. */
export type GalleryBoardSpec = {
  head: GalleryHeadLayout | null;
  tools: InventoryToolsLayout | null;
  /** How tall each row of cards stands (the tallest card of it, as grid-auto-rows: 1fr evens them). */
  rowHeights: number[];
  /** The fixed card height (--card-h), when the app gives one: every row stands that tall. */
  cardHeight: number | null;
  /** The empty line, when nothing stands in the grid. */
  emptyText: string | null;
};

export type GalleryBoardLayout = {
  /** How tall the board stands: the 2D board grows with its content, and so does this one. */
  height: number;
  head: LayoutBox | null;
  tools: LayoutBox | null;
  /** The window the rows of cards stand in, inside the rule's padding; the scrollbar stands along its inner edge. */
  window: LayoutBox;
  /** How many columns the grid lays, and how wide each card stands (1fr of the row, as the 2D grid fills it). */
  columns: number;
  cardWidth: number;
  rows: number;
  /** What the rows take when all are shown: the rows and their gaps. */
  rowsHeight: number;
  /** The empty message in the box \`.gz-inventory__empty\` stands in, when nothing stands in the grid. */
  empty: LayoutBox | null;
};

/**
 * Lays a board of \`width\` design px out at kit sizes: the head, the tools and the grid of cards a board gap
 * apart, inside the rule's padding — the columns as many cards of at least --card as the width fills
 * (auto-fill), each card standing at its 1fr share of the row, the rows as tall as the tallest card of the
 * row (or --card-h, where the app gives one) — and the empty message in its own box when the grid holds
 * nothing. \`windowHeight\` is the height the window is given: what all the rows take by default.
 */
export function layoutGalleryBoard(width: number, m: GalleryMetrics, spec: GalleryBoardSpec, windowHeight: number | null, measure: GalleryMeasure): GalleryBoardLayout {
  const inner = Math.max(0, width - 2 * m.padding);
  const columns = galleryColumns(inner, m.card, m.gridGap);
  const cardWidth = galleryCardWidth(inner, columns, m.gridGap);
  const rows = spec.rowHeights.length;
  const rowsHeight = spec.rowHeights.reduce((sum, one) => sum + one, 0) + Math.max(0, rows - 1) * m.gridGap;
  const empty = spec.emptyText != null ? measure(spec.emptyText, "small") : null;
  let top = m.padding;
  const head = spec.head ? { x: m.padding, y: top, width: inner, height: spec.head.height } : null;
  if (spec.head) top += spec.head.height + m.gap;
  const tools = spec.tools ? { x: m.padding, y: top, width: inner, height: spec.tools.height } : null;
  if (spec.tools) top += spec.tools.height + m.gap;
  const window: LayoutBox = {
    x: m.padding,
    y: top,
    width: inner,
    height: empty ? empty.height + 2 * GALLERY.emptyPad : (windowHeight ?? rowsHeight),
  };
  return {
    height: top + window.height + m.padding,
    head,
    tools,
    window,
    columns,
    cardWidth,
    rows,
    rowsHeight,
    empty: empty ? { x: m.padding, y: top, width: inner, height: empty.height + 2 * GALLERY.emptyPad } : null,
  };
}

/** The row a card of the grid stands in, as a grid fills row by row. */
export function galleryRowOf(index: number, columns: number): number {
  return columns > 0 ? Math.floor(index / columns) : 0;
}

/* ------------------------------------------------------------------ the viewer */

/** The lengths the viewer lays itself out with, in design px. */
export type GalleryViewerMetrics = {
  /** .gz-dialog's own grid gap between its rows (var(--gz-space-4), as SpatialBoardBody lays them). */
  gap: number;
  /** .gz-gallery__stage: 220px square, its art at 78%. */
  stage: number;
  stageArtFill: number;
  /** .gz-button--sm of the nav: 36px tall, 12px of side padding — the lengths item-info's actions keep — and the room each keeps under itself. */
  buttonHeight: number;
  buttonPadX: number;
  buttonMargin: number;
  /** How wide a nav button's border is: --gz-border-thick in plastic, none under Liquid Glass (a capsule). */
  buttonBorder: number;
  /** .gz-gallery__vmeta: gap 8px. */
  metaGap: number;
};

/** The viewer's measures, from the rules: the stage, the kit's own small button, the rarity chip. */
export const GALLERY_VIEWER: GalleryViewerMetrics = {
  gap: 16,
  stage: GALLERY.stageSide,
  stageArtFill: GALLERY.stageArtFill,
  buttonHeight: ITEMINFO.buttonHeight,
  buttonPadX: ITEMINFO.actionPadX,
  buttonMargin: ITEMINFO.buttonMargin,
  buttonBorder: BUTTON.border,
  metaGap: 8,
} as const;

/** What the viewer shows of an entry, as the 2D DialogContent reads it. The name is the dialog board's own
   title (.gz-gallery__vname at the kit's own heading size), which SpatialDialog says before the rows. */
export type GalleryViewerSpec = {
  locked: boolean;
  rarityLabel: string | null;
  caption: string | null;
  description: string | null;
  /** "n / m", between the nav's buttons, where the entry stands among the visible ones. */
  count: string | null;
};

export type GalleryViewerLayout = {
  /** How tall the viewer's rows stand, under the board's own title. */
  height: number;
  stage: LayoutBox;
  stageArt: LayoutBox;
  rarity: LayoutBox | null;
  meta: LayoutBox | null;
  description: LayoutBox | null;
  nav: LayoutBox;
  prev: LayoutBox;
  next: LayoutBox;
  count: LayoutBox | null;
};

/**
 * Lays the viewer's rows out across \`width\` design px (the room the dialog's rule keeps for its content, under
 * the board's own title): the stage — the rarity's halo with the art at 78% of it — then the rarity chip with
 * the caption, the description, and the nav of prev, count and next, all a dialog gap apart, everything
 * centred as .gz-gallery__viewer is.
 */
export function layoutGalleryViewer(width: number, spec: GalleryViewerSpec, m: GalleryViewerMetrics, measure: GalleryMeasure): GalleryViewerLayout {
  let y = 0;
  const place = (height: number) => {
    const top = y;
    y += height + m.gap;
    return top;
  };
  const stageSide = Math.min(m.stage, width);
  const stage: LayoutBox = { x: (width - stageSide) / 2, y: place(stageSide), width: stageSide, height: stageSide };
  const stageArt = { x: stage.x + stage.width * (1 - m.stageArtFill) / 2, y: stage.y + stage.height * (1 - m.stageArtFill) / 2, width: stage.width * m.stageArtFill, height: stage.height * m.stageArtFill };
  const rarityBlock = spec.rarityLabel ? measure(spec.rarityLabel, "meta") : null;
  // The caption is the meta row's own text (.gz-gallery__vmeta: size-sm); the chip within it has its own size.
  const captionBlock = spec.caption ? measure(spec.caption, "small") : null;
  const metaHeight = Math.max(rarityBlock ? ITEMINFO.rarityHeight : 0, captionBlock?.height ?? 0);
  let rarity: LayoutBox | null = null;
  let meta: LayoutBox | null = null;
  if (rarityBlock || captionBlock) {
    const metaWidth = (rarityBlock ? rarityBlock.width + 2 * ITEMINFO.rarityPadX : 0) + (rarityBlock && captionBlock ? m.metaGap : 0) + (captionBlock?.width ?? 0);
    const top = place(metaHeight);
    let cursor = (width - metaWidth) / 2;
    if (rarityBlock) {
      rarity = { x: cursor, y: top + (metaHeight - ITEMINFO.rarityHeight) / 2, width: rarityBlock.width + 2 * ITEMINFO.rarityPadX, height: ITEMINFO.rarityHeight };
      cursor += rarity.width + m.metaGap;
    }
    meta = captionBlock ? { x: cursor, y: top + (metaHeight - captionBlock.height) / 2, width: captionBlock.width, height: captionBlock.height } : null;
  }
  const descBlock = spec.description ? measure(spec.description, "small", width) : null;
  const description: LayoutBox | null = descBlock ? { x: 0, y: place(descBlock.height), width, height: descBlock.height } : null;
  // The nav: the kit's small outline buttons, the count between them in the row's own size (.gz-gallery__count:
  // size-sm). Each button stands in the row as its margin box — the button, and the room the rule keeps under it.
  const prevLabelWidth = measure("‹ Prev", "button").width;
  const nextLabelWidth = measure("Next ›", "button").width;
  const glass = m.buttonBorder === 0;
  const prev: LayoutBox = { x: 0, y: 0, width: buttonWidth(prevLabelWidth, "sm", glass), height: m.buttonHeight };
  const next: LayoutBox = { x: 0, y: 0, width: buttonWidth(nextLabelWidth, "sm", glass), height: m.buttonHeight };
  const countBlock = spec.count ? measure(spec.count, "small") : null;
  const navWidth = prev.width + (countBlock ? m.metaGap + countBlock.width : 0) + m.metaGap + next.width;
  const boxHeight = m.buttonHeight + m.buttonMargin;
  const nav: LayoutBox = { x: 0, y: place(boxHeight), width, height: boxHeight };
  prev.x = (width - navWidth) / 2;
  prev.y = nav.y;
  let cursor = prev.x + prev.width;
  const count: LayoutBox | null = countBlock ? { x: cursor + m.metaGap, y: nav.y + (boxHeight - countBlock.height) / 2, width: countBlock.width, height: countBlock.height } : null;
  if (count) cursor = count.x + count.width;
  next.x = cursor + m.metaGap;
  next.y = nav.y;
  return {
    height: y - m.gap,
    stage,
    stageArt,
    rarity,
    meta,
    description,
    nav,
    prev,
    next,
    count,
  };
}

/** The tools row, laid out as the bag lays its own out: the same function, so the two boards cannot drift. */
export function layoutGalleryTools(width: number, spec: InventoryToolsSpec, measure: InventoryToolsMeasure): InventoryToolsLayout {
  return layoutInventoryTools(width, spec, measure);
}

/** The cell a keyboard step lands on, as the 2D grid steps a cell at a time: the bag's own map, shared. */
export { inventoryFocusStep as galleryFocusStep } from "./inventory-state";
`;export{e as default};