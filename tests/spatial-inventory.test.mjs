// The kit's inventory (inventory-state.ts) held against the rules that draw it (.gz-inventory and .gz-slot in
// components.css, their Liquid Glass halves in glass.css) and the 2D components that render it
// (src/components/ui/inventory.tsx on game-core.tsx): the shared game board, the grid of slots and its
// auto-filled or fixed columns, the tile and every state it stands in — empty, locked, chosen, hovered, the
// glow of an epic or a legendary item — the slots' labels and the 2D grid's keyboard map. Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { cssColorText, cssOuterShadows, cssPx, withVars } from "../src/spatial/css.ts";
import { glass, plastic, theme } from "./kit-css.mjs";
import {
  INVENTORY,
  INVENTORY_ANNOUNCE,
  INVENTORY_BOARD,
  INVENTORY_CAP_GLASS,
  INVENTORY_DRAG,
  INVENTORY_GAP,
  INVENTORY_GLASS,
  INVENTORY_HEAD,
  INVENTORY_PADDING,
  INVENTORY_SLOT,
  INVENTORY_SLOT_GLASS,
  INVENTORY_SLOT_GLOW,
  INVENTORY_TIP,
  INVENTORY_TOOLS,
  INVENTORY_TOOLS_GLASS,
  INVENTORY_TOOLS_LOOK,
  applyMove,
  applySort,
  inventoryCell,
  inventoryColumnOf,
  inventoryColumns,
  inventoryFocusStep,
  inventoryRowOf,
  inventoryRows,
  inventorySlotBox,
  inventorySlotFlags,
  inventoryTabWidth,
  inventoryVisible,
  layoutInventory,
  layoutInventoryHead,
  layoutInventoryTools,
  moveAllowed,
  slotAtContent,
  slotLabel,
  slotLocked,
  stackKeyOf,
} from "../src/spatial/inventory-state.ts";
import { CHARACTER, CHARACTER_BOARD, CHARACTER_GLASS, CHARACTER_SLOT, CHARACTER_SLOT_GLASS } from "../src/spatial/character-state.ts";
import { SPATIAL_DEFAULT_PALETTE as palette, SPATIAL_TOKEN_DEFAULTS as tokens } from "../src/spatial/tokens.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const twoDee = source("../src/components/ui/inventory.tsx");
const gameCore = source("../src/components/ui/game-core.tsx");
const itemInfo = source("../src/components/ui/item-info.tsx");
const spatial = source("../src/spatial/components/spatial-inventory.tsx");
const ROOT = ":where(:root, [data-palette], [data-theme])";
const rarityColours = Object.fromEntries(
  ["common", "uncommon", "rare", "epic", "legendary"].map((rarity) => [`--gz-rarity-${rarity}`, plastic.declaration(ROOT, `--gz-rarity-${rarity}`)]),
);
const withRoot = withVars(theme, rarityColours);

test("the board is the shared game board's rule, whole, in plastic and under Liquid Glass", () => {
  // components.css, the rule `.gz-inventory, .gz-character, .gz-gallery` says together.
  plastic.declares(
    ".gz-inventory",
    "gap: var(--gz-space-3)",
    "padding: var(--gz-space-4)",
    "border: var(--gz-border-thick) solid var(--gz-outline)",
    "border-radius: var(--gz-radius-lg)",
    "margin-bottom: calc(var(--gz-depth-lift) + 4px)",
  );
  // The board's background and box-shadow are the rule's own words, kept once and read by the painters.
  assert.equal(plastic.declaration(".gz-inventory", "background"), INVENTORY_BOARD.background);
  assert.equal(plastic.declaration(".gz-inventory", "box-shadow"), INVENTORY_BOARD.boxShadow);
  // glass.css takes the border away and lays the sheen, the rim and the soft drops.
  glass.declares(
    ".gz-inventory",
    "border-width: 0",
    "background: var(--gz-glass-sheen), color-mix(in srgb, var(--gz-surface) var(--gz-glass-board), transparent)",
    "-webkit-backdrop-filter: var(--gz-glass-board-filter)",
    "backdrop-filter: var(--gz-glass-board-filter)",
  );
  assert.equal(glass.declaration(".gz-inventory", "box-shadow"), INVENTORY_GLASS.boxShadow);
  assert.equal(INVENTORY_GLASS.background, glass.declaration(".gz-inventory", "background"));
  // The same rule, held twice in the kit (the character sheet keeps it too), stays in step.
  assert.deepEqual(INVENTORY_BOARD, CHARACTER_BOARD);
  assert.deepEqual(INVENTORY_GLASS, CHARACTER_GLASS);
  // The padding is the rule's own --gz-space-4, and the tokens it is the value of.
  assert.equal(INVENTORY_PADDING, plastic.declaration(".gz-inventory", "padding"));
  assert.equal(cssPx(INVENTORY_PADDING, theme), tokens.space["4"]);
  assert.deepEqual([tokens.border.thick, tokens.radius.lg], [3, 16]);
});

test("the grid lays its columns as .gz-inventory__grid does: auto-fill, or a fixed count that shrinks", () => {
  plastic.declares(
    ".gz-inventory__grid",
    "grid-template-columns: repeat(var(--cols, auto-fill), var(--slot))",
    "gap: 8px",
    "justify-content: start",
  );
  // A fixed column count shrinks the tiles instead of overflowing: minmax(0, var(--slot)).
  plastic.declares(".gz-inventory__grid[data-cols]", "grid-template-columns: repeat(var(--cols), minmax(0, var(--slot)))");
  plastic.declares(
    ".gz-inventory__grid[data-cols] > .gz-slot",
    "width: 100%",
    "height: auto",
    "aspect-ratio: 1",
  );
  assert.equal(INVENTORY.gridGap, 8);
  assert.equal(INVENTORY.slot, 64);
  assert.equal(Number(plastic.declaration(".gz-slot", "--slot").replace("px", "")), INVENTORY.slot);

  // auto-fill: as many 64px columns as 424px of width fills, never none.
  assert.equal(inventoryColumns(424, 64, 8), 6);
  assert.equal(inventoryColumns(64, 64, 8), 1);
  assert.equal(inventoryColumns(0, 64, 8), 1);
  // A fixed count keeps its --slot while the room allows, and shrinks every column alike when it does not.
  assert.equal(inventoryCell(424, 6, 64, 8), 64);
  assert.equal(inventoryCell(400, 6, 64, 8), 60);
  assert.equal(inventoryCell(23, 6, 64, 8), 0);

  // The grid fills row by row: 24 slots in 6 columns are 4 rows, slot 13 in row 2, column 1.
  assert.equal(inventoryRows(24, 6), 4);
  assert.equal(inventoryRows(25, 6), 5);
  assert.equal(inventoryRows(0, 6), 0);
  assert.deepEqual([inventoryRowOf(13, 6), inventoryColumnOf(13, 6)], [2, 1]);
  assert.deepEqual([inventoryRowOf(23, 6), inventoryColumnOf(23, 6)], [3, 5]);
  // Where the slot stands in its row: the column's own cell, a grid gap past the one before it.
  assert.deepEqual(inventorySlotBox(13, 6, 64, 8), { x: 1 * 72, y: 0, width: 64, height: 64 });

  // The board: the window of tiles inside --gz-space-4 of padding, as tall as the rows need, or the height
  // the bag is given — and the empty message in its own box when there is no slot at all.
  const measure = (text) => ({ width: text.length * 8, height: 21 });
  const full = layoutInventory(456, { padding: 16, gridGap: 8, slot: 64 }, { slots: 24, columns: 6, emptyText: null }, null, measure);
  assert.deepEqual(
    [full.height, full.columns, full.cell, full.gridWidth, full.rows, full.rowsHeight],
    [2 * 16 + 280, 6, 64, 424, 4, 4 * 64 + 3 * 8],
  );
  assert.deepEqual(full.window, { x: 16, y: 16, width: 424, height: 280 });
  assert.equal(full.empty, null);
  // A window shorter than the rows is the window the bag is given; the rows scroll in it.
  const capped = layoutInventory(456, { padding: 16, gridGap: 8, slot: 64 }, { slots: 24, columns: 6, emptyText: null }, 200, measure);
  assert.deepEqual([capped.height, capped.window.height], [2 * 16 + 200, 200]);
  // No slot at all: the empty message stands in `.gz-inventory__empty`'s box, the rule's padding round it.
  const bare = layoutInventory(200, { padding: 16, gridGap: 8, slot: 64 }, { slots: 0, columns: null, emptyText: "Nothing here" }, null, measure);
  plastic.declares(".gz-inventory__empty", "grid-column: 1 / -1", "padding: var(--gz-space-4)", "color: var(--gz-text-muted)", "text-align: center");
  assert.deepEqual([bare.rows, bare.rowsHeight], [0, 0]);
  assert.deepEqual(bare.empty, { x: 16, y: 16, width: 168, height: 21 + 2 * 16 });
  assert.equal(bare.height, 2 * 16 + 21 + 2 * 16);
  // No columns given: as many --slot columns as the inner width fills.
  const filling = layoutInventory(456, { padding: 16, gridGap: 8, slot: 64 }, { slots: 7, columns: null, emptyText: null }, null, measure);
  assert.deepEqual([filling.columns, filling.cell, filling.gridWidth, filling.rows], [6, 64, 424, 2]);
});

