// The kit's collectible card (item-card-state.ts) held against the rules that draw it (.gz-tcard in
// components.css, its Liquid Glass half in glass.css) and the 2D component that renders it
// (src/components/ui/item-card.tsx on game-core.tsx): the sizes, the 5/7 shape, the front's five rows and their
// lengths in cqw, the panels and chips, the foil and the glare, the back, the unowned and chosen states, the
// flip and the tilt. Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { cssPx, withContainer, withVars } from "../src/spatial/css.ts";
import { glass, kitPlays, plastic, theme } from "./kit-css.mjs";
import {
  TCARD,
  TCARD_ART,
  TCARD_ART_GLASS,
  TCARD_BACK,
  TCARD_BACK_ART,
  TCARD_BACK_GLASS,
  TCARD_BACK_MARK,
  TCARD_BADGE,
  TCARD_BODY,
  TCARD_BODY_EMPTY,
  TCARD_CHIP_GLASS,
  TCARD_COST,
  TCARD_ELEMENT,
  TCARD_ELEMENT_FALLBACK,
  TCARD_FOIL,
  TCARD_FOIL_ACTIVE,
  TCARD_FOOT,
  TCARD_FRAME,
  TCARD_FRONT,
  TCARD_FRONT_GLASS,
  TCARD_GLARE,
  TCARD_GEM,
  TCARD_HEAD,
  TCARD_MUTED,
  TCARD_PANEL_GLASS,
  TCARD_SELECTED,
  TCARD_SELECTED_GLASS,
  TCARD_SEP,
  TCARD_SIZES,
  TCARD_STAT_LABEL,
  TCARD_TYPE,
  TCARD_UNOWNED,
  TCARD_UNOWNED_GLASS,
  cardLabel,
  cardMetrics,
  foilOf,
  layoutCard,
  showsBack,
  tiltOf,
} from "../src/spatial/item-card-state.ts";
import { SPATIAL_TOKEN_DEFAULTS as tokens } from "../src/spatial/tokens.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const twoDee = source("../src/components/ui/item-card.tsx");
const spatial = source("../src/spatial/components/spatial-item-card.tsx");
const MD = 240;
const reads = withContainer(theme, MD);

/** The measure the tests give the layout: eight design px a character, on the kit's own line for its size. */
const measure = (text, style, maxWidth) => {
  const width = Math.min(maxWidth ?? Infinity, text.length * style.size * 0.6);
  return { width, height: style.size * style.lineHeight };
};

test("the card is the rule's shape: the sizes of the 2D prop, the 5/7 aspect, the lengths in cqw of the width", () => {
  // The 2D SIZES, held line for line.
  assert.ok(twoDee.includes("const SIZES = { sm: 160, md: 240, lg: 320 } as const;"), "the 2D sizes no longer say 160, 240, 320");
  assert.deepEqual(TCARD_SIZES, { sm: 160, md: 240, lg: 320 });
  plastic.declares(".gz-tcard", "aspect-ratio: 5 / 7", "perspective: 900px", "width: min(var(--card-w), 100%)");
  assert.equal(TCARD.aspect, 7 / 5);
  assert.equal(TCARD_SIZES.md * TCARD.aspect, 336, "a md card stands 336px tall");
  // The rule's element falls back on the reward, and --frame is the mix the rule sets on its own element.
  assert.equal(plastic.declaration(".gz-tcard", "--element"), TCARD_ELEMENT_FALLBACK);
  assert.equal(plastic.declaration(".gz-tcard", "--frame"), TCARD_FRAME);
  // Every length of the front face resolves against the container width (PLAYBOOK section 1: withContainer).
  const m = cardMetrics(MD, theme, tokens.font.lineHeight);
  assert.equal(cssPx("3.4cqw", reads), m.pad);
  assert.equal((MD * 3.4) / 100, m.pad);
  assert.equal((MD * 2) / 100, m.gap);
  assert.equal((MD * 6) / 100, m.radius);
  assert.equal((MD * 1.6) / 100, m.border);
  // The rule's own font sizes, read at the same width.
  assert.equal(plastic.declaration(".gz-tcard__name", "font-size"), "6.8cqw");
  assert.equal(plastic.declaration(".gz-tcard__name", "line-height"), "1.15");
  assert.equal(m.nameSize, (MD * 6.8) / 100);
  assert.equal(m.nameLine, 1.15);
  assert.equal(plastic.declaration(".gz-tcard__stat", "font-size"), "7cqw");
  assert.equal(m.statSize, (MD * 7) / 100);
  assert.equal(plastic.declaration(".gz-tcard__stat small", "font-size"), "3.8cqw");
  assert.equal(plastic.declaration(".gz-tcard__ability-name", "font-size"), "5cqw");
  assert.equal(plastic.declaration(".gz-tcard__ability-value", "font-size"), "6.2cqw");
  assert.equal(plastic.declaration(".gz-tcard__ability-text", "color"), TCARD_MUTED.color);
  assert.equal(plastic.declaration(".gz-tcard__flavor", "font-size"), "3.7cqw");
  assert.equal(plastic.declaration(".gz-tcard__flavor", "color"), TCARD_MUTED.color);
  assert.equal(plastic.declaration(".gz-tcard__foot", "font-size"), "3.3cqw");
  assert.equal(plastic.declaration(".gz-tcard__type", "font-size"), "4cqw");
  assert.equal(plastic.declaration(".gz-tcard__element", "font-size"), "3.6cqw");
  assert.equal(plastic.declaration(".gz-tcard__cost", "font-size"), "3.8cqw");
  assert.equal(plastic.declaration(".gz-tcard__badge", "font-size"), "3.8cqw");
  assert.equal(plastic.declaration(".gz-tcard__body", "font-size"), "4.2cqw");
  assert.equal(plastic.declaration(".gz-tcard__body", "line-height"), "1.32");
  assert.equal(m.bodyLine, 1.32);
  // The lengths are cqw of the width: they read against whatever reader is given, for the width carries them.
  const bare = cardMetrics(MD, () => undefined, tokens.font.lineHeight);
  assert.equal(bare.pad, m.pad);
});

