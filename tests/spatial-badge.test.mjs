// The kit's badge (badge-state.ts) held against the rule that draws it (.gz-badge in components.css, its
// Liquid Glass half in glass.css) and the 2D component that renders it (src/components/ui/badge.tsx): its
// variants, what it paints itself with in each material, the size a label gives it, and the animation a
// bouncing chip plays. Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { cssBackground, cssColor, cssColorString, cssOuterShadows, withVars } from "../src/spatial/css.ts";
import { glass, kitPlays, plastic, theme } from "./kit-css.mjs";
import { mixHexColors, spatialGlassFill, spatialPoseAt } from "../src/spatial/material.ts";
import { parseInsetShadows } from "../src/spatial/shadows.ts";
import { SPATIAL_DEFAULT_PALETTE as palette, SPATIAL_TOKEN_DEFAULTS as tokens } from "../src/spatial/tokens.ts";
import { BADGE, BADGE_ANIMATION, BADGE_FACE, BADGE_FG, BADGE_GLASS, BADGE_OUTLINE, BADGE_PLASTIC, BADGE_TONE, BADGE_VARIANTS, badgeSize } from "../src/spatial/badge-state.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const twoDee = source("../src/components/ui/badge.tsx");
const spatial = source("../src/spatial/components/spatial-badge.tsx");

test("the numbers are the ones .gz-badge is drawn with, in plastic and under Liquid Glass", () => {
  plastic.declares(
    ".gz-badge",
    "padding: 2px var(--gz-space-3)",
    "border: var(--gz-border-thin) solid var(--gz-outline)",
    "border-radius: var(--gz-radius-sm)",
    "font-size: var(--gz-font-size-sm)",
    "line-height: 1.4",
    "gap: var(--gz-space-1)",
  );
  // The chip's whole box-shadow, as the rule writes it, and what the state module keeps of it.
  assert.equal(plastic.declaration(".gz-badge", "background"), BADGE_PLASTIC.background);
  assert.equal(plastic.declaration(".gz-badge", "box-shadow"), BADGE_PLASTIC.boxShadow);
  // The outline chip: the plain face, and no shadow at all.
  plastic.declares(".gz-badge--outline", "background: var(--face)", "box-shadow: none", "--face: var(--gz-surface)", "--fg: var(--gz-text)");
  assert.equal(plastic.declaration(".gz-badge--outline", "background"), BADGE_OUTLINE.background);
  assert.equal(plastic.declaration(".gz-badge--outline", "box-shadow"), BADGE_OUTLINE.boxShadow);
  // The chip's own numbers: the 2px of vertical padding, the 3px of drop.
  assert.deepEqual([BADGE.padY, BADGE.drop], [2, 3]);
  assert.ok(BADGE_PLASTIC.boxShadow.includes("0 3px 0 var(--gz-outline)"), "the rule throws 3px of outline under the chip");
  // Under Liquid Glass the chip loses its border, rounds off, and keeps one soft drop of its own.
  glass.declares(".gz-badge:where(:not(.gz-badge--outline))", "border-width: 0", "border-radius: var(--gz-radius-full)");
  glass.declares(".gz-badge--outline", "border-width: 0", "border-radius: var(--gz-radius-full)", "background: var(--gz-glass-fill)", "box-shadow: var(--gz-glass-rim)");

  // So the outline chip is the fill veil under Liquid Glass, not the tinted board, and casts no drop.
  const chip = source("../src/spatial/components/spatial-badge.tsx");
  assert.ok(chip.includes('veil={glass && variant === "outline" ? "fill" : undefined}'), "the outline chip is cut from --gz-glass-fill");
  assert.ok(chip.includes('{glass && variant !== "outline" && ('), "and the rule gives it no drop to cast");
  assert.equal(glass.declaration(".gz-badge:where(:not(.gz-badge--outline))", "box-shadow"), `var(--gz-glass-rim), ${BADGE_GLASS.drop}`);
  assert.deepEqual([tokens.radius.sm, tokens.radius.full], [8, 999]);
  assert.deepEqual([tokens.border.thin, tokens.space["3"]], [2, 12]);
});

