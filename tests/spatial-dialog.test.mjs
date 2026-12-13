// The kit's dialog (dialog-state.ts, components/spatial-dialog.tsx) held against the 2D one
// (src/components/ui/dialog.tsx on Radix) and the rules that draw it (.gz-dialog and .gz-dialog__*): the
// numbers the board keeps of its own, where its close control goes, when it opens and when it closes, and the
// row it lays out for the app's own controls. The board itself, its place in the view, its bounce in and its
// drop out are the floating layer's, already held by tests/spatial-layer.test.mjs.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { glass, plastic } from "./kit-css.mjs";
import { LAYER_RULE } from "../src/spatial/layer-rule.ts";
import { resolveTextStyle } from "../src/spatial/text-style.ts";
import { BOARD, DIALOG_CLOSED, boardCloseBox, boardRows, boardRowsEnd, reduceSpatialDialog } from "../src/spatial/dialog-state.ts";
import { SPATIAL_TOKEN_DEFAULTS as tokens } from "../src/spatial/tokens.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const twoD = source("../src/components/ui/dialog.tsx");
const sheetTwoD = source("../src/components/ui/sheet.tsx");
const spatial = source("../src/spatial/components/spatial-dialog.tsx");
const input = source("../src/spatial/input.tsx");
const layer = source("../src/spatial/layer.tsx");
const entry = source("../src/docs/entries/spatial-dialog.ts");
/** A component's source without its comments: what it says is what it does. */
const code = (text) => text.replace(/\/\/.*$/gm, "").replace(/\/\*[^]*?\*\//g, "");

test("the numbers are the ones the 2D dialog and .gz-dialog are drawn with, in plastic and under Liquid Glass", () => {
  // The close control of the board: .gz-dialog__close stands 10px inside the border box, and is the kit's
  // outline icon-sm button (--gz-size-touch across, its glyph 1.15em on the md size).
  assert.equal(plastic.declaration(".gz-dialog__close", "top"), "10px");
  assert.equal(plastic.declaration(".gz-dialog__close", "right"), "10px");
  assert.equal(plastic.declaration(".gz-sheet__close", "top"), "10px", "the sheet's close stands the same way");
  assert.equal(plastic.declaration(".gz-sheet__close", "right"), "10px");
  assert.deepEqual(BOARD.close, { top: 10, right: 10 });
  assert.equal(plastic.declaration(".gz-button--icon.gz-button--sm", "width"), "var(--gz-size-touch)");
  assert.equal(plastic.declaration(".gz-button--icon.gz-button--sm", "min-height"), "var(--gz-size-touch)");
  assert.equal(BOARD.closeSide, tokens.size.touch);
  assert.equal(plastic.declaration(".gz-button svg", "width"), "1.15em");
  assert.equal(BOARD.closeGlyphEm, 1.15);
  assert.equal(Math.round(BOARD.closeGlyphEm * tokens.font.sizeMd * 10) / 10, 18.4, "the glyph of a 44px close control, in design px");
  // The title: .gz-dialog__title is size-xl on the heading line, in the regular weight the shared rule gives
  // the dialog titles. The "heading" variant of the type ramp is that, and the card title keeps its size-lg.
  assert.equal(plastic.declaration(".gz-dialog__title", "font-size"), "var(--gz-font-size-xl)");
  assert.equal(plastic.declaration(".gz-dialog__title", "line-height"), "var(--gz-font-line-height-heading)");
  assert.equal(plastic.declaration(":where(.gz-card__title, .gz-dialog__title, .gz-accordion__trigger, .gz-alert__title, .gz-table__head)", "font-weight"), "var(--gz-font-weight-regular)");
  assert.deepEqual(resolveTextStyle(tokens, "heading"), { size: tokens.font.sizeXl, weight: tokens.font.weightRegular, lineHeight: tokens.font.lineHeightHeading });
  assert.deepEqual(resolveTextStyle(tokens, "title"), { size: tokens.font.sizeLg, weight: tokens.font.weightRegular, lineHeight: tokens.font.lineHeightHeading }, "a card title keeps its own size");
  assert.ok(spatial.includes('<SpatialText variant="heading"'), "the board's title is set in it");
  // The description: .gz-dialog__description is size-sm in --gz-text-muted, the "small" variant of the ramp.
  plastic.declares(".gz-dialog__description", "color: var(--gz-text-muted)", "font-size: var(--gz-font-size-sm)");
  assert.deepEqual(resolveTextStyle(tokens, "small"), { size: tokens.font.sizeSm, weight: tokens.font.weightRegular, lineHeight: tokens.font.lineHeight });
  assert.ok(spatial.includes('variant="small" tone="muted"'), "the line under the title is set in it");
  // The row the board lays out: the rule's grid gap between the title, the description and the app's rows.
  plastic.declares(".gz-dialog", "gap: var(--gz-space-4)");
  assert.ok(spatial.includes("gap={tokens.space[\"4\"]}"), "the rows stand a grid gap apart");
  // Under Liquid Glass the board is a clear slab with no border; the glass.css board rule is the layer's, and
  // is already held by tests/spatial-layer.test.mjs.
  glass.declares(".gz-dialog", "border-width: 0");
});

test("the close control stands 10px inside the border box, where the content starts inside the border and the rule's padding", () => {
  // .gz-dialog: border --gz-border-frame (5px) round a room the rule pads 24px on top and 20px at the sides;
  // the room the layer gives is inside its border. The content's top-left corner is the padding's, so the
  // close control's left edge is padding.left from the room's right one, and its top stands above the padding.
  const rule = LAYER_RULE.dialog;
  assert.deepEqual([rule.padding.top, rule.padding.left], [tokens.space["6"], tokens.space["5"]], "var(--gz-space-6) var(--gz-space-5) … var(--gz-space-5)");
  plastic.declares(".gz-dialog", "padding: var(--gz-space-6) var(--gz-space-5) var(--gz-space-5)");
  const close = boardCloseBox(440 - 2 * tokens.border.frame, rule.padding);
  assert.deepEqual(close, { x: 440 - 2 * tokens.border.frame - BOARD.closeSide - BOARD.close.right - tokens.space["5"], y: BOARD.close.top - tokens.space["6"], width: BOARD.closeSide, height: BOARD.closeSide });
  assert.deepEqual(close, { x: 356, y: -14, width: 44, height: 44 });
  // The sheet's room is padded the same way, and its control stands the same 10px from the border box.
  assert.deepEqual(boardCloseBox(400 - 2 * tokens.border.frame, LAYER_RULE.sheet.padding), { x: 316, y: -14, width: 44, height: 44 });
});

test("a press on the trigger opens the dialog, whatever asks it to close closes it", () => {
  // The trigger toggles, as Radix's DialogTrigger does: a press opens what is closed and closes what is open.
  let state = reduceSpatialDialog(DIALOG_CLOSED, { type: "trigger" });
  assert.deepEqual(state, { open: true });
  assert.deepEqual(reduceSpatialDialog(state, { type: "trigger" }), DIALOG_CLOSED);
  // Whatever asks it to close closes it, whoever opened it: Escape, a press outside, the close control —
  // they arrive as one close, from the layer and the mirror that carry them.
  assert.equal(reduceSpatialDialog({ open: true }, { type: "close" }), DIALOG_CLOSED);
  assert.equal(reduceSpatialDialog(DIALOG_CLOSED, { type: "close" }), DIALOG_CLOSED, "the state it was given, when nothing changes");
  // The component does as the state says: it keeps the open state (the app's or its own from defaultOpen),
  // toggles it on the trigger's press, and closes from the control in the corner.
  assert.ok(spatial.includes("const [open, setWanted] = useBoardOpen(boardTrigger, controlledOpen, defaultOpen, onOpenChange);"), "the open state, held the way Radix holds it");
  assert.ok(spatial.includes("if (on) setWanted((state) => reduceSpatialDialog(state, { type: \"trigger\" }));"), "the trigger's press toggles it");
  assert.ok(spatial.includes('onPress={() => setWanted((state) => reduceSpatialDialog(state, { type: "close" }))}'), "the close control closes it");
  assert.ok(spatial.includes("onOpenChange={(next) => setWanted({ open: next })}"), "what the layer and the mirror close, the state hears");
  // A press on the trigger reaches it only while the dialog is closed: while it is open the modal scrim holds
  // the press, as the 2D modal holds the page, and closes the dialog with it.
  assert.ok(layer.includes("if (isModal) event.stopPropagation();"), "the scrim keeps the press from the scene");
  assert.ok(layer.includes("onClose: canDismiss ? close : undefined"), "and Escape on the mirror closes the board");
  assert.ok(layer.includes('autoFocus: role !== "tooltip"'), "the mirror gives the dialog the focus when it opens");
  assert.ok(input.includes('if (e.key === "Escape")') && input.includes("aria-modal={item.modal || undefined}"), "Escape closes what can be closed, and a modal layer is said so");
});

test("the board is the floating layer's, centred in the view, as wide as the rule's dialog and no taller than the view", () => {
  // One board for every kind of floating layer: the dialog gives its kind, its size and its words.
  assert.ok(spatial.includes('<SpatialLayer') && spatial.includes('kind="dialog"'), "the board is a SpatialLayer of kind dialog");
  assert.ok(spatial.includes('size={{ width: boardWidth, height: "auto" }}'), "as tall as what it holds, and as wide as the board is set");
  assert.ok(spatial.includes("const boardWidth = width ?? LAYER_RULE.dialog.width;"), "440px across by default — the rule's own dialog width, unless a component's rule keeps another");
  assert.ok(spatial.includes("label={title}"), "and read by its title");
  // Centred in the view, not beside a trigger: no anchor, as the 2D dialog is fixed and centred.
  assert.ok(!code(spatial).includes("anchor="), "the board stands in the view itself");
  assert.deepEqual([LAYER_RULE.dialog.view, LAYER_RULE.dialog.side, LAYER_RULE.dialog.width, LAYER_RULE.dialog.modal, LAYER_RULE.dialog.role], [true, "center", 440, true, "dialog"]);
  // The look is typed nowhere here: no colour, no shadow, no size of the board, and no animation of its own —
  // the layer plays the rule's gz-bounce-in and gz-drop-out.
  assert.ok(!/<mesh\b|<planeGeometry|new THREE\.|createFace|extrudeShape/.test(code(spatial)), "SpatialDialog builds nothing of its own: no mesh, no shape");
  assert.ok(!/kitAnimation\(|useSpatialLoop\(|gz-[a-z-]+ /.test(code(spatial)), "SpatialDialog names no animation: SpatialLayer does");
  // The app's rows stand where the board tells them to, and lay themselves out on it.
  assert.ok(spatial.includes("<SpatialBoardFlowContext.Provider value={{ at, width }}>"), "the board tells the rows where they begin");
  assert.ok(spatial.includes("export function useSpatialDialogFlow()"), "and the app asks for it by name");
});

test("the rows begin a grid gap under the last of the board's own, and stand where boardRows stacks them", () => {
  // The title, then the description, then the app's rows: the rule's grid, gap var(--gz-space-4).
  assert.deepEqual(boardRows([31, 40], tokens.space["4"]), [0, 47]);
  assert.deepEqual(boardRows([31], tokens.space["4"]), [0], "a board without a description has its row alone");
  assert.deepEqual(boardRows([], tokens.space["4"]), [], "nothing laid out, nothing begun");
  // The app's rows are the grid's next items: under the description by the gap, as the description stands under
  // the title by it. (They began flush under the description: the gap left out.)
  assert.equal(boardRowsEnd([31, 40], tokens.space["4"]), 31 + 16 + 40 + 16, "the app's rows begin a grid gap under the last of the board's own");
  assert.equal(boardRowsEnd([31], tokens.space["4"]), 47, "under the title alone, by the same gap");
  assert.equal(boardRowsEnd([], tokens.space["4"]), 0, "nothing laid out, nothing begun");
  assert.ok(spatial.includes("const at = boardRowsEnd(heights, gap);"), "the body begins the app's rows there");
  // The component measures the title and the description at the width of the row they are set in.
  assert.ok(spatial.includes('measure(title, "heading", width)'), "the title is measured as it is set");
  assert.ok(spatial.includes('measure(description, "small", width)'), "so is the description, which wraps");
});

test("the docs page says what the board is and what it does not carry", () => {
  assert.match(entry, /section: "Overlays"/);
  assert.match(entry, /role=\\"dialog\\"/);
  // Said plainly: a 3D scene has no page behind it to blur, so the overlay is the scrim alone.
  assert.ok(entry.includes("no page behind it to blur"), "the overlay's blur is named as a gap");
  assert.ok(entry.includes("prefers-reduced-transparency"), "so is what the 2D overlay answers that is not carried");
  // And the static dialog, which stands inline on the page, is not carried either.
  assert.ok(entry.includes("gz-dialog--static"), "the static dialog is named as a gap");
  assert.ok(entry.includes("always a board in front of the camera"));
  // What the board carries is said too: the mirror's role, the focus, and Escape.
  assert.ok(entry.includes("aria-modal") && entry.includes("Escape"), "the reading is written down");
});

test("the 2D dialog keeps the focus itself when it opens, and the board wears its close control by default", () => {
  assert.ok(twoD.includes("tabIndex={-1}"), "the 2D dialog takes the focus itself when it opens");
  assert.ok(twoD.includes("showCloseButton = true"), "the 2D content wears the close control by default");
  assert.ok(spatial.includes("showCloseButton = true"), "so does the board");
  // The sheet is Radix's Dialog too: it wears the same.
  assert.ok(sheetTwoD.includes("showCloseButton = true"));
});