test("the front face is the rule's own words, in plastic and under Liquid Glass", () => {
  // The grid of five rows, the padding, the gap, the radius, the border.
  plastic.declares(
    ".gz-tcard__front",
    "display: grid",
    "grid-template-rows: auto auto auto 1fr auto",
    "gap: 2cqw",
    "padding: 3.4cqw",
    "border: 1.6cqw solid var(--gz-outline)",
  );
  plastic.declares(".gz-tcard__face", "border-radius: 6cqw", "overflow: hidden", "backface-visibility: hidden");
  // The background and the box-shadow are the rule's own words, kept once and read by the painters.
  assert.equal(plastic.declaration(".gz-tcard__front", "background"), TCARD_FRONT.background);
  assert.equal(plastic.declaration(".gz-tcard__front", "box-shadow"), TCARD_FRONT.boxShadow);
  // The chosen card's shadow is the rule's own, and the unowned one is the sunken silhouette.
  assert.equal(plastic.declaration(".gz-tcard[data-selected] .gz-tcard__front", "box-shadow"), TCARD_SELECTED.boxShadow);
  assert.equal(plastic.declaration(".gz-tcard[data-unowned] .gz-tcard__front", "background"), TCARD_UNOWNED.background);
  assert.equal(plastic.declaration(".gz-tcard[data-unowned] .gz-tcard__front", "box-shadow"), TCARD_UNOWNED.boxShadow);
  plastic.declares(".gz-tcard[data-unowned] .gz-tcard__front", "border-style: dashed");
  plastic.declares(".gz-tcard[data-unowned] .gz-tcard__head", "color: var(--gz-text-muted)");
  assert.equal(TCARD_UNOWNED.ink, plastic.declaration(".gz-tcard[data-unowned] .gz-tcard__head", "color"));
  // Under Liquid Glass: the sheen over the element's wash over the surface at 62%, no backdrop blur on the faces.
  glass.declares(
    ".gz-tcard__front",
    "border-color: color-mix(in srgb, var(--rarity, var(--gz-outline)) 55%, transparent)",
    "background: var(--gz-glass-sheen), linear-gradient(160deg, color-mix(in srgb, var(--element) 42%, transparent), color-mix(in srgb, var(--element) 22%, transparent)), color-mix(in srgb, var(--gz-surface) 62%, transparent)",
  );
  assert.equal(glass.declaration(".gz-tcard__front", "box-shadow"), TCARD_FRONT_GLASS.boxShadow);
  assert.equal(glass.declaration(".gz-tcard__front", "border-color"), TCARD_FRONT_GLASS.border);
  assert.equal(glass.declaration(".gz-tcard[data-unowned] .gz-tcard__front", "background"), TCARD_UNOWNED_GLASS.background);
  assert.equal(glass.declaration(".gz-tcard[data-unowned] .gz-tcard__front", "box-shadow"), TCARD_UNOWNED_GLASS.boxShadow);
  assert.equal(glass.declaration(".gz-tcard[data-unowned] .gz-tcard__front", "border-color"), TCARD_UNOWNED_GLASS.border);
  assert.equal(glass.declaration(".gz-tcard[data-selected] .gz-tcard__front", "box-shadow"), TCARD_SELECTED_GLASS.boxShadow);
});