test("the tile is .gz-slot whole: the rarity-tinted edge over the sunken face, the well, and the rule's own transition", () => {
  plastic.declares(
    ".gz-slot",
    "--edge: var(--rarity, var(--gz-outline-soft))",
    "border: var(--gz-border-thick) solid color-mix(in srgb, var(--edge) 80%, var(--gz-outline))",
    "border-radius: var(--gz-radius-md)",
    "box-shadow: var(--gz-shadow-well)",
    "color: var(--gz-text)",
    // The rise and swell ride the rule's own fast bounce; the shadows ease out.
    "transition: translate var(--gz-motion-fast) var(--gz-motion-ease-bounce), scale var(--gz-motion-fast) var(--gz-motion-ease-bounce), box-shadow var(--gz-motion-fast) ease-out",
  );
  assert.equal(plastic.declaration(".gz-slot", "background"), INVENTORY_SLOT.background);
  assert.equal(INVENTORY_SLOT.border, plastic.declaration(".gz-slot", "border").match(/^var\(--gz-border-thick\) solid (.*)$/)[1]);
  assert.equal(INVENTORY_SLOT.boxShadow, plastic.declaration(".gz-slot", "box-shadow"));
  // The same words the character sheet's equipment tiles keep (the same rule), in step — every word the sheet
  // holds, the inventory holds too; the glass tile keeps the chosen edge in addition, as glass.css's own
  // [data-selected] rule writes it, and that one is held to the rule above.
  assert.deepEqual(INVENTORY_SLOT, CHARACTER_SLOT);
  for (const [word, mine] of Object.entries(CHARACTER_SLOT_GLASS)) {
    assert.equal(INVENTORY_SLOT_GLASS[word], mine, `the glass tile's ${word} is the sheet's own`);
  }
  // The shares of the tile the pieces stand at, and the tokens they read against.
  assert.deepEqual([INVENTORY.iconFill, INVENTORY.lockFill, INVENTORY.placeholderFill], [0.72, 0.38, 0.54]);
  plastic.declares(".gz-slot__icon", "width: 72%", "height: 72%");
  plastic.declares(".gz-slot__lock", "width: 38%", "height: 38%");
  plastic.declares(".gz-slot__placeholder", "width: 54%", "height: 54%", "opacity: 0.3");
  assert.deepEqual([tokens.radius.md, tokens.border.thick], [12, 3]);
  // Under Liquid Glass: the rarity pulled to white over the clear fill, the rim and inner light, at
  // calc(--gz-radius-md + 4px); the chosen tile keeps the reward edge, the rim, the ring and the float.
  glass.declares(
    ".gz-slot",
    "border-color: color-mix(in srgb, var(--rarity, rgb(255 255 255)) 55%, transparent)",
    "border-radius: calc(var(--gz-radius-md) + 4px)",
    "background: radial-gradient(circle at 50% 38%, color-mix(in srgb, var(--rarity, transparent) 26%, transparent), transparent 70%), var(--gz-glass-fill)",
    "-webkit-backdrop-filter: var(--gz-glass-control-filter)",
    "backdrop-filter: var(--gz-glass-control-filter)",
  );
  assert.equal(glass.declaration(".gz-slot", "box-shadow"), INVENTORY_SLOT_GLASS.boxShadow);
  assert.equal(INVENTORY_SLOT_GLASS.radiusExtra, 4);
});

test("the states of a tile are the rule's own: hovered, chosen, and the glow of an epic or a legendary item", () => {
  // Hovered — a filled, unlocked tile only: it rises 2px and swells to 1.04.
  plastic.declares(".gz-slot:not([data-empty]):not([data-locked]):hover", "translate: 0 -2px", "scale: 1.04");
  assert.deepEqual([INVENTORY.hoverLift, INVENTORY.hoverScale], [2, 1.04]);
  // Chosen: the reward edge, its 3px ring at 55%, and the rule's own rise again.
  plastic.declares(".gz-slot[data-selected]", "border-color: var(--gz-reward)", "translate: 0 -2px");
  assert.equal(plastic.declaration(".gz-slot[data-selected]", "box-shadow"), `var(--gz-shadow-well), ${INVENTORY_SLOT.selectedRing}`);
  assert.equal(INVENTORY_SLOT.selectedBorder, plastic.declaration(".gz-slot[data-selected]", "border-color"));
  assert.equal(INVENTORY.selectedLift, 2);
  // The glow of an epic or a legendary item: the well again, and the rarity's ring and halo over it. The
  // chosen state is said after it in the sheet, and takes the shadow's place, as the cascade does.
  assert.ok(
    plastic.rulesOf(".gz-slot[data-selected]").length >= 1 &&
      plastic.declaration(".gz-slot[data-rarity=\"epic\"]", "box-shadow") === `var(--gz-shadow-well), ${INVENTORY_SLOT_GLOW.ring}, ${INVENTORY_SLOT_GLOW.halo}`,
  );
  assert.equal(glass.declaration(".gz-slot[data-selected]", "box-shadow"), INVENTORY_SLOT_GLASS.selectedRing);
  assert.equal(glass.declaration(".gz-slot[data-selected]", "border-color"), INVENTORY_SLOT_GLASS.selectedBorder);
  // glass.css says nothing of the rarity glow: the clear slot's own shadow takes its place.
  assert.ok(!glass.text.includes('.gz-slot[data-rarity="epic"]'), "glass.css keeps no rarity glow of its own for the slots");
  // Locked: the stripes at 8% over the sunken face, the muted ink pulled to 70%, a dashed border.
  plastic.declares(".gz-slot[data-locked]", "border-style: dashed", "cursor: not-allowed");
  assert.equal(plastic.declaration(".gz-slot[data-locked]", "background"), INVENTORY_SLOT.lockedBackground);
  assert.equal(plastic.declaration(".gz-slot[data-locked]", "color"), INVENTORY_SLOT.lockedInk);
  // The keyboard's ring is the 2D :focus-visible outline in --gz-ring.
  plastic.declares(".gz-slot:focus-visible", "outline: 3px solid var(--gz-ring)", "outline-offset: 2px");
});

