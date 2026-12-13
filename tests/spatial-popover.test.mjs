// The kit's popover (popover-state.ts, components/spatial-popover.tsx) held against the 2D one
// (src/components/ui/popover.tsx on Radix) and the rule that draws it (.gz-popover): its numbers, when it
// opens and when it closes, the board it is cut from (already the floating layer's, LAYER_RULE.popover), and
// the way the control it hangs on tells it what it is doing without knowing what wraps it.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { glass, kitPlays, plastic } from "./kit-css.mjs";
import { LAYER_RULE, LAYER_LOOK } from "../src/spatial/layer-rule.ts";
import { POPOVER_CLOSED, reducePopoverOpen } from "../src/spatial/popover-state.ts";
import { SPATIAL_TOKEN_DEFAULTS as tokens } from "../src/spatial/tokens.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const twoD = source("../src/components/ui/popover.tsx");
const spatial = source("../src/spatial/components/spatial-popover.tsx");
const input = source("../src/spatial/input.tsx");
const layer = source("../src/spatial/layer.tsx");
const entry = source("../src/docs/entries/spatial-popover.ts");
/** A component's source without its comments: what it says is what it does. */
const code = (text) => text.replace(/\/\/.*$/gm, "").replace(/\/\*[^]*?\*\//g, "");

test("the numbers are the ones the 2D popover and .gz-popover are drawn with, in plastic and under Liquid Glass", () => {
  // PopoverContent's align and sideOffset, and the arrow it renders, as the 2D component writes them.
  assert.ok(twoD.includes('align = "center", sideOffset = 8'), "PopoverContent's align and sideOffset");
  assert.ok(twoD.includes('className="gz-popover__arrow" width={16} height={8}'), "as its Arrow is written");
  assert.deepEqual([LAYER_RULE.popover.side, LAYER_RULE.popover.align, LAYER_RULE.popover.offset, LAYER_RULE.popover.arrow], ["bottom", "center", 8, [16, 8]]);
  // .gz-popover: 300px wide, and the room its rule keeps round what is on it.
  plastic.declares(".gz-popover", "width: 300px", "padding: var(--gz-space-4)");
  assert.equal(LAYER_RULE.popover.width, 300);
  assert.deepEqual([LAYER_RULE.popover.padding.top, LAYER_RULE.popover.padding.right, LAYER_RULE.popover.padding.bottom, LAYER_RULE.popover.padding.left], [tokens.space["4"], tokens.space["4"], tokens.space["4"], tokens.space["4"]]);
  // The board is cut from the rule both boards share (.gz-popover, .gz-menu): the border, the radius, the ink, the drop.
  plastic.declares(
    ".gz-popover",
    "border: var(--gz-border-thick) solid var(--gz-outline)",
    "border-radius: var(--gz-radius-lg)",
    "color: var(--gz-text)",
    "box-shadow: var(--gz-shadow-rim), 0 6px 0 var(--gz-outline), 0 18px 18px -8px var(--gz-contact)",
  );
  assert.equal(LAYER_LOOK.popover.depth, 6);
  // The arrow is the outline colour, as .gz-popover__arrow's fill is.
  plastic.declares(".gz-popover__arrow", "fill: var(--gz-outline)");
  // The words of the board are set as the cards and the boards are.
  plastic.declares(":where(.gz-card, .gz-dialog, .gz-sheet, .gz-popover, .gz-menu, .gz-toast, .gz-tooltip, .gz-dt)", "font-family: var(--gz-font-family)", "line-height: var(--gz-font-line-height)");
  // The board shows all of what it holds: its rule scrolls nothing.
  assert.equal(LAYER_RULE.popover.scrolls, false);
  assert.ok(!plastic.rulesOf(".gz-popover").join(" ").includes("overflow"), ".gz-popover has no overflow of its own");
  // A dialog of the mirror, not modal, dismissed by a press outside.
  assert.deepEqual([LAYER_RULE.popover.role, LAYER_RULE.popover.modal, LAYER_RULE.popover.dismissible], ["dialog", false, true]);
  // Under Liquid Glass the board is a clear pane with no border, and the arrow is hidden.
  glass.declares(
    ".gz-popover",
    "border-width: 0",
    "background: var(--gz-glass-sheen), color-mix(in srgb, var(--tone, var(--gz-surface)) var(--gz-glass-board), transparent)",
    "box-shadow: var(--gz-glass-rim), 0 24px 48px -16px rgb(0 0 0 / 0.35), 0 4px 10px rgb(0 0 0 / 0.08)",
  );
  glass.declares(".gz-popover__arrow", "opacity: 0");
});

test("it pops in and it fades out with the rule's own animations, and names none of its own", () => {
  plastic.declares(".gz-popover", "animation: gz-pop var(--gz-motion-base) var(--gz-motion-ease-out)");
  plastic.declares('.gz-popover[data-state="closed"]', "animation: gz-fade-out var(--gz-motion-fast) ease-in forwards");
  for (const material of ["plastic", "glass"]) {
    const in_ = kitPlays("gz-pop var(--gz-motion-base) var(--gz-motion-ease-out)", { material });
    const out = kitPlays("gz-fade-out var(--gz-motion-fast) ease-in forwards", { material });
    assert.equal(in_.durationMs, tokens.motion.base);
    assert.equal(out.durationMs, tokens.motion.fast);
  }
  // The layer plays them: the popover hands no animation of its own.
  assert.ok(!/kitAnimation\(|useSpatialLoop\(|gz-[a-z-]+ /.test(code(spatial)), "SpatialPopover names no animation: SpatialLayer does");
});

test("the trigger toggles it, and Escape or a press outside closes it", () => {
  const OPEN = { open: true };
  // A press on the trigger opens what is closed, and closes what is open: the 2D trigger's click.
  assert.deepEqual(reducePopoverOpen(POPOVER_CLOSED, { type: "trigger" }), OPEN);
  assert.equal(reducePopoverOpen(OPEN, { type: "trigger" }), POPOVER_CLOSED);
  // Whatever asks it to close closes it, whoever opened it.
  assert.equal(reducePopoverOpen(OPEN, { type: "close" }), POPOVER_CLOSED);
  assert.equal(reducePopoverOpen(POPOVER_CLOSED, { type: "close" }), POPOVER_CLOSED);
  // The component does as the state says: a press on the trigger and Enter on its node are the events it
  // listens for itself (the latter is held by tests/spatial-mirror.test.mjs), and the app is told when the board
  // opened or closed by itself, not when it is told the same thing twice.
  for (const line of [
    "const pressed = boardTrigger.state?.pressed ?? false;",
    'if (down) setWanted((state) => reducePopoverOpen(state, { type: "trigger" }));',
    "const open = controlledOpen ?? wanted.open;",
  ]) {
    assert.ok(spatial.includes(line), `SpatialPopover no longer says "${line}"`);
  }
  // Escape is the mirror's and a press outside the layer's (the rule says the board is dismissible): the
  // component adds no dismissal of its own.
  assert.ok(layer.includes("subscribePress((layers, pressed) =>"), "the outside press is the layer's");
  assert.ok(input.includes('if (e.key === "Escape")'), "Escape is the mirror's");
  assert.ok(!/subscribePress|onKeyDown/.test(code(spatial)), "SpatialPopover closes nothing by itself");
});

test("the board is the floating layer's, stood under the trigger, 300px wide and as tall as what it holds", () => {
  // One board for every kind of floating layer: the popover gives its kind, its size, its anchor and its name.
  assert.ok(spatial.includes("<SpatialLayer") && spatial.includes('kind="popover"'), "the board is a SpatialLayer of kind popover");
  assert.ok(spatial.includes('size={{ width, height: "auto" }}'), "as tall as what it holds");
  assert.ok(spatial.includes("width = LAYER_RULE.popover.width"), "its width is the rule's 300px, not retyped");
  assert.ok(spatial.includes("anchor={anchor}"), "stood beside the control that opens it");
  assert.ok(spatial.includes("label={label}"), "and read by its name");
  // The side and the align the app may turn, the 2D defaults kept by the rule.
  assert.ok(spatial.includes("side,") && spatial.includes("align,"), "side and align go through to the layer");
  // The window shows all of what it holds: the layer reads the rule's scrolls; the component adds no window of its own.
  assert.ok(!spatial.includes("SpatialScroller") && !spatial.includes("SpatialList"), "the content is whatever the app puts on the board");
  // The look is typed nowhere here: no mesh, no shape, no colour of its own.
  assert.ok(!/<mesh\b|<planeGeometry|new THREE\.|createFace|extrudeShape/.test(code(spatial)), "SpatialPopover builds nothing of its own: no mesh, no shape");
});

test("the control tells the popover what it is doing without knowing what wraps it", () => {
  // useSpatialControl reports to the context it finds above it, if any; a control with nothing wrapping it hears nothing.
  assert.ok(input.includes("const tellTrigger = React.useContext(SpatialTriggerContext)?.onChange;"));
  assert.ok(input.includes('tellTrigger?.({ id, hovered: state.phase === "hovered", pressed: state.phase === "pressed", focused: state.focused });'), "what the control is doing, by its id");
  // The popover gives its control that context, and is told through it.
  assert.ok(spatial.includes("<SpatialTriggerContext.Provider value={boardTrigger.context}>{trigger}</SpatialTriggerContext.Provider>"), "the control stands where it would, inside the provider");
  assert.ok(spatial.includes("const boardTrigger = useSpatialTrigger();"));
});

test("the docs page says what the board is, how it opens by key, and what it is still missing", () => {
  assert.match(entry, /section: "Overlays"/);
  assert.match(entry, /role=\\"dialog\\"/);
  // The trigger says on the mirror what the 2D one says: what it opens, whether it is open, and Enter or Space
  // on it toggles the board (tests/spatial-mirror.test.mjs holds that). Said plainly: aria-controls is not carried.
  assert.ok(entry.includes('`aria-haspopup=\\"dialog\\"` and `aria-expanded`'), "the page says what the trigger says");
  assert.ok(entry.includes("Enter or Space on it opens and closes the board"), "the page says the board opens by key");
  assert.ok(entry.includes("`aria-controls` is not carried"), "the gap is written down");
  assert.ok(!code(input).includes("aria-controls"), "…and it is still a gap");
});