test("the panels of the front are the rule's own: the head, the art window, the type pill, the body, the chips", () => {
  plastic.declares(
    ".gz-tcard__head",
    "padding: 1.4cqw 2.8cqw",
    "border: 0.9cqw solid var(--gz-outline)",
    "border-radius: 3.4cqw",
    "gap: 2cqw",
    "background: linear-gradient(180deg, var(--gz-surface-top), var(--gz-surface))",
    "box-shadow: 0 1cqw 0 color-mix(in srgb, var(--gz-outline) 70%, transparent)",
  );
  assert.equal(TCARD_HEAD.border, plastic.declaration(".gz-tcard__head", "border"));
  assert.equal(TCARD_HEAD.background, plastic.declaration(".gz-tcard__head", "background"));
  assert.equal(TCARD_HEAD.boxShadow, plastic.declaration(".gz-tcard__head", "box-shadow"));
  assert.equal(TCARD_STAT_LABEL.color, plastic.declaration(".gz-tcard__stat small", "color"));
  plastic.declares(
    ".gz-tcard__art",
    "aspect-ratio: 4 / 3",
    "border: 1.2cqw solid var(--gz-outline)",
    "border-radius: 3.6cqw",
    "background: radial-gradient(circle at 50% 42%, rgb(255 255 255 / 0.85), color-mix(in srgb, var(--element) 30%, var(--gz-surface-top)) 70%)",
    "box-shadow: inset 0 -1.6cqw 0 color-mix(in srgb, var(--element) 25%, transparent)",
  );
  assert.equal(TCARD_ART.border, plastic.declaration(".gz-tcard__art", "border"));
  assert.equal(TCARD_ART.background, plastic.declaration(".gz-tcard__art", "background"));
  assert.equal(TCARD_ART.boxShadow, plastic.declaration(".gz-tcard__art", "box-shadow"));
  // A background is laid out on the padding box and covers the border box to its rounded edge: the wash is
  // clipped to the window's own corner (to the corners of a square it showed past the rounded border). The
  // border is the window's own edge, flush with the head's — the grid stretches both to one column — and stood a
  // border's width inside it. And a panel's background is painted in canvas px: in design px it fell into a kth
  // of the panel, and the head showed its drop, the body the card's colour.
  assert.ok(
    spatial.includes(
      "drawRoundedRect(ctx, layout.art.x * k, layout.art.y * k, layout.art.width * k, layout.art.height * k, metrics.artRadius * k);\n      ctx.clip();\n      paintBackground(ctx, artLook.background, readsPointer, { x: artBox.x * k, y: artBox.y * k, w: artBox.width * k, h: artBox.height * k }, k);",
    ),
    "the art's wash is laid out on the padding box, inside the window's rounded edge",
  );
  assert.ok(
    spatial.includes(
      "drawRoundedRect(ctx, (layout.art.x + artBorder / 2) * k, (layout.art.y + artBorder / 2) * k, (layout.art.width - artBorder) * k, (layout.art.height - artBorder) * k, (metrics.artRadius - artBorder / 2) * k);",
    ),
    "the art's border is stroked at the window's edge, half its width in",
  );
  assert.ok(
    spatial.includes("paintBackground(ctx, look.background, reads, { x: (box.x + border) * k, y: (box.y + border) * k, w: (box.width - 2 * border) * k, h: (box.height - 2 * border) * k }, k);"),
    "a panel's background covers its padding box, in canvas px",
  );
  // The icon of the art fills 70% across and 82% down; an image fills the window and is cropped.
  plastic.declares(".gz-tcard__art > :not(.gz-tcard__badge)", "width: 70%", "height: 82%", "object-fit: contain");
  plastic.declares(".gz-tcard__art > img", "width: 100%", "height: 100%", "object-fit: cover");
  // The badge in the art's corner, the reward chip of the rule.
  plastic.declares(
    ".gz-tcard__badge",
    "right: 2cqw",
    "top: 2cqw",
    "padding: 0.6cqw 2.4cqw",
    "border: 0.8cqw solid var(--gz-outline)",
    "background: var(--gz-reward)",
    "color: var(--gz-reward-text)",
  );
  assert.equal(TCARD_BADGE.background, plastic.declaration(".gz-tcard__badge", "background"));
  assert.equal(TCARD_BADGE.color, plastic.declaration(".gz-tcard__badge", "color"));
  assert.equal(TCARD_BADGE.border, plastic.declaration(".gz-tcard__badge", "border"));
  // The type pill and the element chip.
  plastic.declares(".gz-tcard__type", "padding: 0.8cqw 2.6cqw", "color: var(--gz-text)", "background: color-mix(in srgb, var(--gz-surface-top) 82%, transparent)");
  assert.equal(TCARD_TYPE.background, plastic.declaration(".gz-tcard__type", "background"));
  assert.equal(TCARD_TYPE.color, plastic.declaration(".gz-tcard__type", "color"));
  plastic.declares(
    ".gz-tcard__element",
    "padding: 0.2cqw 2cqw",
    "border: 0.6cqw solid var(--gz-outline)",
    "background: color-mix(in srgb, var(--element) 30%, var(--gz-surface-top))",
  );
  assert.equal(TCARD_ELEMENT.border, plastic.declaration(".gz-tcard__element", "border"));
  assert.equal(TCARD_ELEMENT.background, plastic.declaration(".gz-tcard__element", "background"));
  plastic.declares(".gz-tcard__element > svg", "width: 4cqw", "height: 4cqw");
  // The body and its empty face, the rule between two abilities, the cost chip.
  plastic.declares(
    ".gz-tcard__body",
    "padding: 2.6cqw 3cqw",
    "border: 0.9cqw solid var(--gz-outline)",
    "border-radius: 3.4cqw",
    "gap: 2cqw",
    "background: var(--gz-surface)",
    "overflow: hidden",
  );
  assert.equal(TCARD_BODY.background, plastic.declaration(".gz-tcard__body", "background"));
  assert.equal(TCARD_BODY.border, plastic.declaration(".gz-tcard__body", "border"));
  assert.equal(TCARD_BODY_EMPTY.background, plastic.declaration(".gz-tcard__body--empty", "background"));
  plastic.declares(".gz-tcard__ability + .gz-tcard__ability", "padding-top: 1.6cqw", "border-top: 0.6cqw dashed color-mix(in srgb, var(--gz-outline) 30%, transparent)");
  assert.equal(TCARD_SEP.border, plastic.declaration(".gz-tcard__ability + .gz-tcard__ability", "border-top"));
  assert.equal(TCARD_SEP.border, plastic.declaration(".gz-tcard__flavor", "border-top"));
  assert.equal(plastic.declaration(".gz-tcard__flavor", "padding-top"), "1.4cqw");
  plastic.declares(
    ".gz-tcard__cost",
    "min-width: 6cqw",
    "height: 6cqw",
    "padding: 0 1.4cqw",
    "border: 0.7cqw solid var(--gz-outline)",
    "background: color-mix(in srgb, var(--element) 35%, var(--gz-surface-top))",
  );
  assert.equal(TCARD_COST.border, plastic.declaration(".gz-tcard__cost", "border"));
  assert.equal(TCARD_COST.background, plastic.declaration(".gz-tcard__cost", "background"));
  // The foot: the ink pulled toward the element, the set cut at the right, the rarity's gem.
  plastic.declares(".gz-tcard__foot", "padding: 0 1.4cqw", "gap: 2cqw", "color: color-mix(in srgb, var(--gz-text) 85%, var(--element))");
  assert.equal(TCARD_FOOT.color, plastic.declaration(".gz-tcard__foot", "color"));
  plastic.declares(".gz-tcard__gem", "width: 3.4cqw", "height: 3.4cqw", "border: 0.6cqw solid var(--gz-outline)", "background: var(--rarity, var(--gz-surface))", "rotate: 45deg");
  assert.equal(TCARD_GEM.background, plastic.declaration(".gz-tcard__gem", "background"));
  assert.equal(TCARD_GEM.border, plastic.declaration(".gz-tcard__gem", "border"));
  // Under Liquid Glass the panels frost over, the chips keep the rim, and the art wash thins.
  glass.declares(
    ".gz-tcard__head",
    "border-color: color-mix(in srgb, var(--gz-outline) 22%, transparent)",
    "background: var(--gz-glass-sheen), color-mix(in srgb, var(--gz-surface-top) var(--gz-glass-board), transparent)",
    "box-shadow: var(--gz-glass-rim)",
  );
  assert.equal(TCARD_PANEL_GLASS.background, glass.declaration(".gz-tcard__head", "background"));
  assert.equal(TCARD_PANEL_GLASS.border, glass.declaration(".gz-tcard__head", "border-color"));
  assert.equal(TCARD_PANEL_GLASS.boxShadow, glass.declaration(".gz-tcard__head", "box-shadow"));
  glass.declares(".gz-tcard__art", "border-color: color-mix(in srgb, var(--gz-outline) 30%, transparent)");
  assert.equal(TCARD_ART_GLASS.boxShadow, glass.declaration(".gz-tcard__art", "box-shadow"));
  glass.declares(".gz-tcard__element", "border-color: color-mix(in srgb, var(--gz-outline) 35%, transparent)", "box-shadow: var(--gz-glass-rim)");
  assert.equal(TCARD_CHIP_GLASS.border, glass.declaration(".gz-tcard__element", "border-color"));
  assert.equal(TCARD_CHIP_GLASS.boxShadow, glass.declaration(".gz-tcard__element", "box-shadow"));
});