test("every variant is the rule's own --face and --fg, cut from the tone that faces it", () => {
  // The 2D component offers exactly these variants.
  const offered = twoDee
    .slice(twoDee.indexOf("variant: {"), twoDee.indexOf("bounce:"))
    .match(/^\s+(\w+): "/gm)
    .map((line) => line.trim().split(":")[0]);
  assert.deepEqual(offered, ["default", "reward", "primary", "secondary", "success", "info", "accent", "destructive", "outline"]);
  assert.deepEqual(BADGE_VARIANTS, offered);
  // Each face is the one its rule sets, and the fg with it.
  for (const variant of BADGE_VARIANTS) {
    const selector = variant === "default" ? ".gz-badge" : `.gz-badge--${variant}`;
    assert.equal(plastic.declaration(selector, "--face"), BADGE_FACE[variant], `${variant} face`);
    assert.equal(plastic.declaration(selector, "--fg"), BADGE_FG[variant], `${variant} fg`);
  }
  // And the tone the chip is cut from is the role that face names, so the surface's own look — its wall, its
  // glass tint, its label ink — is that variant's.
  const roleOf = { default: "reward", reward: "reward", primary: "primary", secondary: "secondary", success: "success", info: "info", accent: "accent", destructive: "danger", outline: "surface" };
  // reward is the default's face, named on its own: .gz-badge--reward sets the same --face and --fg as .gz-badge.
  assert.deepEqual([BADGE_FACE.reward, BADGE_FG.reward], [BADGE_FACE.default, BADGE_FG.default]);
  for (const variant of BADGE_VARIANTS) assert.equal(BADGE_TONE[variant], roleOf[variant], `${variant} tone`);
});

test("the face of the chip is the rule's own background, painted from its words", () => {
  // In plastic the dome lies over --face: two layers, the gradient the reader lays over the colour it reads.
  const reads = withVars(theme, { "--face": BADGE_FACE.default });
  const layers = cssBackground(BADGE_PLASTIC.background, reads);
  assert.equal(layers.length, 2);
  assert.equal(layers[0].gradient.shape, "linear");
  assert.equal(layers[1].color, cssColorString(cssColor("var(--gz-reward)", theme)));
  // The rule's two inset lines read whole, and the drop and the contact shadow after them.
  assert.deepEqual(
    parseInsetShadows(BADGE_PLASTIC.boxShadow).map(({ y, color, alpha }) => [y, color, alpha]),
    [
      [2, "rgb(255 255 255 / 0.4)", 0.4],
      [-2, "rgb(0 0 0 / 0.14)", 0.14],
    ],
  );
  assert.deepEqual(
    cssOuterShadows(BADGE_PLASTIC.boxShadow, theme).map(({ x, y, blur, spread }) => [x, y, blur, spread]),
    [
      [0, 3, 0, 0],
      [0, 7, 8, -4],
    ],
  );
  // The component paints the rule's words, in plastic alone.
  assert.ok(spatial.includes('paintBackground(ctx, variant === "outline" ? BADGE_OUTLINE.background : BADGE_PLASTIC.background, reads, pad, k)'), "the face is the rule's own background");
  assert.ok(spatial.includes("paintInsetShadows(ctx, parseInsetShadows("), "the two inset lines are the rule's own box-shadow");
  assert.ok(spatial.includes("if (glass) return;"), "under Liquid Glass the chip paints no face of its own");
});

test("under Liquid Glass each variant is cut as its rule cuts it", () => {
  const glassPalette = { ...palette, material: "glass", scheme: "light", reducedTransparency: false, isGlass: true };
  // The tone a chip is cut from, as the glass variant the foundation names for it.
  const variantOf = { reward: "reward", primary: "primary", secondary: "secondary", success: "success", info: "info", accent: "accent", danger: "destructive", surface: "surface" };
  // The deepened set (glass.css:186): primary, success and destructive keep --gz-glass-tint, the face deepened
  // toward --gz-text first.
  for (const variant of ["primary", "success", "destructive"]) {
    const fill = spatialGlassFill(glassPalette, variantOf[BADGE_TONE[variant]]);
    const face = variant === "destructive" ? palette.danger : palette[variant];
    assert.equal(fill.alpha, tokens.glass.tint, `${variant} keeps --gz-glass-tint`);
    assert.equal(fill.tintHex, mixHexColors(face, palette.text, tokens.glass.deepen), `${variant} is deepened by --gz-glass-deepen`);
  }
  // The soft set: the reward face (default and reward), secondary and accent keep --gz-glass-tint-soft.
  for (const variant of ["default", "reward", "secondary", "accent"]) {
    const fill = spatialGlassFill(glassPalette, variantOf[BADGE_TONE[variant]]);
    assert.equal(fill.alpha, tokens.glass.tintSoft, `${variant} keeps --gz-glass-tint-soft`);
    assert.equal(fill.tintHex, palette[variant === "default" ? "reward" : variant]);
  }
  // Info needs more colour to keep AA (glass.css:189): it keeps --gz-glass-tint-info.
  assert.equal(glass.declaration(".gz-badge--info", "--gz-glass-tint"), "var(--gz-glass-tint-info)");
  assert.deepEqual([tokens.glass.tint, tokens.glass.tintSoft, tokens.glass.tintInfo, tokens.glass.deepen], [0.82, 0.62, 0.92, 0.7]);
  assert.equal(spatialGlassFill(glassPalette, "info").alpha, tokens.glass.tintInfo, "info keeps --gz-glass-tint-info");
});

test("a bouncing chip plays gz-bob, the rule's own shorthand", () => {
  plastic.declares(".gz-badge--bounce", "animation: gz-bob 1.6s ease-in-out infinite");
  assert.equal(plastic.declaration(".gz-badge--bounce", "animation"), BADGE_ANIMATION.bounce);
  for (const material of ["plastic", "glass"]) kitPlays(BADGE_ANIMATION.bounce, { material });
  // At half the round the chip is 5px up, and it rests at both ends.
  const bob = kitPlays(BADGE_ANIMATION.bounce);
  assert.equal(bob.durationMs, 1600);
  assert.deepEqual([spatialPoseAt(bob, 0).y, spatialPoseAt(bob, 800).y, spatialPoseAt(bob, 1600).y], [0, 5, 0]);
  // The component hands the rule's shorthand on, and nothing else moves it.
  assert.ok(spatial.includes("useSpatialLoop(useKitAnimation(BADGE_ANIMATION.bounce), undefined, bounce)"), "the bounce is the rule's own animation, looped");
});

test("a label sizes the chip as the 2D rule lays it out", () => {
  // The label (sm on a 1.4 line), the side padding of --gz-space-3, the 2px of vertical padding, and the thin
  // border round them — 4px less of it under Liquid Glass, as border-width: 0 leaves the box.
  const label = { width: 40, height: 19.6 };
  assert.deepEqual(badgeSize(label, tokens.space["3"], BADGE.padY, tokens.border.thin), { width: 68, height: 27.6 });
  assert.deepEqual(badgeSize(label, tokens.space["3"], BADGE.padY, 0), { width: 64, height: 23.6 });
  // The chip hugs its label on its own, and is as big as its box on a board.
  assert.ok(spatial.includes("placed.size ?? [px(own.width), px(own.height)]"), "a box sizes the chip, its label alone sizes it otherwise");
  assert.ok(spatial.includes('measure(label, "tooltip")'), "the label is measured as the rule sets it: sm on a 1.4 line");
});

test("a badge is no control: it takes no place on the mirror, as the 2D chip takes no role", () => {
  assert.ok(!/\brole=/.test(twoDee), "the 2D badge has no role");
  assert.ok(!spatial.includes("registerMirror"), "the 3D badge registers nothing on the mirror");
  assert.ok(!spatial.includes("useSpatialControl"), "it takes no pointer, key or focus");
  // The page says where the chip stands among the pages of its section, as in the 2D sidebar.
  const entry = source("../src/docs/entries/spatial-badge.ts");
  assert.ok(entry.includes('section: "Data display"'), "badge is a Data display page, as in the 2D sidebar");
});
