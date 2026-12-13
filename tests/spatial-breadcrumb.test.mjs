// The kit's breadcrumb trail (breadcrumb-state.ts) held against the rule that draws it (.gz-breadcrumb) and
// the 2D component that fills it (src/components/ui/breadcrumb.tsx): its numbers, the gap its flex-wrap wraps
// on, the hovered link's face in plastic and under Liquid Glass, and what the mirror reads.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { BREADCRUMB, BREADCRUMB_GLASS, BREADCRUMB_PLASTIC, breadcrumbLayout, linkHeight, linkWidth } from "../src/spatial/breadcrumb-state.ts";
import { glass, plastic } from "./kit-css.mjs";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const twoDee = source("../src/components/ui/breadcrumb.tsx");
const spatial = source("../src/spatial/components/spatial-breadcrumb.tsx");

test("the numbers are the ones .gz-breadcrumb is drawn with, in plastic and under Liquid Glass", () => {
  plastic.declares(
    ".gz-breadcrumb",
    "display: flex",
    "flex-wrap: wrap",
    "align-items: center",
    "gap: 6px",
    "color: var(--gz-text-muted)",
    "font-size: var(--gz-font-size-sm)",
  );
  plastic.declares(".gz-breadcrumb__link", "color: var(--gz-text-muted)", "border-radius: 6px", "padding: 2px 4px", "cursor: pointer");
  plastic.declares(".gz-breadcrumb__link:hover", "color: var(--gz-text)", "background: var(--gz-surface-sunken)");
  plastic.declares(".gz-breadcrumb__page", "color: var(--gz-text)");
  plastic.declares(".gz-breadcrumb__sep svg", "width: 14px", "height: 14px");
  glass.declares(".gz-breadcrumb__link:hover", "background: var(--gz-glass-fill)", "border-radius: var(--gz-radius-full)");
  // Every number the state keeps is the rule's own, read back out of it.
  assert.deepEqual([BREADCRUMB.gap, BREADCRUMB.linkPadX, BREADCRUMB.linkPadY, BREADCRUMB.radius, BREADCRUMB.sep], [6, 4, 2, 6, 14]);
  assert.equal(plastic.declaration(".gz-breadcrumb", "gap"), `${BREADCRUMB.gap}px`);
  assert.equal(plastic.declaration(".gz-breadcrumb__link", "border-radius"), `${BREADCRUMB.radius}px`);
  assert.deepEqual(
    plastic.declaration(".gz-breadcrumb__link", "padding").match(/^(\d+)px (\d+)px$/).slice(1).map(Number),
    [BREADCRUMB.linkPadY, BREADCRUMB.linkPadX],
  );
  assert.equal(plastic.declaration(".gz-breadcrumb__sep svg", "width"), `${BREADCRUMB.sep}px`);
  // The hovered link's face is the rule's own words, kept once and read through the theme.
  assert.equal(plastic.declaration(".gz-breadcrumb__link:hover", "background"), BREADCRUMB_PLASTIC.hoverBackground);
  assert.equal(glass.declaration(".gz-breadcrumb__link:hover", "background"), BREADCRUMB_GLASS.hoverBackground);
  // --gz-font-size-sm is the small type of the kit, which the labels are set at.
  assert.ok(spatial.includes('measure(crumb.label, "small")') && spatial.includes('measure(page, "small")'), "the trail's labels are set at the rule's small type");
});