test("the foil and the glare are the rule's own: the gradients, the placements, the animations", () => {
  // The rule plays the two shorthands, and kitAnimation reads them.
  assert.equal(plastic.declaration('.gz-tcard[data-foil="holo"] .gz-tcard__foil', "animation"), TCARD_FOIL.holo.animation);
  assert.equal(plastic.declaration('.gz-tcard[data-foil="shimmer"] .gz-tcard__foil', "animation"), TCARD_FOIL.shimmer.animation);
  kitPlays(TCARD_FOIL.holo.animation);
  const shimmer = kitPlays(TCARD_FOIL.shimmer.animation);
  assert.equal(shimmer.direction, "alternate");
  // The gradients, their placements and sizes (one background shorthand each), the blends, the opacities —
  // each the rule's own.
  assert.equal(plastic.declaration('.gz-tcard[data-foil="holo"] .gz-tcard__foil', "background"), `${TCARD_FOIL.holo.background} ${TCARD_FOIL.holo.position} / ${TCARD_FOIL.holo.size}`);
  assert.equal(plastic.declaration('.gz-tcard[data-foil="holo"] .gz-tcard__foil', "mix-blend-mode"), TCARD_FOIL.holo.blend);
  assert.equal(plastic.declaration('.gz-tcard[data-foil="holo"] .gz-tcard__foil', "opacity"), `${TCARD_FOIL.holo.opacity}`);
  assert.equal(plastic.declaration('.gz-tcard[data-foil="shimmer"] .gz-tcard__foil', "background"), `${TCARD_FOIL.shimmer.background} ${TCARD_FOIL.shimmer.position} / ${TCARD_FOIL.shimmer.size}`);
  assert.equal(plastic.declaration('.gz-tcard[data-foil="shimmer"] .gz-tcard__foil', "mix-blend-mode"), TCARD_FOIL.shimmer.blend);
  assert.equal(plastic.declaration('.gz-tcard[data-foil="shimmer"] .gz-tcard__foil', "opacity"), `${TCARD_FOIL.shimmer.opacity}`);
  assert.equal(plastic.declaration(".gz-tcard[data-active] .gz-tcard__foil", "opacity"), `${TCARD_FOIL_ACTIVE}`);
  // The glare: the light round the pointer, over the face, in on the rule's own base ease.
  assert.equal(plastic.declaration(".gz-tcard__glare", "background"), TCARD_GLARE.background);
  assert.equal(plastic.declaration(".gz-tcard__glare", "mix-blend-mode"), TCARD_GLARE.blend);
  assert.equal(plastic.declaration(".gz-tcard__glare", "transition"), TCARD_GLARE.transition);
  plastic.declares(".gz-tcard[data-active] .gz-tcard__glare", "opacity: 1");
  plastic.declares(".gz-tcard__glare", "opacity: 0");
  // The 2D tilt sets --mx/--my where the pointer stands, in shares of the card.
  for (const line of ["ref.current.style.setProperty(\"--mx\", `${x * 100}%`)", "ref.current.style.setProperty(\"--my\", `${y * 100}%`)"]) {
    assert.ok(twoDee.includes(line), `the 2D tilt no longer says "${line}"`);
  }
  // The kit has no glyph of the foil's own drift over a static face canvas; the shorthand says so, and is named.
  assert.ok(TCARD_FOIL.holo.animation.startsWith("gz-foil"));
});

