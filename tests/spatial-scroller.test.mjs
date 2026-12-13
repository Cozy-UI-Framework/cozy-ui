// The window that scrolls in Goozz Spatial (SpatialScroller) and the list that mounts only the rows it shows
// (SpatialList): how far the content moves, what a wheel, a drag and the thumb of the scrollbar do to it, which
// rows a window shows and where the keyboard goes, and the numbers of the 2D rules they mirror, held against
// components.css. Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  beginScrollDrag,
  clampScroll,
  dragScroll,
  scrollbarOf,
  scrollAtThumb,
  scrollMoves,
  scrollRange,
  scrollToShow,
  thumbAt,
  wheelScroll,
  SCROLL_WHEEL_LINE_PX,
  SPATIAL_MEASURE_STEP,
  SPATIAL_SCROLLBAR_PX,
  SPATIAL_SCROLL_SLOP,
} from "../src/spatial/scroll-state.ts";
import { layoutList, listLength, listRowAt, listRowPlace, listRows, listStep, uniformList, SPATIAL_LIST_OVERSCAN } from "../src/spatial/list-state.ts";
import { LAYER_RULE } from "../src/spatial/layer-rule.ts";
import { layerMarkOf, layersFirst } from "../src/spatial/layer-order.ts";
import { resolveSpatialShade } from "../src/spatial/material.ts";
import { SPATIAL_DEFAULT_PALETTE, SPATIAL_TOKEN_DEFAULTS as tokens } from "../src/spatial/tokens.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const css = source("../src/styles/components.css");
const palette = SPATIAL_DEFAULT_PALETTE;

/** The body of the rule whose selector starts a line of the stylesheet, exactly as written. */
function rule(text, selector) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const at = text.search(new RegExp(`\\n\\s+${escaped} \\{`));
  assert.ok(at >= 0, `${selector} { is not a rule of the stylesheet`);
  return text.slice(text.indexOf("{", at) + 1, text.indexOf("}", at));
}

/** What a rule declares, checked one declaration at a time. */
function declares(text, selector, ...declarations) {
  const body = rule(text, selector);
  for (const declaration of declarations) assert.ok(body.includes(declaration), `${selector} no longer says "${declaration}". It says:${body}`);
}

/* ------------------------------------------------------------------ how far the content moves */

test("how far a window can scroll is the part of the content that does not fit, and the scroll never leaves that", () => {
  assert.equal(scrollRange(136, 403), 267);
  assert.equal(scrollRange(136, 136), 0, "content that fits does not move");
  assert.equal(scrollRange(136, 100), 0);
  assert.equal(clampScroll(-5, 136, 403), 0);
  assert.equal(clampScroll(120, 136, 403), 120);
  assert.equal(clampScroll(300, 136, 403), 267);
  assert.equal(clampScroll(10, 136, 100), 0, "nothing to show less than the window: no scroll at all");
});

test("a wheel adds its delta in design px, a line of it by the kit's own line, and stops at the end", () => {
  // Pixels (deltaMode 0): the delta as it is.
  assert.equal(wheelScroll(0, 100, 0, 136, 403), 100);
  assert.equal(wheelScroll(100, -40, 0, 136, 403), 60);
  // Lines (deltaMode 1): the 16px the kit's skill tree reads a line by.
  assert.equal(wheelScroll(200, 3, 1, 136, 403), 200 + 3 * SCROLL_WHEEL_LINE_PX);
  assert.equal(wheelScroll(48, -3, 1, 136, 403), 0);
  // At an end there is nothing more to take: the wheel is the page's again.
  assert.equal(wheelScroll(250, 100, 0, 136, 403), 267);
  assert.equal(wheelScroll(267, 100, 0, 136, 403), 267);
  assert.equal(wheelScroll(0, 100, 0, 136, 100), 0, "content that fits takes nothing of a wheel");
});

