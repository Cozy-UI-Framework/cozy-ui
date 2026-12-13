// The kit's gallery (gallery-state.ts) held against the rules that draw it (.gz-gallery and .gz-statbar in
// components.css, their Liquid Glass halves in glass.css) and the 2D component that renders it
// (src/components/ui/gallery.tsx on game-core.tsx): the shared game board, the head and its found/total
// progress, the grid's auto-filled columns, the card and its locked silhouette, the filter and the viewer's
// step. Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { BUTTON, buttonWidth } from "../src/spatial/button-state.ts";
import { cssPx, withVars } from "../src/spatial/css.ts";
import { glass, kitPlays, plastic, theme } from "./kit-css.mjs";
import {
  GALLERY,
  GALLERY_BADGE,
  GALLERY_BOARD,
  GALLERY_CARD,
  GALLERY_CARD_GLASS,
  GALLERY_CARD_LOCKED,
  GALLERY_FILL,
  GALLERY_GLASS,
  GALLERY_STAGE,
  GALLERY_TRACK,
  GALLERY_TRACK_GLASS,
  GALLERY_VIEWER,
  galleryFocusStep,
  galleryFound,
  galleryOpenable,
  galleryPlain,
  galleryRowOf,
  galleryStep,
  galleryUnlocked,
  galleryVisible,
  GALLERY_HEAD,
  GALLERY_PADDING,
  GALLERY_GAP,
  layoutGalleryBoard,
  layoutGalleryCard,
  layoutGalleryHead,
  layoutGalleryTools,
  layoutGalleryViewer,
} from "../src/spatial/gallery-state.ts";
import { INVENTORY_BOARD, INVENTORY_GLASS, INVENTORY_TOOLS as GALLERY_TOOLS } from "../src/spatial/inventory-state.ts";
import { ITEMINFO } from "../src/spatial/item-info-state.ts";
import { SPATIAL_TOKEN_DEFAULTS as tokens } from "../src/spatial/tokens.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const twoDee = source("../src/components/ui/gallery.tsx");
const spatial = source("../src/spatial/components/spatial-gallery.tsx");

const measure = (text, role, maxWidth) => {
  const size = role === "title" ? 20 : role === "name" ? 14 : role === "small" ? 14 : role === "button" ? 14 : role === "meta" ? 12 : 11;
  const line = role === "name" ? GALLERY.nameLine : 1.4;
  return { width: Math.min(maxWidth ?? Infinity, text.length * size * 0.6), height: Math.ceil(text.length * size * 0.6 / (maxWidth ?? Infinity)) * size * line };
};

const ENTRIES = [
  { id: "carp", name: "River carp", label: "River carp", group: "fish", caption: "River · Dawn", unlocked: true },
  { id: "pumpkin", name: "Giant pumpkin", label: "Giant pumpkin", group: "crops", unlocked: true },
  { id: "teapot", name: "Jade teapot", label: "Jade teapot", group: "decor", unlocked: false },
  { id: "gem", name: "Moon gem", label: "Moon gem", group: "treasure", unlocked: true },
];

test("the board is the shared game board's rule, whole, and the same words the bag keeps", () => {
  // The rule `.gz-inventory, .gz-character, .gz-gallery` says together, held against the gallery's selector.
  plastic.declares(
    ".gz-gallery",
    "gap: var(--gz-space-3)",
    "padding: var(--gz-space-4)",
    "border: var(--gz-border-thick) solid var(--gz-outline)",
    "border-radius: var(--gz-radius-lg)",
  );
  assert.equal(plastic.declaration(".gz-gallery", "background"), GALLERY_BOARD.background);
  assert.equal(plastic.declaration(".gz-gallery", "box-shadow"), GALLERY_BOARD.boxShadow);
  glass.declares(
    ".gz-gallery",
    "border-width: 0",
    "background: var(--gz-glass-sheen), color-mix(in srgb, var(--gz-surface) var(--gz-glass-board), transparent)",
  );
  assert.equal(glass.declaration(".gz-gallery", "box-shadow"), GALLERY_GLASS.boxShadow);
  // One rule, kept once: the gallery does not hold its own copy of the words.
  assert.deepEqual(GALLERY_BOARD, INVENTORY_BOARD);
  assert.deepEqual(GALLERY_GLASS, INVENTORY_GLASS);
  // The padding and the gap are the tokens the rule names.
  assert.equal(GALLERY_PADDING, plastic.declaration(".gz-gallery", "padding"));
  assert.equal(cssPx(GALLERY_PADDING, theme), tokens.space["4"]);
  assert.equal(GALLERY_GAP, plastic.declaration(".gz-gallery", "gap"));
  assert.equal(cssPx(GALLERY_GAP, theme), tokens.space["3"]);
});