test("the back face is the rule's own: the primary slab, the dotted art, the round mark", () => {
  plastic.declares(".gz-tcard__back", "transform: rotateY(180deg)", "border: 1.6cqw solid var(--gz-outline)", "background: var(--gz-primary)", "box-shadow: 0 3cqw 0 var(--gz-outline)");
  assert.equal(TCARD_BACK.background, plastic.declaration(".gz-tcard__back", "background"));
  assert.equal(TCARD_BACK.border, plastic.declaration(".gz-tcard__back", "border"));
  assert.equal(TCARD_BACK.boxShadow, plastic.declaration(".gz-tcard__back", "box-shadow"));
  plastic.declares(
    ".gz-tcard__back-art",
    "inset: 3cqw",
    "border: 1cqw solid color-mix(in srgb, var(--gz-primary-text) 55%, transparent)",
    "border-radius: 4cqw",
    "background: radial-gradient(circle, color-mix(in srgb, var(--gz-primary-text) 22%, transparent) 1.2cqw, transparent 1.4cqw) 0 0 / 8cqw 8cqw, linear-gradient(160deg, color-mix(in srgb, var(--gz-primary) 80%, #fff), var(--gz-primary-wall))",
  );
  assert.equal(TCARD_BACK_ART.border, plastic.declaration(".gz-tcard__back-art", "border"));
  assert.equal(TCARD_BACK_ART.background, plastic.declaration(".gz-tcard__back-art", "background"));
  plastic.declares(
    ".gz-tcard__back-mark",
    "width: 34cqw",
    "aspect-ratio: 1",
    "border: 1.6cqw solid var(--gz-outline)",
    "border-radius: 50%",
    "background: radial-gradient(circle at 35% 30%, #fff 0 12%, var(--gz-reward) 40%, color-mix(in srgb, var(--gz-reward) 70%, var(--gz-outline)) 100%)",
    "box-shadow: 0 2cqw 0 var(--gz-outline)",
  );
  assert.equal(TCARD_BACK_MARK.side, plastic.declaration(".gz-tcard__back-mark", "width"));
  assert.equal(TCARD_BACK_MARK.background, plastic.declaration(".gz-tcard__back-mark", "background"));
  assert.equal(TCARD_BACK_MARK.boxShadow, plastic.declaration(".gz-tcard__back-mark", "box-shadow"));
  // Under Liquid Glass: the primary pulled back over the sheen, at the glass tint.
  glass.declares(".gz-tcard__back", "border-color: color-mix(in srgb, var(--gz-outline) 35%, transparent)", "background: var(--gz-glass-sheen), color-mix(in srgb, var(--gz-primary) var(--gz-glass-tint), transparent)");
  assert.equal(glass.declaration(".gz-tcard__back", "background"), TCARD_BACK_GLASS.background);
  assert.equal(glass.declaration(".gz-tcard__back", "border-color"), TCARD_BACK_GLASS.border);
  assert.equal(glass.declaration(".gz-tcard__back", "box-shadow"), TCARD_BACK_GLASS.boxShadow);
});

