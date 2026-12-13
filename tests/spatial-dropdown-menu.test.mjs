// The kit's dropdown menu (menu-state.ts, menu-paint.ts, components/spatial-dropdown-menu.tsx) held against the
// 2D one (src/components/ui/dropdown-menu.tsx on Radix) and the rules that draw it (.gz-menu and its rows in
// components.css, the same rows under Liquid Glass in glass.css): the lengths of its rows, when it opens and
// closes, the typeahead its keyboard plays, the board it is cut from (already the floating layer's,
// LAYER_RULE.menu), and the way its rows and sub-boards are built. Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { glass, kitPlays, plastic } from "./kit-css.mjs";
import { LAYER_RULE } from "../src/spatial/layer-rule.ts";
import { MENU, MENU_ANIMATION, MENU_BOARD_BACKGROUND, MENU_CLOSED, MENU_PAINT, MENU_SEARCH, foldMenuText, menuMatches, menuNextMatch, menuTypeaheadSearch, MENU_TYPEAHEAD_RESET_MS, reduceMenuOpen } from "../src/spatial/menu-state.ts";
import { MENU_RADIO_DOT } from "../src/spatial/menu-paint.ts";
import { resolveTextStyle } from "../src/spatial/text-style.ts";
import { SPATIAL_TOKEN_DEFAULTS as tokens } from "../src/spatial/tokens.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const twoD = source("../src/components/ui/dropdown-menu.tsx");
const select2D = source("../src/components/ui/select.tsx");
const spatial = source("../src/spatial/components/spatial-dropdown-menu.tsx");
const layer = source("../src/spatial/layer.tsx");
const mirror = source("../src/spatial/input.tsx");
const entry = source("../src/docs/entries/spatial-dropdown-menu.ts");
/** A component's source without its comments: what it says is what it does. */
const code = (text) => text.replace(/\/\/.*$/gm, "").replace(/\/\*[^]*?\*\//g, "");

test("the rows are cut from .gz-menu and its rows, in plastic and under Liquid Glass", () => {
  // .gz-menu__item: min-height 40px, its label from 34px in with --gz-space-3 at the right.
  plastic.declares(".gz-menu__item", "min-height: 40px", "padding: 0 var(--gz-space-3) 0 34px", "gap: var(--gz-space-2)", "border: var(--gz-border-thin) solid transparent", "border-radius: var(--gz-radius-md)", "font-size: var(--gz-font-size-sm)");
  assert.deepEqual([MENU.itemHeight, MENU.labelLeft], [40, 34]);
  // The highlight, and the motion its rule writes: a 3px drop and a 2px rise on the fast bounce.
  plastic.declares(".gz-menu__item[data-highlighted]", "border-color: var(--gz-outline)", "background: var(--gz-shadow-plastic), var(--gz-secondary)", "color: var(--gz-secondary-text)", "box-shadow: 0 3px 0 var(--gz-outline)", "translate: 0 -2px");
  plastic.declares(".gz-menu__item", "transition: translate var(--gz-motion-fast) var(--gz-motion-ease-bounce)");
  assert.deepEqual([MENU.rowDrop, MENU.rowRise], [3, 2]);
  assert.equal(MENU_PAINT.dome, "var(--gz-shadow-plastic)", "the first layer of the highlight's background, read by cssGradient, never retyped");
  assert.equal(plastic.declaration(".gz-menu__item[data-highlighted]", "background").split(",")[0], MENU_PAINT.dome);
  // A row that cannot be chosen keeps half its strength.
  plastic.declares(".gz-menu__item[data-disabled]", "opacity: 0.5");
  assert.equal(MENU.disabledOpacity, 0.5);
  // A destructive row: --gz-danger-ink at rest, --gz-danger under its highlight.
  plastic.declares(".gz-menu__item--danger", "color: var(--gz-danger-ink)");
  plastic.declares(".gz-menu__item--danger[data-highlighted]", "background: var(--gz-shadow-plastic), var(--gz-danger)", "color: var(--gz-danger-text)");
  // The indicator: a square at 9px, 18px wide, its svg 16px.
  plastic.declares(".gz-menu__indicator", "left: 9px", "width: 18px", "height: 18px");
  plastic.declares(".gz-menu__indicator svg", "width: 16px", "height: 16px");
  assert.deepEqual([MENU.indicatorAt, MENU.indicatorSide, MENU.indicatorGlyph], [9, 18, 16]);
  // The name of a group of rows, the smallest regular text there is: the ramp has a variant of its own.
  plastic.declares(".gz-menu__label", "padding: var(--gz-space-2) var(--gz-space-3) var(--gz-space-1) 34px", "color: var(--gz-text-muted)", "font-size: var(--gz-font-size-xs)");
  assert.deepEqual(resolveTextStyle(tokens, "tiny"), { size: tokens.font.sizeXs, weight: tokens.font.weightRegular, lineHeight: tokens.font.lineHeight });
  // The rule between two groups of rows.
  plastic.declares(".gz-menu__separator", "height: 2px", "margin: var(--gz-space-1) var(--gz-space-2)", "background: var(--gz-surface-sunken)");
  assert.equal(MENU.separatorHeight, 2);
  // The shortcut at the right of a row.
  plastic.declares(".gz-menu__shortcut", "margin-left: auto", "color: var(--gz-text-muted)", "font-size: var(--gz-font-size-xs)");
  plastic.declares(".gz-menu__item[data-highlighted] .gz-menu__shortcut", "color: inherit");
  // Under Liquid Glass a highlighted row is a clear capsule with the glass rim, and no border.
  glass.declares(".gz-menu__item[data-highlighted]", "border-width: 0", "border-radius: var(--gz-radius-full)", "background: var(--gz-glass-fill-hover)", "color: var(--gz-text)", "box-shadow: var(--gz-glass-rim)");
  glass.declares(".gz-menu__item--danger[data-highlighted]", "color: var(--gz-danger)");
  // The dot of a radio row: the 2D component draws it as an inline span, in both materials.
  assert.ok(twoD.includes('className="block size-3 rounded-full border-2 border-[var(--gz-outline)] bg-[var(--gz-success-bright)]"'), "the 2D radio indicator, as its span is written");
  assert.deepEqual([MENU_RADIO_DOT.side, MENU_RADIO_DOT.ring], [12, 2]);
});

test("the board is the rule's own (already the floating layer's): the rows are a list in its window", () => {
  // .gz-menu: min-width 200px, the room of --gz-space-1, and a window that scrolls. Held against the layer here:
  // the motion and the look of the board are tests/spatial-layer.test.mjs's.
  plastic.declares(".gz-menu", "min-width: 200px", "padding: var(--gz-space-1)", "overflow-y: auto");
  assert.equal(LAYER_RULE.menu.width, 200);
  assert.deepEqual([LAYER_RULE.menu.padding.top, LAYER_RULE.menu.padding.left], [tokens.space["1"], tokens.space["1"]]);
  assert.equal(LAYER_RULE.menu.scrolls, true);
  // The component gives the layer its kind and its size, and anchors it to the trigger it stands under.
  assert.ok(spatial.includes('<SpatialLayer\n            key={subId}') || spatial.includes("<SpatialLayer"), "the boards are SpatialLayers");
  assert.ok(spatial.includes('kind="menu"'), "of the menu kind");
  assert.ok(spatial.includes('size={{ width, height: "auto" }}'), "as tall as its rows, no taller than the view");
  assert.ok(spatial.includes('anchor={triggerChild ? triggerAnchor : "view"}'), "stood under the trigger, or in the middle of the view");
  assert.ok(spatial.includes("width = LAYER_RULE.menu.width"), "as wide as the rule's min-width by default");
  // The rows are a SpatialList from the first row, as wide as the window's content frame.
  assert.ok(spatial.includes("<SpatialList"), "the rows are a SpatialList");
  assert.ok(spatial.includes("itemAcross={frame.width}"), "each row as wide as the window's content frame");
  assert.ok(spatial.includes("isDisabled={(row) => row.type === SpatialMenuLabel || row.type === SpatialMenuSeparator || row.props.disabled === true}"), "the arrows pass over what cannot be chosen");
  // The scrollbar of the window is the scroller's, not the component's.
  assert.ok(!code(spatial).includes("SpatialScroller"), "the board's window is the layer's own");
});

test("the rows are parts the board lays out where each stands, and the select reuses them", () => {
  // One export statement, the component first and the row parts after it.
  const exported = spatial.match(/^export \{ ([\w, ]+) \};$/m)[1].split(", ");
  assert.equal(exported[0], "SpatialDropdownMenu");
  assert.deepEqual(exported.slice(1), ["SpatialMenuItem", "SpatialMenuCheckboxItem", "SpatialMenuRadioGroup", "SpatialMenuRadioItem", "SpatialMenuLabel", "SpatialMenuSeparator", "SpatialMenuSub", "SpatialMenuSearch"]);
  // The board that lays the rows out is exported too, for the select, which is the same board on the same rows.
  assert.ok(spatial.includes("export { MenuBoard };"), "MenuBoard is exported for the select");
  // The board lays each row out in the box the list gives it, as a toggle group lays out its segments.
  assert.ok(spatial.includes("React.cloneElement(row, group ? { box, material, mirrorSet: place } : { box, material })"), "each row stands where its box says, and a radio group is handed its place in the set");
  // The 2D select is the same board on the same rows (.gz-menu--select is .gz-menu): it will import these parts.
  assert.ok(select2D.includes('cn("gz-menu", position === "popper" && "gz-menu--select", className)'), "the 2D select is built on the menu");
  assert.match(entry, /The row parts are exported for the select/);
  // The rows say where they stand on the mirror, as list rows: the keyboard steps through them by row. What
  // each row is, and what the trigger says, is held by tests/spatial-mirror.test.mjs.
  assert.ok(spatial.includes('role = "menuitem", checked, indicator'), "a row is a menuitem on the mirror");
  assert.ok(mirror.includes('kind: "menuitem" | "menuitemcheckbox" | "menuitemradio" | "option";'), "the mirror has the menu's three kinds of row");
});

test("the board opens under its trigger and closes when a row is chosen, as the 2D one does", () => {
  // The trigger toggles; the rows close it; Escape, Tab and a press outside are the layer's (dismissible).
  let state = MENU_CLOSED;
  assert.deepEqual(reduceMenuOpen(state, { type: "select" }), MENU_CLOSED);
  state = reduceMenuOpen(state, { type: "trigger" });
  assert.deepEqual(state, { open: true });
  // The trigger again closes it, as the 2D trigger's click does.
  assert.deepEqual(reduceMenuOpen(state, { type: "trigger" }), MENU_CLOSED);
  // A closed menu is closed by a choice too, and nothing opens by one.
  assert.deepEqual(reduceMenuOpen({ open: true }, { type: "select" }), MENU_CLOSED);
  // The component does as the state says: the trigger's press, and a row's choice, go through the state.
  assert.ok(spatial.includes('setWanted((state) => reduceMenuOpen(state, { type: "trigger" }))'), "the trigger toggles through the state");
  assert.ok(spatial.includes("board?.select()"), "a row's choice closes the whole menu");
  assert.ok(spatial.includes("const open = controlledOpen ?? wanted.open;"), "controlled when the app says, by the trigger's doing otherwise");
  assert.ok(LAYER_RULE.menu.dismissible, "the 2D one closes on a press outside, and so does the layer");
});

test("the typeahead is the 2D menu's own, on the mirror and in the state module", () => {
  // Radix react-menu keeps the search a second after the last key, and appends every printable key to it.
  assert.equal(MENU_TYPEAHEAD_RESET_MS, 1000);
  assert.equal(menuTypeaheadSearch("de", "c"), "dec");
  const labels = ["Visit a friend", "Decorate", "Market (opens at dawn)", "Music", "Sign out"];
  // A letter goes to the first row that starts with it, without case.
  assert.equal(menuNextMatch(labels, "d", null), "Decorate");
  assert.equal(menuNextMatch(labels, "s", "Music"), "Sign out");
  // From the row it is on, wrapping round.
  assert.equal(menuNextMatch(labels, "m", "Music"), "Market (opens at dawn)");
  assert.equal(menuNextMatch(labels, "m", "Sign out"), "Market (opens at dawn)", "the search wraps past the end of the board");
  // The same letter typed again steps past the row it is on, one match each time (a search of one letter, repeated).
  assert.equal(menuNextMatch(labels, "mm", "Market (opens at dawn)"), "Music");
  assert.equal(menuNextMatch(labels, "mm", "Music"), "Market (opens at dawn)", "and back round the board");
  // A longer search may land on the row it is on, and then moves nothing.
  assert.equal(menuNextMatch(labels, "de", "Decorate"), null);
  // Nothing starts with it: nothing moves.
  assert.equal(menuNextMatch(labels, "x", null), null);
  // A longer search is looked for whole, from the row it is on: past the wrap it still finds Music.
  assert.equal(menuNextMatch(labels, "mu", "Decorate"), "Music");
  // The mirror plays it: the printable keys, with no modifier, after the arrows have had their say.
  assert.ok(mirror.includes("typeaheadMenu(e, typeahead, items, at)"), "the layer's keydown hands the rest of the keys to the typeahead");
  assert.ok(mirror.includes("menuTypeaheadSearch(search.current.word, key)") && mirror.includes("menuNextMatch(words, word, current)"), "from the same arithmetic the tests hold");
  assert.ok(mirror.includes("MENU_TYPEAHEAD_RESET_MS"), "and it is forgotten on the 2D one's own timer");
  assert.ok(mirror.includes('key.length !== 1 || key === " " || event.ctrlKey || event.altKey || event.metaKey'), "a printable key with no modifier, and a space keeps its own work");
});

test("a marked row is stamped in, as the rule's own animation plays", () => {
  // .gz-menu__indicator svg: animation: gz-stamp var(--gz-motion-base) var(--gz-motion-ease-bounce).
  assert.equal(MENU_ANIMATION.stamp, "gz-stamp var(--gz-motion-base) var(--gz-motion-ease-bounce)");
  plastic.declares(".gz-menu__indicator svg", "animation: gz-stamp var(--gz-motion-base) var(--gz-motion-ease-bounce)");
  for (const material of ["plastic", "glass"]) {
    const stamp = kitPlays(MENU_ANIMATION.stamp, { material });
    assert.equal(stamp.durationMs, tokens.motion.base);
  }
  assert.ok(spatial.includes("useSpatialPose(useKitAnimation(MENU_ANIMATION.stamp), on, on)"), "the check is carried by it each time the row is marked");
  // The board's own pop and fade are the layer's: the component names no animation of the board.
  assert.ok(!/gz-pop |gz-fade-out /.test(code(spatial)), "SpatialDropdownMenu names no animation of the board: SpatialLayer does");
});

test("a sub-menu is a board of the same parts standing beside its row, out of its board's window", () => {
  // The 2D kit has no sub-menu rule; the spatial one builds the sub on the same rows, from the same parts.
  assert.ok(spatial.includes('side="right"'), "beside its row, as the 2D sub-menu content stands");
  assert.ok(spatial.includes("<MenuBoard rows={sub.rows}"), "built on the same rows");
  assert.ok(spatial.includes("board?.openSub(id)"), "opened when the row is chosen");
  assert.ok(spatial.includes("boardNow.current?.anchorSub(id, anchor.current)") && spatial.includes("}, [id]);"), "anchored to the row it opened from, once: the board object changes as a sub-menu opens, and the anchor is not dropped with it");
  assert.ok(spatial.includes("const at = chain.indexOf(id)"), "closed with the boards under it when its row is gone");
  // The chevron that marks the row is the kit's glyph, where a shortcut would stand.
  assert.ok(spatial.includes('glyph="chevron"'), "the kit's chevron marks the row");
  assert.ok(entry.includes("does not carry those two keys yet") && entry.includes("ArrowRight") && entry.includes("ArrowLeft"), "said plainly: not yet ArrowRight and ArrowLeft");
});

test("the component decides no look of its own", () => {
  // No mesh, no canvas, no colour of its own: surfaces, text, glyphs, paint and the parts.
  assert.ok(!/<mesh\b|<planeGeometry|<canvasGeometry|getContext\(|createLinearGradient\(|rgba?\(|"#[0-9a-fA-F]{3,8}"/.test(code(spatial)), "no mesh, no canvas, no colour literal");
  // The dome it paints is the rule's own words, read through the theme.
  assert.ok(spatial.includes("paintGradient(ctx, MENU_PAINT.dome, read"), "the highlight's background is read, not designed");
  // The look of the rows is the surface's, with what the rules make of each material.
  assert.ok(spatial.includes('veil={highlighted && glass ? "hover" : undefined}'), "the glass highlight is the clear hover veil");
  assert.ok(spatial.includes("radius={highlighted && glass ? tokens.radius.full : tokens.radius.md}"), "a capsule under glass, --gz-radius-md in plastic");
});

test("the page says what the board is and what it is still missing", () => {
  assert.match(entry, /section: "Overlays"/);
  assert.match(entry, /role=\\"menu\\"/);
  // The board opens from the trigger by key as by pointer, with the focus on its first row: the page says so, and no
  // longer names the arrows of the trigger and of a sub-menu a gap.
  assert.ok(entry.includes("The trigger opens its board on ArrowDown, Enter and Space, with the focus on the first row"), "the page says the board opens by key");
  assert.ok(entry.includes("ArrowRight (Enter and Space too), with ArrowLeft closing it back to its row"), "the page says the sub-menu opens and closes by key");
  for (const gap of ["DropdownMenuGroup", "takes no focus when the board opens", "ArrowDown and Enter in it do not step into the rows yet"]) {
    assert.ok(entry.includes(gap), `the page names what it does not carry: ${gap}`);
  }
  assert.ok(!entry.includes("ArrowDown on the trigger, which the 2D one opens the board with"), "the arrows of the trigger are no gap");
});

test("the search row is the 2D one's field and wrap, cut from their rules, in plastic and under Liquid Glass", () => {
  // .gz-menu__search: the field of the kit, a well on a thin border, its glyph 16px before the writing.
  plastic.declares(".gz-menu__search", "display: flex", "gap: var(--gz-space-2)", "height: 40px", "padding: 0 var(--gz-space-3)", "border: var(--gz-border-thin) solid var(--gz-outline)", "border-radius: var(--gz-radius-md)", "background: var(--gz-surface-sunken)", "box-shadow: var(--gz-shadow-well)", "color: var(--gz-text-muted)");
  plastic.declares(".gz-menu__search:focus-within", "border-color: var(--gz-primary)", "color: var(--gz-text)");
  plastic.declares(".gz-menu__search svg", "width: 16px", "height: 16px");
  plastic.declares(".gz-menu__search-input", "font-size: var(--gz-font-size-sm)");
  plastic.declares(".gz-menu__search-input::placeholder", "color: var(--gz-text-muted)");
  assert.deepEqual([MENU_SEARCH.fieldHeight, MENU_SEARCH.glyph, MENU_SEARCH.wrapBorder], [40, 16, 2]);
  // The wrap: sticky in 2D — it stands outside the overflow, over the rule's padding, on the board's own background.
  plastic.declares(".gz-menu__search-wrap", "position: sticky", "top: calc(-1 * var(--gz-space-1))", "margin: calc(-1 * var(--gz-space-1)) calc(-1 * var(--gz-space-1)) var(--gz-space-1)", "padding: var(--gz-space-2)", "background: inherit", "border-bottom: 2px solid var(--gz-surface-sunken)");
  // The background it takes over is the board's own gradient, kept once as the rule writes it.
  plastic.declares(".gz-menu", "background: linear-gradient(180deg, var(--gz-surface-top), var(--gz-surface) 50%, var(--gz-surface-bottom))");
  assert.equal(MENU_BOARD_BACKGROUND, plastic.declaration(".gz-menu", "background"), "the wrap paints the slice of the board's own background, never a retyped one");
  // What the board says when a query leaves it nothing.
  plastic.declares(".gz-menu__empty", "padding: var(--gz-space-3) var(--gz-space-2) var(--gz-space-1)", "color: var(--gz-text-muted)", "font-size: var(--gz-font-size-sm)", "text-align: center");
  assert.ok(twoD.includes('role="status"'), "the 2D empty state is a status");
  // Under Liquid Glass: the field is the glass of the board, the wrap transparent, and the rules stand.
  glass.declares(".gz-menu__search", "border-color: transparent", "background: color-mix(in srgb, var(--gz-surface) var(--gz-glass-board), transparent)", "-webkit-backdrop-filter: var(--gz-glass-control-filter)", "box-shadow: var(--gz-glass-rim), inset 0 2px 6px rgb(0 0 0 / 0.08)");
  glass.declares(".gz-menu__search:focus-within", "border-color: var(--gz-primary)", "background: color-mix(in srgb, var(--gz-surface-top) 88%, transparent)");
  glass.declares(".gz-menu__search-wrap", "background: transparent");
  // The focus rim of the field is the field's own (finish "field"), on a thin border where the 2D one writes it.
  assert.ok(spatial.includes('finish="field"') && spatial.includes("border={tokens.border.thin}"), "the search field is a field of the kit on the thin border");
  assert.ok(spatial.includes("paintBackground(ctx, MENU_BOARD_BACKGROUND, read"), "the wrap's background is the board's slice, read through the theme");
  assert.ok(spatial.includes("glyph=\"search\""), "the field's glyph is the kit's search");
});

test("the search row stands outside the board's window, and the query filters the rows", () => {
  // The 2D wrap is sticky, so it stands outside the overflow: the layer holds a piece outside its window.
  assert.ok(layer.includes("unscrolledHeight = 0") && layer.includes("{unscrolled}"), "the layer takes a piece outside its window");
  // In 2D the wrap is in the flow at the top of the scroll, over the rule's padding (its top margin takes that
  // padding back): a row starts 62px from the border's inside edge, the wrap's 58px and its 4px bottom margin, and
  // slides under it. So the window is the whole room, and the content starts below the piece that stands outside it.
  plastic.declares(".gz-menu", "padding: var(--gz-space-1)");
  assert.equal(tokens.space["2"] + MENU_SEARCH.fieldHeight + tokens.space["2"] + MENU_SEARCH.wrapBorder, 58, "the wrap is 58px tall");
  assert.equal(58 + tokens.space["1"], 62, "and a row starts a --gz-space-1 below it");
  assert.ok(layer.includes("height={room.height}") && layer.includes("padding={{ ...pad, top: pad.top + unscrolledHeight }}"), "the content starts below the piece outside the window, in a window as tall as the room");
  assert.ok(layer.includes("+ unscrolledHeight"), "the board grows with what stands outside the window too");
  assert.ok(spatial.includes("unscrolled={search ? React.cloneElement(search, { onValueChange: setQuery }) : null}"), "the search row is the layer's, and its field reports to the board's state");
  // The matching is the 2D search's: every word of the query, folded, in the label and the keywords.
  assert.ok(twoD.includes("normalize(\"NFD\")") && twoD.includes('replace(/[đĐ]/g, "d")'), "the 2D search folds case, accents and đ");
  assert.equal(foldMenuText("Café"), "cafe");
  assert.equal(foldMenuText("Đắp"), "dap");
  // Every word must stand: "dec furn" is not Decorate, though both words are near it.
  assert.equal(menuMatches("", "Decorate"), true, "an empty query matches everything");
  assert.equal(menuMatches("dec", "Decorate"), true);
  assert.equal(menuMatches("cafe", "Café"), true, "the accents are gone before the match");
  assert.equal(menuMatches("furn", "Decorate", ["house", "furniture"]), true, "a keyword holds the word");
  assert.equal(menuMatches("furn house", "Decorate", ["house", "furniture"]), true);
  assert.equal(menuMatches("dec furn", "Decorate", ["house", "furniture"]), true, "each word only has to stand somewhere in the label and the keywords");
  assert.equal(menuMatches("dec zzz", "Decorate", ["house", "furniture"]), false);
  assert.equal(menuMatches("zzz", "Decorate"), false);
  // While a query is typed the labels and the separators go, and the sub-boards are filtered like the board.
  assert.ok(spatial.includes("row.type === SpatialMenuLabel || row.type === SpatialMenuSeparator) return false"), "the labels and the separators go while a query is typed");
  assert.ok(spatial.includes("menuMatches(query, row.props.label ?? \"\", row.props.keywords)"), "a row stays when its label and keywords hold every word");
  assert.ok(spatial.includes("sub.rows.filter(keep)"), "the sub-boards are filtered by the same query");
  // A board left with nothing says so, as the 2D one's status does.
  assert.ok(spatial.includes("<MenuEmpty"), "the board says what the query left");
  assert.ok(spatial.includes("spatial?.announce(searchProps.emptyText"), "on the mirror's live region");
  assert.ok(spatial.includes("keywords?: string[]"), "the rows carry the keywords the search matches");
});

test("a radio set is one row part, as tall as its own rows, and lays them out where each stands", () => {
  // The 2D demo declares its radio set among the rows, after the label of "Game speed"; its three items are
  // .gz-menu__item rows, one under the other.
  const demo2D = source("../src/docs/examples/dropdown-menu-demo.tsx");
  assert.ok(demo2D.includes("<DropdownMenuRadioGroup value={speed} onValueChange={setSpeed}>") && demo2D.includes("<DropdownMenuRadioItem value=\"normal\">Normal</DropdownMenuRadioItem>"), "the 2D demo has a radio set among its rows");
  // Every row part is known to the board as one. A radio set taken for anything else was taken for the trigger (the one
  // child that is no row): the real trigger was never drawn, the board was anchored to an empty group, and it showed
  // its search row and no other.
  const isRow = spatial.match(/function isMenuRow\(child: React\.ReactElement\): boolean \{[^]*?\n  \}/);
  assert.ok(isRow, "the board knows its row parts by a rule of its own");
  for (const part of ["SpatialMenuItem", "SpatialMenuCheckboxItem", "SpatialMenuRadioItem", "SpatialMenuRadioGroup", "SpatialMenuLabel", "SpatialMenuSeparator", "SpatialMenuSub"]) {
    assert.ok(isRow[0].includes(`child.type === ${part}`), `${part} is a row part`);
  }
  // It is as tall as its own rows, each .gz-menu__item's 40px, and it lays them out itself: each in the box the set
  // is given, one under the other, as a 2D group holds its items.
  assert.ok(spatial.includes("if (row.type === SpatialMenuRadioGroup) return MENU.itemHeight * React.Children.count(row.props.children);"), "as tall as its rows are");
  assert.ok(spatial.includes("top += MENU.itemHeight;"), "its rows stand one under the other, 40px apart");
  assert.ok(spatial.includes("const item = React.cloneElement(child, { box: box ? { ...box, y: at, height: MENU.itemHeight } : undefined, material });") && spatial.includes("<SpatialSetMember set={place}>{item}</SpatialSetMember>"), "each in the box the set lays out for it, and in its own place in the menu's set");
  // The demo's rows, with its trigger among them, as the 2D demo's.
  const demo = source("../src/docs/examples/spatial-dropdown-menu-demo.tsx");
  assert.ok(demo.includes("<SpatialMenuRadioGroup value={speed} onValueChange={chooseSpeed}>") && demo.includes("<SpatialButton id=\"demo-menu-trigger\""), "the demo declares a radio set among its rows, and a trigger");
});
