// The kit's accordion (accordion-state.ts) held against the rule that draws it (.gz-accordion in
// components.css, its Liquid Glass half in glass.css) and the 2D component that renders it
// (src/components/ui/accordion.tsx on Radix): the stacked boards, the trigger and its chevron, the unfold and
// the fold, and the single/multiple choice of the root. Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { glass, kitPlays, plastic } from "./kit-css.mjs";
import { spatialPoseAt } from "../src/spatial/material.ts";
import { SPATIAL_EASINGS } from "../src/spatial/motion.ts";
import { SPATIAL_TOKEN_DEFAULTS as tokens } from "../src/spatial/tokens.ts";
import {
  ACCORDION,
  ACCORDION_ANIMATION,
  ACCORDION_GLASS,
  ACCORDION_ITEM,
  ACCORDION_TRIGGER,
  CHEVRON_TURN,
  accordionIsOpen,
  accordionHeight,
  accordionPress,
  contentHeight,
  itemHeightOf,
  layoutAccordionRows,
  rowSizeOf,
  stackHeight,
  toOpenList,
  triggerHeight,
} from "../src/spatial/accordion-state.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const twoDee = source("../src/components/ui/accordion.tsx");
const spatial = source("../src/spatial/components/spatial-accordion.tsx");
const painter = source("../src/spatial/accordion-paint.ts");

test("the numbers are the ones .gz-accordion is drawn with, in plastic and under Liquid Glass", () => {
  // The stack: a grid of boards, space-3 apart, each 4px of margin below it.
  plastic.declares(".gz-accordion", "display: grid", "gap: var(--gz-space-3)");
  // The board: the plain surface face on its 4px wall and the outline ring the rule spreads border-thick round.
  plastic.declares(
    ".gz-accordion__item",
    "border: var(--gz-border-thick) solid var(--gz-outline)",
    "border-radius: var(--gz-radius-lg)",
    "background: var(--gz-surface)",
    "box-shadow: 0 4px 0 var(--gz-surface-wall), 0 4px 0 var(--gz-border-thick) var(--gz-outline)",
    "overflow: hidden",
    "margin-bottom: 4px",
  );
  assert.equal(plastic.declaration(".gz-accordion__item", "background"), ACCORDION_ITEM.background);
  assert.equal(plastic.declaration(".gz-accordion__item", "box-shadow"), ACCORDION_ITEM.boxShadow);
  // The trigger: 52px at the least, space-3 and space-4 of padding, no border, the dome over the surface.
  plastic.declares(
    ".gz-accordion__trigger",
    "display: flex",
    "gap: var(--gz-space-3)",
    "min-height: 52px",
    "padding: var(--gz-space-3) var(--gz-space-4)",
    "border: 0",
    "background: var(--gz-shadow-plastic), var(--gz-surface)",
    "font-size: var(--gz-font-size-md)",
  );
  assert.equal(plastic.declaration(".gz-accordion__trigger", "background"), ACCORDION_TRIGGER.background);
  // The hover, the open trigger's sunken line, the chevron and its turn.
  plastic.declares(".gz-accordion__trigger:hover", "background: var(--gz-shadow-plastic), color-mix(in srgb, var(--gz-secondary) 30%, var(--gz-surface))");
  assert.equal(plastic.declaration(".gz-accordion__trigger:hover", "background"), ACCORDION_TRIGGER.hover);
  plastic.declares('.gz-accordion__trigger[data-state="open"]', "box-shadow: inset 0 -2px 0 var(--gz-surface-sunken)");
  assert.equal(plastic.declaration('.gz-accordion__trigger[data-state="open"]', "box-shadow"), ACCORDION_TRIGGER.openInset);
  plastic.declares(".gz-accordion__trigger svg", "width: 18px", "height: 18px", "rotate: 90deg", "transition: rotate var(--gz-motion-slow) var(--gz-motion-ease-bounce)");
  plastic.declares('.gz-accordion__trigger[data-state="open"] svg', "rotate: -90deg");
  // The content: clipped, muted, small; the inner keeps the rule's padding.
  plastic.declares(".gz-accordion__content", "overflow: hidden", "color: var(--gz-text-muted)", "font-size: var(--gz-font-size-sm)");
  plastic.declares(".gz-accordion__inner", "padding: var(--gz-space-3) var(--gz-space-4) var(--gz-space-4)");
  // The board's own numbers: the 52px trigger, the 18px chevron, the 4px below and the 4px of wall.
  assert.deepEqual(ACCORDION, { triggerMin: 52, chevron: 18, margin: 4, drop: 4 });
  // The tokens the rule names, and the two turns of the chevron.
  assert.deepEqual([tokens.space["3"], tokens.space["4"], tokens.border.thick, tokens.radius.lg], [12, 16, 3, 16]);
  assert.deepEqual(CHEVRON_TURN, { closed: 90, open: -90 });
  // Under Liquid Glass the board loses its border and its shadows; the trigger turns clear.
  glass.declares(".gz-accordion__item", "border-width: 0");
  assert.equal(glass.declaration(".gz-accordion__item", "box-shadow"), `var(--gz-glass-rim), ${ACCORDION_GLASS.drop}`);
  glass.declares(".gz-accordion__trigger", "background: transparent");
  glass.declares(".gz-accordion__trigger:hover", "background: var(--gz-glass-fill)");
  assert.equal(ACCORDION_TRIGGER.hoverGlass, "var(--gz-glass-fill)");
});