test("the flip and the tilt are the rule's own motion, and the mesh turns as the inner div turns", () => {
  assert.equal(plastic.declaration(".gz-tcard__inner", "transition"), "transform 520ms var(--gz-motion-ease-bounce)");
  assert.equal(plastic.declaration(".gz-tcard__inner", "transform"), "rotateX(var(--rx, 0deg)) rotateY(calc(var(--ry, 0deg) + var(--flip, 0deg)))");
  assert.equal(TCARD.flipDuration, 520);
  assert.equal(plastic.declaration(".gz-tcard[data-active] .gz-tcard__inner", "transition"), "transform 90ms linear");
  assert.equal(TCARD.tiltDuration, 90);
  plastic.declares(".gz-tcard", "transition: translate var(--gz-motion-base) var(--gz-motion-ease-bounce)");
  assert.equal(plastic.declaration(".gz-tcard[data-flipped]", "--flip"), "180deg");
  // The rule hides the face it is not looking at halfway through the flip.
  assert.equal(plastic.declaration(".gz-tcard__face", "transition"), "visibility 0s linear 260ms");
  assert.ok(plastic.declaration(".gz-tcard__back", "transform").includes("rotateY(180deg)"));
  // The tilt aims at the pointer, as the 2D onMove does.
  for (const line of ["`${(0.5 - y) * 14}deg`", "`${(x - 0.5) * 18}deg`"]) {
    assert.ok(twoDee.includes(line), `the 2D tilt no longer says "${line}"`);
  }
  assert.deepEqual(tiltOf(0, 0), { rx: 7, ry: -9 });
  assert.deepEqual(tiltOf(1, 1), { rx: -7, ry: 9 });
  assert.deepEqual(tiltOf(0.5, 0.5), { rx: 0, ry: 0 });
  // The face swap stands at half the flip.
  assert.equal(showsBack(0), false);
  assert.equal(showsBack(89), false);
  assert.equal(showsBack(90), true);
  assert.equal(showsBack(180), true);
  // The rises of the states, and the dimming of a disabled card.
  assert.equal(plastic.declaration('.gz-tcard[role="button"]:hover:not([data-disabled])', "translate"), "0 -4px");
  assert.equal(plastic.declaration(".gz-tcard[data-selected]", "translate"), "0 -8px");
  assert.deepEqual([TCARD.hoverLift, TCARD.selectedLift], [4, 8]);
  assert.equal(plastic.declaration(".gz-tcard[data-disabled]", "opacity"), "0.55");
  assert.equal(TCARD.disabledAlpha, 0.55);
  assert.equal(plastic.declaration(".gz-tcard[data-disabled]", "filter"), "grayscale(0.6)");
});

