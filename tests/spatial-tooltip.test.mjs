// The kit's tooltip (tooltip-state.ts, components/spatial-tooltip.tsx) held against the 2D one (src/components/ui/
// tooltip.tsx on Radix) and the rule that draws it (.gz-tooltip): its two numbers, when it opens and when it
// closes, the tag it is cut from (already the floating layer's, LAYER_RULE.tooltip), and the way the control it
// explains tells it what it is doing without knowing what wraps it.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { glass, kitPlays, plastic, theme } from "./kit-css.mjs";
import { LAYER_RULE, LAYER_LOOK } from "../src/spatial/layer-rule.ts";
import { resolveTextStyle } from "../src/spatial/text-style.ts";
import { TOOLTIP, TOOLTIP_CLOSED, reduceTooltip } from "../src/spatial/tooltip-state.ts";
import { SPATIAL_TOKEN_DEFAULTS as tokens } from "../src/spatial/tokens.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const twoD = source("../src/components/ui/tooltip.tsx");
const spatial = source("../src/spatial/components/spatial-tooltip.tsx");
const input = source("../src/spatial/input.tsx");
const entry = source("../src/docs/entries/spatial-tooltip.ts");
/** A component's source without its comments: what it says is what it does. */
const code = (text) => text.replace(/\/\/.*$/gm, "").replace(/\/\*[^]*?\*\//g, "");

test("the numbers are the ones the 2D tooltip and .gz-tooltip are drawn with, in plastic and under Liquid Glass", () => {
  // TooltipProvider's delayDuration, and the width the tag may not pass.
  assert.ok(twoD.includes("delayDuration = 120"), "the 2D provider waits 120ms");
  assert.equal(TOOLTIP.delay, 120);
  plastic.declares(".gz-tooltip", "max-width: 260px");
  assert.equal(TOOLTIP.maxWidth, 260);
  // The rule the tag is cut from: its padding, its thin outline, its radius, its type and its ink.
  plastic.declares(
    ".gz-tooltip",
    "padding: var(--gz-space-2) var(--gz-space-3)",
    "border: var(--gz-border-thin) solid var(--gz-outline)",
    "border-radius: var(--gz-radius-sm)",
    "color: var(--gz-tooltip-text)",
    "font-size: var(--gz-font-size-sm)",
    "line-height: 1.4",
    "box-shadow: inset 0 2px 0 rgb(255 255 255 / 0.18), 0 4px 0 var(--gz-outline), 0 10px 10px -6px var(--gz-contact)",
  );
  // What the floating layer makes of it, and what the tooltip asks of it: the room round the text, and the border.
  assert.deepEqual([LAYER_RULE.tooltip.padding.top, LAYER_RULE.tooltip.padding.right, LAYER_RULE.tooltip.padding.bottom, LAYER_RULE.tooltip.padding.left], [tokens.space["2"], tokens.space["3"], tokens.space["2"], tokens.space["3"]]);
  assert.deepEqual([LAYER_LOOK.tooltip.depth, LAYER_RULE.tooltip.offset, LAYER_RULE.tooltip.arrow, LAYER_RULE.tooltip.role], [4, 6, [14, 7], "tooltip"]);
  assert.ok(twoD.includes("sideOffset = 6") && twoD.includes('className="gz-tooltip__arrow" width={14} height={7}'), "as TooltipContent writes them");
  assert.ok(spatial.includes('spatialBorderPx("tag", colors.isGlass, tokens)'), "the room is taken inside the tag's border, as the finish makes it");
  // The text is size-sm on a line 1.4 times its size: the kit has no token for 1.4, so the variant keeps it.
  assert.deepEqual(resolveTextStyle(tokens, "tooltip"), { size: tokens.font.sizeSm, weight: tokens.font.weightRegular, lineHeight: 1.4 });
  assert.ok(spatial.includes('<SpatialText variant="tooltip"'), "the tag's text is set in it");
  // Under Liquid Glass the tag is a clear pill with no border and no arrow.
  glass.declares(".gz-tooltip", "border-width: 0", "border-radius: var(--gz-radius-full)", "box-shadow: var(--gz-glass-rim), var(--gz-glass-float)");
  glass.declares(".gz-tooltip__arrow", "opacity: 0");
});

test("it swings in and it fades out with the rule's own animations, in both materials", () => {
  plastic.declares(".gz-tooltip", "animation: gz-swing var(--gz-motion-slow) var(--gz-motion-ease-out)");
  plastic.declares('.gz-tooltip[data-state="closed"]', "animation: gz-fade-out var(--gz-motion-fast) ease-in forwards");
  for (const material of ["plastic", "glass"]) {
    const in_ = kitPlays("gz-swing var(--gz-motion-slow) var(--gz-motion-ease-out)", { material });
    const out = kitPlays("gz-fade-out var(--gz-motion-fast) ease-in forwards", { material });
    assert.equal(in_.durationMs, tokens.motion.slow);
    assert.equal(out.durationMs, tokens.motion.fast);
  }
  // The layer plays them: the tooltip hands no animation of its own.
  assert.ok(!/kitAnimation\(|useSpatialLoop\(|gz-[a-z-]+ /.test(code(spatial)), "SpatialTooltip names no animation: SpatialLayer does");
});

test("a pointer that rests opens the tag after the delay, the keyboard opens it at once, and a press or a pointer that leaves closes it", () => {
  const OPEN = { open: true };
  // A pointer that comes does nothing yet: the tag waits for the tick that says the pointer has rested long enough.
  let state = reduceTooltip(TOOLTIP_CLOSED, { type: "hover", on: true });
  assert.equal(state, TOOLTIP_CLOSED, "the state it was given, until something changes");
  // Not yet: half the delay is not the delay.
  assert.equal(reduceTooltip(state, { type: "tick", ms: TOOLTIP.delay / 2 }), state);
  // The delay, exactly: open.
  state = reduceTooltip(state, { type: "tick", ms: TOOLTIP.delay });
  assert.deepEqual(state, OPEN);
  // Resting on, or resting longer, changes nothing.
  assert.equal(reduceTooltip(state, { type: "hover", on: true }), state);
  assert.equal(reduceTooltip(state, { type: "tick", ms: TOOLTIP.delay * 4 }), state);
  // The pointer leaves: closed, whoever opened it.
  assert.equal(reduceTooltip(OPEN, { type: "hover", on: false }), TOOLTIP_CLOSED);
  // The keyboard does not wait: a focus opens at once, and leaving closes.
  assert.deepEqual(reduceTooltip(TOOLTIP_CLOSED, { type: "focus", on: true }), OPEN);
  assert.equal(reduceTooltip(OPEN, { type: "focus", on: false }), TOOLTIP_CLOSED);
  // A press on the trigger closes the tag, and nothing opens it by being pressed.
  assert.equal(reduceTooltip(OPEN, { type: "press" }), TOOLTIP_CLOSED);
  assert.deepEqual(reduceTooltip(TOOLTIP_CLOSED, { type: "press" }), TOOLTIP_CLOSED);
  // Another delay: a slower provider waits longer for the same tick.
  assert.equal(reduceTooltip(TOOLTIP_CLOSED, { type: "tick", ms: 120 }, 300), TOOLTIP_CLOSED);
  assert.deepEqual(reduceTooltip(TOOLTIP_CLOSED, { type: "tick", ms: 300 }, 300), OPEN);
  // A pointer that leaves before the delay is up is not told of by the state: the component clears the wait with
  // the pointer, so no tick follows it.
  assert.ok(spatial.includes("    if (!hovered) return;") && spatial.includes("    return () => window.clearTimeout(timer);"), "the wait ends with the pointer");
  // The component does as the state says: it reports on change and not on the first render, and times the delay with the pointer.
  for (const line of [
    'useOnChange(hovered, (on) => setWanted((state) => reduceTooltip(state, { type: "hover", on })));',
    'useOnChange(focused, (on) => setWanted((state) => reduceTooltip(state, { type: "focus", on })));',
    "if (press) setWanted((state) => reduceTooltip(state, { type: \"press\" }));",
    "const timer = window.setTimeout(() => setWanted((state) => reduceTooltip(state, { type: \"tick\", ms: delay })), delay);",
  ]) {
    assert.ok(spatial.includes(line), `SpatialTooltip no longer says "${line}"`);
  }
});

test("the tag is the floating layer's, stood beside the control, as wide as what it says and no wider than the rule", () => {
  // One board for every kind of floating layer: the tooltip gives its kind, its size, its anchor and its words.
  assert.ok(spatial.includes('<SpatialLayer') && spatial.includes('kind="tooltip"'), "the tag is a SpatialLayer of kind tooltip");
  assert.ok(spatial.includes('size={{ width, height: "auto" }}'), "as tall as what it says");
  assert.ok(spatial.includes("anchor={control}"), "stood beside the control it explains");
  assert.ok(spatial.includes("label={label}"), "and read by its words");
  // .gz-tooltip: as wide as its line, up to 260px; a longer line wraps inside the full width.
  assert.ok(spatial.includes("const width = rich ? rich.width + round : fits ? line.width + round : maxWidth;"), "as wide as what it says, up to the max-width");
  assert.ok(spatial.includes("(fits ? line : measure(content, \"tooltip\", room))"), "a longer line wraps inside the room");
  // The side the 2D one stands on, and the open state in both hands: the app's, or the pointer's and the keyboard's.
  assert.ok(spatial.includes('side = "top"'), "above the control, as Radix's default");
  assert.ok(spatial.includes("const open = controlledOpen ?? wanted.open;"), "controlled when the app says, by the trigger's doing otherwise");
  // The look is typed nowhere here: no colour, no shadow, no size of the board.
  assert.ok(!/<mesh\b|<planeGeometry|new THREE\.|createFace|extrudeShape/.test(code(spatial)), "SpatialTooltip builds nothing of its own: no mesh, no shape");
});

test("the control tells the tooltip what it is doing without knowing what wraps it", () => {
  // useSpatialControl reports to the context it finds above it, if any; a control with nothing wrapping it hears nothing.
  assert.ok(input.includes("const tellTrigger = React.useContext(SpatialTriggerContext)?.onChange;"));
  assert.ok(input.includes('tellTrigger?.({ id, hovered: state.phase === "hovered", pressed: state.phase === "pressed", focused: state.focused });'), "what the control is doing, by its id");
  // The tooltip gives its control that context, and is told through it.
  assert.ok(spatial.includes("<SpatialTriggerContext.Provider value={trigger.context}>{children}</SpatialTriggerContext.Provider>"), "the control stands where it would, inside the provider");
  assert.ok(spatial.includes("const trigger = useSpatialTrigger();"));
  // The hook says the same state twice for nothing.
  const hook = input.slice(input.indexOf("export function useSpatialTrigger()"), input.indexOf("/** Unified press / release / cancel hook"));
  assert.ok(hook.includes("last && last.id === next.id && last.hovered === next.hovered && last.pressed === next.pressed && last.focused === next.focused ? last : next"), "what changed nothing is not said again");
});

test("the docs page says what the tag is and what it is still missing", () => {
  assert.match(entry, /section: "Overlays"/);
  assert.match(entry, /role=\\"tooltip\\"/);
  // The control names the tag in aria-describedby while it is open, as the 2D trigger does (SpatialTriggerDescribedContext).
  assert.ok(entry.includes("While the tag is open the control names it in `aria-describedby` on the mirror, as the 2D trigger does."), "the tag is named while open");
  assert.ok(input.includes("export const SpatialTriggerDescribedContext"), "the mirror carries the description of a tooltip's control");
});

import { layoutTip } from "../src/spatial/tooltip-state.ts";

test("a tag with rows lays them out in design px: parts side by side with their gap, a lone part wrapped at the room, rows 3px apart", () => {
  // A measure with a known answer: 6px a character, a line as high as its style says, a wrap at 20 characters.
  const measure = (text, style, maxWidth) => {
    const wide = text.length * 6;
    const lines = maxWidth ? Math.ceil(wide / maxWidth) : 1;
    return { width: Math.min(wide, maxWidth ?? wide), height: lines * style.size * style.lineHeight };
  };
  const head = { size: 14, weight: 700, lineHeight: 1.35 };
  const small = { size: 13, weight: 400, lineHeight: 1.35 };
  const tip = layoutTip(
    [
      { parts: [{ text: "Jade tonic", style: head }, { text: "x2", style: head }, { text: "DEBUFF", style: small, dim: 0.85 }], gap: 6 },
      { parts: [{ text: "Slows the rice by a third for a while", style: small }] },
      { parts: [{ text: "4m 30s left", style: small, dim: 0.85 }] },
    ],
    measure,
    120,
    3,
  );
  assert.deepEqual(tip.placed.map((p) => [p.text, p.x, Math.round(p.y * 10) / 10]), [["Jade tonic", 0, 0], ["x2", 66, 0], ["DEBUFF", 84, 0], ["Slows the rice by a third for a while", 0, 21.9], ["4m 30s left", 0, 60]]);
  assert.equal(tip.width, 120, "never wider than the room (the description wrapped at it)");
  assert.equal(tip.placed[2].dim, 0.85);
  assert.equal(tip.placed[0].dim, 1);
  assert.ok(Math.abs(tip.height - (18.9 + 3 + 35.1 + 3 + 17.55)) < 1e-9, `height ${tip.height}`);
  assert.deepEqual(layoutTip([], measure, 100, 3), { width: 0, height: 0, placed: [] });
});

test("the tooltip takes rows and a max-width, and a plain string is what it was", () => {
  assert.ok(spatial.includes("content: string | TipRow[];") && spatial.includes("maxWidth?: number;"));
  assert.ok(spatial.includes("maxWidth = TOOLTIP.maxWidth"), "the 2D default of 260px stands");
  assert.ok(spatial.includes("<SpatialDimContext.Provider"), "a dimmed part is drawn at its own strength");
});