test("the content unfolds on the rule's own motion, and the height is the board's own tween", () => {
  // The two animations, exactly as their rules write them.
  plastic.declares('.gz-accordion__content[data-state="open"]', "animation: gz-unfold var(--gz-motion-slow) var(--gz-motion-ease-out)");
  plastic.declares('.gz-accordion__content[data-state="closed"]', "animation: gz-fold var(--gz-motion-base) ease-in");
  assert.equal(plastic.declaration('.gz-accordion__content[data-state="open"]', "animation"), ACCORDION_ANIMATION.open);
  assert.equal(plastic.declaration('.gz-accordion__content[data-state="closed"]', "animation"), ACCORDION_ANIMATION.close);
  for (const material of ["plastic", "glass"]) {
    kitPlays(ACCORDION_ANIMATION.open, { material });
    kitPlays(ACCORDION_ANIMATION.close, { material });
  }
  // A pose carries the opacity of each; the height they write is named, never guessed at (PLAYBOOK section 6).
  const unfold = kitPlays(ACCORDION_ANIMATION.open);
  const fold = kitPlays(ACCORDION_ANIMATION.close);
  assert.deepEqual([unfold.durationMs, unfold.unsupported], [tokens.motion.slow, ["height: 0", "height: var(--radix-accordion-content-height)"]]);
  assert.deepEqual([fold.durationMs, fold.unsupported], [tokens.motion.base, ["height: var(--radix-accordion-content-height)", "height: 0"]]);
  assert.deepEqual(spatialPoseAt(unfold, 0).opacity, 0);
  assert.deepEqual(spatialPoseAt(unfold, unfold.durationMs).opacity, 1);
  assert.deepEqual(spatialPoseAt(fold, 0).opacity, 1);
  assert.deepEqual(spatialPoseAt(fold, fold.durationMs).opacity, 0);
  // The height is a tween of the same tokens — slow ease-out opening, base ease-in closing (the keyword, not
  // the token), and the poses hand the rule's own shorthands on.
  assert.ok(
    spatial.includes('useSpatialTween(open ? 1 : 0, open ? tokens.motion.slow : tokens.motion.base, open ? tokens.motion.easeOut : SPATIAL_EASINGS["ease-in"])'),
    "the board's height tweens on the tokens the rule times its unfold and fold with",
  );
  assert.deepEqual(SPATIAL_EASINGS["ease-in"], [0.42, 0, 1, 1], "ease-in is the keyword's own curve");
  assert.ok(spatial.includes("useKitAnimation(ACCORDION_ANIMATION.open)"), "the opacity is the rule's own shorthand");
  assert.ok(spatial.includes("useKitAnimation(ACCORDION_ANIMATION.close)"), "both ways");
  // The rows below stand where the fold has reached: the board tells the stack how tall it is, frame by frame.
  assert.ok(spatial.includes("onLive(laid.row.value, height)"), "the rows below follow the fold");
});

test("the chevron turns on the rule's own transition, down while closed and up while open", () => {
  assert.equal(plastic.declaration(".gz-accordion__trigger svg", "rotate"), "90deg");
  assert.equal(plastic.declaration('.gz-accordion__trigger[data-state="open"] svg', "rotate"), "-90deg");
  assert.ok(
    spatial.includes("useSpatialTween(open ? CHEVRON_TURN.open : CHEVRON_TURN.closed, tokens.motion.slow, tokens.motion.easeBounce)"),
    "the chevron's turn is a tween of the tokens the rule's transition names",
  );
  // The kit's chevron points right: 90deg reads down, -90deg up.
  assert.deepEqual(CHEVRON_TURN, { closed: 90, open: -90 });
  assert.ok(spatial.includes('glyph="chevron"'), "it is the kit's own glyph");
});