test("the pieces of a filled tile are the rule's own: the count, the corner mark, the meter strip", () => {
  plastic.declares(
    ".gz-slot__qty",
    "right: 4px",
    "bottom: 2px",
    "color: #fff",
    "font-size: 14px",
    "line-height: 1",
    "-webkit-text-stroke: 3px #2a1c12",
  );
  plastic.declares(".gz-slot:has(.gz-slot__meter) .gz-slot__qty", "bottom: 9px");
  plastic.declares(
    ".gz-slot__corner",
    "left: 3px",
    "top: 3px",
    "min-width: 16px",
    "height: 16px",
    "padding: 0 4px",
    "border-radius: 6px",
    "background: var(--gz-outline)",
    "color: #fff",
    "font-size: 11px",
  );
  plastic.declares(
    ".gz-slot__meter",
    "left: 5px",
    "right: 5px",
    "bottom: 4px",
    "height: 4px",
    "border-radius: 99px",
    "background: color-mix(in srgb, var(--gz-outline) 25%, transparent)",
  );
  plastic.declares(".gz-slot__meter::after", "width: var(--meter)", "background: var(--gz-success)");
  assert.deepEqual(
    [INVENTORY.qtyRight, INVENTORY.qtyBottom, INVENTORY.qtyBottomWithMeter, INVENTORY.qtySize],
    [4, 2, 9, 14],
  );
  assert.deepEqual(INVENTORY_SLOT.qtyStrokeWidth, 3);
  assert.equal(INVENTORY_SLOT.qtyStrokeColour, "#2a1c12");
  assert.deepEqual(
    [INVENTORY.cornerLeft, INVENTORY.cornerTop, INVENTORY.cornerSide, INVENTORY.cornerPadX, INVENTORY.cornerRadius, INVENTORY.cornerSize],
    [3, 3, 16, 4, 6, 11],
  );
  assert.deepEqual(INVENTORY_SLOT.meterTrack, plastic.declaration(".gz-slot__meter", "background"));
  assert.equal(INVENTORY_SLOT.meterFill, plastic.declaration(".gz-slot__meter::after", "background"));
  assert.deepEqual(
    [INVENTORY.meterInsetX, INVENTORY.meterBottom, INVENTORY.meterHeight],
    [5, 4, 4],
  );
});

test("the rarities are the colours the sheet defines at its root, and the tile reads them through --rarity", () => {
  // The tile's --rarity is what the 2D rarityStyle() sets it to: each rarity's word resolves to the very
  // colour the :root rule mixes, and the glow reads the rarity through it.
  assert.equal(cssColorText("var(--gz-rarity-epic)", withRoot), "#8e5bd0");
  const epic = withVars(withRoot, { "--rarity": "var(--gz-rarity-epic)" });
  const halo = cssOuterShadows(INVENTORY_SLOT_GLOW.halo, epic);
  assert.deepEqual(
    (halo ?? []).map(({ blur, color, alpha }) => [blur, color, alpha]),
    [[14, "#8e5bd0", 0.45]],
  );
  const ring = cssOuterShadows(INVENTORY_SLOT_GLOW.ring, epic);
  assert.deepEqual((ring ?? []).map(({ spread, alpha }) => [spread, alpha]), [[3, 0.3]]);
  // The chosen ring reads through --gz-reward, which the reader finds where the palette keeps it.
  const chosen = cssOuterShadows(INVENTORY_SLOT.selectedRing, withVars(withRoot, { "--edge": "var(--gz-outline-soft)" }));
  assert.equal(chosen?.length, 1);
  assert.equal(chosen?.[0].spread, 3);
  // The edge of an empty tile falls back on the rule's own outline-soft, as the 2D --edge does.
  assert.equal(
    cssColorText("color-mix(in srgb, var(--edge) 80%, var(--gz-outline))", withVars(withRoot, { "--edge": "var(--gz-outline-soft)" })).toLowerCase(),
    "#805438",
  );
});

test("a slot's states and its label are what the 2D component marks and says", () => {
  // The 2D flags, held line for line: lockedFrom and the pressed state (the bag's), and the tile's own marks
  // (the ItemSlot of game-core, which marks empty, locked and chosen on its button).
  assert.ok(twoDee.includes("const isLocked = (i: number) => lockedFrom != null && i >= lockedFrom;"), "the 2D bag no longer locks from lockedFrom on");
  assert.ok(twoDee.includes("aria-pressed={selected === index}"), "the 2D bag no longer presses the chosen slot");
  for (const line of ["data-empty={!item || undefined}", "data-locked={isLocked || undefined}", "data-selected={selected || undefined}", "const isLocked = locked || item?.locked;"]) {
    assert.ok(gameCore.includes(line), `the 2D tile no longer says "${line}"`);
  }
  const item = { name: "Rice seeds", quantity: 24, rarity: "common" };
  assert.deepEqual(inventorySlotFlags(3, item, 18, 3), { empty: false, locked: false, selected: true, rarity: "common" });
  assert.deepEqual(inventorySlotFlags(18, item, 18, null), { empty: false, locked: true, selected: false, rarity: "common" });
  assert.deepEqual(inventorySlotFlags(2, { name: "Charm", locked: true }, null, null).locked, true, "the 2D item.locked locks its slot too");
  assert.deepEqual(inventorySlotFlags(2, null, null, null), { empty: true, locked: false, selected: false, rarity: undefined });

  // The label, as the 2D aria-label is written — held line for line, then word for word.
  for (const line of [
    'const labelText = locked ? `Slot ${index + 1}, locked`',
    ": item ? `Slot ${index + 1}: ${item.name}",
    '${item.quantity && item.quantity > 1 ? `, ${item.quantity}` : ""}',
    '${item.rarity ? `, ${rarityLabel(item.rarity, rarities)}` : ""}',
    ': `Slot ${index + 1}, empty`',
  ]) {
    assert.ok(twoDee.includes(line), `the 2D label no longer says "${line}"`);
  }
  assert.equal(slotLabel(2, item, false, "Common"), "Slot 3: Rice seeds, 24, Common");
  assert.equal(slotLabel(2, { name: "Moon gem" }, false, undefined), "Slot 3: Moon gem");
  assert.equal(slotLabel(2, { name: "Lucky coin", quantity: 1 }, false, "Epic"), "Slot 3: Lucky coin, Epic", "a count of one is not said");
  assert.equal(slotLabel(17, null, true), "Slot 18, locked");
  assert.equal(slotLabel(17, null, false), "Slot 18, empty");
});

test("the keyboard map is the 2D grid's, held line for line and step for step", () => {
  for (const line of [
    "const map: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -cols, ArrowDown: cols };",
    "if (e.key in map) { e.preventDefault(); focusSlot(focus + map[e.key]); return; }",
    'if (e.key === "Home") { e.preventDefault(); focusSlot(0); return; }',
    'if (e.key === "End") { e.preventDefault(); focusSlot(visible.length - 1); return; }',
    "const p = Math.max(0, Math.min(visible.length - 1, pos));",
  ]) {
    assert.ok(twoDee.includes(line), `the 2D grid no longer says "${line}"`);
  }
  const total = 24;
  const columns = 6;
  // An arrow a tile or a row of them, clamped into the slots there are.
  assert.equal(inventoryFocusStep(7, "ArrowLeft", columns, total), 6);
  assert.equal(inventoryFocusStep(7, "ArrowRight", columns, total), 8);
  assert.equal(inventoryFocusStep(7, "ArrowUp", columns, total), 1);
  assert.equal(inventoryFocusStep(7, "ArrowDown", columns, total), 13);
  assert.equal(inventoryFocusStep(0, "ArrowLeft", columns, total), 0, "clamped at the first");
  assert.equal(inventoryFocusStep(23, "ArrowDown", columns, total), 23, "clamped at the last");
  assert.equal(inventoryFocusStep(23, "ArrowRight", columns, total), 23);
  assert.equal(inventoryFocusStep(10, "Home", columns, total), 0);
  assert.equal(inventoryFocusStep(10, "End", columns, total), 23);
});