test("the pieces stand where flex-wrap: wrap puts them: a separator between neighbours, the page at the end", () => {
  const links = [{ width: 40, height: 24 }, { width: 30, height: 24 }, { width: 50, height: 24 }];
  const page = { width: 44, height: 20 };
  const laid = breadcrumbLayout(links, page);
  // link 6 sep 6 link 6 sep 6 link 6 sep 6 page: the gap between every pair of the ol's children.
  const [link0, sep0, link1, sep1, link2, sep2, pagePiece] = laid.pieces;
  assert.deepEqual(laid.pieces.map((piece) => piece.kind), ["link", "sep", "link", "sep", "link", "sep", "page"]);
  assert.deepEqual([link0.box.x, sep0.box.x, link1.box.x], [0, 46, 66]);
  assert.deepEqual([link1.box.x + link1.box.width, sep1.box.x], [96, 102]);
  assert.equal(pagePiece.box.x, laid.width - page.width, "the page ends the trail");
  assert.equal(laid.width, 40 + 6 + 14 + 6 + 30 + 6 + 14 + 6 + 50 + 6 + 14 + 6 + 44);
  // One line, as tall as its tallest piece: a link with its 2px of padding.
  assert.deepEqual([laid.height, link0.box.height], [24, linkHeight(20)]);
  assert.equal(linkWidth(32), 40, "a link is its label plus the rule's 4px of padding at each side");
  // Nothing behind the trail: no page alone.
  const alone = breadcrumbLayout([], page);
  assert.deepEqual(alone.pieces.map((piece) => piece.kind), ["page"]);
  assert.deepEqual([alone.width, alone.height], [44, 20]);
});

test("the trail wraps whole pieces to the next line when its room is narrow, as flex-wrap: wrap wraps", () => {
  const links = [{ width: 40, height: 24 }, { width: 30, height: 24 }];
  const page = { width: 44, height: 20 };
  // 40 + 6 + 14 + 6 + 30 + 6 + 14 + 6 + 44 = 166: a room of 120 wraps the page to a line of its own.
  const laid = breadcrumbLayout(links, page, 120);
  const [link0, sep0, link1, sep1, pagePiece] = laid.pieces;
  assert.deepEqual(laid.pieces.map((piece) => piece.kind), ["link", "sep", "link", "sep", "page"]);
  assert.deepEqual([link0.box.y, sep0.box.y, link1.box.y, sep1.box.y], [0, 0, 0, 0], "the first line keeps every piece the room fits");
  assert.equal(pagePiece.box.y, 24 + 6, "the second line stands a line's height and the rule's gap below");
  assert.deepEqual([link1.box.x, sep1.box.x, pagePiece.box.x], [66, 102, 0]);
  assert.equal(laid.width, 122 - 6, "the trail is as wide as its widest line");
  assert.equal(laid.height, 24 + 6 + 20, "two lines, 6px apart");
  // A piece wider than the room takes its own line from its left edge, as a 2D flex child does: it is never
  // wrapped before it is placed.
  const overflow = breadcrumbLayout([links[0]], page, 30);
  assert.deepEqual(overflow.pieces.map((piece) => piece.box.x), [0, 0, 0], "each piece starts a line at its left edge");
  assert.deepEqual(overflow.pieces.map((piece) => piece.box.y), [0, 30, 50]);
  // Null: one line, whatever its width.
  assert.deepEqual(breadcrumbLayout(links, page, null).pieces.map((piece) => piece.box.y), [0, 0, 0, 0, 0]);
});

test("the 2D trail is a nav of links, a page and chevrons; the 3D one reads the same on the mirror", () => {
  for (const line of ['aria-label="Breadcrumb"', "<ChevronGlyph />", 'role="presentation"', "aria-hidden", 'aria-current="page"', 'aria-disabled="true"']) {
    assert.ok(twoDee.includes(line), `the 2D breadcrumb no longer says "${line}"`);
  }
  // The trail is one group under the 2D nav's name; its links are controls; the page is a control nothing can
  // activate, marked as the page the user is on.
  assert.ok(spatial.includes('useSpatialGroup(trailId, label, "navigation")'), "the trail is a navigation landmark");
  assert.ok(spatial.includes("useSpatialControl({ id, label, onPress })"), "a link is a control of the mirror");
  assert.ok(spatial.includes("useSpatialControl({ id, label, disabled: true, current: true })"), "the page is a control nothing can activate, and says it is the page the user is on");
  assert.ok(spatial.includes('glyph="chevron"'), "the separators are the kit's chevron");
  assert.ok(spatial.includes("breadcrumbLayout(sizes,"), "the pieces stand where the state module lays them out");
  // The page says where the trail stands among the pages of its section, as the 2D sidebar does.
  const entry = source("../src/docs/entries/spatial-breadcrumb.ts");
  assert.ok(entry.includes('section: "Navigation"'), "breadcrumb is a Navigation page, as in the 2D sidebar");
});
