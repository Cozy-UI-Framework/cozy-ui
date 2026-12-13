// The kit's alert (alert-state.ts) held against the rule that draws it (.gz-alert in components.css, its Liquid
// Glass half in glass.css) and the 2D component that renders it (src/components/ui/alert.tsx): its four
// variants, the grid its glyph, title and description stand in, and what it paints itself with in each material.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { cssColor } from "../src/spatial/css.ts";
import { glass, plastic, theme } from "./kit-css.mjs";
import { SPATIAL_DEFAULT_PALETTE as palette, SPATIAL_TOKEN_DEFAULTS as tokens } from "../src/spatial/tokens.ts";
import { resolveTextStyle } from "../src/spatial/text-style.ts";
import { ALERT, ALERT_GLASS, ALERT_ICON_INK, ALERT_ICON_ROLE, ALERT_PLASTIC, ALERT_TONE, ALERT_TONE_WORDS, ALERT_VARIANTS, alertBoxes, alertHeight } from "../src/spatial/alert-state.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const twoDee = source("../src/components/ui/alert.tsx");
const spatial = source("../src/spatial/components/spatial-alert.tsx");

test("the numbers are the ones .gz-alert is drawn with, in plastic and under Liquid Glass", () => {
  plastic.declares(
    ".gz-alert",
    "--tone: var(--gz-surface)",
    "--icon: var(--gz-outline)",
    "gap: 2px var(--gz-space-3)",
    "padding: var(--gz-space-3) var(--gz-space-4)",
    "border: var(--gz-border-thick) solid var(--gz-outline)",
    "border-radius: var(--gz-radius-lg)",
    "background: var(--gz-shadow-plastic), var(--tone)",
    "box-shadow: 0 4px 0 var(--gz-outline)",
    "margin-bottom: 4px",
  );
  // The board paints itself with the rule's own words, kept once in the state module.
  assert.equal(plastic.declaration(".gz-alert", "background"), ALERT_PLASTIC.background);
  // The glyph of the kit the alert is given: .gz-alert > svg, 28px, in --icon, over both rows of the grid.
  plastic.declares(".gz-alert > svg", "grid-row: span 2", "width: 28px", "height: 28px");
  // .gz-alert__title: md on a 1.35 line (the kit has no token for 1.35); .gz-alert__description: sm, muted, second column.
  plastic.declares(".gz-alert__title", "font-size: var(--gz-font-size-md)", "line-height: 1.35");
  plastic.declares(".gz-alert__description", "grid-column: 2", "color: var(--gz-text-muted)", "font-size: var(--gz-font-size-sm)");
  assert.deepEqual(resolveTextStyle(tokens, "alert"), { size: tokens.font.sizeMd, weight: tokens.font.weightRegular, lineHeight: 1.35 }, "the title is measured as the rule sets it");
  // The board's own numbers: the 28px glyph, the 4px drop, the 2px row gap, the 4px a stacked alert keeps below.
  assert.deepEqual(ALERT, { icon: 28, drop: 4, rowGap: 2, marginBottom: 4 });
  // The tokens the rule names: space-3 and space-4 of padding and gap, the thick border, the large radius.
  assert.deepEqual([tokens.space["3"], tokens.space["4"], tokens.border.thick, tokens.radius.lg], [12, 16, 3, 16]);
  // Under Liquid Glass the board loses its border and takes the glass rule's own board; its radius stays the
  // plastic rule's --gz-radius-lg, which glass.css does not take away.
  glass.declares(".gz-alert", "border-width: 0");
  assert.equal(glass.declaration(".gz-alert", "background"), "var(--gz-glass-sheen), color-mix(in srgb, var(--tone, var(--gz-surface)) var(--gz-glass-board), transparent)");
  assert.equal(glass.declaration(".gz-alert", "box-shadow"), `var(--gz-glass-rim), ${ALERT_GLASS.drop}`);
  // The rim and the tint are the surface's own; the two float shadows are what the component casts behind it.
  assert.ok(spatial.includes("<SpatialCast size={size} radius={tokens.radius.lg} shadow={ALERT_GLASS.drop} />"), "the glass board casts the rule's float shadows");
});