test("a row stands as the rule lays it out, and the stack stands where its rows do", () => {
  // A trigger is its title and space-3 above and below, but never under 52px.
  assert.equal(triggerHeight({ width: 300, height: 21 }, tokens.space["3"]), ACCORDION.triggerMin, "the 52px holds the floor");
  assert.equal(triggerHeight({ width: 300, height: 30 }, tokens.space["3"]), 54);
  // The content at its full: the words inside the inner's padding.
  assert.equal(contentHeight({ width: 380, height: 40 }, tokens.space["3"], tokens.space["4"]), 12 + 40 + 16);
  // The board at a share of the unfold, clamped both ways.
  assert.equal(itemHeightOf(52, 68, 0), 52);
  assert.equal(itemHeightOf(52, 68, 0.5), 86);
  assert.equal(itemHeightOf(52, 68, 1), 120);
  assert.equal(itemHeightOf(52, 68, 2), 120, "the unfold passes 1 no more than the content's full");
  // Each row carries the grid gap and its own 4px below it; the stack is its rows less the trailing gap.
  assert.equal(rowSizeOf(120, tokens.space["3"] + ACCORDION.margin), 120 + 16);
  assert.equal(stackHeight([136, 136, 136], 16), 136 * 3 - 16);
  assert.equal(stackHeight([], 16), 0);
  // The rows are a list in a window of their own, from the first row; the 2D rule never scrolls one.
  assert.ok(spatial.includes("<SpatialList"), "the rows are a SpatialList");
  assert.ok(spatial.includes("<SpatialScroller"), "in a SpatialScroller");
  assert.ok(spatial.includes("scrollable={false}"), "that cuts nothing away, as the 2D rule never scrolls");
  assert.ok(spatial.includes("<SpatialWindow"), "the content is clipped as overflow: hidden clips it");
});

test("the rows are measured once, for the stack and for whoever frames it: the tallest stack is every row open", () => {
  // The docs demo frames the stack by the stage rule before it stands, for the tallest it can be, so that the
  // camera and the scale stand still while the rows unfold: it lays the rows out by the stack's own arithmetic.
  // The bug this holds: the stack stood by hand where its third row was behind the desk.
  const measure = (text, role, maxWidth) => {
    const size = role === "body" ? tokens.font.sizeMd : tokens.font.sizeSm;
    const width = Math.min(maxWidth, text.length * size * 0.55);
    return { width, height: Math.max(1, Math.ceil((text.length * size * 0.55) / maxWidth)) * size * tokens.font.lineHeight };
  };
  const rows = [
    { value: "a", title: "Short", content: "One line of words." },
    { value: "b", title: "A title long enough to wrap onto a second line when the stack is narrow", content: "Words that wrap." },
    { value: "c", title: "Third", content: "Third row." },
  ];
  const room = { padX: tokens.space["4"], chevronGap: tokens.space["3"], innerPadTop: tokens.space["3"], innerPadX: tokens.space["4"], padY: tokens.space["3"], innerPadBottom: tokens.space["4"] };
  const gap = tokens.space["3"] + ACCORDION.margin;
  const laid = layoutAccordionRows(rows, 448, tokens.border.thick, room, measure);
  // The title has the room beside the chevron; the content the inner's own.
  const words = 448 - 2 * tokens.border.thick - 2 * room.padX - ACCORDION.chevron - room.chevronGap;
  assert.equal(laid[0].title.width, measure("Short", "body", words).width);
  assert.equal(laid[0].content.width, measure("One line of words.", "small", 448 - 2 * tokens.border.thick - 2 * room.innerPadX).width);
  assert.equal(laid[0].trigger, ACCORDION.triggerMin, "a short title leaves the trigger at the rule's floor");
  assert.equal(laid[0].full, room.innerPadTop + laid[0].content.height + room.innerPadBottom, "the content's full is the inner's padding round its words");
  assert.ok(laid[1].trigger > ACCORDION.triggerMin, "a title that wraps makes its trigger taller than the floor");
  // The stack's height: the closed rows' triggers and the open rows' whole boards, a gap between neighbours.
  const closed = stackHeight(laid.map((row) => rowSizeOf(row.trigger, gap)), gap);
  const tallest = stackHeight(laid.map((row) => rowSizeOf(itemHeightOf(row.trigger, row.full, 1), gap)), gap);
  assert.equal(accordionHeight(laid, [], gap), closed);
  assert.equal(accordionHeight(laid, ["a", "b", "c"], gap), tallest);
  for (const open of [[], ["a"], ["b"], ["c"]]) {
    const height = accordionHeight(laid, open, gap);
    assert.ok(height >= closed && height <= tallest, `${JSON.stringify(open)}: ${height} stands between the closed stack and the tallest`);
  }
  assert.ok(accordionHeight(laid, ["b"], gap) > closed, "one row open is taller than the closed stack");
  // The stack itself lays its rows out by the same function.
  assert.ok(spatial.includes("() => layoutAccordionRows(items, width, border, {"), "the stack measures its rows by it");
  // And the docs demo frames the stack by the stage rule for the tallest.
  const demo = source("../src/docs/examples/spatial-accordion-demo.tsx");
  assert.ok(demo.includes("const stage = fitStage(WIDTH, tallest, { centre: STAND, distance: CAMERA.distance });"), "the stack takes the rule's place and scale at the distance the camera stands");
  assert.ok(demo.includes("layoutAccordionRows(") && demo.includes("ROWS.map((row) => row.value),"), "for the tallest stack: every row open");
  assert.ok(!demo.includes("position={[0, 0.14, 0.01]}"), "no longer by hand, where its third row stood behind the desk");
});