test("the head's progress is .gz-gallery__progress on .gz-statbar's track and fill, whole", () => {
  plastic.declares(
    ".gz-gallery__progress",
    "gap: 4px",
    "flex: 1 1 180px",
    "max-width: 280px",
    "margin-left: auto",
    "color: var(--gz-text-muted)",
    "font-size: var(--gz-font-size-sm)",
  );
  assert.deepEqual([GALLERY.progressGap, GALLERY.progressMin, GALLERY.progressMax], [4, 180, 280]);
  plastic.declares(
    ".gz-statbar__track",
    "height: 14px",
    "border: var(--gz-border-thin) solid var(--gz-outline)",
    "border-radius: var(--gz-radius-full)",
    "background: var(--gz-surface-sunken)",
    "box-shadow: var(--gz-shadow-well)",
  );
  assert.equal(GALLERY_TRACK.border, plastic.declaration(".gz-statbar__track", "border"));
  assert.equal(GALLERY_TRACK.background, plastic.declaration(".gz-statbar__track", "background"));
  assert.equal(GALLERY_TRACK.boxShadow, plastic.declaration(".gz-statbar__track", "box-shadow"));
  // The fill: the gloss over the bar's colour, width on the rule's own slow bounce; the gallery fills reward.
  plastic.declares(".gz-statbar__fill", "background: linear-gradient(180deg, rgb(255 255 255 / 0.5) 0 25%, transparent 55%), var(--fill, var(--gz-success))", "transition: width var(--gz-motion-slow) var(--gz-motion-ease-bounce)");
  assert.equal(GALLERY_FILL.background, plastic.declaration(".gz-statbar__fill", "background"));
  assert.equal(GALLERY_FILL.transition, plastic.declaration(".gz-statbar__fill", "transition"));
  assert.ok(twoDee.includes('"--fill": "var(--gz-reward)"'), "the 2D gallery no longer fills its progress with the reward");
  assert.equal(GALLERY_FILL.fill, "var(--gz-reward)");
  // Under Liquid Glass the track is the sunken face at half on the rim, with its own inner light.
  glass.declares(
    ".gz-statbar__track",
    "border-color: color-mix(in srgb, var(--gz-outline) 30%, transparent)",
    "background: color-mix(in srgb, var(--gz-surface-sunken) 46%, transparent)",
    "box-shadow: var(--gz-glass-rim), inset 0 2px 6px rgb(0 0 0 / 0.12)",
  );
  assert.equal(GALLERY_TRACK_GLASS.background, glass.declaration(".gz-statbar__track", "background"));
  assert.equal(GALLERY_TRACK_GLASS.borderColor, glass.declaration(".gz-statbar__track", "border-color"));
  assert.equal(GALLERY_TRACK_GLASS.boxShadow, glass.declaration(".gz-statbar__track", "box-shadow"));
  // The head lays the title and the progress out as .gz-gallery__head wraps.
  const head = layoutGalleryHead(424, { title: "Collection", progress: { found: 3, total: 8 }, progressLabel: "Found" }, measure);
  const title = measure("Collection", "title");
  assert.equal(head.title.x, 0);
  assert.equal(head.progress.x + head.progress.width, 424);
  assert.ok(head.progress.width >= GALLERY.progressMin && head.progress.width <= GALLERY.progressMax);
  assert.equal(head.progressLabel.x, head.progress.x);
  assert.equal(head.track.y, head.progress.y + GALLERY.progressGap + measure("Found 3 / 8", "small").height);
  assert.equal(head.track.height, GALLERY.trackHeight);
  assert.equal(head.progressText, "Found 3 / 8");
  // A narrow head wraps the progress under the title, at the rule's own row gap.
  const narrow = layoutGalleryHead(160, { title: "Collection", progress: { found: 3, total: 8 }, progressLabel: "Found" }, measure);
  assert.equal(narrow.progress.y, narrow.title.height + GALLERY_HEAD.rowGap);
  assert.equal(narrow.height, narrow.title.height + GALLERY_HEAD.rowGap + narrow.progress.height);
  // No progress, no track.
  const bare = layoutGalleryHead(424, { title: "Collection", progress: null, progressLabel: "Found" }, measure);
  assert.deepEqual([bare.progress, bare.track, bare.progressText], [null, null, null]);
  assert.equal(bare.height, title.height);
});

test("the grid lays its columns as .gz-gallery__grid does: auto-fill of at least --card, cards at their 1fr", () => {
  plastic.declares(
    ".gz-gallery__grid",
    "grid-template-columns: repeat(auto-fill, minmax(var(--card), 1fr))",
    "grid-auto-rows: 1fr",
    "gap: var(--gz-space-3)",
  );
  assert.equal(GALLERY.card, 132);
  assert.equal(GALLERY.gridGap, tokens.space["3"]);
  // The board: 608px of width fills four 132px columns with 12px between them, inside 16px of padding.
  const m = { padding: tokens.space["4"], gap: tokens.space["3"], gridGap: tokens.space["3"], card: GALLERY.card };
  const board = layoutGalleryBoard(608, m, { head: null, tools: null, rowHeights: [180, 180], cardHeight: null, emptyText: null }, null, measure);
  assert.deepEqual([board.columns, board.cardWidth, board.rows], [4, (608 - 32 - 3 * 12) / 4, 2]);
  assert.equal(board.cardWidth * 4 + 3 * 12, 608 - 32);
  assert.equal(board.window.x, 16);
  assert.equal(board.rowsHeight, 2 * 180 + 12);
  assert.equal(board.height, 32 + 360 + 12);
  // The rows stand a grid gap apart, the first at the window's own top.
  assert.equal(galleryRowOf(0, 4), 0);
  assert.equal(galleryRowOf(4, 4), 1);
  assert.equal(galleryRowOf(6, 4), 1);
  // A shorter window is the window the board is given; the rows scroll in it.
  const capped = layoutGalleryBoard(608, m, { head: null, tools: null, rowHeights: [180, 180], cardHeight: null, emptyText: null }, 200, measure);
  assert.deepEqual([capped.height, capped.window.height], [32 + 200, 200]);
  // Nothing in the grid: the empty line in .gz-inventory__empty's box, the rule's padding round it.
  plastic.declares(".gz-inventory__empty", "grid-column: 1 / -1", "padding: var(--gz-space-4)", "color: var(--gz-text-muted)", "text-align: center");
  const bare = layoutGalleryBoard(608, m, { head: null, tools: null, rowHeights: [], cardHeight: null, emptyText: "Nothing here yet" }, null, measure);
  assert.deepEqual([bare.rows, bare.rowsHeight], [0, 0]);
  assert.ok(bare.empty.height > measure("Nothing here yet", "small").height);
  assert.equal(bare.height, 32 + bare.empty.height);
});