test("a press on the window is a press until the pointer has moved along the axis, and then it is a drag that moves the content with it", () => {
  const drag = beginScrollDrag(1, 40, 100, 30);
  assert.deepEqual(drag, { pointerId: 1, from: 40, origin: 100, originAcross: 30, phase: "press" });
  const slop = 8;
  // Under the slop nothing happens: it is still a press on what it went down on.
  assert.deepEqual(dragScroll(drag, 95, 30, 136, 403, slop), { drag, scroll: 40, began: false });
  assert.deepEqual(dragScroll(drag, 107, 30, 136, 403, slop), { drag, scroll: 40, began: false });
  // Further across the axis than along it, it is doing something else (a slider's thumb, a row dragged sideways): let go.
  assert.deepEqual(dragScroll(drag, 102, 45, 136, 403, slop), { drag, scroll: 40, began: false }, "a pointer that has not gone the slop along the axis is a press still, wherever it went across");
  const held = dragScroll(drag, 109, 45, 136, 403, slop);
  assert.deepEqual([held.drag.phase, held.scroll, held.began], ["held", 40, false]);
  assert.deepEqual(dragScroll(held.drag, 50, 30, 136, 403, slop), { drag: held.drag, scroll: 40, began: false }, "what was let go stays let go");
  // Along the axis, past the slop: the drag begins, and the content moves with the pointer as a finger moves it.
  const began = dragScroll(drag, 80, 30, 136, 403, slop);
  assert.deepEqual([began.drag.phase, began.scroll, began.began], ["drag", 60, true]);
  assert.deepEqual(dragScroll(began.drag, 70, 30, 136, 403, slop), { drag: began.drag, scroll: 70, began: false });
  assert.equal(dragScroll(began.drag, 140, 30, 136, 403, slop).scroll, 0, "the content does not go past its start");
  assert.equal(dragScroll(began.drag, -500, 30, 136, 403, slop).scroll, 267, "nor past its end");
});

/* ------------------------------------------------------------------ the scrollbar */

test("the thumb of a scrollbar is as long a share of its track as the window is of the content, and never shorter than the least", () => {
  assert.equal(scrollbarOf(136, 136, 126, 10), null, "nothing to scroll: no thumb");
  assert.equal(scrollbarOf(136, 100, 126, 10), null);
  assert.equal(scrollbarOf(136, 200, 0, 10), null, "no track: no thumb");
  // 136 of 403 on a 126px track.
  assert.deepEqual(scrollbarOf(136, 403, 126, 10), { length: (136 / 403) * 126, travel: 126 - (136 / 403) * 126 });
  // A very long content on a short track: the thumb is the least there is, so that it can be taken.
  assert.deepEqual(scrollbarOf(224, 480000, 208, 10), { length: 10, travel: 198 });
  // A content hardly longer than the window: the thumb is nearly the whole track.
  assert.deepEqual(scrollbarOf(100, 110, 100, 10), { length: (100 / 110) * 100, travel: 100 - (100 / 110) * 100 });
  // A least as long as the track makes it the whole track.
  assert.deepEqual(scrollbarOf(100, 110, 100, 100), { length: 100, travel: 0 });
});

test("where the thumb stands is where the content is, and the scroll that puts it under a point is the same journey back", () => {
  const bar = scrollbarOf(136, 403, 126, 10);
  assert.equal(thumbAt(0, 136, 403, bar), 0);
  assert.equal(thumbAt(267, 136, 403, bar), bar.travel);
  assert.ok(Math.abs(thumbAt(133.5, 136, 403, bar) - bar.travel / 2) < 1e-9, "halfway through the content: halfway along the track");
  assert.equal(thumbAt(500, 136, 403, bar), bar.travel, "a scroll past the end reads as the end");
  for (const scroll of [0, 40, 133.5, 200, 267]) {
    assert.ok(Math.abs(scrollAtThumb(thumbAt(scroll, 136, 403, bar), 136, 403, bar) - scroll) < 1e-9);
  }
  assert.equal(scrollAtThumb(500, 136, 403, bar), 267);
  // A thumb as long as the whole track has nowhere to travel: the content fits.
  assert.equal(scrollAtThumb(30, 100, 110, scrollbarOf(100, 110, 100, 100)), 0);
});

