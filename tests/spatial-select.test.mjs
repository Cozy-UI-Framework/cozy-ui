// The kit's select (select-state.ts, select-paint.ts, components/spatial-select.tsx) held against the 2D one
// (src/components/ui/select.tsx on Radix) and the rules that draw it (.gz-select in components.css, the trigger
// under Liquid Glass in glass.css, and the board it opens: .gz-menu--select, which is .gz-menu and is already
// held by tests/spatial-dropdown-menu.test.mjs and tests/spatial-layer.test.mjs): the lengths and states of the
// trigger, when its board opens and closes, the value its options make, the mirror nodes of the trigger and of
// the board, and the way it is built on the rows the menu package exports. Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { glass, plastic } from "./kit-css.mjs";
import { SELECT, SELECT_CLOSED, reduceSelectOpen, selectToggledValue, selectValueLabel } from "../src/spatial/select-state.ts";
import { SELECT_DASH } from "../src/spatial/select-paint.ts";
import { LAYER_RULE } from "../src/spatial/layer-rule.ts";
import { SPATIAL_METERS_PER_PX } from "../src/spatial/units.ts";
import { SPATIAL_TOKEN_DEFAULTS } from "../src/spatial/tokens.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const twoD = source("../src/components/ui/select.tsx");
const spatial = source("../src/spatial/components/spatial-select.tsx");
const painter = source("../src/spatial/select-paint.ts");
const mirror = source("../src/spatial/input.tsx");
const menu = source("../src/spatial/components/spatial-dropdown-menu.tsx");
const surface = source("../src/spatial/surface.tsx");
const entry = source("../src/docs/entries/spatial-select.ts");
const demo = source("../src/docs/examples/spatial-select-demo.tsx");
/** A component's source without its comments: what it says is what it does. */
const code = (text) => text.replace(/\/\/.*$/gm, "").replace(/\/\*[^]*?\*\//g, "");

test("the trigger is cut from .gz-select, in plastic and under Liquid Glass", () => {
  // .gz-select: a raised block on a 4px wall of --gz-surface-wall and the 3px outline band, on the middle-size
  // control, the kit's dome over the surface, the rim light in its box-shadow.
  plastic.declares(
    ".gz-select",
    "min-height: var(--gz-size-control-md)",
    "padding: 0 var(--gz-space-3) 0 var(--gz-space-4)",
    "gap: var(--gz-space-2)",
    "border: var(--gz-border-thick) solid var(--gz-outline)",
    "border-radius: var(--gz-radius-md)",
    "background: var(--gz-shadow-plastic), var(--gz-surface)",
    "box-shadow: var(--gz-shadow-rim), 0 4px 0 var(--gz-surface-wall), 0 3px 0 var(--gz-border-thick) var(--gz-outline)",
    "transition: translate var(--gz-motion-fast) var(--gz-motion-ease-bounce)",
    "font-size: var(--gz-font-size-md)",
  );
  assert.deepEqual([SELECT.restDrop, SELECT.hoverRise, SELECT.openDrop], [4, 1, 1], "the wall, the hover lift and the open wall are the rule's own");
  assert.ok(spatial.includes("wall={colors.surfaceWall}"), "the wall under the face is --gz-surface-wall, as the box-shadow's 4px drop is");
  // :hover lifts 1px more; [data-state="open"] presses in: translate 0 3px on a 1px wall, the well in place of
  // the rim, the outline band about it — the run no finish of the surface's recipes carries.
  plastic.declares(".gz-select:hover", "translate: 0 -1px");
  plastic.declares('.gz-select[data-state="open"]', "translate: 0 3px", "box-shadow: var(--gz-shadow-well), 0 1px 0 var(--gz-surface-wall), 0 0 0 var(--gz-border-thick) var(--gz-outline)");
  // The face the rule paints — dome, then the light or the well — is the painter's own, from the rule's tokens.
  assert.ok(spatial.includes("paintSelectTriggerFace(ctx, k, {"), "the trigger's face is painted once, by select-paint.ts");
  assert.ok(painter.includes("fillGradientToken(ctx, spec.dome, padding)"), "the dome is the kit's own --gz-shadow-plastic, laid out on the padding box");
  assert.ok(painter.includes("const insets = spec.open ? spec.well : spec.light;"), "the rim light at rest, the well while the board is open");
  assert.ok(painter.includes("paintInsetShadows(ctx, parseInsetShadows(insets), padding, k, corner)"), "the inset shadows read whole, from the rule's own tokens");
  // The trigger never filters or squashes: the rule changes only its translate, and its box-shadow with it.
  assert.ok(spatial.includes("brightness: 1, saturate: 1, scaleX: 1, scaleY: 1"), "no filter and no squash of its own");
  // A disabled one keeps the resting block, dimmed whole, its border dashed.
  plastic.declares(".gz-select:disabled", "opacity: 0.55", "border-style: dashed");
  assert.equal(SELECT.disabledOpacity, 0.55);
  assert.ok(spatial.includes("opacity={disabled ? SELECT.disabledOpacity : undefined}") && spatial.includes("dashed: disabled"), "disabled is the whole trigger dimmed, its border dashed");
  // The dashed border runs as the surface's own does (the same pattern a disabled button's border runs).
  const dash = surface.match(/const DASH = \{ dash: ([\d.]+), gap: ([\d.]+) \}/);
  assert.deepEqual(SELECT_DASH, { dash: Number(dash?.[1]), gap: Number(dash?.[2]) }, "the dash is the surface's own");
  // Under Liquid Glass the trigger is the surface's clear capsule: the surface at --gz-glass-board on the sheen,
  // a capsule, no border, the glass rim and float.
  glass.declares(
    ".gz-select",
    "border-width: 0",
    "border-radius: var(--gz-radius-full)",
    "background: var(--gz-glass-sheen), color-mix(in srgb, var(--gz-surface) var(--gz-glass-board), transparent)",
    "box-shadow: var(--gz-glass-rim), var(--gz-glass-float)",
  );
  assert.ok(spatial.includes('finish={glass ? "plastic" : "none"}'), "under Liquid Glass the face is the surface's own glass painting");
  assert.ok(spatial.includes("radius={glass ? tokens.radius.full : tokens.radius.md}"), "a capsule under glass, --gz-radius-md in plastic");
  // The open rule is not rewritten under Liquid Glass: the trigger presses in there too, on the same numbers.
  assert.ok(spatial.includes("depth={drop}"), "the open slab sinks on the rule's own numbers, in either material");
  assert.ok(spatial.includes("well: tokens.shadow.well"), "the well is painted on the open face under Liquid Glass too");
  assert.ok(!code(spatial).includes("fillAlpha"), "the surface keeps the tone at --gz-glass-board of its own");
});

test("the chevron is the rule's own, turned on its transition", () => {
  // .gz-select svg: 18px, rotate 90deg at rest and -90deg while open, on rotate var(--gz-motion-base)
  // var(--gz-motion-ease-bounce).
  plastic.declares(".gz-select svg", "width: 18px", "height: 18px", "rotate: 90deg", "transition: rotate var(--gz-motion-base) var(--gz-motion-ease-bounce)");
  plastic.declares('.gz-select[data-state="open"] svg', "rotate: -90deg");
  assert.deepEqual([SELECT.chevronSize, SELECT.chevronRestDeg, SELECT.chevronOpenDeg], [18, 90, -90]);
  assert.ok(spatial.includes("useSpatialTween(open ? SELECT.chevronOpenDeg : SELECT.chevronRestDeg, tokens.motion.base, tokens.motion.easeBounce)"), "the turn glides on the rule's own transition");
  assert.ok(spatial.includes("pose.current.turn = turn.current"), "the pose carries the turn");
  // The trigger says the value in --gz-text, or --gz-text-muted while it shows the placeholder; the chevron is
  // the trigger's ink (currentColor in 2D).
  plastic.declares(".gz-select[data-placeholder]", "color: var(--gz-text-muted)");
  assert.ok(spatial.includes('tone={placeholder ? "muted" : "auto"}'), "the value and its chevron share the ink");
  // The value span clips itself with an ellipsis in 2D; here a too-wide value shrinks in both directions alike.
  plastic.declares(".gz-select > span", "min-width: 0", "overflow: hidden", "text-overflow: ellipsis", "white-space: nowrap");
  assert.ok(spatial.includes("fitText(text, { width: room, height: frame.height - 2 * tokens.border.thick })"), "a too-wide value shrinks, never squeezed");
  assert.ok(entry.includes("ellipsis"), "the page says what the 2D span does that this one does not");
});

test("the board is the menu's (.gz-menu--select is .gz-menu), as wide as the trigger and never narrower than the rule's floor", () => {
  // The 2D content is the menu on the menu's rows; the kit's SelectContent stands 6px off its trigger.
  assert.ok(twoD.includes('cn("gz-menu", position === "popper" && "gz-menu--select", className)'), "the 2D select is built on the menu");
  assert.ok(twoD.includes("sideOffset = 6"), "the 2D content's own side offset");
  plastic.declares(".gz-menu--select", "width: var(--radix-select-trigger-width)", "min-width: max(var(--radix-select-trigger-width), 180px)");
  assert.equal(SELECT.listMinWidth, 180);
  assert.ok(spatial.includes("<SpatialLayer"), "the board is the floating layer's");
  assert.ok(spatial.includes('kind="menu"'), "of the menu kind, for its rule is the menu's");
  assert.ok(spatial.includes('size={{ width: Math.max(faceWidth, SELECT.listMinWidth), height: "auto" }}'), "as wide as the trigger and never narrower than 180px, as tall as its rows");
  // The trigger is as big as its width and height say, in metres as a SpatialButton's are, and its default height is
  // --gz-size-control-md. Turned from design px once more, a 0.46 m trigger was a speck 1.7 mm across, and its board
  // had nothing to stand under.
  assert.ok(spatial.includes("const size: [number, number] = placed.size ?? [width, height];"), "the trigger's size is its width and height, in metres");
  assert.ok(spatial.includes("width = 0.42,") && spatial.includes("height = 0.18,"), "112 x 48 design px by default");
  assert.equal(SPATIAL_TOKEN_DEFAULTS.size.controlMd, 48);
  assert.equal(SPATIAL_TOKEN_DEFAULTS.size.controlMd * SPATIAL_METERS_PER_PX, 0.18, "the default height is --gz-size-control-md, in metres");
  assert.equal(Math.round(0.46 / SPATIAL_METERS_PER_PX), 123, "the demo's 0.46 m trigger is 123 design px wide, and its board as wide");
  assert.ok(spatial.includes("sideOffset={6}"), "standing 6px off, as the 2D content stands");
  assert.ok(LAYER_RULE.menu.role === "menu" && LAYER_RULE.menu.dismissible, "Escape and a press outside close the board, as the 2D one does");
  // The rows are the menu package's, laid out by the menu's own board: no row of its own.
  assert.ok(menu.includes("export { MenuBoard };"), "the menu exports its board for the select");
  assert.ok(spatial.includes("<MenuBoard rows={rows.rows} material={material} />"), "the rows are laid out by the menu's board, a SpatialList in the window");
  // The 2D option is .gz-menu__item with the check in its indicator; here it is the menu's checkbox row, marked
  // while its value is chosen.
  assert.ok(twoD.includes('cn("gz-menu__item", className)') && twoD.includes("<CheckGlyph />"), "the 2D option is a menu row with a check");
  assert.ok(twoD.includes('className="gz-menu__indicator"'), "in the indicator the 2D one puts it");
  assert.ok(spatial.includes("<SpatialMenuCheckboxItem"), "the option is the menu's checkbox row");
  assert.ok(spatial.includes("checked={select ? select.isSelected(value) : false}"), "marked while its value is chosen");
  assert.ok(code(spatial).includes("SpatialMenuLabel") && code(spatial).includes("SpatialMenuSeparator"), "the groups of the 2D content are the menu's own rows");
  assert.ok(twoD.includes('cn("gz-menu__label", className)') && twoD.includes('cn("gz-menu__separator", className)'), "as SelectLabel and SelectSeparator are the menu's in 2D");
});

test("the board opens under its trigger and closes when an option is chosen; a multiple one stays open", () => {
  // The trigger toggles, as the 2D trigger's click does.
  assert.deepEqual(reduceSelectOpen(SELECT_CLOSED, { type: "trigger" }), { open: true });
  assert.deepEqual(reduceSelectOpen({ open: true }, { type: "trigger" }), SELECT_CLOSED);
  // A single select closes after its choice, as the 2D one does; a multiple one stays open.
  assert.deepEqual(reduceSelectOpen({ open: true }, { type: "commit", multiple: false }), SELECT_CLOSED);
  assert.deepEqual(reduceSelectOpen({ open: true }, { type: "commit", multiple: true }), { open: true }, "a multiple board stays open while rows are marked");
  assert.deepEqual(reduceSelectOpen(SELECT_CLOSED, { type: "commit", multiple: true }), SELECT_CLOSED);
  // The component does as the state says: the trigger's press and an option's choice go through the state.
  assert.ok(spatial.includes('setWanted((now) => reduceSelectOpen(now, { type: "trigger" }))'), "the trigger toggles through the state");
  assert.ok(spatial.includes("reduceSelectOpen(now, { type: \"commit\", multiple })"), "a choice goes through the state");
  assert.ok(spatial.includes("const open = controlledOpen ?? wanted.open;"), "controlled when the app says, by the trigger's doing otherwise");
});

test("the value is the options', and the trigger says it", () => {
  const rows = [
    { value: "rice", label: "Rice" },
    { value: "corn", label: "Corn" },
    { value: "luffa", label: "Luffa gourd" },
  ];
  // The label of the chosen one; the placeholder while nothing is chosen or the value is none of the options'.
  assert.equal(selectValueLabel(rows, "corn"), "Corn");
  assert.equal(selectValueLabel(rows, "rice", "Pick a crop…"), "Rice");
  assert.equal(selectValueLabel(rows, "zzz", "Pick a crop…"), "Pick a crop…");
  assert.equal(selectValueLabel(rows, undefined, "Pick a crop…"), "Pick a crop…");
  assert.equal(selectValueLabel(rows, undefined), "");
  // A multiple set says the labels joined with ", ", in the order they were marked.
  assert.equal(selectValueLabel(rows, ["luffa", "rice"]), "Luffa gourd, Rice");
  assert.equal(selectValueLabel(rows, [], "Pick toppings…"), "Pick toppings…");
  // Marking joins the set, unmarking leaves it, each in the order they were marked; marking twice keeps one.
  assert.deepEqual(selectToggledValue([], "corn", true), ["corn"]);
  assert.deepEqual(selectToggledValue(["corn", "rice"], "luffa", true), ["corn", "rice", "luffa"]);
  assert.deepEqual(selectToggledValue(["corn", "rice"], "corn", true), ["corn", "rice"]);
  assert.deepEqual(selectToggledValue(["corn", "rice", "luffa"], "rice", false), ["corn", "luffa"]);
  // The component does as the state says, and the option reports its own toggle to it.
  assert.ok(spatial.includes("selectValueLabel(rows.options, current, placeholder)"), "the trigger says the value");
  assert.ok(spatial.includes("selectToggledValue(set, picked, marked)"), "a multiple set toggles through the state");
  assert.ok(spatial.includes("onCheckedChange={(marked) => select?.choose(value, marked)}"), "the option reports whether it was marking or unmarking itself");
  assert.ok(spatial.includes("current === picked"), "choosing the chosen one keeps it chosen, as the 2D one does");
});

test("the trigger and the board are on the mirror with the 2D component's role and state", () => {
  // The 2D trigger is Radix's: a button of role combobox, its listbox state and the listbox it opens; the 2D
  // content a listbox of options.
  assert.ok(twoD.includes('<SelectPrimitive.Trigger data-slot="select-trigger"') && twoD.includes('className={cn("gz-select", className)}'), "the 2D trigger is Radix's, cut from .gz-select");
  assert.ok(mirror.includes('kind: "combobox";'), "the mirror has the trigger's own kind");
  assert.ok(spatial.includes('role: "combobox"') && spatial.includes("expanded: open"), "the trigger registers with what it is and whether its board is open");
  // The board reads as the 2D content does — a listbox, its rows options — while it looks the menu's and is
  // built on the menu's rows. What each reads as on the mirror is held by tests/spatial-mirror.test.mjs.
  assert.ok(LAYER_RULE.menu.role === "menu", "the rule's own role is the menu's");
  assert.ok(spatial.includes('kind="menu"\n        id={boardId}\n        role="listbox"'), "the select reads its board as a listbox, under the id its trigger names");
  assert.ok(spatial.includes('<SpatialMenuCheckboxItem\n      role="option"'), "and its rows as options");
  assert.ok(entry.includes('role=\\"listbox\\"') && entry.includes('role=\\"option\\"'), "the page says what the board and its rows read as");
  // The rows sit in a SpatialList (the menu's board), so the keyboard steps through them row by row, whatever
  // their number.
  assert.ok(menu.includes("<SpatialList"), "the rows are a SpatialList");
  assert.ok(menu.includes("isDisabled={(row) => row.type === SpatialMenuLabel || row.type === SpatialMenuSeparator || row.props.disabled === true}"), "the arrows pass over the labels, the separators and the disabled options");
  // The typeahead is the menu's, played by the layer's own keys.
  assert.ok(mirror.includes("typeaheadMenu(e, typeahead, items, at)"), "a printable key moves the highlight");
  assert.ok(entry.includes("chooses the matched option at once"), "the page says the 2D typeahead chooses, and this one only highlights");
});

test("the component decides no look of its own", () => {
  // No mesh, no canvas, no colour of its own: surfaces, text, glyphs, paint and the parts.
  assert.ok(!/<mesh\b|<planeGeometry|getContext\(|createLinearGradient\(|rgba?\(|"#[0-9a-fA-F]{3,8}"/.test(code(spatial)), "no mesh, no canvas, no colour literal");
  // The face it paints is the rule's own words, read through the theme and passed to the painter.
  // Under Liquid Glass the trigger is the surface's own clear capsule: glass.css takes its border away and gives
  // it its own background, so the plastic face and the outline are not painted over it.
  glass.declares(".gz-select", "border-width: 0", "background: var(--gz-glass-sheen), color-mix(in srgb, var(--gz-surface) var(--gz-glass-board), transparent)");
  assert.ok(spatial.includes("face: glass ? null : colors.surface"), "the face is --gz-surface, read, and none under Liquid Glass");
  assert.ok(spatial.includes("dome: glass ? null : tokens.shadow.plastic"), "the dome is --gz-shadow-plastic, read");
  assert.ok(spatial.includes("light: glass ? null : tokens.shadow.rim"), "the light is --gz-shadow-rim, read");
  assert.ok(spatial.includes("wall: glass ? null : colors.outline"), "the border is --gz-outline, read, and none is stroked under Liquid Glass");
  assert.ok(painter.includes("if (!spec.wall || !(spec.border > 0)) return;"), "nothing is stroked where the rule gives no border");
  // The look of the board is the menu's and the layer's; the component names no look of either.
  assert.ok(!code(spatial).includes("SpatialScroller"), "the board's window is the layer's own");
  assert.ok(!/gz-pop |gz-fade-out /.test(code(spatial)), "the board's motion is the layer's");
});

test("the page says what the select is and what is still missing", () => {
  assert.match(entry, /section: "Forms"/);
  // The mirror reads the trigger as Radix Select's does, with no aria-haspopup: the page says so.
  assert.ok(entry.includes("writes no `aria-haspopup`"), "the page says the trigger writes no aria-haspopup, as the 2D one does");
  for (const gap of ["chooses the matched option at once", "SelectValue", 'role=\\"group\\"', "not outline there", "--gz-motion-base"]) {
    assert.ok(entry.includes(gap), `the page names what it does not carry: ${gap}`);
  }
  assert.match(entry, /as wide as the trigger and never narrower than the rule's 180px/);
  // The demo shows the two states of the component: the grouped single select, open, and the multiple one.
  assert.ok(demo.includes("SpatialDemoFrame"), "the demo is on the frame every Spatial demo shares");
  assert.ok(demo.includes('multiple') && demo.includes('defaultOpen'), "the single select open, the multiple one marking");
  assert.ok(demo.includes("<SpatialMenuLabel") && demo.includes("<SpatialMenuSeparator") && demo.includes('disabled'), "its groups and a disabled option in view");
});