test("a card of the grid is .gz-gallery__card whole: the rarity wash, the light, the drop, the states", () => {
  plastic.declares(
    ".gz-gallery__card",
    "grid-template-rows: auto auto 1fr",
    "gap: 4px",
    "padding: var(--gz-space-3) var(--gz-space-2) var(--gz-space-2)",
    "border: var(--gz-border-thick) solid color-mix(in srgb, var(--rarity, var(--gz-outline)) 65%, var(--gz-outline))",
    "border-radius: var(--gz-radius-lg)",
    "background: linear-gradient(180deg, color-mix(in srgb, var(--rarity, var(--gz-surface-top)) 16%, var(--gz-surface-top)), var(--gz-surface) 70%)",
    "box-shadow: inset 0 3px 0 rgb(255 255 255 / 0.4), 0 4px 0 var(--gz-outline)",
    "transition: translate var(--gz-motion-fast) var(--gz-motion-ease-bounce)",
  );
  assert.equal(GALLERY_CARD.border, plastic.declaration(".gz-gallery__card", "border"));
  assert.equal(GALLERY_CARD.background, plastic.declaration(".gz-gallery__card", "background"));
  assert.equal(GALLERY_CARD.boxShadow, plastic.declaration(".gz-gallery__card", "box-shadow"));
  assert.equal(GALLERY_CARD.transition, plastic.declaration(".gz-gallery__card", "transition"));
  plastic.declares(".gz-gallery__card:hover:not([aria-disabled])", "translate: 0 -3px");
  plastic.declares(".gz-gallery__card:active:not([aria-disabled])", "translate: 0 2px", "box-shadow: inset 0 3px 0 rgb(255 255 255 / 0.4), 0 2px 0 var(--gz-outline)");
  plastic.declares(".gz-gallery__card:focus-visible", "outline: 3px solid var(--gz-ring)", "outline-offset: 3px");
  assert.deepEqual([GALLERY.hoverLift, GALLERY.pressSink], [3, 2]);
  assert.equal(GALLERY_CARD.pressBoxShadow, plastic.declaration(".gz-gallery__card:active:not([aria-disabled])", "box-shadow"));
  // Locked: the sunken face on the rule's own well, the dashed style a DOM border the canvas does not carry.
  plastic.declares(".gz-gallery__card[data-locked]", "background: var(--gz-surface-sunken)", "box-shadow: var(--gz-shadow-well)", "border-style: dashed");
  assert.equal(GALLERY_CARD_LOCKED.background, plastic.declaration(".gz-gallery__card[data-locked]", "background"));
  assert.equal(GALLERY_CARD_LOCKED.boxShadow, plastic.declaration(".gz-gallery__card[data-locked]", "box-shadow"));
  // The locked art's dim: the rule's filter and its opacity, carried for an image by SpatialImage's filter.
  plastic.declares(".gz-gallery__card[data-locked] .gz-gallery__art > *", "filter: brightness(0)", "opacity: 0.28");
  assert.equal(GALLERY.lockedArtFilter, "brightness(0)");
  assert.equal(GALLERY.lockedArtAlpha, 0.28);
  // The art at --art of the card, a square; the name on its 1.25 line; the caption in the muted ink.
  plastic.declares(".gz-gallery__art", "width: var(--art, 74%)", "aspect-ratio: 1");
  plastic.declares(".gz-gallery__name", "font-size: var(--gz-font-size-sm)", "line-height: 1.25");
  plastic.declares(".gz-gallery__caption", "color: var(--gz-text-muted)", "font-size: var(--gz-font-size-xs)");
  assert.equal(GALLERY.artFill, 0.74);
  assert.equal(GALLERY.nameLine, 1.25);
  // The badge: the reward chip in the corner.
  plastic.declares(
    ".gz-gallery__badge",
    "right: 6px",
    "top: 6px",
    "padding: 1px 7px",
    "border: var(--gz-border-thin) solid var(--gz-outline)",
    "background: var(--gz-reward)",
    "color: var(--gz-reward-text)",
    "font-size: 11px",
  );
  assert.equal(GALLERY_BADGE.background, plastic.declaration(".gz-gallery__badge", "background"));
  assert.equal(GALLERY_BADGE.color, plastic.declaration(".gz-gallery__badge", "color"));
  assert.equal(GALLERY_BADGE.border, plastic.declaration(".gz-gallery__badge", "border"));
  assert.deepEqual([GALLERY.badgeRight, GALLERY.badgeTop, GALLERY.badgePadX, GALLERY.badgePadY, GALLERY.badgeSize], [6, 6, 7, 1, 11]);
  // Under Liquid Glass the unlocked cards are the rule's glass face on the rim and the float; the locked keep
  // the base rules, as glass.css says nothing of them.
  glass.declares(
    ".gz-gallery__card:where(:not([data-locked]))",
    "border-color: color-mix(in srgb, var(--rarity, rgb(255 255 255)) 50%, transparent)",
    "background: var(--gz-glass-sheen), color-mix(in srgb, var(--rarity, var(--gz-surface)) 12%, color-mix(in srgb, var(--gz-surface) var(--gz-glass-board), transparent))",
    "box-shadow: var(--gz-glass-rim), var(--gz-glass-float)",
  );
  assert.equal(GALLERY_CARD_GLASS.border, glass.declaration(".gz-gallery__card:where(:not([data-locked]))", "border-color"));
  assert.equal(GALLERY_CARD_GLASS.background, glass.declaration(".gz-gallery__card:where(:not([data-locked]))", "background"));
  assert.equal(GALLERY_CARD_GLASS.boxShadow, glass.declaration(".gz-gallery__card:where(:not([data-locked]))", "box-shadow"));
  assert.ok(!glass.text.includes(".gz-gallery__card[data-locked]"), "glass.css keeps no locked card of its own");
  // The card's own boxes: the art square centred, the name under it, the badge in the corner.
  const m = { padTop: tokens.space["3"], padX: tokens.space["2"], padBottom: tokens.space["2"], gap: GALLERY.cellGap, artFill: GALLERY.artFill, nameLine: GALLERY.nameLine };
  const width = 160;
  const card = layoutGalleryCard(width, { name: "River carp", locked: false, icon: true, image: null, rarity: "uncommon", caption: "River · Dawn", badge: "×3" }, m, measure);
  assert.equal(card.art.width, (width - 16) * 0.74);
  assert.equal(card.art.x, 8 + (width - 16 - card.art.width) / 2);
  assert.equal(card.name.y, card.art.y + card.art.height + GALLERY.cellGap);
  assert.equal(card.caption.y, card.name.y + card.name.height + GALLERY.cellGap);
  assert.equal(card.badge.x + card.badge.width, width - GALLERY.badgeRight);
  assert.equal(card.height, m.padTop + card.art.height + GALLERY.cellGap + card.name.height + GALLERY.cellGap + card.caption.height + m.padBottom);
  // A locked card: the lockedName on the name line, no caption, no badge.
  const locked = layoutGalleryCard(width, { name: "???", locked: true, icon: true, image: null, rarity: "epic", caption: "Workshop", badge: "New" }, m, measure);
  assert.equal(locked.caption, null);
  assert.equal(locked.badge, null);
});