test("what it takes to show a piece of the content: the least scroll at which the window has all of it", () => {
  // Already shown: nothing moves.
  assert.equal(scrollToShow(0, 136, 400, 20, 60), 0);
  assert.equal(scrollToShow(100, 136, 400, 110, 230), 100);
  // Above what the window shows: it comes up to the piece.
  assert.equal(scrollToShow(100, 136, 400, 20, 60), 20);
  // Below it: the window goes on to the end of the piece.
  assert.equal(scrollToShow(0, 136, 400, 110, 236), 100);
  assert.equal(scrollToShow(0, 136, 400, 100, 236), 100);
  // A piece as long as the window, or longer, is shown from its start.
  assert.equal(scrollToShow(0, 136, 400, 60, 260), 60);
  assert.equal(scrollToShow(0, 136, 400, 110, 260), 110);
  // Never past what the content allows.
  assert.equal(scrollToShow(0, 136, 140, 10, 140), 4);
});

/* ------------------------------------------------------------------ the list */

test("a list of rows all as long is laid out without a place of its own for each", () => {
  const list = uniformList(10, 40);
  assert.deepEqual([list.count, list.size, list.starts], [10, 40, null]);
  assert.equal(listLength(list), 400);
  assert.deepEqual(listRowPlace(list, 3), { start: 120, size: 40 });
  assert.deepEqual(listRowPlace(list, 9), { start: 360, size: 40 });
  assert.equal(listLength(uniformList(0, 40)), 0);
  assert.equal(listLength(uniformList(-3, 40)), 0);
});

test("rows of their own length are laid out from where each one starts", () => {
  const list = layoutList(4, (index) => [40, 60, 20, 40][index]);
  assert.deepEqual([...list.starts], [0, 40, 100, 120, 160]);
  assert.equal(listLength(list), 160);
  assert.deepEqual(listRowPlace(list, 2), { start: 100, size: 20 });
  assert.equal(listRowAt(list, 159), 3);
  // Rows that turn out all as long are laid out as a uniform list.
  assert.deepEqual([layoutList(3, () => 48).size, layoutList(3, () => 48).starts], [48, null]);
  // A row with no length to it, or not a number, takes none.
  assert.equal(listLength(layoutList(3, (index) => [10, NaN, -5][index])), 10);
  assert.deepEqual(listLength(uniformList(5, NaN)), 0);
});

test("the row at a point of the content is the one that starts at or before it", () => {
  const same = uniformList(10, 40);
  assert.deepEqual([0, 39, 40, 79, 399, 400, 1000, -5].map((offset) => listRowAt(same, offset)), [0, 0, 1, 1, 9, 9, 9, 0]);
  const own = layoutList(4, (index) => [40, 60, 20, 40][index]);
  assert.deepEqual([0, 39, 40, 99, 100, 119, 120, 159, 1000].map((offset) => listRowAt(own, offset)), [0, 0, 1, 1, 2, 2, 3, 3, 3]);
  assert.equal(listRowAt(uniformList(0, 40), 10), 0);
});

