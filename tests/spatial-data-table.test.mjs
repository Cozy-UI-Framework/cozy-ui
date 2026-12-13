// The kit's data table (data-table-state.ts, data-table-paint.ts) held against the rules that draw it
// (.gz-dt__* in components.css and glass.css) and the 2D component (src/components/ui/data-table.tsx): the
// lengths its rules write, the animation its selection bar rises in on, what the search and the facets leave
// on the rows, the pages, the faces its own pieces paint, and the parts the 3D one is assembled from.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { cssColor, cssColorString, cssPx } from "../src/spatial/css.ts";
import {
  DT,
  DT_ANIMATION,
  DT_GLASS_PAINT,
  DT_PAINT,
  clampPage,
  dataTableLines,
  facetChips,
  facetCounts,
  facetKeeps,
  facetOptions,
  filterRows,
  allSelected,
  chosenRows,
  pageCountOf,
  pageSlice,
  pagerRange,
  rowMatchesQuery,
  togglePage,
  toggleValue,
} from "../src/spatial/data-table-state.ts";
import { paintFacetFace, paintPopItemHover, paintSelectBar, paintStateBox } from "../src/spatial/data-table-paint.ts";
import { TABLE, columnStarts, tableColumnBox } from "../src/spatial/table-state.ts";
import { glass, kitPlays, plastic, theme } from "./kit-css.mjs";
import { SPATIAL_TOKEN_DEFAULTS as tokens } from "../src/spatial/tokens.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const twoDee = source("../src/components/ui/data-table.tsx");
const spatial = source("../src/spatial/components/spatial-data-table.tsx");
const demo = source("../src/docs/examples/spatial-data-table-demo.tsx");
/** A component's source without its comments: what it says is what it does. */
const code = (text) => text.replace(/\/\/.*$/gm, "").replace(/\/\*[^]*?\*\//g, "");

/** A canvas context that pairs every fillRect with the fillStyle it was drawn in, and records strokes. */
function recorder() {
  const calls = [];
  let style = null;
  return {
    calls,
    ctx: {
      set fillStyle(value) {
        style = value;
      },
      get fillStyle() {
        return style;
      },
      fillRect(x, y, w, h) {
        calls.push({ kind: "fill", style, x, y, w, h });
      },
      set strokeStyle(value) {
        style = value;
      },
      get strokeStyle() {
        return style;
      },
      setLineDash(dash) {
        calls.push({ kind: "dash", dash });
      },
      beginPath() {},
      moveTo() {},
      arcTo() {},
      closePath() {},
      fill() {
        calls.push({ kind: "fillPath", style });
      },
      stroke() {
        calls.push({ kind: "stroke", style });
      },
    },
  };
}

test("the numbers are the ones .gz-dt and its rules are drawn with", () => {
  // .gz-dt: the toolbar, the board and the pager on --gz-space-3 of gap.
  plastic.declares(".gz-dt", "display: grid", "gap: var(--gz-space-3)");
  assert.equal(cssPx(plastic.declaration(".gz-dt", "gap"), theme), tokens.space["3"]);
  // The search: 320px wide at most, its 18px glyph at left 12px, the field 40px with the words 38px in.
  plastic.declares(".gz-dt__search", "flex: 1 1 220px", "max-width: 320px");
  plastic.declares(".gz-dt__search svg", "width: 18px", "left: 12px");
  plastic.declares(".gz-dt__search .gz-input", "min-height: 40px", "padding-left: 38px");
  assert.deepEqual([DT.searchWidth, DT.searchGlyph, DT.searchGlyphLeft, DT.searchFieldHeight, DT.searchPadLeft], [320, 18, 12, 40, 38]);
  // The facet button: 40px tall on 12px of padding, its 16px glyph, hovered 1px up, chosen 3px out.
  plastic.declares(".gz-dt__facet", "gap: 6px", "min-height: 40px", "padding: 0 12px");
  plastic.declares(".gz-dt__facet svg", "width: 16px");
  plastic.declares(".gz-dt__facet:hover", "translate: 0 -1px");
  plastic.declares(".gz-dt__facet[data-active]", "border-style: solid", "box-shadow: 0 3px 0 var(--gz-outline)");
  assert.deepEqual([DT.facetGap, DT.facetHeight, DT.facetPadX, DT.facetGlyph, DT.facetHoverLift, DT.facetActiveDrop], [6, 40, 12, 16, 1, 3]);
  // The chips: 20px of line, 6px of padding, cut 6px; the values behind a 2px rule, 6px in.
  plastic.declares(".gz-dt__chip", "padding: 0 6px", "border-radius: 6px", "line-height: 20px");
  plastic.declares(".gz-dt__facet-values", "gap: 4px", "padding-left: 6px", "border-left: 2px solid var(--gz-surface-sunken)");
  assert.deepEqual([DT.chipPadX, DT.chipRadius, DT.chipLine, DT.facetValuesGap, DT.facetValuesPad, DT.facetValuesBorder], [6, 6, 20, 4, 6, 2]);
  // The facet board: 260px wide, its find field 38px, its list at most 260px of 40px options.
  plastic.declares(".gz-dt__pop", "width: 260px");
  plastic.declares(".gz-dt__pop-search", "min-height: 38px");
  plastic.declares(".gz-dt__pop-list", "max-height: 260px");
  plastic.declares(".gz-dt__pop-item", "min-height: 40px", "padding: 0 var(--gz-space-2)");
  assert.deepEqual([DT.popWidth, DT.popSearchHeight, DT.popListHeight, DT.popItemHeight], [260, 38, 260, 40]);
  // The selection bar: 48px tall, its 2px rule under it; the pager's select 78px wide, 38px tall.
  plastic.declares(".gz-dt__select-bar", "min-height: 48px", "border-bottom: 2px solid var(--gz-outline)");
  plastic.declares(".gz-dt__size-trigger.gz-select", "width: 78px", "min-height: 38px");
  assert.deepEqual([DT.selectBarHeight, DT.sizeTriggerWidth, DT.sizeTriggerHeight], [48, 78, 38]);
  // The state box: 160px of min-height, its error glyph 24px.
  plastic.declares(".gz-dt__state", "min-height: 160px");
  plastic.declares(".gz-dt__state--error > svg", "width: 24px");
  assert.deepEqual([DT.stateMinHeight, DT.errorGlyph], [160, 24]);
  // The selection column the 2D one adds, its checkbox 24px; the loading bars are 8 rows at most.
  assert.ok(twoDee.includes("id: \"select\",\n      size: 52,"), "the 2D selection column is 52px wide");
  plastic.declares(".gz-table--data .gz-checkbox", "width: 24px", "height: 24px");
  assert.deepEqual([DT.selectColumn, TABLE.checkbox, DT.loadingSelect, DT.loadingRows, DT.iconButton], [52, 24, 22, 8, 44]);
  assert.equal(plastic.declaration(".gz-button--icon.gz-button--sm", "width"), "var(--gz-size-touch)");
  // The body of the 2D one is 560px tall by default, its pages [10, 20, 50].
  assert.ok(twoDee.includes("maxHeight = 560"), "the 2D body is 560px tall by default");
  assert.ok(twoDee.includes("pageSizes = [10, 20, 50]"), "the 2D pages are 10, 20 and 50");
  assert.deepEqual([DT.bodyHeight, DT.pageSizes], [560, [10, 20, 50]]);
});

test("the words the pieces paint themselves with are the rule's own, in plastic and under Liquid Glass", () => {
  assert.equal(DT_PAINT.selectBar, plastic.declaration(".gz-dt__select-bar", "background"));
  assert.equal(DT_PAINT.selectBarRule, plastic.declaration(".gz-dt__select-bar", "border-bottom").replace("2px solid ", ""));
  assert.equal(DT_PAINT.facetFace, plastic.declaration(".gz-dt__facet", "background"));
  plastic.declares(".gz-dt__facet", "border: var(--gz-border-thin) dashed var(--gz-outline-soft)");
  assert.equal(DT_PAINT.facetBorder, "var(--gz-outline-soft)");
  assert.equal(DT_PAINT.facetBorderHover, plastic.declaration(".gz-dt__facet:hover", "border-color"));
  assert.equal(DT_PAINT.facetBorderActive, plastic.declaration(".gz-dt__facet[data-active]", "border-color"));
  assert.equal(DT_PAINT.facetDrop, plastic.declaration(".gz-dt__facet[data-active]", "box-shadow"));
  assert.equal(DT_PAINT.facetValuesRule, plastic.declaration(".gz-dt__facet-values", "border-left").replace("2px solid ", ""));
  assert.equal(DT_PAINT.chip, plastic.declaration(".gz-dt__chip", "background"));
  assert.equal(DT_PAINT.popItemHover, plastic.declaration(".gz-dt__pop-item:hover", "background"));
  assert.equal(DT_PAINT.popFootRule, plastic.declaration(".gz-dt__pop-foot", "border-top").replace("2px solid ", ""));
  plastic.declares(".gz-dt__state", "border: var(--gz-border-thin) dashed var(--gz-outline-soft)");
  assert.equal(DT_PAINT.stateBorder, "var(--gz-outline-soft)");
  assert.equal(DT_PAINT.stateBorderError, plastic.declaration(".gz-dt__state--error", "border-color"));
  // Under Liquid Glass the selection bar keeps the reward on nothing (glass.css: .gz-dt__select-bar).
  glass.declares(".gz-dt__select-bar", "background: color-mix(in srgb, var(--gz-reward) 24%, transparent)");
  assert.equal(DT_GLASS_PAINT.selectBar, glass.declaration(".gz-dt__select-bar", "background"));
  // The ghost actions' tints are .gz-button--ghost's own, hovered and held.
  assert.equal(cssPx("45%", theme), null, "the ghost tint is a colour-mix, held in the words the painter reads");
  plastic.declares(".gz-button--ghost:hover:not(:disabled)", "background: color-mix(in srgb, var(--gz-secondary) 45%, transparent)");
  plastic.declares(".gz-button--ghost:active:not(:disabled)", "background: color-mix(in srgb, var(--gz-secondary) 75%, transparent)");
});

test("the selection bar rises in on the rule's own gz-rise", () => {
  assert.equal(DT_ANIMATION.selectBar, plastic.declaration(".gz-dt__select-bar", "animation"));
  const pose = kitPlays(DT_ANIMATION.selectBar);
  assert.equal(pose.unsupported, undefined, `gz-rise carried whole: ${pose.unsupported}`);
});

test("what the search and the facets leave on the rows", () => {
  // The search keeps the rows whose words hold the query whole, case-insensitively (includesString).
  assert.equal(rowMatchesQuery("", ["Plot 1"]), true);
  assert.equal(rowMatchesQuery("plot", ["Plot 1", "Rice"]), true);
  assert.equal(rowMatchesQuery("rice", ["Plot 1", "Rice"]), true);
  assert.equal(rowMatchesQuery("corn", ["Plot 1", "Rice"]), false);
  assert.equal(rowMatchesQuery("  ot 1 ", ["Plot 1"]), true, "the query is trimmed");
  // A facet with nothing chosen keeps everything; with values, the rows that hold one.
  assert.equal(facetKeeps([], "Ripe"), true);
  assert.equal(facetKeeps(["Ripe"], "Ripe"), true);
  assert.equal(facetKeeps(["Ripe"], "Growing"), false);
  // The pipeline, over plain rows: the search, then every facet.
  const rows = [
    { name: "North plot 1", status: "Ripe", yield: 120 },
    { name: "East plot 2", status: "Growing", yield: 260 },
    { name: "Pond plot 3", status: "Ripe", yield: 640 },
    { name: "Bamboo plot 4", status: "Wilted", yield: 90 },
  ];
  const read = (row, column) => (column === 0 ? row.name : column === 1 ? row.status : String(row.yield));
  const cells = (row) => [row.name, row.status, String(row.yield)];
  assert.deepEqual(filterRows(rows, "plot 3", [], read, cells), [rows[2]]);
  assert.deepEqual(filterRows(rows, "", [{ column: 1, chosen: ["Ripe"] }], read, cells), [rows[0], rows[2]]);
  assert.deepEqual(filterRows(rows, "", [{ column: 1, chosen: ["Ripe"] }, { column: 2, chosen: ["120"] }], read, cells), [rows[0]]);
  assert.deepEqual(filterRows(rows, "north", [{ column: 1, chosen: ["Growing"] }], read, cells), [], "the search and the facets both keep");
  // The options of a facet: the column's values with their counts, by the collator — counted over what the other facets leave.
  assert.deepEqual(facetOptions([rows[0], rows[1], rows[2]], (row) => row.status), [
    { value: "Growing", count: 1 },
    { value: "Ripe", count: 2 },
  ]);
  assert.deepEqual(facetCounts(rows, "", [{ column: 1, chosen: ["Ripe"] }], 1, read, cells), [{ value: "Growing", count: 1 }, { value: "Ripe", count: 2 }, { value: "Wilted", count: 1 }], "the status facet's own counts do not see its own filter");
  assert.deepEqual(facetCounts(rows, "north", [], 1, read, cells).map((option) => option.value), ["Ripe"], "they see the search");
  // The chips of a facet button: up to two values, then "N selected".
  assert.deepEqual(facetChips([]), []);
  assert.deepEqual(facetChips(["Ripe"]), ["Ripe"]);
  assert.deepEqual(facetChips(["Ripe", "Growing"]), ["Ripe", "Growing"]);
  assert.deepEqual(facetChips(["Ripe", "Growing", "Wilted"]), ["3 selected"]);
  // Choosing and clearing one value.
  assert.deepEqual(toggleValue([], "Ripe", true), ["Ripe"]);
  assert.deepEqual(toggleValue(["Ripe", "Growing"], "Ripe", false), ["Growing"]);
  assert.deepEqual(toggleValue(["Ripe"], "Ripe", true), ["Ripe"], "the checkbox says the state it turns to: chosen stays chosen");
  assert.deepEqual(toggleValue(["Ripe", "Growing"], "Wilted", true), ["Ripe", "Growing", "Wilted"]);
});

test("the pages count, cut and hold, and the pager says the range", () => {
  assert.equal(pageCountOf(0, 10), 1);
  assert.equal(pageCountOf(1, 10), 1);
  assert.equal(pageCountOf(11, 10), 2);
  assert.equal(pageCountOf(32, 10), 4);
  assert.deepEqual(pageSlice([1, 2, 3, 4, 5], 1, 2), [3, 4]);
  assert.deepEqual(pageSlice([1, 2], 5, 10), [], "a page past the end is empty");
  assert.deepEqual([clampPage(-3, 4), clampPage(2, 4), clampPage(9, 4)], [0, 2, 3], "the page is held inside the count");
  assert.deepEqual(pagerRange(0, 10, 32), { from: 1, to: 10 });
  assert.deepEqual(pagerRange(3, 10, 32), { from: 31, to: 32 });
  assert.deepEqual(pagerRange(0, 10, 0), { from: 0, to: 0 }, "an empty table says nothing");
});

test("the bulk selection: the page's rows all, one at a time, and the rows the bar acts on", () => {
  // The select-all checkbox of the head: on where every row of the page is chosen, off on an empty page.
  assert.equal(allSelected(["a", "b"], ["a", "b"]), true);
  assert.equal(allSelected(["a"], ["a", "b"]), false);
  assert.equal(allSelected([], ["a", "b"]), false);
  assert.equal(allSelected(["a"], []), false, "an empty page is never all on");
  // Choosing the page adds it to the selection without a row twice; clearing the page leaves the rest.
  assert.deepEqual(togglePage([], ["a", "b"], true), ["a", "b"]);
  assert.deepEqual(togglePage(["b", "z"], ["a", "b"], true), ["b", "z", "a"], "a row already chosen keeps its place, the page's new ones join at the end");
  assert.deepEqual(togglePage(["a", "z"], ["a", "b"], false), ["z"]);
  // The bar acts on the rows the selection names, in the order they were chosen.
  const byId = new Map([
    ["a", "Row A"],
    ["b", "Row B"],
  ]);
  assert.deepEqual(chosenRows(byId, ["b", "a"]), ["Row B", "Row A"]);
  assert.deepEqual(chosenRows(byId, ["a", "gone"]), ["Row A"], "an id the table no longer holds falls away");
  assert.deepEqual(chosenRows(byId, []), []);
});

test("the faces the pieces paint themselves with", () => {
  // The facet button: the surface face, then its border — dashed at rest, solid hovered and chosen.
  const facet = recorder();
  paintFacetFace(facet.ctx, 4, 120, 40, 12, { face: DT_PAINT.facetFace, border: DT_PAINT.facetBorder, dashed: true }, theme);
  const faceFill = facet.calls.find((call) => call.kind === "fillPath");
  assert.equal(faceFill.style, "#fbf4e2", "the surface face of the rule, over the whole button");
  const stroke = facet.calls.find((call) => call.kind === "stroke");
  assert.equal(stroke.style, "#8a5b3c", "the dashed rest border in --gz-outline-soft");
  assert.deepEqual(facet.calls.find((call) => call.kind === "dash").dash, [2 * 4 * 1.8, 2 * 4 * 1.2], "the dashes follow the border's width");
  const solid = recorder();
  paintFacetFace(solid.ctx, 4, 120, 40, 12, { face: DT_PAINT.facetFace, border: DT_PAINT.facetBorderActive, dashed: false }, theme);
  assert.deepEqual(solid.calls.find((call) => call.kind === "dash").dash, [], "a chosen facet's border is solid");
  // The selection bar: the reward tint over the face, the outline rule along its foot.
  const bar = recorder();
  paintSelectBar(bar.ctx, 4, 300, 48, DT_PAINT.selectBar, DT_PAINT.selectBarRule, theme);
  assert.deepEqual(
    bar.calls.map((call) => [call.style, call.y, call.h]),
    [
      ["#f4ddb0", 0, 192],
      ["#5a3a28", 184, 8],
    ],
    JSON.stringify(bar.calls),
  );
  // The state box: the dashed border of the rule, or --gz-danger for the error.
  const state = recorder();
  paintStateBox(state.ctx, 4, 300, 160, 12, DT_PAINT.stateBorder, theme);
  assert.equal(state.calls.find((call) => call.kind === "stroke").style, "#8a5b3c");
  const error = recorder();
  paintStateBox(error.ctx, 4, 300, 160, 12, DT_PAINT.stateBorderError, theme);
  assert.equal(error.calls.find((call) => call.kind === "stroke").style, "#9e3a2c");
});

test("the 3D data table is the kit's parts, on plain columns and rows", () => {
  // The 2D component this mirrors.
  assert.ok(twoDee.includes("@tanstack/react-table"), "the 2D one stands on TanStack Table");
  assert.ok(twoDee.includes('data-dir={dir || "none"}'), "the 2D sort button holds its direction in data-dir");
  // The Spatial one imports no package beyond react, three, fiber and the foundation.
  assert.ok(!spatial.includes("tanstack"), "the Spatial data table imports no TanStack Table");
  const imports = [...spatial.matchAll(/from "([^"]+)"/g)].map(([, specifier]) => specifier);
  assert.deepEqual(
    imports.filter((specifier) => specifier.startsWith("@") || specifier === "react" || specifier === "three"),
    ["react", "three", "@react-three/fiber"],
    "nothing beyond react, three, fiber and the foundation",
  );
  // The kit's own parts play the 2D roles.
  assert.ok(spatial.includes("<SpatialInput"), "the search is the kit's field");
  assert.ok(spatial.includes("<SpatialPopover"), "the facets open the kit's board");
  assert.ok(spatial.includes("<SpatialCheckbox"), "the facets and the rows check with the kit's checkbox");
  assert.ok(spatial.includes("<SpatialDropdownMenu"), "Columns is the kit's menu");
  assert.ok(spatial.includes("<SpatialMenuCheckboxItem"), "a column hides by a checkbox row of the menu");
  assert.ok(spatial.includes("<SpatialSelect"), "Rows per page is the kit's select");
  assert.ok(spatial.includes("<SpatialSkeleton"), "loading draws the kit's bars");
  assert.ok(spatial.includes("<SpatialTooltip"), "every icon action is named by its tooltip");
  assert.ok(spatial.includes("<SpatialTableSortButton"), "the heads sort by the table package's sort button");
  assert.ok(spatial.includes("paintTableRow("), "the rows wear the table package's face");
  assert.ok(spatial.includes("SpatialTooltip content=\"First page\""), "the pager's steps are the 2D IconActions");
  // The rows are a SpatialList in the board's own window, from the first row.
  assert.ok(spatial.includes("<SpatialList"), "the rows are a SpatialList");
  assert.ok(spatial.includes("<SpatialScroller"), "the body is a window");
  assert.ok(spatial.includes("itemSize={TABLE.dataCellHeight}"), "every row stands the data variant's 52px");
  // The selection bar rises on the rule's own animation, the counts come from the state module.
  assert.ok(spatial.includes("useKitAnimation(DT_ANIMATION.selectBar)"), "the bar rises on gz-rise");
  assert.ok(spatial.includes("facetCounts("), "the facet's counts are the state module's");
  // facetCounts reads and excepts a COLUMN index: the facet's own position in `facets` listed the first column's values (the ids).
  assert.ok(spatial.includes("countsOf(at(facet.column))") && !spatial.includes("countsOf(index)"), "a facet's options are the counts of its column, not of its place in the facets list");
  // SpatialList hands each row its box: a row that drops it stands at the list's top with every other row.
  assert.ok(spatial.includes("(option, _index, box) => <FacetOptionRow box={box}") && spatial.includes("frame.place({ x: box.x, y: box.y, width, height: DT.popItemHeight })"), "a facet option stands where the list puts it");
  assert.ok(spatial.includes("filterRows("), "the search and the facets keep by the state module's arithmetic");
  assert.ok(spatial.includes("pagerRange("), "the pager's range is the state module's");
  assert.ok(spatial.includes("allSelected(selection, rowIds)") && spatial.includes("togglePage(prev, rowIds, on)"), "the bulk selection runs by the state module's arithmetic");
  assert.ok(spatial.includes('useSpatialGroup(dtId, label, "grid")'), "the table reads as one set");
  assert.ok(spatial.includes("spatial?.announce(errorText)"), "the error is a live message on the mirror, as role=alert is");
  assert.ok(spatial.includes('role: "button"'), "a row that opens is a control");
  assert.ok(spatial.includes("rowLabel(shownColumns.map"), "the row is named by its cells");
});

test("the facet board, the Columns menu, and the loading and error states are the 2D one's own", () => {
  // The 2D facet board: PopoverContent align="start", the find field over six options, "No match.", the clear of a choice.
  assert.ok(twoDee.includes('<PopoverContent align="start" className="gz-dt__pop">'), "the 2D board leans on its trigger's left edge");
  assert.ok(spatial.includes('align="start"'), "the 3D board leans there too");
  assert.ok(spatial.includes("options.length > 6"), "the find field stands only over six options, as data-table.tsx puts it");
  assert.ok(spatial.includes("No match."), "an empty board says No match., as the 2D one does");
  assert.ok(spatial.includes('words="Clear filter"'), "a choice brings the clear at its foot (.gz-dt__pop-foot)");
  // The facet options default to the column's own values, counted (data-table.tsx: [...counts.keys()]).
  assert.ok(twoDee.includes("[...counts.keys()].map"), "the 2D options come from the faceted counts");
  assert.ok(spatial.includes("facet.options ?? countsOf(at(facet.column)).map"), "the 3D options fall back to the column's own");
  // A facet option is a label round its checkbox (data-table.tsx: <label className="gz-dt__pop-item">): a pointer
  // resting anywhere on the row wears the rule's tint on the row's own corners, and a press anywhere on it toggles
  // the checkbox. The row is no control of its own: the checkbox is the row's one.
  assert.ok(twoDee.includes('<label key={o.value} className="gz-dt__pop-item">'), "the 2D option is a label round its checkbox");
  plastic.declares(".gz-dt__pop-item", "border-radius: var(--gz-radius-sm)");
  assert.equal(DT_PAINT.popItemHover, plastic.declaration(".gz-dt__pop-item:hover", "background"));
  const row = code(spatial).slice(code(spatial).indexOf("function FacetOptionRow("), code(spatial).indexOf("function footRule("));
  assert.ok(row.includes("paintPopItemHover(ctx, k, width, DT.popItemHeight, tokens.radius.sm, DT_PAINT.popItemHover, read)"), "the row is painted in .gz-dt__pop-item:hover's tint, on --gz-radius-sm corners");
  assert.ok(row.includes("paint={hovered ? tint : undefined}"), "only while a pointer rests on it");
  assert.ok(row.includes("onToggle(option, !on);"), "a press on the row toggles its checkbox, as pressing a label does");
  assert.ok(!row.includes("useSpatialControl("), "and the row is no control of its own");
  const hovered = recorder();
  paintPopItemHover(hovered.ctx, 2, 260, 40, tokens.radius.sm, DT_PAINT.popItemHover, theme);
  assert.deepEqual(hovered.calls.at(-1), { kind: "fillPath", style: cssColorString(cssColor(DT_PAINT.popItemHover, theme)) }, "in the rule's own colour, read whole");
  // The Columns menu: a label, a separator, a checkbox row per hideable column.
  assert.ok(twoDee.includes("<DropdownMenuLabel>Columns</DropdownMenuLabel>"), "the 2D menu names itself");
  assert.ok(spatial.includes('<SpatialMenuLabel label="Columns" />') && spatial.includes("<SpatialMenuSeparator />"), "the 3D menu does too");
  assert.ok(twoDee.includes(".getCanHide()"), "the 2D menu lists the columns that can hide");
  assert.ok(spatial.includes("column.hideable !== false"), "the 3D one lists them by hideable");
  assert.ok(spatial.includes("!hidden.includes(column.id)"), "a row is checked while its column is visible");
  // Loading: bars at the real cell sizes, no row taking the keyboard (the 2D rows are aria-hidden).
  assert.ok(twoDee.includes("Math.min(pagination.pageSize, 8)"), "the 2D loading draws 8 rows at most");
  assert.ok(spatial.includes("Math.min(pageSize, DT.loadingRows)"), "the 3D one does too");
  assert.ok(spatial.includes("column.skeleton ??"), "a bar takes its column's own width first");
  const skeletonRow = spatial.slice(spatial.indexOf("function SkeletonRow"), spatial.indexOf("/** What an empty or error state stands in"));
  assert.ok(!skeletonRow.includes("useSpatialControl"), "a loading row takes no place on the mirror, as aria-hidden does");
  // The error state: the rule's dashed box in --gz-danger, the 24px close glyph, the Retry beside the words.
  assert.ok(spatial.includes("DT_PAINT.stateBorderError"), "the error box wears --gz-danger");
  assert.ok(spatial.includes('glyph="close"'), "the error carries the kit's close glyph");
  assert.ok(spatial.includes('label: "Retry", glyph: "refresh"'), "the Retry is the 2D IconAction's own name and glyph");
  assert.ok(spatial.includes('label: "Reset filters", glyph: "refresh"'), "an empty, filtered board offers Reset filters");
});

test("the toolbar, the board and the pager stand on the lines .gz-dt lays them out on", () => {
  // .gz-dt: three rows of a grid, --gz-space-3 apart.
  assert.equal(cssPx(plastic.declaration(".gz-dt", "gap"), theme), tokens.space["3"]);
  // What a rule adds to a token: the px it writes after it, as calc(var(--gz-depth-lift-sm) + 4px) does.
  const extra = (selector, property) => Number(plastic.declaration(selector, property).match(/\+ (\d+)px\)/)[1]);
  const px = (selector, property) => cssPx(plastic.declaration(selector, property), theme);
  // The toolbar is one flex line with its pieces centred (.gz-dt__toolbar: align-items: center). The icon action
  // is the kit's touch square with the rule's 4px under it; the search field and the facet are 40px.
  plastic.declares(".gz-dt__toolbar", "display: flex", "align-items: center");
  plastic.declares(".gz-dt__search .gz-input", "min-height: 40px");
  plastic.declares(".gz-dt__facet", "min-height: 40px");
  assert.equal(DT.actionMargin, px(".gz-dt__action.gz-button", "margin-bottom"));
  assert.equal(DT.iconButton, px(".gz-button--icon.gz-button--sm", "width"));
  // The pager is the same line (.gz-dt__pager: align-items: center): its steps the touch squares, its size trigger
  // 38px with the same 4px under it.
  plastic.declares(".gz-dt__pager", "display: flex", "align-items: center");
  plastic.declares(".gz-dt__size-trigger.gz-select", "min-height: 38px");
  const underSize = px(".gz-dt__size-trigger.gz-select", "margin-bottom");
  assert.equal(underSize, DT.actionMargin);
  const border = tokens.border.thick;
  const lines = dataTableLines(tokens, { border, headHeight: TABLE.headHeight, bodyHeight: 260 });
  // Lines of 48px: the touch square with its 4px; the 40px pieces 4px under the top, the 38px trigger 3px.
  assert.deepEqual([lines.toolbar.height, lines.pager.height], [tokens.size.touch + DT.actionMargin, tokens.size.touch + DT.actionMargin]);
  assert.deepEqual([lines.toolbar.height, lines.pager.height], [48, 48]);
  assert.equal(lines.toolbar.top(DT.searchFieldHeight), 4);
  assert.equal(lines.toolbar.top(DT.facetHeight), 4);
  assert.equal(lines.pager.top(DT.sizeTriggerHeight, underSize), 3);
  // A small button keeps its drop and 3px more under it (.gz-button--sm: margin-bottom calc(var(--gz-depth-lift-sm) + 3px)).
  assert.equal(DT.smallButtonMargin, extra(".gz-button--sm", "margin-bottom"));
  assert.equal(lines.smallButtonMargin, tokens.depth.liftSm + DT.smallButtonMargin);
  // The board keeps its drop and 4px more under it, on top of the gap (.gz-dt__board: margin-bottom calc(var(--gz-depth-lift-sm) + 4px)).
  assert.equal(DT.boardMargin, extra(".gz-dt__board", "margin-bottom"));
  assert.equal(lines.boardMargin, tokens.depth.liftSm + DT.boardMargin);
  assert.equal(lines.boardMargin, 9);
  assert.equal(glass.declaration(".gz-dt__board", "margin-bottom"), null, "Liquid Glass leaves the board where it stands");
  // Where everything stands: the board a gap under the toolbar; the pager a gap and the board's own margin under
  // the board, never under the board; the table as tall as the pager's line.
  const board = 2 * border + TABLE.headHeight + 260;
  assert.deepEqual([lines.boardTop, lines.board, lines.pagerTop, lines.height], [48 + tokens.space["3"], board, 48 + tokens.space["3"] + board + 9 + tokens.space["3"], 48 + tokens.space["3"] + board + 9 + tokens.space["3"] + 48]);
  assert.deepEqual([lines.boardTop, lines.board, lines.pagerTop, lines.height], [60, 310, 391, 439]);
  // The selection bar stands in the board, over the heads (.gz-table--data .gz-table__head is sticky under it): 48px more.
  assert.equal(DT.selectBarHeight, px(".gz-dt__select-bar", "min-height"));
  const withBar = dataTableLines(tokens, { border, selectBar: DT.selectBarHeight, headHeight: TABLE.headHeight, bodyHeight: 260 });
  assert.deepEqual([withBar.board, withBar.pagerTop, withBar.height], [358, 439, 487]);
  // The lines are the demo's: its board is as tall as the rule makes the whole table, pager and all.
  assert.ok(
    demo.includes(
      "const LINES = dataTableLines(SPATIAL_TOKEN_DEFAULTS, { border: SPATIAL_TOKEN_DEFAULTS.border.thick, selectBar: DT.selectBarHeight, headHeight: TABLE.headHeight, bodyHeight: 260 });",
    ),
    "the demo measures its table with the rule's lines",
  );
  assert.ok(demo.includes("export const BOARD = { width: 720, height: LINES.height };"), "and its stage is fitted to all of it");
});