test("the tools are the bag's row, and the filter and the step are the 2D arithmetic", () => {
  // The 2D gallery renders the bag's row and plays the bag's tabs and search, held line for line.
  for (const line of [
    '<div className="gz-inventory__tools">',
    '<div className="gz-inventory__tabs" role="tablist" aria-label="Groups">',
    'className="gz-input gz-inventory__search"',
    'const visible = entries.filter((e) => (group === "__all" || e.group === group) && (!q || ((e.unlocked ?? true) && plain(e).toLowerCase().includes(q))));',
    'const found = entries.filter((e) => e.unlocked ?? true).length;',
    "const openable = (e: GalleryEntry<T>) => openLocked || (e.unlocked ?? true);",
  ]) {
    assert.ok(twoDee.includes(line), `the 2D gallery no longer says "${line}"`);
  }
  assert.ok(spatial.includes("SpatialInventoryTools"), "the gallery shows the bag's own tools row");
  // The 2D step, held line for line, then step for step.
  for (const line of [
    "const step = (d: number) => {",
    "const n = visible[(openIdx + d * k + visible.length * k) % visible.length];",
    "if (openable(n)) { setOpen(n.id); return; }",
  ]) {
    assert.ok(twoDee.includes(line), `the 2D viewer no longer says "${line}"`);
  }
  // No filter: every entry, locked ones included.
  assert.deepEqual(galleryVisible(ENTRIES, "__all", "").map((entry) => entry.id), ENTRIES.map((entry) => entry.id));
  // A group shows its own; the query looks in the found entries' plain names, trimmed and caseless.
  assert.deepEqual(galleryVisible(ENTRIES, "crops", "").map((entry) => entry.id), ["pumpkin"]);
  assert.deepEqual(galleryVisible(ENTRIES, "__all", "  CARP ").map((entry) => entry.id), ["carp"]);
  assert.deepEqual(galleryVisible(ENTRIES, "__all", "jade"), [], "a locked entry is not found by the search");
  // found counts the unlocked ones.
  assert.equal(galleryFound(ENTRIES), 3);
  assert.equal(galleryUnlocked(ENTRIES[2]), false);
  assert.equal(galleryOpenable(ENTRIES[2], false), false);
  assert.equal(galleryOpenable(ENTRIES[2], true), true);
  assert.equal(galleryPlain({ name: "Carp", label: "River carp", id: "carp" }), "River carp");
  // The step: the next openable one over, wrapping, skipping the locked.
  const openableAt = (at) => galleryUnlocked(ENTRIES[at]);
  assert.equal(galleryStep(0, 1, openableAt, ENTRIES.length), 1, "over the pumpkin, which opens");
  assert.equal(galleryStep(1, 1, openableAt, ENTRIES.length), 3, "over the locked teapot");
  assert.equal(galleryStep(3, 1, openableAt, ENTRIES.length), 0, "wraps to the first");
  assert.equal(galleryStep(3, -1, openableAt, ENTRIES.length), 1);
  assert.equal(galleryStep(1, -1, openableAt, ENTRIES.length), 0);
  assert.equal(galleryStep(-1, 1, openableAt, ENTRIES.length), -1, "nothing stands open to step from");
  // The grid's keyboard map is the bag's own, shared.
  assert.equal(galleryFocusStep(5, "ArrowRight", 4, 8), 6);
  assert.equal(galleryFocusStep(5, "ArrowDown", 4, 8), 7, "clamped at the last card");
  assert.equal(galleryFocusStep(5, "Home", 4, 8), 0);
  assert.equal(galleryFocusStep(5, "End", 4, 8), 7);
  // The tools lay out as the bag's own row does.
  const tools = layoutGalleryTools(424, { tabs: [{ id: "__all", label: "All", icon: false }, { id: "fish", label: "Fish", icon: true }], search: "Search…", sorts: [] }, measure);
  assert.equal(tools.tray.width > 0, true);
  assert.equal(tools.search.height, GALLERY_TOOLS.searchHeight, "the search is the bag's own 40px field");
});