test("the rows a window shows are the ones in what it shows, with some to spare at each end, and the one the keyboard is going to", () => {
  const list = uniformList(10, 40);
  // From the start, a window that shows 136px shows rows 0 to 3.
  assert.deepEqual(listRows(list, 0, 136, 0), { first: 0, last: 4 });
  assert.deepEqual(listRows(list, 0, 136, 3), { first: 0, last: 7 });
  assert.deepEqual(listRows(list, 0, 136, SPATIAL_LIST_OVERSCAN), { first: 0, last: 4 + SPATIAL_LIST_OVERSCAN });
  // From 200 on: rows 5 to 8, since row 9 starts at 360.
  assert.deepEqual(listRows(list, 200, 136, 0), { first: 5, last: 9 });
  assert.deepEqual(listRows(list, 200, 136, 3), { first: 2, last: 10 });
  // At the end: no row past the last.
  assert.deepEqual(listRows(list, 267, 136, 3), { first: 3, last: 10 });
  // A scroll at exactly a row's start shows that row.
  assert.deepEqual(listRows(list, 80, 80, 0), { first: 2, last: 4 });
  // A row the keyboard is going to is there whatever the window shows.
  assert.deepEqual(listRows(list, 200, 136, 3, 0), { first: 0, last: 10 });
  assert.deepEqual(listRows(list, 200, 136, 0, 9), { first: 5, last: 10 });
  assert.deepEqual(listRows(list, 200, 136, 0, 6), { first: 5, last: 9 }, "a row the window shows already changes nothing");
  // A window that shows nothing shows no row, but for the one it has to keep.
  assert.deepEqual(listRows(list, 0, 0, 3), { first: 0, last: 0 });
  assert.deepEqual(listRows(list, 0, 0, 3, 4), { first: 4, last: 5 });
  assert.deepEqual(listRows(list, 0, 136, 3, 40), { first: 0, last: 7 }, "a row the list does not have is not kept");
  assert.deepEqual(listRows(uniformList(0, 40), 0, 136, 3, 0), { first: 0, last: 0 });
});

test("the keyboard steps through the rows: around the ends when it may, over the rows that cannot take the focus", () => {
  assert.deepEqual(
    [
      listStep(10, 3, 1, false),
      listStep(10, 3, -1, false),
      listStep(10, 0, -1, false),
      listStep(10, 9, 1, false),
      listStep(10, 9, 1, true),
      listStep(10, 0, -1, true),
      listStep(10, 3, "first", false),
      listStep(10, 3, "last", false),
    ],
    [4, 2, 0, 9, 0, 9, 0, 9],
  );
  // A row that cannot take the focus is passed over.
  const blocked = (row) => row === 9 || row === 4;
  assert.equal(listStep(10, 8, 1, false, blocked), 8, "nothing to go on to before the end: it stays");
  assert.equal(listStep(10, 8, 1, true, blocked), 0, "around the end there is");
  assert.equal(listStep(10, 3, 1, false, blocked), 5);
  assert.equal(listStep(10, 3, "last", false, blocked), 8);
  assert.equal(listStep(10, 3, "first", false, (row) => row !== 2), 2);
  assert.equal(listStep(3, 1, 1, true, () => true), 1, "when no other row can take it, it stays where it is");
  assert.equal(listStep(0, 5, 1, true), 0);
});

/* ------------------------------------------------------------------ the 2D rules */

