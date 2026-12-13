// The kit's sheet (components/spatial-sheet.tsx, on the dialog's arithmetic) held against the 2D one
// (src/components/ui/sheet.tsx on Radix Dialog) and the rules that draw it (.gz-sheet and its sides): the
// edge it slides from and stands along, the room it keeps at the edges of the frame, the grabber of a bottom
// sheet, and the title, description and close it shares with the dialog. The board itself, its place along the
// edge, its slide in and its slide out are the floating layer's, already held by tests/spatial-layer.test.mjs.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { glass, plastic } from "./kit-css.mjs";
import { LAYER_RULE } from "../src/spatial/layer-rule.ts";
import { SHEET_GRABBER, sheetGrabberBox, sheetMargin } from "../src/spatial/dialog-state.ts";
import { SPATIAL_TOKEN_DEFAULTS as tokens } from "../src/spatial/tokens.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const twoD = source("../src/components/ui/sheet.tsx");
const spatial = source("../src/spatial/components/spatial-sheet.tsx");
const layer = source("../src/spatial/layer.tsx");
const entry = source("../src/docs/entries/spatial-sheet.ts");
/** A component's source without its comments: what it says is what it does. */
const code = (text) => text.replace(/\/\/.*$/gm, "").replace(/\/\*[^]*?\*\//g, "");

test("the numbers are the ones .gz-sheet and its sides are drawn with, in plastic and under Liquid Glass", () => {
  // .gz-sheet--right: top 8px, right 8px, bottom 8px, width min(400px, calc(100vw - 16px)); every side keeps
  // the same 8px, but the bottom sheet stands flush with the bottom edge (bottom: 0).
  plastic.declares(".gz-sheet--right", "top: 8px", "right: 8px", "bottom: 8px", "width: min(400px, calc(100vw - 16px))");
  plastic.declares(".gz-sheet--bottom", "bottom: 0", "max-height: 85dvh");
  plastic.declares(".gz-sheet--top", "max-height: 80dvh");
  assert.deepEqual(sheetMargin("right"), { top: 8, right: 8, bottom: 8, left: 8 });
  assert.deepEqual(sheetMargin("top"), sheetMargin("right"), "every side but the bottom keeps the rule's own margins");
  assert.deepEqual(sheetMargin("left"), sheetMargin("right"));
  assert.deepEqual(sheetMargin("bottom"), { top: 8, right: 8, bottom: 0, left: 8 });
  assert.equal(sheetMargin("bottom").bottom, 0, "flush with the bottom edge, as .gz-sheet--bottom writes");
  assert.deepEqual(LAYER_RULE.sheet.margin, sheetMargin("right"), "the rule's margins are the 8px the sides keep");
  // The grabber of a bottom sheet: 56 by 8 on a 2px outline, round at the ends, in --gz-surface-sunken,
  // pulled 10px up into the padding. glass.css says nothing of it, so it is drawn the same under Liquid Glass.
  plastic.declares(
    ".gz-sheet--bottom::before",
    "width: 56px",
    "height: 8px",
    "margin-top: -10px",
    "border: 2px solid var(--gz-outline)",
    "border-radius: 99px",
    "background: var(--gz-surface-sunken)",
  );
  assert.deepEqual(SHEET_GRABBER, { width: 56, height: 8, margin: -10, border: 2 });
  // Centred on the row the board keeps for the content, above the padding the body begins in.
  assert.deepEqual(sheetGrabberBox(350), { x: (350 - 56) / 2, y: -10, width: 56, height: 8 });
  // Under Liquid Glass the board is a clear slab with no border; the glass.css board rule is the layer's, and
  // is already held by tests/spatial-layer.test.mjs.
  glass.declares(".gz-sheet", "border-width: 0");
});

test("the board is the floating layer's, along the edge asked for, and slides as the rule plays each side", () => {
  // One board for every kind of floating layer: the sheet gives its kind, its edge, its size and its words.
  assert.ok(spatial.includes('<SpatialLayer') && spatial.includes('kind="sheet"'), "the board is a SpatialLayer of kind sheet");
  assert.ok(spatial.includes('size={{ width: LAYER_RULE.sheet.width, height: "auto" }}'), "400px across, as tall as what it holds");
  assert.ok(spatial.includes("side={side}"), "along the edge the app asks for");
  assert.ok(spatial.includes("margin={sheetMargin(side)}"), "keeping the room the rule keeps at the edges of the frame");
  assert.ok(spatial.includes('side = "right"'), "from the right edge, as the 2D default is");
  assert.ok(twoD.includes('side = "right"'), "as SheetContent writes it");
  assert.ok(spatial.includes("label={title}"), "and read by its title");
  // No anchor: like the 2D sheet, it stands along the edge of the view itself.
  assert.ok(!code(spatial).includes("anchor="), "the board stands in the view itself");
  assert.deepEqual([LAYER_RULE.sheet.view, LAYER_RULE.sheet.side, LAYER_RULE.sheet.width, LAYER_RULE.sheet.stretch, LAYER_RULE.sheet.modal, LAYER_RULE.sheet.role], [true, "right", 400, true, true, "dialog"]);
  // The look is typed nowhere here, and no animation of its own: the layer plays the rule's gz-slide-r, -l,
  // -t and -b, and their -out, for the side it is given.
  assert.ok(!/<mesh\b|<planeGeometry|new THREE\.|createFace|extrudeShape/.test(code(spatial)), "SpatialSheet builds nothing of its own: no mesh, no shape");
  assert.ok(!/kitAnimation\(|useSpatialLoop\(|gz-[a-z-]+ /.test(code(spatial)), "SpatialSheet names no animation: SpatialLayer does");
});

test("its four slides in, and their four slides out, are the rule's own, and the side the app asks for picks the one that plays", () => {
  // Each side's rule plays its own slide in (--gz-motion-slow on --gz-motion-ease-bounce), and, the board
  // being Radix's Dialog, its own slide out on closed (--gz-motion-base on ease-in, forwards).
  for (const [side, name] of [["right", "gz-slide-r"], ["left", "gz-slide-l"], ["top", "gz-slide-t"], ["bottom", "gz-slide-b"]]) {
    plastic.declares(`.gz-sheet--${side}`, `animation: ${name} var(--gz-motion-slow) var(--gz-motion-ease-bounce)`);
    plastic.declares(`.gz-sheet--${side}[data-state="closed"]`, `animation: ${name}-out var(--gz-motion-base) ease-in forwards`);
  }
  // The room each side keeps at the edges of the frame is written per side as well (the margins of the left
  // one held here; the right, the top and the bottom ones where their rules differ, above).
  plastic.declares(".gz-sheet--left", "top: 8px", "left: 8px", "bottom: 8px");
  plastic.declares(".gz-sheet", "gap: var(--gz-space-4)", "padding: var(--gz-space-6) var(--gz-space-5) var(--gz-space-5)", "border: var(--gz-border-frame) solid var(--gz-outline)", "overflow-y: auto");
  // The layer picks the motion by the side the component gives it: sheet-<side>, else the rule's own side.
  assert.ok(layer.includes("kind === \"sheet\" ? (`sheet-${sideWanted}`"), "the sheet's side picks which of the four slides plays");
  assert.ok(layer.includes("const sideWanted: SpatialLayerView = side ?? rule.side;"), "the side the app asks for, else the rule's own");
  // Each slide's stops, over the board's own size, are the floating layer's, held by tests/spatial-layer.test.mjs.
});

test("the grabber is the first row of a bottom sheet alone", () => {
  assert.ok(spatial.includes('side === "bottom" && <SheetGrabber'), "drawn on the bottom sheet alone");
  // The grabber is a flat sunken bar on a 2px outline, round at the ends: no relief of its own.
  assert.ok(spatial.includes('tone="sunken"') && spatial.includes('finish="plain"') && spatial.includes('relief="flat"'));
  assert.ok(spatial.includes("border={SHEET_GRABBER.border}"), "on the 2px outline the rule writes");
  assert.ok(spatial.includes("radius={tokens.radius.full}"), "round at the ends, as border-radius: 99px is");
  // Where it goes: centred, pulled up into the padding, above where the body begins.
  assert.ok(spatial.includes("position={frame.place(sheetGrabberBox(frame.width))}"), "placed by the sheet's own frame");
});

test("the sheet is Radix's Dialog: it opens and closes as the spatial dialog does, and shares its face", () => {
  // The 2D sheet's content is given the dialog's own title and description classes.
  assert.ok(twoD.includes('className={cn("gz-dialog__title"') && twoD.includes('className={cn("gz-dialog__description"'), "the 2D sheet is set in the dialog's type");
  // And the 3D one shares the board's body, its open arithmetic and its close control.
  assert.ok(spatial.includes('import { SpatialBoardBody, SpatialBoardClose, useBoardOpen } from "./spatial-dialog"'), "the face and the arithmetic are the dialog's");
  assert.ok(spatial.includes("const [open, setWanted] = useBoardOpen(boardTrigger, controlledOpen, defaultOpen, onOpenChange);"), "the open state, held the way Radix holds it");
  assert.ok(spatial.includes('onPress={() => setWanted((state) => reduceSpatialDialog(state, { type: "close" }))}'), "the close control closes it");
  assert.ok(spatial.includes('<SpatialBoardClose finish="sheet"'), "in the sheet's own corner");
  assert.ok(spatial.includes("gap={tokens.space[\"4\"]}"), "the rows stand a grid gap apart, as .gz-dialog and .gz-sheet both write");
  assert.ok(spatial.includes('<SpatialBoardBody title={title} description={description}'), "title and description set as the dialog board sets them");
  assert.ok(twoD.includes("showCloseButton = true") && spatial.includes("showCloseButton = true"), "the board wears the close control by default, as SheetContent does");
});

test("the docs page says what the board is and what it does not carry", () => {
  assert.match(entry, /section: "Overlays"/);
  assert.match(entry, /role=\\"dialog\\"/);
  // Said plainly: a 3D scene has no page behind it to blur, so the overlay is the scrim alone.
  assert.ok(entry.includes("no page behind it to blur"), "the overlay's blur is named as a gap");
  // And the 2D max-height caps and the square bottom corners of the bottom sheet are not carried either.
  assert.ok(entry.includes("80dvh") && entry.includes("85dvh"), "the max-height caps are named as a gap");
  assert.ok(entry.includes("square bottom corners"), "so is the flat bottom edge");
  assert.ok(entry.includes("env(safe-area-inset"), "and the safe-area insets the top and bottom paddings keep");
  assert.ok(entry.includes("sheetMargin"), "the room at the edges is named where it comes from");
});