test("the found bar, the locked entries, the groups and the search are the 2D component's, held line for line", () => {
  // ---- the found bar: the label, the meter, and the share it fills
  for (const line of [
    "<span>{progressLabel} {found} / {entries.length}</span>",
    'aria-label={`${found} of ${entries.length} found`}',
    "aria-valuenow={found}",
    "width: `${entries.length ? (found / entries.length) * 100 : 0}%`",
    "{(title != null || showProgress) && (",
    "{showProgress && (",
  ]) {
    assert.ok(twoDee.includes(line), `the 2D head no longer says "${line}"`);
  }
  for (const line of [
    "const meterLabel = `${found} of ${entries.length} found`;",
    "register({ id: meterId, kind: \"progress\", label: meterLabel, value: found, min: 0, max: Math.max(1, entries.length) });",
    "const fraction = entries.length > 0 ? found / entries.length : 0;",
    "title != null || showProgress",
  ]) {
    assert.ok(spatial.includes(line), `the board no longer says "${line}"`);
  }
  // The share the meter carries is the 2D share, empty collection at none.
  assert.equal(galleryFound(ENTRIES) / ENTRIES.length, 0.75);
  assert.equal(galleryFound([]), 0, "an empty collection has found none");
  // The fill runs to the share on the rule's own slow bounce, and the meter is the 2D meter's name.
  assert.equal(GALLERY_FILL.transition, plastic.declaration(".gz-statbar__fill", "transition"));
  assert.ok(spatial.includes("useSpatialTween(fraction, tokens.motion.slow, tokens.motion.easeBounce)"), "the fill rides the rule's own slow bounce");

  // ---- the locked entries: what the 2D cell marks and says of one, and what the spatial card says
  for (const line of [
    "data-locked={isLocked || undefined}",
    'aria-label={isLocked ? `Not found yet${openLocked ? "" : ", locked"}` : plain(e)}',
    "aria-disabled={!openable(e) || undefined}",
    "{isLocked ? lockedName : e.name}",
    "{!isLocked && e.caption != null && <span className=\"gz-gallery__caption\">{e.caption}</span>}",
    "{!isLocked && e.badge != null && <span className=\"gz-gallery__badge\">{e.badge}</span>}",
  ]) {
    assert.ok(twoDee.includes(line), `the 2D grid no longer says "${line}"`);
  }
  for (const line of [
    "const label = isLocked ? `Not found yet${openLocked ? \"\" : \", locked\"}` : galleryPlain(entry);",
    "useSpatialControl({ id, label, role: \"button\", disabled: onOpen == null, onPress: onOpen ?? undefined })",
    "name: isLocked ? lockedName : galleryPlain(entry),",
    "caption: !isLocked ? entry.caption ?? null : null,",
    "badge: !isLocked ? entry.badge ?? null : null,",
  ]) {
    assert.ok(spatial.includes(line), `the card no longer says "${line}"`);
  }
  // The locked ones stay in the grid (the 2D visible keeps them), hidden from the search, openable only when
  // the board is told to let them open.
  assert.ok(galleryVisible(ENTRIES, "__all", "").some((entry) => !galleryUnlocked(entry)), "the silhouettes stand in the grid");
  assert.ok(!galleryOpenable(ENTRIES[2], false), "a locked card takes no press where openLocked is false");

  // ---- the groups: the All tab before them, the choice handed to the row the bag lays out
  for (const line of [
    '[{ id: "__all", label: allLabel }, ...groups].map((g) => (',
    "aria-selected={group === g.id}",
    "onClick={() => { setGroup(g.id); setFocus(0); }}",
    'role="tablist" aria-label="Groups"',
  ]) {
    assert.ok(twoDee.includes(line), `the 2D tools no longer say "${line}"`);
  }
  for (const line of [
    "tabs: [{ id: \"__all\", label: allLabel, icon: false }, ...(groups ?? []).map((one) => ({ id: one.id, label: one.label, icon: false }))],",
    "onCategoryChange={onGroup}",
    "category={group}",
  ]) {
    assert.ok(spatial.includes(line), `the tools row no longer says "${line}"`);
  }
  // The 2D tab resets the roving focus to the first card; the mirror carries no focus state of its own, and the
  // tab order re-flows by itself — the note says so, and the 2D line is held here so the difference stays named.

  // ---- the search: the 2D placeholder default and the one the board passes the bag's field
  for (const line of [
    'placeholder={typeof search === "string" ? search : "Search…"}',
    'aria-label="Search"',
    "onChange={(e) => { setQuery(e.target.value); setFocus(0); }}",
  ]) {
    assert.ok(twoDee.includes(line), `the 2D tools no longer say "${line}"`);
  }
  assert.equal(spatial.includes('search: search != null ? (typeof search === "string" ? search : "Search…") : null,'), true, "the placeholder default is the 2D gallery's own");
  assert.equal(spatial.includes("onQuery={setQuery}"), true, "the query is the bag's field's to carry back");
  assert.equal(spatial.includes("onQueryChange={onQuery}"), true, "the row hands the query to the bag's field");
  // The field's name on the mirror is the bag's own ("Search items", spatial-inventory's InventoryToolsRow),
  // where the 2D gallery says "Search": the row is the bag's exported piece, and its label is the inventory's
  // own 2D aria-label. The difference is named in the page's notes.
  assert.equal(spatial.includes('label="Search items"'), false, "the gallery hands its placeholder over, the bag's label stands");
  assert.ok(twoDee.includes('aria-label="Search"'), "the 2D gallery no longer names its search");
  assert.equal(galleryVisible(ENTRIES, "__all", "  CARP ").length, 1, "the query looks in the plain names, trimmed and caseless");

  // ---- the grid: the window the rows scroll in starts at the rule's own padding, the scrollbar's edge
  const m = { padding: tokens.space["4"], gap: tokens.space["3"], gridGap: tokens.space["3"], card: GALLERY.card };
  const long = layoutGalleryBoard(608, m, { head: null, tools: null, rowHeights: Array.from({ length: 9 }, () => 180), cardHeight: null, emptyText: null }, 220, measure);
  assert.equal(long.window.x, m.padding, "the window starts inside the rule's padding: the scrollbar stands at its inner edge");
  assert.equal(long.window.height, 220, "the window is the height the board is given, not the rows'");
  assert.ok(long.rowsHeight > long.window.height, "nine rows of 180 run past a 220px window: the rows scroll");
});