test("the kinds of layer whose rule scrolls its content do scroll in 3D, in the room their rule pads around it", () => {
  // --gz-space-1 .. --gz-space-6
  assert.deepEqual([tokens.space["1"], tokens.space["2"], tokens.space["3"], tokens.space["4"], tokens.space["5"], tokens.space["6"]], [4, 8, 12, 16, 20, 24]);
  const pad = (top, right = top, bottom = top, left = right) => ({ top, right, bottom, left });

  // .gz-menu: padding var(--gz-space-1), overflow-y auto
  declares(css, ".gz-menu", "overflow-y: auto;", "padding: var(--gz-space-1);");
  assert.deepEqual([LAYER_RULE.menu.scrolls, LAYER_RULE.menu.padding], [true, pad(4)]);
  // .gz-dialog, .gz-sheet: padding var(--gz-space-6) var(--gz-space-5) var(--gz-space-5), overflow-y auto
  declares(css, ".gz-dialog", "overflow-y: auto;", "padding: var(--gz-space-6) var(--gz-space-5) var(--gz-space-5);");
  declares(css, ".gz-sheet", "overflow-y: auto;", "padding: var(--gz-space-6) var(--gz-space-5) var(--gz-space-5);");
  assert.deepEqual([LAYER_RULE.dialog.scrolls, LAYER_RULE.dialog.padding], [true, pad(24, 20, 20, 20)]);
  assert.deepEqual([LAYER_RULE.sheet.scrolls, LAYER_RULE.sheet.padding], [true, pad(24, 20, 20, 20)]);
  // .gz-popover, .gz-tooltip and .gz-toast show all of what they hold: their rule does not scroll.
  declares(css, ".gz-popover", "padding: var(--gz-space-4);");
  declares(css, ".gz-tooltip", "padding: var(--gz-space-2) var(--gz-space-3);");
  declares(css, ".gz-toast", "padding: var(--gz-space-3) var(--gz-space-4);");
  for (const kind of [".gz-popover", ".gz-tooltip", ".gz-toast"]) assert.ok(!rule(css, kind).includes("overflow"), `${kind} does not scroll in 2D`);
  assert.deepEqual([LAYER_RULE.popover.scrolls, LAYER_RULE.popover.padding], [false, pad(16)]);
  assert.deepEqual([LAYER_RULE.tooltip.scrolls, LAYER_RULE.tooltip.padding], [false, pad(8, 12, 8, 12)]);
  assert.deepEqual([LAYER_RULE.toast.scrolls, LAYER_RULE.toast.padding], [false, pad(12, 16, 12, 16)]);
});

test("the scrollbar is the kit's slider track stood on end, its thumb a run of the range, and a wheel's line is the kit's own", () => {
  declares(css, ".gz-slider__track", "height: 16px;", "border: var(--gz-border-thick) solid var(--gz-outline);", "border-radius: var(--gz-radius-full);", "background: var(--gz-surface-sunken);");
  assert.equal(SPATIAL_SCROLLBAR_PX, 16);
  // .gz-slider__range: linear-gradient(180deg, rgb(255 255 255 / 0.5) 0 25%, transparent 55%, rgb(0 0 0 / 0.15) 100%), var(--gz-reward)
  declares(css, ".gz-slider__range", "background: linear-gradient(180deg, rgb(255 255 255 / 0.5) 0 25%, transparent 55%, rgb(0 0 0 / 0.15) 100%), var(--gz-reward);");
  const range = resolveSpatialShade(palette, "range");
  assert.equal(range.angle, 180);
  assert.deepEqual(
    range.stops.map((stop) => stop.at),
    [0, 0.25, 0.55, 1],
  );
  // A wheel that counts in lines is read by the 16px of a line the kit's own skill tree reads it by.
  assert.ok(source("../src/components/ui/skill-tree.tsx").includes("e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY"));
  assert.equal(SCROLL_WHEEL_LINE_PX, 16);
});

test("a window can hide its scrollbar, as the rule of a tab list does, and a drag waits for a space of the kit", () => {
  declares(css, ".gz-tabs__list", "overflow-x: auto;", "scrollbar-width: none;");
  const scroller = source("../src/spatial/scroller.tsx");
  assert.ok(scroller.includes('scrollbar?: "auto" | "none"'), "a window draws its scrollbar by default and can be told never to");
  assert.equal(SPATIAL_SCROLL_SLOP, "2");
  assert.equal(tokens.space[SPATIAL_SCROLL_SLOP], 8);
});

test("what a window cuts out of its window is out of the reach of the pointer too, by the order of the layers", () => {
  // The scroller cuts a raycast by the same planes that keep a row from being drawn.
  const scroller = source("../src/spatial/scroller.tsx");
  assert.ok(scroller.includes("planes[p].distanceToPoint(hits[i].point) < -INSIDE"));
  assert.ok(scroller.includes("material.clipShadows = true"), "what is cut out of the window casts no shadow either");
  // And the layers still decide what the pointer reaches first.
  const node = (name, parent, mark = null) => ({ name, parent, userData: mark ? { spatialLayer: mark } : {} });
  const layer = { order: 200, solid: true };
  const scene = { order: 100, solid: false };
  const board = node("menu", null, layer);
  const row = node("row", node("list", board));
  const behind = node("button-behind", null, scene);
  assert.deepEqual([layerMarkOf(row), layerMarkOf(behind)], [layer, scene]);
  assert.deepEqual(layersFirst([{ object: behind }, { object: row }]).map((hit) => hit.object.name), ["row"], "what a layer holds out of reach is dropped");
});

