// The kit's button (button-state.ts and src/spatial/components/spatial-button.tsx) held against the rule that
// draws it (.gz-button and .gz-button--sm in components.css, the capsule glass.css makes of it) and the 2D
// component that renders it (src/components/ui/button.tsx): its two sizes — how tall, how wide for a label, how
// far the block stands on its wall, where its glint bar sits, the type its label is set in. The bug this holds:
// the 3D kit had no small button, and every place the 2D kit draws one drew the md button in a small box, its
// label shrunk to fit. Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { BUTTON, buttonWidth } from "../src/spatial/button-state.ts";
import { resolveTextStyle } from "../src/spatial/text-style.ts";
import { SPATIAL_TOKEN_DEFAULTS as tokens } from "../src/spatial/tokens.ts";
import { glass, plastic } from "./kit-css.mjs";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const twoDee = source("../src/components/ui/button.tsx");
const spatial = source("../src/spatial/components/spatial-button.tsx");
const surface = source("../src/spatial/surface.tsx");

test("the numbers are .gz-button's and .gz-button--sm's, in the tokens the rules name", () => {
  plastic.declares(
    ".gz-button",
    "--lift: var(--gz-depth-lift)",
    "min-height: var(--gz-size-control-md)",
    "min-width: var(--gz-size-touch)",
    "margin-bottom: calc(var(--gz-depth-lift) + 4px)",
    "padding: 0 var(--gz-space-5)",
    "border: var(--gz-border-thick) solid var(--gz-outline)",
    "border-radius: var(--gz-radius-md)",
    "font-size: var(--gz-font-size-md)",
    "line-height: var(--gz-font-line-height-tight)",
  );
  plastic.declares(".gz-button:hover:not(:disabled)", "--lift: var(--gz-depth-lift-hover)");
  plastic.declares(
    ".gz-button--sm",
    "--lift: var(--gz-depth-lift-sm)",
    "min-height: var(--gz-size-control-sm)",
    "margin-bottom: calc(var(--gz-depth-lift-sm) + 3px)",
    "padding: 0 var(--gz-space-3)",
    "font-size: var(--gz-font-size-sm)",
    "border-radius: var(--gz-radius-sm)",
  );
  plastic.declares(".gz-button--sm:hover:not(:disabled)", "--lift: calc(var(--gz-depth-lift-sm) + 2px)");
  plastic.declares(".gz-button::before", "position: absolute", "top: 4px", "left: 10px", "width: min(38%, 38px)", "height: 4px");
  plastic.declares(".gz-button--sm::before", "top: 3px", "left: 6px", "height: 3px");
  // A capsule under Liquid Glass has no border and no glint, and is round at either size.
  glass.declares('.gz-button:where(:not(.gz-button--ghost, :disabled, [aria-disabled="true"]))', "border-width: 0", "border-radius: var(--gz-radius-full)");
  glass.declares(".gz-button::before", "display: none");
  // The 2D Button's own sizes: the default one is the md rule, and sm is .gz-button--sm.
  const sizes = twoDee.slice(twoDee.indexOf("size: {"), twoDee.indexOf("},", twoDee.indexOf("size: {")));
  assert.ok(sizes.includes('default: "",'), "the 2D Button's default size is the md rule, with no class of its own");
  assert.ok(sizes.includes('sm: "gz-button--sm",'), "and its sm is .gz-button--sm");
  // What the state keeps is the rule's own.
  assert.equal(BUTTON.minWidth, tokens.size.touch);
  assert.equal(BUTTON.border, tokens.border.thick);
  assert.deepEqual(BUTTON.padX, { md: tokens.space["5"], sm: tokens.space["3"] });
  assert.deepEqual(BUTTON.minHeight, { md: tokens.size.controlMd, sm: tokens.size.controlSm });
  assert.deepEqual(BUTTON.marginBottom, { md: tokens.depth.lift + 4, sm: tokens.depth.liftSm + 3 });
  assert.deepEqual(BUTTON.lift, { md: tokens.depth.lift, sm: tokens.depth.liftSm });
  assert.deepEqual(BUTTON.hoverLift, { md: tokens.depth.liftHover, sm: tokens.depth.liftSm + 2 });
  assert.deepEqual([BUTTON.glint.top, BUTTON.glint.left, BUTTON.glint.height], [4, 10, 4]);
  assert.deepEqual([BUTTON.glintSm.top, BUTTON.glintSm.left, BUTTON.glintSm.height], [3, 6, 3]);
});