test("the front lays its five rows out as the 2D grid does, and the body hides what it has no room for", () => {
  const m = cardMetrics(MD, theme, tokens.font.lineHeight);
  // A md card: 240 wide, 336 tall, 3.4cqw of padding, 2cqw of gap; the art at its 4/3.
  const spec = {
    name: "Moon gem",
    stat: { label: "HP", value: "120" },
    badge: "×2",
    typeText: "Gem · Night",
    element: { label: "Moon", icon: false },
    abilities: [{ cost: "2", name: "Glow", value: "5", text: "Lights one tile for a night." }],
    flavor: "Glows softly on festival nights.",
    bodyEmpty: false,
    foot: { number: "042/198", gem: true, set: "Harvest · set" },
    owned: true,
  };
  const layout = layoutCard(MD, spec, m, measure);
  const near = (actual, expected, what) => assert.ok(Math.abs(actual - expected) < 1e-9, `${what}: ${actual} is not ${expected}`);
  assert.equal(layout.height, 336);
  assert.equal(layout.head.x, m.pad);
  assert.equal(layout.head.y, m.pad);
  assert.equal(layout.head.width, MD - 2 * m.pad);
  assert.equal(layout.art.y, layout.head.y + layout.head.height + m.gap);
  assert.equal(layout.art.height, layout.art.width * 0.75);
  assert.equal(layout.type.y, layout.art.y + layout.art.height + m.gap);
  near(layout.foot.y + layout.foot.height, layout.height - m.pad, "the foot ends at the padding");
  near(layout.body.height, layout.foot.y - m.gap - layout.body.y, "the body takes the room between the type and the foot");
  // The badge sits in the art's corner, the rule's 2cqw in.
  near(layout.badge.x, layout.art.x + layout.art.width - m.badgeRight - layout.badge.width, "the badge in the art's corner");
  assert.equal(layout.badge.y, layout.art.y + m.badgeTop);
  // The element chip at the type line's right, the type text at its left.
  near(layout.element.x + layout.element.width, layout.type.x + layout.type.width - m.elementPadX, "the chip at the pill's right");
  assert.equal(layout.typeText.x, layout.type.x + m.typePadX);
  // The stat at the head's right, its small label before it on the value's line.
  near(layout.stat.x + layout.stat.width, layout.head.x + layout.head.width - m.headPadX, "the stat at the head's right");
  near(layout.statLabel.x + layout.statLabel.width + m.statGap, layout.stat.x, "the label before the stat");
  // The foot: the number at the left, the gem after it, the set at the right.
  assert.equal(layout.footNumber.x, m.pad + m.footPadX);
  near(layout.gem.x, layout.footNumber.x + layout.footNumber.width + m.footGap, "the gem after the number");
  near(layout.footSet.x + layout.footSet.width, m.pad + layout.foot.width - m.footPadX, "the set at the foot's right");
  // One ability and a flavour, well inside the body: nothing clipped.
  assert.equal(layout.rows.length, 1);
  assert.equal(layout.rows[0].cost.width >= m.costSide, true);
  assert.equal(layout.rows[0].sep, null);
  assert.ok(layout.flavor.y > layout.rows[0].text.y);
  assert.equal(layout.clipped, 0);
  // A card with neither abilities nor flavour keeps the body's empty face and no rows.
  const bare = layoutCard(MD, { ...spec, abilities: [], flavor: null, bodyEmpty: true }, m, measure);
  assert.deepEqual([bare.rows.length, bare.flavor, bare.clipped], [0, null, 0]);
  // Abilities that run past the body are counted, as the rule's overflow hides them.
  const crowded = layoutCard(MD, { ...spec, abilities: [1, 2, 3, 4, 5, 6].map((i) => ({ cost: null, name: `Move ${i}`, value: null, text: "A long line of text that keeps going and going." })), flavor: null }, m, measure);
  assert.equal(crowded.rows.length, 6);
  assert.equal(crowded.flavor, null);
  assert.ok(crowded.clipped > 0, "the body clips what it has no room for");
  // The name runs to the stat, and the set wraps no wider than the room it is given.
  assert.equal(layout.name.x + layout.name.width + m.headGap, layout.statLabel.x);
  assert.ok(layout.footSet.width <= MD - 2 * m.pad - 2 * m.footPadX - layout.footNumber.width - m.gemSide - 2 * m.footGap);
});

test("the card says what the 2D one says, and its foil follows the 2D default", () => {
  // The 2D aria-label, held line for line.
  for (const line of [
    'const a11y = owned ? `${plain(card)}${card.rarity ? `, ${rarityLabel(card.rarity, rarities)}` : ""}${flipped ? ", back" : ""}` : "Card not collected yet";',
    'const name = owned ? card.name : "???";',
  ]) {
    assert.ok(twoDee.includes(line), `the 2D card no longer says "${line}"`);
  }
  assert.equal(cardLabel("Moon gem", "Legendary", false, true), "Moon gem, Legendary");
  assert.equal(cardLabel("Moon gem", "Legendary", true, true), "Moon gem, Legendary, back");
  assert.equal(cardLabel("Moon gem", undefined, false, true), "Moon gem");
  assert.equal(cardLabel("Moon gem", "Legendary", false, false), "Card not collected yet");
  // The foil default: holo for an epic or a legendary, shimmer for a rare, none otherwise; nothing for an unowned card.
  assert.equal(foilOf("legendary", true), "holo");
  assert.equal(foilOf("epic", true), "holo");
  assert.equal(foilOf("rare", true), "shimmer");
  assert.equal(foilOf("common", true), "none");
  assert.equal(foilOf("rare", true, "holo"), "holo");
  assert.equal(foilOf("rare", true, "none"), "none");
  assert.equal(foilOf("legendary", false, "holo"), "none");
  assert.ok(twoDee.includes('card.rarity === "epic" || card.rarity === "legendary" ? "holo" : card.rarity === "rare" ? "shimmer" : "none"'), "the 2D foil default no longer says its three steps");
});