test("the root keeps the open rows the way Radix's root keeps them", () => {
  // The 2D component is Radix's root: type and collapsible, and the value a list or the one value.
  assert.ok(twoDee.includes("AccordionPrimitive.Root"), "the 2D accordion is Radix's");
  assert.deepEqual(toOpenList(undefined), undefined);
  assert.deepEqual(toOpenList(""), []);
  assert.deepEqual(toOpenList("grow"), ["grow"]);
  assert.deepEqual(toOpenList(["a", "b"]), ["a", "b"]);
  // A single root opens the pressed row alone, and closes it again only when collapsible.
  assert.deepEqual(accordionPress("single", true, ["a"], "b"), ["b"]);
  assert.deepEqual(accordionPress("single", true, ["a"], "a"), []);
  assert.deepEqual(accordionPress("single", false, ["a"], "a"), ["a"], "a root that cannot collapse keeps its row open");
  assert.deepEqual(accordionPress("single", false, ["a"], "b"), ["b"]);
  // A multiple root toggles the row among the open ones.
  assert.deepEqual(accordionPress("multiple", false, ["a"], "b"), ["a", "b"]);
  assert.deepEqual(accordionPress("multiple", false, ["a", "b"], "b"), ["a"]);
  assert.deepEqual(accordionIsOpen(["a", "b"], "b"), true);
  assert.deepEqual(accordionIsOpen(["a"], "b"), false);
  // The app is told a list or the one value, as the type says.
  assert.ok(spatial.includes('onValueChange?.(type === "single" ? next[0] ?? "" : next)'), "the app is told as the 2D props tell it");
});

test("the trigger strip is the rule's own paint, and the trigger is the control it is in 2D", () => {
  // The strip is painted on the board's face, inside its rounding, from the words the rule writes.
  assert.ok(spatial.includes("paintAccordionFace("), "the board paints the strip from its own painter");
  assert.ok(painter.includes("ACCORDION_TRIGGER.hover"), "the hover is the rule's own words");
  assert.ok(painter.includes("ACCORDION_TRIGGER.openInset"), "and so is the open trigger's sunken line");
  assert.ok(spatial.includes("resolveSpatialGlassVeil(colors, \"fill\", tokens)"), "the glass hover is the fill the way a veil of the foundation reads it");
  // The trigger is a control on the mirror: the same role, name and state the 2D trigger has.
  assert.ok(twoDee.includes("AccordionPrimitive.Trigger"), "the 2D trigger is Radix's");
  assert.ok(spatial.includes("useSpatialControl({"), "the 3D trigger is a control");
  assert.ok(spatial.includes("expanded: open"), "the mirror says whether the row is open");
  // A disabled row cannot take the focus, and the arrows of the keyboard pass over it.
  assert.ok(spatial.includes("isDisabled={(row) => row.row.disabled === true}"), "a disabled row is passed over");
  // The page says where the accordion stands among the pages of its section, as in the 2D sidebar.
  const entry = source("../src/docs/entries/spatial-accordion.ts");
  assert.ok(entry.includes('section: "Layout"'), "accordion is a Layout page, as in the 2D sidebar");
});