test("the viewer is .gz-gallery__viewer in the dialog's own room: the stage, the name, the meta, the nav", () => {
  plastic.declares(".gz-gallery__viewer", "justify-items: center", "text-align: center", "max-width: 420px");
  assert.equal(GALLERY.viewerWidth, 420);
  plastic.declares(
    ".gz-gallery__stage",
    "width: 220px",
    "aspect-ratio: 1",
    "border-radius: var(--gz-radius-xl)",
    "background: radial-gradient(circle at 50% 45%, color-mix(in srgb, var(--rarity, var(--gz-reward)) 40%, transparent), transparent 68%)",
  );
  assert.equal(GALLERY_STAGE.background, plastic.declaration(".gz-gallery__stage", "background"));
  // The stage's art pops on the rule's own animation, and a locked one stands dark at 30%.
  plastic.declares(".gz-gallery__stage > *", "width: 78%", "height: 78%", "object-fit: contain", "animation: gz-pop var(--gz-motion-slow) var(--gz-motion-ease-out)");
  assert.equal(GALLERY_STAGE.animation, plastic.declaration(".gz-gallery__stage > *", "animation"));
  kitPlays(GALLERY_STAGE.animation);
  plastic.declares(".gz-gallery__stage[data-locked] > *", "filter: brightness(0)", "opacity: 0.3");
  assert.equal(GALLERY.lockedStageFilter, "brightness(0)");
  assert.equal(GALLERY.lockedStageAlpha, 0.3);
  plastic.declares(".gz-gallery__vname", "font-size: var(--gz-font-size-xl, 22px)", "font-weight: var(--gz-font-weight-regular)");
  assert.equal(cssPx("var(--gz-font-size-xl, 22px)", theme), tokens.font.sizeXl);
  plastic.declares(".gz-gallery__vmeta", "gap: 8px", "color: var(--gz-text-muted)", "font-size: var(--gz-font-size-sm)");
  plastic.declares(".gz-gallery__vnav", "display: flex", "flex-wrap: wrap", "align-items: center", "justify-content: center", "gap: var(--gz-space-2)", "width: 100%");
  plastic.declares(".gz-gallery__count", "color: var(--gz-text-muted)", "font-size: var(--gz-font-size-sm)");
  // The dialog's own gap and room, and the small button of the nav: the kit's own, with the room it keeps under itself.
  assert.equal(GALLERY_VIEWER.gap, tokens.space["4"]);
  assert.equal(GALLERY_VIEWER.stage, 220);
  assert.equal(GALLERY_VIEWER.buttonHeight, ITEMINFO.buttonHeight);
  assert.equal(GALLERY_VIEWER.buttonPadX, ITEMINFO.actionPadX);
  assert.equal(GALLERY_VIEWER.buttonMargin, ITEMINFO.buttonMargin);
  assert.equal(GALLERY_VIEWER.buttonBorder, BUTTON.border);
  // The viewer's layout: the rows under the board's own title — the stage, the chip with the caption, the
  // description, the nav of prev, count and next — everything centred, a dialog gap apart.
  const v = layoutGalleryViewer(
    380,
    { locked: false, rarityLabel: "Uncommon", caption: "River · Dawn", description: "Common in slow water.", count: "1 / 8" },
    GALLERY_VIEWER,
    measure,
  );
  assert.equal(v.stage.width, 220);
  assert.equal(v.stage.x, (380 - 220) / 2);
  assert.equal(v.stageArt.width, 220 * GALLERY.stageArtFill);
  assert.equal(v.stage.y, 0, "the rows begin under the board's own title, which SpatialDialog says");
  assert.equal(v.rarity.height, ITEMINFO.rarityHeight);
  assert.equal(v.rarity.x + v.rarity.width + GALLERY_VIEWER.metaGap, v.meta.x);
  assert.ok(Math.abs((v.rarity.x + v.meta.x + v.meta.width) / 2 - 190) < 1e-9, "the chip and the caption share the centred row");
  // The nav's buttons are .gz-button--sm, their labels at size-sm: as wide as the label, its padding and its border make them.
  assert.equal(v.prev.width, buttonWidth(measure("‹ Prev", "button").width, "sm", false));
  assert.equal(v.next.width, buttonWidth(measure("Next ›", "button").width, "sm", false));
  assert.equal(v.prev.height, ITEMINFO.buttonHeight);
  assert.equal(v.prev.y, v.nav.y);
  // Each button stands in the row as its margin box: the room the rule keeps under it makes the row that tall.
  assert.equal(v.nav.height, ITEMINFO.buttonHeight + ITEMINFO.buttonMargin);
  // The count is in its row's own size (.gz-gallery__count: size-sm), centred in the row, a gap from either button.
  assert.equal(v.count.width, measure("1 / 8", "small").width);
  assert.ok(Math.abs(v.count.y + v.count.height / 2 - (v.nav.y + v.nav.height / 2)) < 1e-9, "the count stands centred in the nav");
  assert.equal(v.count.x, v.prev.x + v.prev.width + GALLERY_VIEWER.metaGap);
  assert.equal(v.next.x, v.count.x + v.count.width + GALLERY_VIEWER.metaGap);
  // The caption is the meta row's own text (.gz-gallery__vmeta: size-sm); the chip within it keeps its own size.
  assert.equal(v.meta.height, measure("River · Dawn", "small").height);
  assert.ok(v.description.y > v.meta.y);
  assert.equal(v.nav.y + v.nav.height, v.height);
  // Under Liquid Glass a capsule has no border: the buttons are that much narrower, and the row stands the same.
  const underGlass = layoutGalleryViewer(
    380,
    { locked: false, rarityLabel: "Uncommon", caption: "River · Dawn", description: "Common in slow water.", count: "1 / 8" },
    { ...GALLERY_VIEWER, buttonBorder: 0 },
    measure,
  );
  assert.equal(underGlass.prev.width, buttonWidth(measure("‹ Prev", "button").width, "sm", true));
  assert.equal(underGlass.nav.height, v.nav.height);
  // The vname is the board's own title: the kit's heading variant is the rule's own xl on its heading line.
  assert.deepEqual([tokens.font.sizeXl, tokens.font.lineHeightHeading], [24, 1.3]);
});

