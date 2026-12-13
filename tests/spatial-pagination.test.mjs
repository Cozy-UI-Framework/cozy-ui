// The kit's pager (pagination-state.ts) held against the rules that draw it (.gz-pagination and the button
// it is built on) and the 2D component (src/components/ui/pagination.tsx): the window of pages its own demo
// shows, the lengths of its pieces, and what each material gives a hovered, held and disabled piece.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { cssPx } from "../src/spatial/css.ts";
import { PAGINATION, pageLinkSize, paginationPages, stepSize } from "../src/spatial/pagination-state.ts";
import { glass, plastic, theme } from "./kit-css.mjs";
import { SPATIAL_TOKEN_DEFAULTS as tokens } from "../src/spatial/tokens.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const twoDee = source("../src/components/ui/pagination.tsx");
const demo = source("../src/docs/examples/pagination-demo.tsx");
const spatial = source("../src/spatial/components/spatial-pagination.tsx");

test("the numbers are the ones .gz-pagination and its button are drawn with", () => {
  plastic.declares(".gz-pagination", "display: flex", "justify-content: center");
  plastic.declares(".gz-pagination__list", "display: flex", "flex-wrap: wrap", "align-items: center", "gap: var(--gz-space-2)");
  plastic.declares(".gz-pagination__ellipsis", "width: 36px", "height: 36px", "color: var(--gz-text-muted)");
  // The pieces are the kit's button: .gz-button--icon .gz-button--sm is the square a page link is.
  assert.equal(plastic.declaration(".gz-button--icon.gz-button--sm", "width"), "var(--gz-size-touch)");
  assert.equal(plastic.declaration(".gz-button--icon.gz-button--sm", "min-height"), "var(--gz-size-touch)");
  assert.equal(plastic.declaration(".gz-button--sm", "padding"), "0 var(--gz-space-3)");
  assert.equal(plastic.declaration(".gz-button--sm", "border-radius"), "var(--gz-radius-sm)");
  assert.equal(plastic.declaration(".gz-button svg", "width"), "1.15em");
  // Every number the state keeps is the rule's own, and the lengths it takes from the tokens are theirs.
  assert.equal(PAGINATION.ellipsis, Number(plastic.declaration(".gz-pagination__ellipsis", "width").match(/(\d+)px/)[1]));
  assert.equal(PAGINATION.glyphEm, 1.15);
  assert.deepEqual(pageLinkSize(tokens), { width: 44, height: 44 });
  // A step: the --gz-space-3 padding at each side, the chevron 1.15em of its small label, the --gz-space-1
  // gap, then the label — 44px tall, as icon-sm stands on --gz-size-touch.
  const step = stepSize(52, tokens);
  assert.deepEqual([step.width, step.height], [2 * 12 + 1.15 * 14 + 4 + 52, 44]);
  // Where the 2D demo hides the label under 640px, the padding closes around the chevron.
  const bare = stepSize(52, tokens, { label: false });
  assert.equal(bare.width, 2 * 12 + 1.15 * 14);
  // The gap of the row is the token the rule names, read as the reader reads it.
  assert.equal(cssPx(plastic.declaration(".gz-pagination__list", "gap"), theme), 8);
  assert.equal(PAGINATION.previousLabel, "Previous page");
  assert.equal(PAGINATION.nextLabel, "Next page");
});

test("the window of pages is the one the 2D pager's own demo shows", () => {
  for (const line of [
    "const shown = [page - 1, page, page + 1].filter((p) => p >= 1 && p <= 10);",
    "shown[0] > 1 && <PaginationItem><PaginationEllipsis /></PaginationItem>",
    "shown[shown.length - 1] < 10 && <PaginationItem><PaginationEllipsis /></PaginationItem>",
  ]) {
    assert.ok(demo.includes(line), `the 2D pagination demo no longer says "${line}"`);
  }
  for (const line of ['aria-disabled={page === 1}', 'aria-disabled={page === 10}']) {
    assert.ok(demo.includes(line), `the 2D pagination demo no longer says "${line}"`);
  }
  // Middle of a long run: three pages, an ellipsis at both ends, both steps free.
  assert.deepEqual(paginationPages(5, 10), { pages: [4, 5, 6], leading: true, trailing: true, previous: true, next: true });
  // At the ends the window shrinks and the step that would leave the pager is held.
  assert.deepEqual(paginationPages(1, 10), { pages: [1, 2], leading: false, trailing: true, previous: false, next: true });
  assert.deepEqual(paginationPages(10, 10), { pages: [9, 10], leading: true, trailing: false, previous: true, next: false });
  // One page hidden alone behind the window is not an ellipsis: the end page shows itself.
  assert.deepEqual(paginationPages(3, 10), { pages: [1, 2, 3, 4], leading: false, trailing: true, previous: true, next: true });
  assert.deepEqual(paginationPages(8, 10), { pages: [7, 8, 9, 10], leading: true, trailing: false, previous: true, next: true });
  assert.deepEqual(paginationPages(3, 5), { pages: [1, 2, 3, 4, 5], leading: false, trailing: false, previous: true, next: true });
  // The 2D demo says the same.
  for (const line of ["if (shown[0] === 2) shown.unshift(1);", "if (shown[shown.length - 1] === 9) shown.push(10);"]) {
    assert.ok(demo.includes(line), `the 2D pagination demo no longer says "${line}"`);
  }
  // A count the window covers whole: no ellipsis at all.
  assert.deepEqual(paginationPages(2, 3), { pages: [1, 2, 3], leading: false, trailing: false, previous: true, next: true });
  // One page alone: nothing to step to, nothing hidden.
  assert.deepEqual(paginationPages(1, 1), { pages: [1], leading: false, trailing: false, previous: false, next: false });
  // A page out of range: the window holds what falls inside it, or nothing at all, and steps nowhere —
  // while the ellipsis still stands where pages hide, as the 2D demo's own comparisons say.
  assert.deepEqual(paginationPages(0, 3), { pages: [1], leading: false, trailing: true, previous: false, next: false });
  assert.deepEqual(paginationPages(9, 3), { pages: [], leading: false, trailing: false, previous: false, next: false });
});