test("every variant is the rule's own --tone and --icon", () => {
  // The 2D component offers exactly these variants.
  const from = twoDee.indexOf("variant: {");
  const offered = [...twoDee.slice(from, twoDee.indexOf("}", from)).matchAll(/\b(\w+): "/g)].map(([, name]) => name);
  assert.deepEqual(offered, ["default", "success", "info", "destructive"]);
  assert.deepEqual(ALERT_VARIANTS, offered);
  // Each --tone is the one its rule sets, and the foundation tone that names the same role is cut from it.
  const toneOf = { default: "surface", success: "tint-success", info: "tint-info", destructive: "tint-danger" };
  for (const variant of ALERT_VARIANTS) {
    const selector = variant === "default" ? ".gz-alert" : `.gz-alert--${variant}`;
    assert.equal(plastic.declaration(selector, "--tone"), ALERT_TONE_WORDS[variant], `${variant} tone words`);
    assert.equal(plastic.declaration(selector, "--icon"), ALERT_ICON_INK[variant], `${variant} icon ink`);
    assert.equal(ALERT_TONE[variant], toneOf[variant], `${variant} tone`);
  }
  // The tone words read through the theme to the palette's own colours.
  assert.equal(plastic.declaration(".gz-alert--success", "--tone"), "var(--gz-tint-success)");
  assert.deepEqual(cssColor(ALERT_TONE_WORDS.success, theme), cssColor(palette.tintSuccess, theme), "the rule's tint reads to the palette's own colour");
  assert.deepEqual(cssColor(ALERT_TONE_WORDS.destructive, theme), cssColor(palette.tintDanger, theme), "and so does the danger tint");
  // And the ink each glyph is drawn in is the colour role its --icon names.
  const roleOf = { default: "outline", success: "success", info: "info", destructive: "danger" };
  for (const variant of ALERT_VARIANTS) assert.equal(ALERT_ICON_ROLE[variant], roleOf[variant], `${variant} icon role`);
});

test("the board is laid out as the rule's grid lays it out", () => {
  // A title, a description and a glyph: the words past the 28px glyph and the rule's gap, 2px between the rows,
  // the padding of space-3 and space-4 round them, and the border outside all of it.
  const title = { width: 340, height: 22 };
  const description = { width: 340, height: 20 };
  assert.equal(alertHeight(title, description, tokens.space["3"], tokens.border.thick), 2 * 12 + 22 + 2 + 20 + 2 * 3);
  const at = alertBoxes(448, title, description, true, tokens.space["3"], tokens.space["4"], tokens.space["3"], tokens.border.thick);
  assert.deepEqual(at.glyph, { x: 3 + 16, y: 3 + 12 });
  assert.deepEqual([at.title.x, at.title.y], [3 + 16 + 28 + 12, 3 + 12]);
  assert.equal(at.title.width, 448 - (3 + 16 + 28 + 12) - 16 - 3);
  assert.deepEqual([at.description.x, at.description.y], [at.title.x, 3 + 12 + 22 + 2]);
  // A title alone is that title and the padding; no glyph, and the words begin at the padding.
  assert.equal(alertHeight(title, null, tokens.space["3"], tokens.border.thick), 2 * 12 + 22 + 2 * 3);
  const bare = alertBoxes(448, title, null, false, tokens.space["3"], tokens.space["4"], tokens.space["3"], tokens.border.thick);
  assert.equal(bare.title.x, 3 + 16);
  assert.equal(bare.description, null);
  // Under Liquid Glass the border is gone and the box keeps its padding alone.
  assert.equal(alertHeight(title, description, tokens.space["3"], 0), 2 * 12 + 22 + 2 + 20);
  // The component takes its height from the state module, and its box from the frame around it when one is given.
  assert.ok(spatial.includes("alertHeight(titleBlock, descriptionBlock, padY, border)"), "the board is as tall as its words and the rule's padding");
  assert.ok(spatial.includes("useSpatialPlacement(box, lift, position, px(1))"), "a box places the alert, its width alone sizes it otherwise");
});

test("the face is the rule's own background, painted from its words, and the glyph is drawn in --icon", () => {
  // In plastic the dome lies over --tone, the words the rule sets on the board.
  assert.ok(spatial.includes("paintBackground(ctx, ALERT_PLASTIC.background, reads, pad, k)"), "the face is the rule's own background");
  assert.ok(spatial.includes('withVars(read, { "--tone": ALERT_TONE_WORDS[variant] })'), "the painter reads the rule's words through --tone");
  assert.ok(spatial.includes("if (!glass) {"), "under Liquid Glass the board paints no face of its own");
  // The glyph is a glyph of the kit at the rule's own 28px, in the ink the variant names — read through the
  // palette, never guessed: the painter takes the colour from the theme, and the rule's word is held above.
  assert.ok(spatial.includes("paintGlyph(ctx, k, glyph, at.glyph.x + ALERT.icon / 2, at.glyph.y + ALERT.icon / 2, ALERT.icon, ink)"), "the glyph is the rule's own 28px");
  assert.ok(spatial.includes("ALERT_ICON_ROLE[variant]"), "the ink is the colour role --icon names");
});

test("the board is read the moment it is there, and it is no control", () => {
  // The 2D alert is role="alert"; the mirror says it the same way, with the line under the title.
  assert.ok(twoDee.includes('role="alert"'), "the 2D alert is role=alert");
  assert.ok(spatial.includes('kind: "alert"'), "the mirror has an alert of its own");
  assert.ok(!spatial.includes("useSpatialControl"), "it takes no pointer, key or focus");
  // The page says where the alert stands among the pages of its section, as in the 2D sidebar.
  const entry = source("../src/docs/entries/spatial-alert.ts");
  assert.ok(entry.includes('section: "Feedback"'), "alert is a Feedback page, as in the 2D sidebar");
});