test("the keyboard focus that comes to a control in a window moves the window to show it, never the page: the mirror takes no room, with the stylesheet or without it", () => {
  // The bug this holds: the mirror of the keyboard was kept out of sight by .gz-sr-only alone. On a page that
  // does not carry the stylesheet it took a row under the scene, and the focus coming to a control of it
  // scrolled the page to show that row, scene and all.
  const said = Object.fromEntries(
    rule(css, ".gz-sr-only")
      .split(";")
      .map((declaration) => declaration.trim())
      .filter(Boolean)
      .map((declaration) => {
        const at = declaration.indexOf(":");
        const value = declaration.slice(at + 1).trim();
        return [declaration.slice(0, at).trim().replace(/-([a-z])/g, (_, letter) => letter.toUpperCase()), /^-?\d+(\.\d+)?px$/.test(value) || value === "0" ? Number.parseFloat(value) : value];
      }),
  );
  assert.deepEqual(said, { position: "absolute", width: 1, height: 1, margin: -1, padding: 0, overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap", border: 0 });
  const input = source("../src/spatial/input.tsx");
  const own = input.match(/const MIRROR_OFF_PAGE: React\.CSSProperties = \{([^}]*)\}/)?.[1];
  assert.ok(own, "the mirror carries what .gz-sr-only says as its own");
  assert.deepEqual(
    Object.fromEntries([...own.matchAll(/(\w+): ("[^"]*"|-?[\d.]+),/g)].map((m) => [m[1], m[2].startsWith('"') ? m[2].slice(1, -1) : Number(m[2])])),
    said,
    "every declaration of .gz-sr-only, and nothing the rule does not say",
  );
  assert.ok(input.includes('className={className ?? "gz-sr-only"}'));
  assert.ok(input.includes("style={className ? undefined : MIRROR_OFF_PAGE}"), "a className of its own dresses the mirror instead");
});

test("a window never scrolls by a number that is not one, however its content came to stand nowhere", () => {
  // The bug this holds: a table put its last column at a start that was not there, and a row's place became
  // NaN. The window measured its content as NaN, clamped its scroll to NaN, and the list showed no rows and
  // then all of them, remounting every row each frame, at 16 frames a second.
  const layout = uniformList(24, 44);
  assert.equal(clampScroll(NaN, 200, 800), 0, "a scroll that is not a number is no scroll");
  assert.equal(scrollRange(200, NaN), 0, "a content that stands nowhere has no range");
  assert.equal(scrollRange(NaN, 800), 0, "nor has a window that shows nothing");
  assert.equal(clampScroll(120, 200, NaN), 0);
  assert.deepEqual(listRows(layout, clampScroll(NaN, 200, NaN), 200, 2), listRows(layout, 0, 200, 2), "so the list goes on showing its first rows, mounted once");
  assert.equal(clampScroll(300, 200, 800), 300, "and a scroll that is a number is clamped as it was");
  assert.equal(scrollRange(200, 800), 600);
  // The window itself leaves a piece that stands nowhere out of its measure, and everything that stands in it.
  const scroller = source("../src/spatial/scroller.tsx");
  const cut = scroller.slice(scroller.indexOf("function cutToWindow("), scroller.indexOf("function cutToWindow(") + 1200);
  assert.ok(scroller.includes("function cutToWindow("), "the window cuts and measures its content in one walk");
  assert.ok(cut.includes("if (to.elements.some(Number.isNaN)) return false;"), "a piece whose place is not a number is walked no further, and reaches nothing");
});

test("a window counts its content to the boxes it was laid out in: not the shadows round them, not a block's rounded edge", () => {
  // The bug this holds: the gallery's grid, its rows ending exactly at its window's foot, showed a scrollbar for
  // the 1.6px the rounded edges of its cards stood past them, and the bar covered the end of every row. A 2D
  // box-shadow never makes a page scroll; a border is drawn inside the box it belongs to.
  assert.equal(scrollbarOf(338, 338, 60, 24), null, "rows that end at the window's foot leave nothing to scroll");
  const edge = scrollbarOf(338, 338 + 1.6, 60, 24);
  assert.ok(edge && edge.length > 58 && edge.travel < 2, "counting the rounded edge, a bar is drawn for a scroll of under 2px");
  const scroller = source("../src/spatial/scroller.tsx");
  const shown = scroller.slice(scroller.indexOf("function shownBox("), scroller.indexOf("function shownBox(") + 1100);
  assert.ok(shown.includes("mesh.userData.spatialShadow"), "the window leaves what is marked as a shadow out of its measure");
  assert.ok(shown.includes("BEVEL.min.x += bevel;") && shown.includes("BEVEL.max.y -= bevel;"), "and takes a cap back to its block's box");
  // The surface marks its ring, its band and its wall; its cap and its glass slab carry their bevel; its face carries nothing.
  const surface = source("../src/spatial/surface.tsx");
  const mesh = (part) => surface.split("\n").find((text) => text.includes("<mesh") && text.includes(`geometry={${part}}`));
  for (const part of ["geometry.ring", "geometry.foot", "geometry.wall"]) {
    assert.ok(mesh(part)?.includes("userData={{ spatialShadow: true }}"), `${part}: the shadow the block stands on is marked`);
  }
  assert.ok(mesh("geometry.cap")?.includes("userData={{ spatialBevel: bevelSize }}"), "the cap: the block itself, a rounded edge past its box");
  assert.ok(mesh("geometry.body")?.includes("userData={{ spatialBevel: glassBevelSize }}"), "the glass slab: the same");
  for (const part of ["geometry.plane"]) {
    const line = mesh(part);
    assert.ok(line && !line.includes("spatialShadow") && !line.includes("spatialBevel"), `${part}: the face is measured as it is`);
  }
  // A cast's plane is room all round the piece it shadows: marked as a shadow.
  const cast = source("../src/spatial/cast.tsx");
  assert.ok(cast.includes("<mesh position={position} renderOrder={order + 1} userData={{ spatialShadow: true }}>"), "a cast does not make its window scroll");
  // The measure reads how far the content reaches to half a px: a window whose rows end within that of its foot
  // (337.92px of rows in a 337.92px window, read as 338) holds all of them.
  assert.equal(SPATIAL_MEASURE_STEP, 2);
  for (const [view, content, moves] of [
    [338, 338, false],
    [337.92, 338, false],
    [338, 338.5, false],
    [338, 338.51, true],
    [338, 400, true],
    [0, 400, false],
    [Number.NaN, 400, false],
    [338, Number.NaN, false],
  ]) {
    assert.equal(scrollMoves(view, content), moves, `${view} x ${content}: ${moves ? "the content moves" : "the window holds it"}`);
  }
  assert.ok(scroller.includes("const moves = scrollable && scrollMoves(view, content);"), "and the window moves for what reaches past its foot by more than the measure's step");
});

test("a pointer that drags a window's content or its scrollbar holds the camera, and lets it go when the drag ends", () => {
  // The bug this holds: a drag on a scrollbar's thumb or on a window's content turned the camera too, and the
  // table slid out of the view as it was scrolled. What a pointer went down on and drags is not the camera's.
  const scroller = source("../src/spatial/scroller.tsx");
  const input = source("../src/spatial/input.tsx");
  const orbit = source("../src/spatial/xr.tsx");
  // The scene keeps the holds, without a render: a registry of the pointers that hold something, not state.
  assert.ok(input.includes("const heldFromCamera = React.useRef(new Set<number>());"), "the scene keeps which pointers hold what is not the camera's to drag");
  assert.ok(input.includes("holdNavigation: (pointerId: number) => void;") && input.includes("releaseNavigation: (pointerId: number) => void;"), "and every piece that drags tells it");
  assert.ok(input.includes("draggingControl.current || (pointerId === undefined ? heldFromCamera.current.size > 0 : heldFromCamera.current.has(pointerId) || held.current.has(pointerId))"), "the camera stands still for a pointer that holds a piece, and for one that drags a control");
  // The window holds the camera from the moment its content may move, and again when the drag begins; it lets it
  // go when the drag ends.
  const begin = scroller.slice(scroller.indexOf("const begin = (pointerId: number"), scroller.indexOf("const begin = (pointerId: number") + 700);
  assert.ok(begin.includes("if (now.moves) holdNavigation?.(pointerId);"), "a press where the content can move holds the camera at once: OrbitControls would begin to turn on the first frames");
  assert.ok(scroller.includes("if (result.began) {") && scroller.includes("cancelPress?.(pointerId);\n      holdNavigation?.(pointerId);"), "and once the drag has begun");
  assert.ok(scroller.includes("drag.current = null;\n    releaseNavigation?.(pointerId);"), "the end of the drag gives the pointer back to the camera");
  // The thumb of the scrollbar: held while it is dragged, let go by every way the drag can end.
  const bar = scroller.slice(scroller.indexOf("const barHandlers: SpatialSurfaceHandlers"), scroller.indexOf("const barHandlers: SpatialSurfaceHandlers") + 2600);
  assert.ok(bar.includes("thumbDrag.current = event.pointerId;") && bar.includes("holdNavigation?.(event.pointerId);"), "a pointer on the thumb drags the content, never the camera");
  assert.ok(scroller.includes("if (thumbDrag.current !== null) releaseNavigation?.(thumbDrag.current);"), "and is the camera's again once the thumb is let go");
  assert.ok((scroller.match(/letThumb\(\)/g) ?? []).length >= 3, "by an up, a cancel and a lost capture alike");
  // The controls hear of a press after the scene's own listeners do: they are told to stand still before they
  // would begin to turn, and not a frame later.
  assert.ok(orbit.includes('canvas.addEventListener("pointerdown", press);'), "the orbit controls hear of every press on the canvas");
  assert.ok(orbit.includes("if (still()) controls.enabled = false;"), "and are told to stand still as they hear it");
  assert.ok(orbit.includes("controls.enabled = !still();"), "and again on every frame, for as long as the pointer holds what it went down on");
  assert.ok(orbit.includes('window.addEventListener("pointerup", lift, true);') && orbit.includes('window.addEventListener("pointercancel", lift, true);'), "a pointer that is up holds nothing, wherever on the page it came up");
  assert.ok(orbit.includes("releasePress?.(event.pointerId);\n      releaseNavigation?.(event.pointerId);"), "a pointer that goes down again holds nothing from before");
  // The wheel that scrolls a window is kept from the camera too: the orbit controls hear the wheel on the canvas
  // and go by it, whoever else took it, so a list scrolled by its wheel zoomed the scene at the same time.
  const wheel = source("../src/spatial/wheel.ts");
  assert.ok(wheel.includes("const holder = canvas.parentElement ?? canvas;") && wheel.includes('holder.addEventListener("wheel", wheel, { capture: true, passive: false });'), "the wheel is heard on the canvas's holder, on its way in, before the camera's own listener on the canvas");
  assert.ok(wheel.includes("event.preventDefault();\n        event.stopPropagation();"), "and a wheel a piece took goes no further: neither to the page nor to the camera");
  assert.ok(wheel.includes("holder.removeEventListener(\"wheel\", wheel, { capture: true })"), "let go the way it was heard");
});