test("the 3D pager is the kit's button and the glyphs, laid out on the rule's gap", () => {
  // The page links are SpatialButton pieces: the primary face while it is the page the user is on, outline
  // otherwise, as buttonVariants({ variant: isActive ? "default" : "outline", size: "icon-sm" }) says.
  for (const line of [
    'variant: isActive ? "default" : "outline", size: "icon-sm"',
    'aria-label="Previous page"',
    'aria-label="Next page"',
    "<ChevronGlyph style={{ rotate: \"180deg\" }} />",
    "<DotsGlyph />",
    'aria-current={isActive ? "page" : undefined}',
  ]) {
    assert.ok(twoDee.includes(line), `the 2D pagination no longer says "${line}"`);
  }
  assert.ok(spatial.includes("<SpatialButton"), "the page links are SpatialButton pieces");
  assert.ok(spatial.includes('variant={piece.page === page ? "primary" : "outline"}'), "the page the user is on takes the primary face");
  assert.ok(spatial.includes('glyph="chevron"'), "the steps carry the kit's chevron");
  assert.ok(spatial.includes('glyph="dots"'), "the ellipsis carries the kit's dots");
  assert.ok(spatial.includes("layoutRow("), "the row is laid out by the kit's own layout");
  assert.ok(spatial.includes("paginationPages(page, pageCount)"), "the window of pages is the state module's");
  // A step is a control of the mirror under the 2D aria-label; the ellipsis is aria-hidden and takes none.
  assert.ok(spatial.includes("PAGINATION.previousLabel"), "the step back is named as the 2D one names itself");
  // The ellipsis is a glyph, not a control: aria-hidden in the 2D one, nothing registers it on the mirror.
  const ellipsis = spatial.slice(spatial.indexOf("function PagerEllipsis"), spatial.indexOf("/**\n * 3D Goozz pagination"));
  assert.ok(!ellipsis.includes("useSpatialControl"), "the ellipsis takes no place on the mirror");
  // The pager reads as one group under the 2D nav's name, and the page the user is on says so on the mirror,
  // as the 2D link does (tests/spatial-mirror.test.mjs holds the attribute).
  assert.ok(spatial.includes('useSpatialGroup(pagerId, label, "navigation")'), "the pager is a navigation landmark");
  assert.ok(spatial.includes("current={piece.page === page}"), "the page the user is on is the one marked aria-current");
  // The page says where the pager stands among the pages of its section, as the 2D sidebar does.
  const entry = source("../src/docs/entries/spatial-pagination.ts");
  assert.ok(entry.includes('section: "Navigation"'), "pagination is a Navigation page, as in the 2D sidebar");
});

test("the held, hovered and disabled states are the button's own, in plastic and under Liquid Glass", () => {
  // The step wears the button's own anatomy: the dome and the rim, the wall under it, the outline band.
  plastic.declares(".gz-button", "border: var(--gz-border-thick) solid var(--gz-outline)", "background: var(--gz-shadow-plastic), var(--face)");
  const shadow = plastic.declaration(".gz-button", "box-shadow");
  for (const piece of ["var(--gz-shadow-rim), var(--gz-shadow-bevel)", "0 var(--lift) 0 var(--wall)", "0 calc(var(--lift) - 1px) 0 var(--gz-border-thick) var(--gz-outline)"]) {
    assert.ok(shadow.includes(piece), `.gz-button's box-shadow carries ${piece}`);
  }
  plastic.declares(".gz-button--outline", "--face: var(--gz-surface)", "--wall: var(--gz-surface-wall)");
  // Under Liquid Glass the button is a capsule, hovered it brightens instead of rising, pressed it swells.
  glass.declares(".gz-tabs__indicator", "border-radius: var(--gz-radius-full)");
  glass.says(
    ".gz-button:hover:not(:disabled), .gz-button[data-force=\"hover\"] { translate: 0 0; filter: brightness(var(--gz-glass-hover-brightness)) saturate(var(--gz-glass-hover-saturate)); box-shadow: var(--gz-glass-rim), var(--gz-glass-float); }",
  );
  glass.says(".gz-button:active:not(:disabled), .gz-button[data-force=\"active\"] {");
  // A step held sinks as the button sinks: the surface's pressed state is the button's anatomy.
  assert.ok(spatial.includes('state.phase === "pressed"'), "a held step is the button held");
  assert.ok(spatial.includes('"disabled"'), "a held-at-the-end step is the button disabled");
  // The ellipsis reads muted, as the rule colours it.
  assert.ok(spatial.includes('tone="muted"'), "the dots are --gz-text-muted");
});

test("the label's box gives x and y only, so the label and the chevron share one centre line", () => {
  const pager = source("../src/spatial/components/spatial-pagination.tsx");
  assert.ok(pager.includes("box={{ x: textX, y: frame.height / 2 }}"), "the label is placed by its left edge and vertical centre");
  assert.ok(!pager.includes("box={{ x: textX, y: frame.height / 2, width: text.width, height: text.height }}"), "a box with a height centres the text inside it, and the label hangs low");
});