test("the card is the rule composed in depth: painted from the rule's words, turned as a mesh, on the mirror as the 2D one is", () => {
  // The front paints the rule's own background, the ring inside the rarity edge, and the panels.
  assert.ok(spatial.includes("paintBackground(ctx, frontBackground, readsPointer"), "the front is the rule's own background");
  assert.ok(spatial.includes("paintInnerRing(ctx, frontShadow"), "the front's inner states are the rule's own box-shadow");
  assert.ok(spatial.includes("glass ? TCARD_PANEL_GLASS : TCARD_HEAD"), "the head is the rule's own gradient");
  assert.ok(spatial.includes("background: TCARD_ART.background,"), "the art is the rule's own wash, under glass as in plastic");
  assert.ok(spatial.includes("paintBackground(ctx, TCARD_BACK_MARK.background"), "the back mark is the rule's own radial");
  // The foil and the glare are painted in the face's one canvas, with the canvas's own composite operations
  // standing for the rule's mix-blend-mode.
  assert.ok(spatial.includes("TCARD_FOIL[foil]"), "the foil is the finish's own table");
  assert.ok(spatial.includes("globalCompositeOperation = foilWords.blend"), "the foil rides the canvas's own composite operation");
  assert.ok(spatial.includes("globalCompositeOperation = TCARD_GLARE.blend"), "the glare rides the canvas's own composite operation");
  assert.ok(spatial.includes("active ? TCARD_FOIL_ACTIVE : foilWords.opacity"), "the foil stands at the rule's own opacity");
  // The flip turns the card's group, as the 2D inner turns; the back face stands turned round.
  assert.ok(spatial.includes('rotation={[0, Math.PI, 0]}'), "the back face is the turned one");
  assert.ok(spatial.includes("showsBack(flip.current)"), "the face swap stands at half the flip");
  assert.ok(spatial.includes("TCARD.flipDuration"), "the flip runs the rule's own 520ms");
  assert.ok(spatial.includes("TCARD.tiltDuration"), "the tilt follows at the rule's own 90ms");
  // The sizes are the 2D prop's, read through withContainer.
  assert.ok(spatial.includes("withContainer("), "the cqw lengths read against the container");
  assert.ok(spatial.includes("TCARD_SIZES[size]"), "the size prop takes sm, md, lg or a width");
  // The unowned silhouette, the chosen ring, and the states the rule names.
  assert.ok(spatial.includes("glass ? TCARD_UNOWNED_GLASS.background : TCARD_UNOWNED.background"), "an unowned card is the rule's own silhouette");
  assert.ok(spatial.includes("selected ? (glass ? TCARD_SELECTED_GLASS.boxShadow : TCARD_SELECTED.boxShadow) : frontWords.boxShadow"), "the chosen card takes the rule's own shadow");
  assert.ok(spatial.includes("castOf(castWords, readsPointer)"), "under glass the drops are cast behind");
  assert.ok(spatial.includes("opacity={disabled ? TCARD.disabledAlpha : undefined}"), "a disabled card dims to the rule's 55%");
  // To assistive technology: the card the 2D role makes of it, pressed-able where the 2D one is a button.
  assert.ok(spatial.includes('role: "toggle"'), "the pressed-able card is a toggle on the mirror");
  assert.ok(spatial.includes('kind: "image", label: a11y'), "a card that takes no press is the picture the 2D role=img makes of it");
  assert.ok(spatial.includes("checked: mesh.selected"), "the chosen card says it is pressed");
  assert.ok(spatial.includes("cardLabel(plain, rarityLabelText, flipped, owned)"), "the card says what the 2D aria-label says");
  assert.ok(spatial.includes("flipOnClick"), "a card told to flip flips instead of selecting");
  assert.ok(spatial.includes("onFlippedChange?.("), "the flip is told back");
  assert.ok(spatial.includes('SpatialImage src={src} fit="cover"'), "an image URL draws as the 2D GameIcon draws its string");
  assert.ok(spatial.includes("elements = DEFAULT_ELEMENTS"), "the elements are the 2D table's");
  // Nothing is a colour literal: the painters read the rule.
  const code = spatial.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  assert.ok(!/["'][#][0-9a-fA-F]{3,8}["']/.test(code) && !/\brgba?\(/.test(code), "no colour literal in the component");
});