test("the board and its tiles are the rule composed: painted from the rule's words, on the mirror as the 2D one is", () => {
  // The board: the gradient and the light read whole; the drop is the wall the raised block stands on; under
  // glass the board is the surface at --gz-glass-board and the soft drops are cast behind it.
  assert.ok(spatial.includes("paintBackground(ctx, INVENTORY_BOARD.background, read, face, k)"), "the board is the rule's own background");
  assert.ok(spatial.includes("cssInsetShadows(INVENTORY_BOARD.boxShadow, read)"), "the light along the top edge is the rule's own box-shadow");
  assert.ok(spatial.includes('relief={glass ? "flat" : "raised"}'), "the board is a raised block in plastic, a flat board under glass");
  assert.ok(spatial.includes("depth={glass ? undefined : tokens.depth.lift}"), "the drop is the wall the block stands on");
  assert.ok(spatial.includes("fillAlpha={glass ? tokens.glass.board : undefined}"), "under glass the board is the surface at --gz-glass-board");
  assert.ok(spatial.includes('shadow={INVENTORY_GLASS.boxShadow}'), "the glass board's soft drops are the rule's own");
  // The tile: the wash (the stripes on a locked tile), the well, the rarity-tinted edge, the chosen ring, and
  // the ring and halo of an epic or a legendary item cast round the tile, as the rule's box-shadow lays them.
  assert.ok(spatial.includes("paintBackground(ctx, locked ? INVENTORY_SLOT.lockedBackground : look.background, reads"), "the tile is the rule's own wash");
  assert.ok(spatial.includes("cssInsetShadows(INVENTORY_SLOT.boxShadow, reads)"), "the well is the rule's own box-shadow");
  assert.ok(spatial.includes("dropTarget ? INVENTORY_DRAG.dropEdge : selected ? look.selectedBorder : look.border"), "the edge is the rarity's, the reward's while chosen, the primary's under an item");
  assert.ok(spatial.includes("castOf(glass ? INVENTORY_SLOT_GLASS.selectedRing : INVENTORY_SLOT.selectedRing, reads)"), "the chosen ring is the rule's own shadow");
  assert.ok(spatial.includes("castOf(`${INVENTORY_SLOT_GLOW.ring}, ${INVENTORY_SLOT_GLOW.halo}`, reads)"), "the glow is the rule's own ring and halo");
  assert.ok(spatial.includes('flags.rarity === "epic" || flags.rarity === "legendary"'), "the glow is the two rarities the rule names");
  // The pieces: the icon at 72%, the count over its stroke, the corner chip, the meter strip, the app's
  // placeholder at 54%.
  assert.ok(spatial.includes("size={side * INVENTORY.iconFill}"), "the icon fills 72% of the tile");
  assert.ok(spatial.includes("stroke: { width: INVENTORY_SLOT.qtyStrokeWidth, color: INVENTORY_SLOT.qtyStrokeColour }"), "the count wears the rule's own stroke");
  assert.ok(spatial.includes("INVENTORY.qtyBottomWithMeter"), "the count rises over a meter strip");
  assert.ok(spatial.includes("inkOf(INVENTORY_SLOT.cornerBackground)"), "the corner chip is the outline's");
  assert.ok(spatial.includes("size={side * INVENTORY.placeholderFill}"), "an empty slot's icon stands at the rule's 54%");
  assert.ok(spatial.includes('SpatialImage src={item.iconImage} fit="contain"'), "an image URL draws as the 2D GameIcon draws its string");
  // The rise: relief raised while the rule lifts the tile, and no filter of the kit's own anywhere.
  assert.ok(spatial.includes("relief={lift > 0 ? \"raised\" : \"flat\"}"), "the tile rises by standing on its wall");
  assert.ok(spatial.includes("feedback={{ brightness: 1, saturate: 1, scaleX: scale, scaleY: scale, lift: null }}"), "the tile writes no filter of its own");
  // The grid is a list in a window on the board, from the first row, the scrollbar at the window's inner edge.
  assert.ok(spatial.includes("<SpatialScroller box={layout.window}"), "the rows stand in a window on the board");
  assert.ok(spatial.includes("<SpatialList"), "the grid is a list");
  assert.ok(spatial.includes("row === layout.rows - 1 ? layout.cell : layout.cell + INVENTORY.gridGap"), "the last row ends the content, the rows before it keep a grid gap");
  // To assistive technology: the board a named group, each slot a pressed-able button that says what it holds.
  assert.ok(spatial.includes('useSpatialGroup(groupId, name, "group")'), "the board is the 2D role=group under its name");
  assert.ok(spatial.includes('role: "toggle"'), "a slot is a button that is pressed or not");
  assert.ok(spatial.includes("checked: flags.selected"), "the chosen slot says it is pressed");
  assert.ok(spatial.includes("slotLabel(index, item, flags.locked, rarityLabel(item?.rarity, rarities))"), "a slot says what the 2D aria-label says");
  // Nothing is a colour literal: the painters read the rule.
  const code = spatial.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  assert.ok(!/["'][#][0-9a-fA-F]{3,8}["']/.test(code) && !/\brgba?\(/.test(code), "no colour literal in the component");
});

test("moving an item is the 2D applyMove, held line for line and move for move", () => {
  // The 2D arithmetic, held line for line.
  for (const line of [
    "const keyOf = (i: GameItem) => i.stackKey ?? i.name;",
    "function applyMove(items: InventorySlots, from: number, to: number, stacking: boolean): [InventorySlots, InventoryChange] {",
    "  const next = items.slice();",
    "  const a = next[from], b = next[to];",
    "  if (stacking && a && b && keyOf(a) === keyOf(b) && (b.maxStack ?? 1) > 1) {",
    "    const room = (b.maxStack ?? 1) - (b.quantity ?? 1);",
    "    if (room > 0) {",
    "      const moved = Math.min(room, a.quantity ?? 1);",
    "      next[to] = { ...b, quantity: (b.quantity ?? 1) + moved };",
    "      const left = (a.quantity ?? 1) - moved;",
    "      next[from] = left > 0 ? { ...a, quantity: left } : null;",
    "      return [next, { type: \"merge\", from, to, moved }];",
    "  next[from] = b ?? null;",
    "  next[to] = a ?? null;",
    "  return [next, { type: \"move\", from, to }];",
    "  if (from === to || isLocked(to) || isLocked(from) || !items[from]) return false;",
    "  if (canMove && !canMove(from, to, items)) return false;",
    "  const [next, change] = applyMove(items, from, to, stacking);",
    "  sfx?.play(\"drop\");",
    "  const unlocked = items.filter((_, i) => !isLocked(i));",
    "  const filled = unlocked.filter(Boolean) as GameItem[];",
    "  filled.sort(s.compare);",
    "  const next: InventorySlots = items.map((it, i) => (isLocked(i) ? it : filled[i] ?? null));",
    "  commit(next, { type: \"sort\", sortId: s.id });",
  ]) {
    assert.ok(twoDee.includes(line), `the 2D component no longer says "${line}"`);
  }

  // Two stacks of one item merge up to the landing stack's room, the rest staying where it was.
  const rice = { name: "Rice seeds", quantity: 24, maxStack: 99, stackKey: "rice" };
  const more = { name: "Rice seeds", quantity: 9, maxStack: 99, stackKey: "rice" };
  const [merged, change] = applyMove([rice, null, more], 0, 2, true);
  assert.deepEqual(change, { type: "merge", from: 0, to: 2, moved: 24 });
  assert.equal(merged[2]?.quantity, 33);
  assert.equal(merged[0], null, "the source emptied: everything fitted");
  // A landing stack with room to spare leaves the rest behind.
  const [partial] = applyMove([{ name: "A", quantity: 5, maxStack: 5, stackKey: "a" }, null, { name: "A", quantity: 1, maxStack: 5, stackKey: "a" }], 0, 2, true);
  assert.equal(partial[2]?.quantity, 5);
  assert.equal(partial[0]?.quantity, 1);
  // A landing stack with some room takes what fits and leaves the rest — a merge, as the 2D one is.
  const [partialFull] = applyMove([{ name: "A", quantity: 5, maxStack: 5, stackKey: "a" }, null, { name: "A", quantity: 3, maxStack: 5, stackKey: "a" }], 0, 2, true);
  assert.deepEqual([partialFull[0]?.quantity, partialFull[2]?.quantity], [3, 5]);
  // A landing stack that is full, or single (no maxStack past 1), swaps; so does stacking off.
  const [swapped, swap] = applyMove([{ name: "A", quantity: 5, maxStack: 5, stackKey: "a" }, { name: "A", quantity: 5, maxStack: 5, stackKey: "a" }], 0, 1, true);
  assert.deepEqual(swap, { type: "move", from: 0, to: 1 });
  assert.deepEqual([swapped[0]?.quantity, swapped[1]?.quantity], [5, 5]);
  const [plain, plainChange] = applyMove([{ name: "A", quantity: 2 }, { name: "B" }], 0, 1, false);
  assert.deepEqual(plainChange, { type: "move", from: 0, to: 1 });
  assert.equal(plain[0]?.name, "B");
  assert.equal(plain[1]?.name, "A");
  // A count of none is one, as the 2D quantity ?? 1 reads it.
  const [one] = applyMove([{ name: "A", maxStack: 9, stackKey: "a" }, { name: "A", quantity: 2, maxStack: 9, stackKey: "a" }], 0, 1, true);
  assert.deepEqual([one[0], one[1]?.quantity], [null, 3]);
  // The key is the stackKey, or the name without one.
  assert.equal(stackKeyOf({ name: "Rice", stackKey: "rice" }), "rice");
  assert.equal(stackKeyOf({ name: "Rice" }), "Rice");

  // The gate: not onto itself, not out of or into a locked slot, not from an empty one.
  assert.equal(moveAllowed([rice, null], 0, 1, null), true);
  assert.equal(moveAllowed([rice, null], 0, 0, null), false);
  assert.equal(moveAllowed([rice, null], 0, 1, 1), false);
  assert.equal(moveAllowed([rice, null], 1, 0, 1), false);
  assert.equal(moveAllowed([null, rice], 0, 1, null), false);
  // The bag's own lock, held where the 2D isLocked(i) is.
  assert.equal(slotLocked(17, 18), false);
  assert.equal(slotLocked(18, 18), true);
  assert.equal(slotLocked(3, null), false);

  // The sort: the filled unlocked slots take the sorted items in order, empties last, locked keep theirs.
  const byName = (a, b) => a.name.localeCompare(b.name);
  const sorted = applySort([{ name: "b" }, null, { name: "a" }, { name: "locked" }], 3, byName);
  assert.deepEqual(sorted.map((it) => it?.name ?? null), ["a", "b", null, "locked"]);
  const all = applySort([{ name: "c" }, { name: "a" }, { name: "b" }], null, byName);
  assert.deepEqual(all.map((it) => it?.name), ["a", "b", "c"]);

  // Where a point of the content stands: the tile whose own box holds it, nothing in the gaps or off the grid.
  assert.equal(slotAtContent(32, 32, 64, 8, 6, 24), 0);
  assert.equal(slotAtContent(68, 32, 64, 8, 6, 24), null, "the 8px gap holds no tile");
  assert.equal(slotAtContent(72, 104, 64, 8, 6, 24), 7, "row 1, column 1");
  assert.equal(slotAtContent(32, 10 * 72, 64, 8, 6, 24), null, "past the last row");
  assert.equal(slotAtContent(2000, 10, 64, 8, 6, 24), null);
  assert.equal(slotAtContent(-5, 10, 64, 8, 6, 24), null);
});

test("the drag is the rule's own: the tile picked up, the tile hung over, and the ghost that follows", () => {
  // The tile the keyboard has picked up: 45% of itself, shrunk to 0.94, dashed. Under glass the rule says
  // nothing of it, and the base rule stands.
  plastic.declares(".gz-slot[data-grabbed]", "opacity: 0.45", "scale: 0.94", "border-style: dashed");
  assert.deepEqual([INVENTORY_DRAG.grabbedAlpha, INVENTORY_DRAG.grabbedScale], [0.45, 0.94]);
  // The tile an item hangs over: the primary edge, its 4px ring at 35%, and a swell to 1.06.
  plastic.declares(
    ".gz-slot[data-drop-target]",
    "border-color: var(--gz-primary)",
    "scale: 1.06",
    `box-shadow: var(--gz-shadow-well), ${INVENTORY_DRAG.dropRing}`,
  );
  assert.equal(INVENTORY_DRAG.dropEdge, plastic.declaration(".gz-slot[data-drop-target]", "border-color"));
  // The ghost: the tile turned -6° and swollen to 1.12, at the pointer, casting the contact shadow.
  plastic.declares(
    ".gz-inventory__ghost",
    "position: fixed",
    "z-index: 60",
    "pointer-events: none",
    "translate: -50% -50%",
    "rotate: -6deg",
    "scale: 1.12",
    `box-shadow: ${INVENTORY_DRAG.ghostShadow}`,
  );
  assert.deepEqual([INVENTORY_DRAG.rotate, INVENTORY_DRAG.scale], [-6, 1.12]);
  // The grid a drag is running in holds the grabbing cursor.
  plastic.declares(".gz-inventory__grid[data-dragging]", "cursor: grabbing");
  // glass.css says nothing of any of the three: the base rules stand under Liquid Glass.
  for (const word of ['data-grabbed', "data-drop-target", "__ghost"]) {
    assert.ok(!glass.text.includes(word), `glass.css keeps no ${word} of its own`);
  }
  // The drag begins past the 2D drag's own 6px of movement.
  assert.ok(twoDee.includes("if (!drag && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 6) return;"), "the 2D drag no longer begins past 6px");
  assert.equal(INVENTORY_DRAG.slop, 6);
  // What the tiles are told of the drag, held line for line.
  for (const line of [
    "grabbed={grabbed === index || drag?.from === index}",
    "dropTarget={(drag != null && drag.over === index && drag.from !== index) || (grabbed != null && pos === focus && grabbed !== index)}",
    '<div className="gz-slot gz-inventory__ghost" style={{ left: drag.x, top: drag.y, ...rarityStyle(dragItem.rarity, rarities) }} aria-hidden>',
    'className="gz-slot gz-inventory__ghost"',
  ]) {
    assert.ok(twoDee.includes(line), `the 2D drag no longer says "${line}"`);
  }
  // What the bag says as its keyboard move runs, held word for word.
  for (const line of [
    "setAnnounce(`Picked up ${here.item.name}. Use the arrow keys, then Space to drop or Escape to cancel.`);",
    'setAnnounce(ok ? `Dropped in slot ${here.index + 1}.` : "Cannot drop there.");',
    'e.preventDefault(); setGrabbed(null); setAnnounce("Move cancelled.");',
  ]) {
    assert.ok(twoDee.includes(line), `the 2D move no longer says "${line}"`);
  }
  assert.equal(INVENTORY_ANNOUNCE.pickedUp("Rice seeds"), "Picked up Rice seeds. Use the arrow keys, then Space to drop or Escape to cancel.");
  assert.equal(INVENTORY_ANNOUNCE.dropped(4), "Dropped in slot 5.");
  assert.equal(INVENTORY_ANNOUNCE.cannotDrop, "Cannot drop there.");
  assert.equal(INVENTORY_ANNOUNCE.moveCancelled, "Move cancelled.");
});

test("the bag moves its items: the pointer drags, the mirror picks up, and the change is the app's", () => {
  // The bag hands the next slots and the change back, and keeps none of it beyond an uncontrolled start.
  assert.ok(spatial.includes("onItemsChange?.(next, change)"), "the bag reports the change");
  assert.ok(spatial.includes("if (items === undefined) setInner(next);"), "an uncontrolled bag keeps what its moves make of it");
  assert.ok(spatial.includes("const [next, change] = applyMove(source, from, to, stacking);"), "a move is applyMove");
  assert.ok(spatial.includes("if (!moveAllowed(source, from, to, lockedFrom ?? null)) return false;"), "the gate is the 2D doMove's own");
  assert.ok(spatial.includes("if (canMove && !canMove(from, to, source)) return false;"), "the app's canMove can refuse a move");
  // The pointer: the tile claims its press along the window's own axis, holds the pointer to itself, and the
  // drop runs before the captured tile's release is heard.
  assert.ok(spatial.includes('holdPress?.('), "the tile claims the press");
  assert.ok(spatial.includes('"y",'), "the drag is said along the window's own axis");
  assert.ok(spatial.includes("event.target?.setPointerCapture?.(pointerId)"), "the tile holds the pointer to itself");
  assert.ok(spatial.includes("Math.hypot(at.x - held.x, at.y - held.y) >= INVENTORY_DRAG.slop"), "the drag begins past the 2D drag's own 6px");
  assert.ok(spatial.includes("slotAtContent(at.x, at.y, now.cell, INVENTORY.gridGap, now.columns, now.total)"), "the tile under the pointer is found where the grid lays it");
  assert.ok(spatial.includes("actions.current.doMove(held.from, held.over)"), "the release moves the item");
  assert.ok(spatial.includes('actions.current.sfx?.play("drag")'), "picking an item up plays the drag cue");
  assert.ok(spatial.includes('sfx?.play("drop")'), "a move plays the drop cue");
  assert.ok(spatial.includes("castOf(INVENTORY_DRAG.dropRing, reads)"), "the ring round the tile an item hangs over is the rule's own");
  assert.ok(spatial.includes("grabbed ? INVENTORY_DRAG.grabbedScale : dropTarget ? INVENTORY_DRAG.dropScale"), "the picked-up tile shrinks, the one hung over swells");
  assert.ok(spatial.includes("opacity={grabbed ? INVENTORY_DRAG.grabbedAlpha : undefined}"), "the picked-up tile dims to the rule's 45%");
  // The ghost is the tile's own face, turned and swollen, over the shadow its rule casts.
  assert.ok(spatial.includes("(-INVENTORY_DRAG.rotate * Math.PI) / 180"), "the ghost turns as the 2D transform turns");
  assert.ok(spatial.includes("scale={INVENTORY_DRAG.scale}"), "the ghost swells to the rule's 1.12");
  assert.ok(spatial.includes("castOf(ghostCast, ghostReads)"), "the ghost casts the rule's own contact shadow");
  assert.ok(spatial.includes("const ghostCast = glass ? INVENTORY_SLOT_GLASS.boxShadow : INVENTORY_DRAG.ghostShadow;"), "under glass the ghost wears the glass slot's own shadow");
  assert.ok(spatial.includes("document.body.style.cursor = \"grabbing\""), "the grid a drag runs in holds the grabbing cursor");
  // The keyboard: the 2D Space picks an item up, drops it on another tile, and gives up on its own.
  assert.ok(spatial.includes("INVENTORY_ANNOUNCE.pickedUp(item.name)"), "a pick-up is said as the 2D one is");
  assert.ok(spatial.includes("grabbedRef.current = null;\n      setGrabbed(null);"), "the pick-up ends when the item lands");
  assert.ok(spatial.includes("movable = true"), "the bag moves by default, as the 2D movable is");
  assert.ok(spatial.includes("stacking = true"), "stacks merge by default, as the 2D stacking is");
  // Nothing is a colour literal: the painters read the rule.
  const code = spatial.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  assert.ok(!/["'][#][0-9a-fA-F]{3,8}["']/.test(code) && !/\brgba?\(/.test(code), "no colour literal in the component");
});

test("the head and the tools are the rules' own, in plastic and under Liquid Glass", () => {
  // The head: a wrapping row of title and chip, the title at its own size, the chip the sunken pill.
  plastic.declares(
    ".gz-inventory__head",
    "display: flex",
    "flex-wrap: wrap",
    "align-items: center",
    "gap: var(--gz-space-2) var(--gz-space-3)",
  );
  plastic.declares(".gz-inventory__title", "font-size: var(--gz-font-size-lg)");
  plastic.declares(
    ".gz-inventory__cap",
    "padding: 2px 10px",
    "border-radius: var(--gz-radius-full)",
    "background: var(--gz-surface-sunken)",
    "color: var(--gz-text-muted)",
    "font-size: var(--gz-font-size-sm)",
  );
  assert.equal(INVENTORY_CAP_GLASS.background, glass.declaration(".gz-inventory__cap", "background"));
  assert.equal(INVENTORY_CAP_GLASS.boxShadow, glass.declaration(".gz-inventory__cap", "box-shadow"));
  // The head's own numbers, the tokens they are the values of.
  assert.deepEqual([INVENTORY_HEAD.columnGap, INVENTORY_HEAD.rowGap, INVENTORY_HEAD.capPadX, INVENTORY_HEAD.capPadY], [tokens.space["3"], tokens.space["2"], 10, 2]);
  // The tools: the wrapping row, the tray with its tabs 4px apart and 4px in, and the buttons of 34px.
  plastic.declares(".gz-inventory__tools", "gap: var(--gz-space-2)");
  plastic.declares(
    ".gz-inventory__tabs",
    "gap: 4px",
    "padding: 4px",
    "border-radius: var(--gz-radius-md)",
    "background: var(--gz-surface-sunken)",
    "box-shadow: var(--gz-shadow-well)",
  );
  plastic.declares(
    ".gz-inventory__tab",
    "gap: 6px",
    "min-height: 34px",
    "padding: 0 12px",
    "border: var(--gz-border-thin) solid transparent",
    "border-radius: var(--gz-radius-sm)",
    "color: var(--gz-text-muted)",
    "font-size: var(--gz-font-size-sm)",
  );
  plastic.declares(".gz-inventory__tab:hover", "color: var(--gz-text)");
  plastic.declares(
    ".gz-inventory__tab[aria-selected=\"true\"]",
    "border-color: var(--gz-outline)",
    "background: var(--gz-shadow-plastic), var(--gz-surface)",
    "color: var(--gz-text)",
    "box-shadow: 0 2px 0 var(--gz-outline)",
  );
  plastic.declares(".gz-inventory__tab-icon", "width: 18px", "height: 18px");
  plastic.declares(".gz-inventory__sort", "border-color: var(--gz-outline)", "background: var(--gz-shadow-plastic), var(--gz-surface)", "box-shadow: 0 3px 0 var(--gz-outline)");
  plastic.declares(".gz-inventory__sort:active", "translate: 0 2px", "box-shadow: 0 1px 0 var(--gz-outline)");
  plastic.declares(".gz-inventory__search", "flex: 1 1 160px", "max-width: 260px", "min-height: 40px");
  // The tray and its buttons paint the rule's own words, held once in the state module.
  assert.equal(INVENTORY_TOOLS_LOOK.trayBackground, plastic.declaration(".gz-inventory__tabs", "background"));
  assert.equal(INVENTORY_TOOLS_LOOK.trayBoxShadow, plastic.declaration(".gz-inventory__tabs", "box-shadow"));
  assert.equal(INVENTORY_TOOLS_LOOK.selectedBackground, plastic.declaration(".gz-inventory__tab[aria-selected=\"true\"]", "background"));
  assert.equal(INVENTORY_TOOLS_LOOK.selectedBorder, plastic.declaration(".gz-inventory__tab[aria-selected=\"true\"]", "border-color"));
  assert.equal(INVENTORY_TOOLS_LOOK.selectedBoxShadow, plastic.declaration(".gz-inventory__tab[aria-selected=\"true\"]", "box-shadow"));
  assert.equal(INVENTORY_TOOLS_LOOK.sortBorder, plastic.declaration(".gz-inventory__sort", "border-color"));
  assert.equal(INVENTORY_TOOLS_LOOK.sortBoxShadow, plastic.declaration(".gz-inventory__sort", "box-shadow"));
  assert.equal(INVENTORY_TOOLS_LOOK.sortPressBoxShadow, plastic.declaration(".gz-inventory__sort:active", "box-shadow"));
  // The tools' own numbers, held where the rules write them.
  assert.equal(INVENTORY_TOOLS.gap, tokens.space["2"]);
  assert.deepEqual(
    [INVENTORY_TOOLS.trayPad, INVENTORY_TOOLS.trayGap, INVENTORY_TOOLS.tabHeight, INVENTORY_TOOLS.tabPadX, INVENTORY_TOOLS.tabGap, INVENTORY_TOOLS.iconSide],
    [4, 4, 34, 12, 6, 18],
  );
  assert.deepEqual([INVENTORY_TOOLS.selectedDrop, INVENTORY_TOOLS.sortDrop, INVENTORY_TOOLS.sortPressDrop], [2, 3, 1]);
  assert.deepEqual([INVENTORY_TOOLS.searchMin, INVENTORY_TOOLS.searchMax, INVENTORY_TOOLS.searchHeight], [160, 260, 40]);
  // Under Liquid Glass the tray is the track mix on the rim and its inner light; the chosen tab and the sort
  // are the clear fill on the rule's own soft drop.
  glass.declares(
    ".gz-inventory__tabs",
    "border-radius: var(--gz-radius-full)",
    "background: color-mix(in srgb, var(--gz-surface-sunken) var(--gz-glass-track), transparent)",
    "box-shadow: var(--gz-glass-rim), inset 0 2px 6px rgb(0 0 0 / 0.1)",
  );
  glass.declares(
    ".gz-inventory__tab[aria-selected=\"true\"]",
    "border-color: transparent",
    "border-radius: var(--gz-radius-full)",
    "background: var(--gz-glass-sheen), var(--gz-glass-fill-hover)",
    "box-shadow: var(--gz-glass-rim), 0 3px 8px -3px rgb(0 0 0 / 0.25)",
  );
  assert.equal(INVENTORY_TOOLS_GLASS.trayBackground, glass.declaration(".gz-inventory__tabs", "background"));
  assert.equal(INVENTORY_TOOLS_GLASS.trayBoxShadow, glass.declaration(".gz-inventory__tabs", "box-shadow"));
  assert.equal(INVENTORY_TOOLS_GLASS.selectedBackground, glass.declaration(".gz-inventory__tab[aria-selected=\"true\"]", "background"));
  assert.equal(INVENTORY_TOOLS_GLASS.selectedBoxShadow, glass.declaration(".gz-inventory__tab[aria-selected=\"true\"]", "box-shadow"));
  assert.equal(INVENTORY_TOOLS_GLASS.sortBackground, glass.declaration(".gz-inventory__tab[aria-selected=\"true\"]", "background"));
  assert.equal(INVENTORY_TOOLS_GLASS.sortBoxShadow, glass.declaration(".gz-inventory__tab[aria-selected=\"true\"]", "box-shadow"));
  // The board's own gap, the --gz-space-3 its grid lays its children with.
  assert.equal(INVENTORY_GAP, plastic.declaration(".gz-inventory", "gap"));
  assert.equal(cssPx(INVENTORY_GAP, theme), tokens.space["3"]);
});

test("the head and the tools lay out as the 2D row wraps", () => {
  const measure = (text, role) => ({ width: text.length * (role === "title" ? 12 : 8), height: role === "title" ? 24 : 19 });

  // The head: the chip beside the title while they share the row, under it when they do not, and no chip
  // without one.
  const full = layoutInventoryHead(400, { title: "Backpack", cap: { used: 12, capacity: 24 } }, measure);
  const title = measure("Backpack", "title");
  assert.equal(full.title.x, 0);
  assert.equal(full.cap.x, title.width + INVENTORY_HEAD.columnGap);
  assert.equal(full.cap.width, measure("12 / 24", "small").width + 2 * INVENTORY_HEAD.capPadX);
  assert.equal(full.height, Math.max(title.height, full.cap.height));
  assert.equal(full.capText, "12 / 24");
  const under = layoutInventoryHead(100, { title: "Backpack", cap: { used: 12, capacity: 24 } }, measure);
  assert.equal(under.cap.y, title.height + INVENTORY_HEAD.rowGap, "the chip under the title");
  assert.equal(under.height, title.height + INVENTORY_HEAD.rowGap + under.cap.height);
  const bare = layoutInventoryHead(400, { title: "Backpack", cap: null }, measure);
  assert.deepEqual([bare.cap, bare.capText, bare.height], [null, null, title.height]);

  // The tools: the search shares the tray's row and takes what it leaves, up to its 260px.
  const tools = layoutInventoryTools(
    424,
    { tabs: [{ id: "__all", label: "All", icon: false }, { id: "seeds", label: "Seeds", icon: true }], search: "Search items…", sorts: [] },
    measure,
  );
  assert.equal(tools.tray.width, inventoryTabWidth(measure("All", "small"), false) + inventoryTabWidth(measure("Seeds", "small"), true) + INVENTORY_TOOLS.trayGap + 2 * INVENTORY_TOOLS.trayPad);
  assert.equal(tools.tray.height, INVENTORY_TOOLS.tabHeight + 2 * INVENTORY_TOOLS.trayPad);
  assert.equal(tools.tabs.length, 2);
  assert.equal(tools.tabs[1].icon.width, INVENTORY_TOOLS.iconSide);
  assert.equal(tools.search.width, Math.min(INVENTORY_TOOLS.searchMax, 424 - tools.tray.width - INVENTORY_TOOLS.gap));
  assert.equal(tools.search.height, INVENTORY_TOOLS.searchHeight);
  assert.equal(tools.height, Math.max(tools.tray.height, INVENTORY_TOOLS.searchHeight));
  // Alone on its line the search takes the line up to its 260px; a sort the line cannot hold wraps under.
  const alone = layoutInventoryTools(200, { tabs: [], search: "Search items…", sorts: [{ id: "a", label: "Sort A" }] }, measure);
  assert.equal(alone.search.width, 200, "the line's own width: the 260px is a ceiling, not a floor");
  assert.equal(alone.sorts[0].box.y, INVENTORY_TOOLS.searchHeight + INVENTORY_TOOLS.gap, "the sort under the search");
  assert.equal(alone.height, INVENTORY_TOOLS.searchHeight + INVENTORY_TOOLS.gap + INVENTORY_TOOLS.tabHeight);
  // Tabs the tray cannot hold in one row wrap inside it, and the tray stands taller by a row.
  const wrapped = layoutInventoryTools(120, { tabs: [{ id: "a", label: "Alphabet", icon: false }, { id: "b", label: "Berry", icon: false }], search: null, sorts: [] }, measure);
  assert.equal(wrapped.tray.width, 120);
  assert.equal(wrapped.tabs[1].box.y, INVENTORY_TOOLS.trayPad + INVENTORY_TOOLS.tabHeight + INVENTORY_TOOLS.trayGap);
  assert.equal(wrapped.height, INVENTORY_TOOLS.tabHeight * 2 + INVENTORY_TOOLS.trayGap + 2 * INVENTORY_TOOLS.trayPad);
  // A board lays the head, the tools and the grid out a board gap apart.
  const board = layoutInventory(456, { padding: 16, gap: 12, gridGap: 8, slot: 64 }, { head: full, tools, slots: 24, columns: 6, emptyText: null }, null, (text) => ({ width: text.length * 8, height: 19 }));
  assert.deepEqual([board.head.x, board.head.y, board.head.height], [16, 16, full.height]);
  assert.equal(board.tools.y, board.head.y + full.height + 12);
  assert.equal(board.window.y, board.tools.y + tools.height + 12);
  assert.equal(board.height, board.window.y + board.window.height + 16);
  const plain = layoutInventory(456, { padding: 16, gap: 12, gridGap: 8, slot: 64 }, { head: null, tools: null, slots: 24, columns: 6, emptyText: null }, null, (text) => ({ width: text.length * 8, height: 19 }));
  assert.deepEqual([plain.head, plain.tools, plain.window.y, plain.height], [null, null, 16, 312], "a board without head or tools stands as it did");
});

test("the tools filter the bag as the 2D visible does, and the board says what it holds", () => {
  // The 2D filter, held line for line.
  for (const line of [
    "const cat = categories?.find((c) => c.id === category);",
    "const q = query.trim().toLowerCase();",
    "const filtering = category !== \"__all\" || q !== \"\";",
    "const canDrag = movable && !filtering;",
    "(!cat || (cat.match ? cat.match(item) : item.category === cat.id)) && (!q || `${item.name} ${item.type ?? \"\"} ${(item.tags ?? []).join(\" \")}`.toLowerCase().includes(q))",
  ]) {
    assert.ok(twoDee.includes(line), `the 2D tools no longer say "${line}"`);
  }
  const rice = { name: "Rice seeds", category: "seeds", type: "Seed · Spring", tags: ["spring"] };
  const hat = { name: "Straw hat", category: "gear", type: "Head" };
  const categories = [{ id: "seeds" }, { id: "gear", match: (item) => item.category === "gear" && item.name.startsWith("Straw") }];
  // No filter: every slot, the empty ones included.
  const all = inventoryVisible([rice, null, hat], "__all", "", categories);
  assert.deepEqual(all.map((entry) => entry.index), [0, 1, 2]);
  // A category: the slots whose item is of it, the empties hidden, the original indices kept.
  const seeds = inventoryVisible([rice, null, hat], "seeds", "", categories);
  assert.deepEqual(seeds.map((entry) => entry.index), [0]);
  // The table's own match, where it gives one.
  assert.deepEqual(inventoryVisible([rice, null, hat], "gear", "", categories).map((entry) => entry.index), [2]);
  // The query: the name, the type and the tags, trimmed and caseless.
  assert.deepEqual(inventoryVisible([rice, null, hat], "__all", "  SPRING ", categories).map((entry) => entry.index), [0]);
  assert.deepEqual(inventoryVisible([rice, null, hat], "__all", "head", categories).map((entry) => entry.index), [2]);
  assert.deepEqual(inventoryVisible([rice, null, hat], "__all", "seeds straw", categories), [], "one query is one line of words");
  // The 2D sort, run through applySort and the bag's own change.
  for (const line of [
    "  sfx?.play(\"drop\");",
    "  commit(next, { type: \"sort\", sortId: s.id });",
  ]) {
    assert.ok(twoDee.includes(line), `the 2D sort no longer says "${line}"`);
  }
  assert.ok(spatial.includes("commit(applySort(source, lockedFrom ?? null, sort.compare), { type: \"sort\", sortId: sort.id })"), "a sort is applySort with the bag's change");
  // The 2D capacity, held line for line.
  for (const line of [
    "const used = items.filter(Boolean).length;",
    "const capacity = lockedFrom != null ? Math.min(lockedFrom, total) : total;",
    "aria-label={`${used} of ${capacity} slots used`}",
  ]) {
    assert.ok(twoDee.includes(line), `the 2D head no longer says "${line}"`);
  }
  assert.ok(spatial.includes("const used = React.useMemo(() => source.filter(Boolean).length, [source]);"), "the count is of the whole bag");
  assert.ok(spatial.includes("const capacity = lockedFrom != null ? Math.min(lockedFrom, total) : total;"), "the capacity stops at the lock");
});

test("the tools and the tags are on the mirror and the board, and the card comes beside its tile", () => {
  // The tools row is its own export, after the component, in the file's one export statement.
  assert.ok(spatial.includes("export { SpatialInventory, SpatialInventoryTools };"), "the tools row leaves with the bag");
  // The tabs are the 2D tab list under its own name, each a pressed-able tab.
  assert.ok(spatial.includes('useSpatialGroup(tablistId, "Categories", "tablist")'), "the tray is the 2D aria-label's tab list");
  assert.ok(spatial.includes('role: "tab"'), "a tab is a tab on the mirror");
  assert.ok(spatial.includes("checked: selected"), "the chosen tab says it is chosen");
  assert.ok(twoDee.includes('aria-label="Categories"'), "the 2D tray no longer says Categories");
  // The search is the kit's own field, named as the 2D one is, with the 2D default placeholder.
  assert.ok(spatial.includes('label="Search items"'), "the field is the 2D aria-label's");
  assert.ok(twoDee.includes('aria-label="Search items"'), "the 2D search no longer says its name");
  assert.ok(spatial.includes('typeof search === "string" ? search : "Search items…"'), "the placeholder is the 2D default's");
  // The card: the compact SpatialItemInfo beside the tile, on the tooltip layer, after the 2D provider's 250ms.
  assert.ok(spatial.includes('<SpatialItemInfo item={card} variant="compact"'), "the card is the compact item card");
  assert.ok(spatial.includes('kind="tooltip"'), "the card stands in the kind's own layer");
  assert.ok(spatial.includes("side={INVENTORY_TIP.side}"), "the card stands at the 2D ItemTooltip's side");
  assert.ok(twoDee.includes("delayDuration={250}"), "the 2D provider no longer waits 250ms");
  assert.equal(INVENTORY_TIP.delay, 250);
  assert.equal(INVENTORY_TIP.side, "right");
  assert.ok(itemInfo.includes('function ItemTooltip({ children, side = "right", enabled = true, ...info }: ItemTooltipProps)'), "the 2D card no longer stands at the right");
  // The card is hidden while the pointer carries an item, as the 2D tooltip is.
  assert.ok(twoDee.includes("item && tooltip && !drag ? ("), "the 2D tag no longer hides while a drag runs");
  assert.ok(spatial.includes("item && tooltip && drag == null ? ("), "the card hides while a drag runs");
  // The card reads what the item carries, as the 2D ItemInfo does.
  for (const field of ["icon: item.icon", "iconImage: item.iconImage", "quantity: item.quantity", "rarity: item.rarity", "type: item.type", "level: item.level", "description: item.description", "stats: item.stats", "value: item.value"]) {
    assert.ok(spatial.includes(field), `the card reads ${field.split(":")[0]}`);
  }
  // The gallery's row stands where the bag lays it out: the same renderer, its own box.
  assert.ok(spatial.includes("<InventoryToolsRow\n              groupId={groupId}\n              box={layout.tools}"), "the board lays its row out where the layout says");
  // Nothing is a colour literal: the painters read the rule.
  const code = spatial.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  assert.ok(!/["'][#][0-9a-fA-F]{3,8}["']/.test(code) && !/\brgba?\(/.test(code), "no colour literal in the component");
});