test("a button is as wide as its label, its padding and its border make it, and never narrower than a touch", () => {
  // "Visit farm", 70px of label: the md room is 20px either side, the small one 12px, and a border of 3px round each.
  assert.equal(buttonWidth(70, "md", false), 70 + 2 * 20 + 2 * 3);
  assert.equal(buttonWidth(70, "sm", false), 70 + 2 * 12 + 2 * 3);
  // A glass capsule draws no border.
  assert.equal(buttonWidth(70, "sm", true), 70 + 2 * 12);
  assert.equal(buttonWidth(70, "md", true), 70 + 2 * 20);
  // A short label still makes a button a finger wide.
  assert.equal(buttonWidth(8, "sm", false), tokens.size.touch);
  assert.equal(buttonWidth(8, "sm", true), tokens.size.touch);
  assert.equal(buttonWidth(2, "md", true), tokens.size.touch);
  assert.equal(buttonWidth(8, "md", false), 8 + 2 * 20 + 2 * 3, "where the padding alone is wider than a touch, it is the padding that says");
});

test("a label is set in its size's own type, on the line .gz-button gives it", () => {
  assert.deepEqual(resolveTextStyle(tokens, "label"), { size: tokens.font.sizeMd, weight: tokens.font.weightRegular, lineHeight: tokens.font.lineHeightTight });
  // .gz-button--sm sets the size alone: size-sm on the button's own tight line.
  assert.deepEqual(resolveTextStyle(tokens, "label-sm"), { size: tokens.font.sizeSm, weight: tokens.font.weightRegular, lineHeight: tokens.font.lineHeightTight });
  assert.notDeepEqual(resolveTextStyle(tokens, "label-sm"), resolveTextStyle(tokens, "small"), "the small label is not body copy at size-sm: its line is the button's");
});

test("SpatialButton draws its small size as .gz-button--sm does", () => {
  assert.ok(spatial.includes("size?: ButtonSize;"), "the button takes the 2D Button's size");
  assert.ok(spatial.includes('const LABEL_VARIANT = { md: "label", sm: "label-sm" } as const;'), "its label is set in its size's own type");
  assert.ok(spatial.includes("const text = measure(label, LABEL_VARIANT[size]);"), "and measured as it will be drawn");
  assert.ok(spatial.includes("const room = Math.max(frame.width / 2, frame.width - 2 * BUTTON.padX[size] - ring - gap);"), "in the padding of its size either side");
  assert.ok(spatial.includes('<SpatialText variant={LABEL_VARIANT[size]}'), "and drawn in it");
  // A small button in plastic is the one whose wall is its size's own; under glass a capsule is a slab of the
  // thickness the material gives it, at either size.
  assert.ok(spatial.includes('const small = size === "sm" && !colors.isGlass;'), "the small wall is plastic's alone");
  assert.ok(spatial.includes("const restLift = small ? BUTTON.lift.sm : tokens.depth.lift;"), "at rest it stands --gz-depth-lift-sm off its wall");
  assert.ok(spatial.includes("? BUTTON.hoverLift.sm"), "hovered, 2px higher");
  assert.ok(spatial.includes("Math.max(tokens.depth.press, restLift - tokens.feedback.pendingDrop)"), "pending, the drop taken off its own rest");
  assert.ok(spatial.includes("const pressedDepth = travel === undefined ? undefined : Math.max(tokens.depth.press, restLift - travel / px(1));"), "pressed to --gz-depth-press, an explicit travel off its own rest");
  assert.ok(spatial.includes("depth={depth}"), "the wall's depth is the size's own");
  assert.ok(spatial.includes("radius={small ? tokens.radius.sm : undefined}"), "its corner is --gz-radius-sm; a capsule's is left to the material");
  assert.ok(spatial.includes("glint={small ? BUTTON.glintSm : undefined}"), "its glint bar is .gz-button--sm::before's");
  // The surface takes where a button's glint bar sits, and whether it is drawn is still the state's own.
  assert.ok(surface.includes("glint?: boolean | SpatialGlint;"), "the surface's glint is given as whether, or as a place");
  assert.ok(surface.includes('const wantsGlint = finish === "button" && (typeof glint === "boolean" ? glint : look.glint);'), "given a place, whether is the state's own");
  assert.ok(surface.includes("const glintAt = glint && typeof glint === \"object\" ? glint : GLINT;"), "and where is the rule's, .gz-button::before");
  assert.ok(surface.includes("paintGlint(ctx, k, padding, tokens.shadow.specular, anatomy.glint);"), "the bar is painted where it is told");
});