test("the pieces of the table stand on the board's own face, and each in its own column", () => {
  // The bug this holds: the body's window and the heads were placed by the board's face but counted from the
  // table's top, 56px below where they stood, and the pager's controls were hidden under the board.
  assert.ok(spatial.includes("const lines = dataTableLines(tokens, { border, selectBar: selectBarHeight, headHeight: TABLE.headHeight, bodyHeight });"), "the table is laid out by the rule's lines");
  assert.ok(spatial.includes("const boardBox: SpatialBox = { x: 0, y: lines.boardTop, width, height: boardHeight };"), "the board is placed once, on the table");
  assert.ok(spatial.includes("const windowBox: SpatialBox = { x: border, y: bodyY, width: innerWidth, height: bodyHeight };"), "the body's window is counted from the board's top edge, inside its border");
  assert.ok(spatial.includes("box: { x, y: contentY, width, height: TABLE.headHeight }"), "and so is every head");
  assert.ok(spatial.includes("const pagerY = lines.pagerTop;"), "the pager stands under the board's own margin");
  // The other bug this holds: the last column of a table without a selection column was asked for one place past
  // the columns there are, and stood at NaN. The window, measuring it, scrolled NaN, and remounted every row
  // each frame. A cell's column is its own with the selection column first and without it, and a column that is
  // not there is a number still.
  assert.ok(spatial.includes("const columnAt = selectCol > 0 ? 1 : 0;"), "the columns stand one place on while the selection column is first");
  assert.ok(spatial.includes("const columnBox = (index: number) => tableColumnBox(starts, widths, index + columnAt, cellPad);"), "every cell takes its own column's box");
  const starts = columnStarts([120, 180, 220]);
  const widths = [120, 180, 220];
  assert.deepEqual(starts, [0, 120, 300], "every column has a start, and no more than the columns there are");
  assert.deepEqual(tableColumnBox(starts, widths, 2, tokens.space["3"]), { x: 300, width: 220, start: 312, end: 508 }, "a column's box is its start and its width, a padding in");
  const missing = tableColumnBox(starts, widths, 3, tokens.space["3"]);
  assert.ok(Object.values(missing).every(Number.isFinite), "a column that is not there stands at 0, never at NaN");
  assert.deepEqual([missing.x, missing.width], [0, 0]);
});