test("the gallery is the rule composed: the bag's board, the bag's tools, a list in a window, the viewer in a dialog", () => {
  // The board is the shared rule painted from the words it keeps once (the bag's own tables).
  assert.ok(spatial.includes("paintBackground(ctx, GALLERY_BOARD.background, read"), "the board is the rule's own background");
  assert.ok(spatial.includes("cssInsetShadows(GALLERY_BOARD.boxShadow, read)"), "the light along the top edge is the rule's own box-shadow");
  assert.ok(spatial.includes('relief={glass ? "flat" : "raised"}'), "the board is a raised block in plastic, a flat board under glass");
  assert.ok(spatial.includes("shadow={GALLERY_GLASS.boxShadow}"), "the glass board's soft drops are the rule's own");
  // The grid is a list in a window on the board, from the first row, the scrollbar at the window's inner edge.
  assert.ok(spatial.includes("<SpatialScroller box={board.window}"), "the rows stand in a window on the board");
  assert.ok(spatial.includes("<SpatialList"), "the grid is a list");
  assert.ok(spatial.includes("row === lastRow ? rowHeights[row] : rowHeights[row] + GALLERY.gridGap"), "the last row ends the content, the rows before it keep a grid gap");
  // The tools are the bag's own exported row, placed where the board's layout says.
  assert.ok(spatial.includes("SpatialInventoryTools"), "the tools row is the bag's own piece");
  assert.ok(spatial.includes("box={board.tools}"), "the row stands where the layout says");
  // A card takes the rarity through --rarity, as the 2D style does; the viewer's stage paints the halo.
  assert.ok(spatial.includes('"--rarity"'), "the card reads its rules through --rarity");
  assert.ok(spatial.includes("paintBackground(ctx, GALLERY_STAGE.background"), "the stage is the rule's own halo");
  // The viewer is the dialog package's own SpatialDialog: the board says the name, wears the kit's close
  // control of its own, and stands as wide as the viewer's rule keeps it; its rows begin where the board says.
  assert.ok(spatial.includes("<SpatialDialog"), "the viewer is the dialog package's own SpatialDialog");
  assert.ok(spatial.includes("title={name}"), "the board is read by the entry's name, as the 2D DialogTitle is");
  assert.ok(spatial.includes("width={VIEWER_WIDTH}"), "the board stands at .gz-gallery__viewer's own 420px");
  assert.ok(spatial.includes("useSpatialDialogFlow()"), "the rows begin where the board tells them to");
  assert.ok(!spatial.includes("SpatialBoardClose") && !spatial.includes("SpatialLayer"), "the board and its close control are the dialog package's, not the gallery's");
  assert.ok(spatial.includes("SpatialButton"), "the nav's buttons are the kit's own");
  // They are the kit's small outline ones, as the 2D nav's are (.gz-button--sm); the caption and the count are
  // read at the size of their rows, and a capsule under Liquid Glass has no border.
  assert.ok(twoDee.includes('<Button size="sm" variant="outline"'), "the 2D nav's buttons are small outline ones");
  assert.ok(
    spatial.includes('label="‹ Prev" variant="outline" size="sm"') && spatial.includes('label="Next ›" variant="outline" size="sm"'),
    "the nav's buttons are the kit's small outline ones",
  );
  assert.ok(spatial.includes('block={measure(entry.caption, "small")}') && spatial.includes('block={measure(count, "small")}'), "the caption and the count are read at size-sm");
  assert.ok(spatial.includes("{ ...GALLERY_VIEWER, buttonBorder: glass ? 0 : GALLERY_VIEWER.buttonBorder }"), "a glass capsule has no border");
  assert.ok(spatial.includes('useKitAnimation(GALLERY_STAGE.animation)'), "the stage's art plays the rule's own pop");
  // How far the viewer stands is the app's to say, as a dialog's is: at the dialog's own 1.2 m the view is 220px
  // tall, and a viewer's board — a 220px stage over its rows — is cut short and scrolls inside.
  assert.ok(spatial.includes("viewerDistance?: number;") && spatial.includes("distance={viewerDistance}") && spatial.includes("distance={distance}"), "the gallery passes the viewer's distance to its dialog");
  // Every piece of the board is placed once (PLAYBOOK section 3). Each was placed by a group at its box and by
  // the board's frame both: the head stood above the board, the tools with it, and the art a face off its stage.
  const head = spatial.slice(spatial.indexOf("function GalleryHeadRow("), spatial.indexOf("function ProgressTrack("));
  assert.ok(head.includes("<SpatialSurfaceFrameContext.Provider value={innerFrame(frame, box)}>") && !head.includes("frame.place("), "the head's title and progress are placed by the frame of the head's box");
  const tools = spatial.slice(spatial.indexOf("function ToolsRow("), spatial.indexOf("const VIEWER_WIDTH"));
  assert.ok(tools.includes("value={innerFrame(frame, box)}") && !tools.includes("position={frame.place("), "and the tools by the frame of their row's box");
  assert.ok(spatial.includes("const inStage = centredFrame(layout.stage.width, layout.stage.height, frame.px);"), "the art is placed by a frame centred on the stage's group");
  assert.ok(spatial.includes("at={{ x: art.x + art.width / 2, y: art.y + art.height / 2 }}"), "an icon at the art's centre, where it pops in");
  // To assistive technology: the board a named set, each card a button that says what it shows.
  assert.ok(spatial.includes('"grid"'), "the grid is the mirror's own set for a stepped grid");
  assert.ok(spatial.includes('role: "button"'), "a card is a button on the mirror");
  assert.ok(spatial.includes('kind: "progress"'), "the found/total bar is the meter it is");
  // Nothing is a colour literal: the painters read the rule.
  const code = spatial.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  assert.ok(!/["'][#][0-9a-fA-F]{3,8}["']/.test(code) && !/\brgba?\(/.test(code), "no colour literal in the component");
});
