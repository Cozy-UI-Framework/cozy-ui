// The kit's character sheet (character-state.ts) held against the rules that draw it (.gz-character and the
// shared game board, .gz-statbar and .gz-slot in components.css, their Liquid Glass halves in glass.css) and
// the 2D component that renders it (src/components/ui/character-info.tsx on game-core.tsx and item-info.tsx):
// its two variants, what its portrait, level chip, attribute tiles and slots paint themselves with, the bars
// and chips it builds from the kit's own progress bars and badges, and the layout the board is laid out by.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buttonWidth } from "../src/spatial/button-state.ts";
import { cssColorText, cssInsetShadows, withVars } from "../src/spatial/css.ts";
import { glass, plastic, theme } from "./kit-css.mjs";
import { spatialAccent } from "../src/spatial/material.ts";
import { progressState } from "../src/spatial/progress-state.ts";
import { badgeSize } from "../src/spatial/badge-state.ts";
import { rarityColour } from "../src/spatial/item-info-state.ts";
import {
  CHARACTER,
  CHARACTER_ATTR,
  CHARACTER_ATTR_GLASS,
  CHARACTER_BONUS,
  CHARACTER_BOARD,
  CHARACTER_GLASS,
  CHARACTER_LEVEL,
  CHARACTER_PORTRAIT,
  CHARACTER_PORTRAIT_GLASS,
  CHARACTER_SLOT,
  CHARACTER_SLOT_GLASS,
  GLASS_FLOAT,
  LINE,
  XP_BAR,
  barHeight,
  characterBonus,
  characterMetrics,
  layoutCharacter,
} from "../src/spatial/character-state.ts";
import { SPATIAL_DEFAULT_PALETTE as palette, SPATIAL_TOKEN_DEFAULTS as tokens } from "../src/spatial/tokens.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const twoDee = source("../src/components/ui/character-info.tsx");
const gameCore = source("../src/components/ui/game-core.tsx");
const spatial = source("../src/spatial/components/spatial-character-info.tsx");
const progress = source("../src/spatial/components/spatial-progress.tsx");
const ROOT = ":where(:root, [data-palette], [data-theme])";
const rarityColours = Object.fromEntries(
  ["common", "uncommon", "rare", "epic", "legendary"].map((rarity) => [`--gz-rarity-${rarity}`, plastic.declaration(ROOT, `--gz-rarity-${rarity}`)]),
);
const withRoot = withVars(theme, { ...rarityColours, "--gz-danger-ink": plastic.declaration(ROOT, "--gz-danger-ink") });
const withRim = withVars(withRoot, { "--gz-glass-rim": glass.declaration('[data-material="glass"]', "--gz-glass-rim") });

/** A measure that stands in for the canvas: every character 10px wide, each role its own line height. */
const LINE_H = { name: LINE.name, title: LINE.title, meta: LINE.meta, badge: LINE.badge, label: 14 * 1.2 };
const measure = (text, role, maxWidth) => ({ width: Math.min(text.length * 10, maxWidth ?? Infinity), height: LINE_H[role] });

const SHEET = {
  name: "Mai",
  portrait: true,
  rarityLabel: "Rare",
  title: "Rice farmer",
  level: 12,
  xp: { value: 640, max: 1000 },
  bars: [
    { id: "hp", label: "Health", value: 82, max: 100, tone: "success", icon: true },
    { id: "energy", label: "Energy", value: 35, max: 60, tone: "info" },
  ],
  status: [{ id: "fed", label: "Well fed" }, { id: "rain", label: "Rain soon" }],
  description: "Runs the paddies south of the bridge.",
  attrs: [
    { id: "str", label: "Strength", value: "12", icon: true, bonus: 2 },
    { id: "dex", label: "Craft", value: "9" },
  ],
  equip: [{ id: "head", label: "Head" }, { id: "tool", label: "Tool" }, { id: "back", label: "Back" }],
};

test("the numbers are the ones .gz-character is drawn with, in plastic and under Liquid Glass", () => {
  // The board is the shared game board's rule (.gz-inventory, .gz-character, .gz-gallery), kept whole.
  plastic.declares(
    ".gz-character",
    "gap: var(--gz-space-3)",
    "padding: var(--gz-space-4)",
    "border: var(--gz-border-thick) solid var(--gz-outline)",
    "border-radius: var(--gz-radius-lg)",
  );
  assert.equal(plastic.declaration(".gz-character", "background"), CHARACTER_BOARD.background);
  assert.equal(plastic.declaration(".gz-character", "box-shadow"), CHARACTER_BOARD.boxShadow);
  plastic.declares(".gz-character", "max-width: 460px");
  plastic.declares('.gz-character[data-variant="compact"]', "max-width: 300px", "padding: var(--gz-space-3)", "gap: var(--gz-space-2)");
  plastic.declares(".gz-character__top", "gap: var(--gz-space-4)");
  plastic.declares(
    ".gz-character__portrait",
    "width: 96px",
    "height: 96px",
    "border: var(--gz-border-thick) solid color-mix(in srgb, var(--rarity, var(--gz-outline)) 70%, var(--gz-outline))",
    "border-radius: var(--gz-radius-lg)",
    "background: radial-gradient(circle at 50% 35%, var(--gz-surface-top), var(--gz-page-sky, var(--gz-surface-sunken)))",
    "box-shadow: 0 4px 0 var(--gz-outline)",
  );
  plastic.declares('.gz-character[data-variant="compact"] .gz-character__portrait', "width: 64px", "height: 64px");
  plastic.declares(".gz-character__portrait > :not(.gz-character__level)", "width: 84%", "height: 84%", "object-fit: contain");
  plastic.declares(
    ".gz-character__level",
    "right: -10px",
    "bottom: -10px",
    "min-width: 32px",
    "height: 32px",
    "padding: 0 6px",
    "border: var(--gz-border-thin) solid var(--gz-outline)",
    "border-radius: var(--gz-radius-full)",
    "background: var(--gz-shadow-plastic), var(--gz-reward)",
    "color: var(--gz-reward-text)",
    "font-size: var(--gz-font-size-sm)",
    "box-shadow: 0 2px 0 var(--gz-outline)",
  );
  plastic.declares(".gz-character__id", "gap: 6px");
  plastic.declares(".gz-character__name", "font-size: var(--gz-font-size-xl, 22px)", "line-height: 1.15");
  plastic.declares(".gz-character__title", "gap: 6px", "color: var(--gz-text-muted)", "font-size: var(--gz-font-size-sm)");
  plastic.declares(".gz-character__bars", "gap: var(--gz-space-2)");
  plastic.declares(".gz-character__status", "gap: 6px");
  plastic.declares(".gz-character__desc", "color: var(--gz-text-muted)", "font-size: var(--gz-font-size-sm)", "line-height: 1.45");
  plastic.declares(".gz-character__attrs", "grid-template-columns: repeat(auto-fill, minmax(118px, 1fr))", "gap: 6px");
  plastic.declares(
    ".gz-character__attr",
    "gap: 6px",
    "padding: 6px 10px",
    "border-radius: var(--gz-radius-md)",
    "background: var(--gz-surface-sunken)",
    "box-shadow: var(--gz-shadow-well)",
    "font-size: var(--gz-font-size-sm)",
  );
  plastic.declares(".gz-character__attr dt", "gap: 6px", "color: var(--gz-text-muted)");
  plastic.declares(".gz-character__attr dt > svg", "width: 16px", "height: 16px");
  plastic.declares(".gz-character__bonus", "margin-left: 4px", "color: var(--gz-danger-ink)", "font-size: var(--gz-font-size-xs)");
  plastic.declares(".gz-character__bonus[data-good]", "color: var(--gz-success)");
  plastic.declares(".gz-character__equip", "grid-template-columns: repeat(auto-fill, minmax(calc(var(--slot) + 8px), 1fr))", "gap: var(--gz-space-2)");
  plastic.declares(".gz-character__equip-slot", "gap: 4px");
  plastic.declares(".gz-character__equip-label", "color: var(--gz-text-muted)", "font-size: var(--gz-font-size-xs)");
  // What the words the state keeps are: the board's own, the portrait's, the chip's, the tile's, the bonus's.
  assert.equal(glass.declaration(".gz-character", "background"), CHARACTER_GLASS.background);
  assert.equal(glass.declaration(".gz-character", "box-shadow"), CHARACTER_GLASS.boxShadow);
  assert.equal(CHARACTER_PORTRAIT.background, plastic.declaration(".gz-character__portrait", "background"));
  assert.equal(CHARACTER_PORTRAIT.boxShadow, plastic.declaration(".gz-character__portrait", "box-shadow"));
  assert.equal(
    CHARACTER_PORTRAIT.border,
    plastic.declaration(".gz-character__portrait", "border").match(/^var\(--gz-border-thick\) solid (.*)$/)[1],
  );
  assert.equal(CHARACTER_PORTRAIT_GLASS.border, glass.declaration(".gz-character__portrait", "border-color").match(/^color-mix\(in srgb, var\(--rarity, (rgb\(255 255 255\))\) 60%, transparent\)$/)[0]);
  assert.equal(CHARACTER_LEVEL.background, plastic.declaration(".gz-character__level", "background"));
  assert.equal(CHARACTER_LEVEL.boxShadow, plastic.declaration(".gz-character__level", "box-shadow"));
  assert.equal(CHARACTER_LEVEL.ink, plastic.declaration(".gz-character__level", "color"));
  assert.equal(CHARACTER_LEVEL.border, plastic.declaration(".gz-character__level", "border").match(/^var\(--gz-border-thin\) solid (.*)$/)[1]);
  assert.equal(CHARACTER_ATTR.background, plastic.declaration(".gz-character__attr", "background"));
  assert.equal(CHARACTER_ATTR.boxShadow, plastic.declaration(".gz-character__attr", "box-shadow"));
  assert.equal(CHARACTER_ATTR_GLASS.background, glass.declaration(".gz-character__attr", "background"));
  assert.equal(CHARACTER_ATTR_GLASS.boxShadow, glass.declaration(".gz-character__attr", "box-shadow"));
  assert.equal(CHARACTER_BONUS.ink, plastic.declaration(".gz-character__bonus", "color"));
  assert.equal(CHARACTER_BONUS.good, plastic.declaration(".gz-character__bonus[data-good]", "color"));
  // The float of glass.css, which the portrait's glass rule names, kept as the token writes it.
  assert.equal(GLASS_FLOAT, glass.declaration('[data-material="glass"]', "--gz-glass-float"));
  // The board's own numbers, and the tokens they are the values of.
  assert.deepEqual([CHARACTER.full.width, CHARACTER.compact.width], [460, 300]);
  assert.deepEqual([CHARACTER.full.padding, CHARACTER.full.gap, CHARACTER.compact.padding, CHARACTER.compact.gap], [tokens.space["4"], tokens.space["3"], tokens.space["3"], tokens.space["2"]]);
  assert.deepEqual([CHARACTER.topGap, CHARACTER.barsGap, CHARACTER.equipGap], [tokens.space["4"], tokens.space["2"], tokens.space["2"]]);
  assert.deepEqual([CHARACTER.portraitSide, CHARACTER.compactPortraitSide, CHARACTER.portraitFill], [96, 64, 0.84]);
  assert.deepEqual([CHARACTER.levelSide, CHARACTER.levelOffset, CHARACTER.levelPadX, CHARACTER.idGap, CHARACTER.nameLine], [32, 10, 6, 6, 1.15]);
  assert.deepEqual([CHARACTER.titleGap, CHARACTER.statusGap, CHARACTER.bonusMargin, CHARACTER.equipSlotGap], [6, 6, 4, 4]);
  assert.deepEqual([CHARACTER.statbarGap, CHARACTER.statbarHeadGap, CHARACTER.statbarIconSide], [4, 6, 18]);
  assert.deepEqual([CHARACTER.attrsMin, CHARACTER.attrsGap, CHARACTER.attrPadX, CHARACTER.attrPadY, CHARACTER.attrGap, CHARACTER.attrIconSide], [118, 6, 10, 6, 6, 16]);
  assert.deepEqual([CHARACTER.slot, CHARACTER.slotIconFill, CHARACTER.slotLockFill, CHARACTER.slotPlaceholderFill], [56, 0.72, 0.38, 0.54]);
  assert.deepEqual([CHARACTER.qtyRight, CHARACTER.qtyBottom, CHARACTER.cornerLeft, CHARACTER.cornerTop, CHARACTER.cornerSide, CHARACTER.cornerPadX], [4, 2, 3, 3, 16, 4]);
  assert.deepEqual([CHARACTER.meterInsetX, CHARACTER.meterBottom, CHARACTER.meterHeight], [5, 4, 4]);
  assert.equal(tokens.font.sizeXl, 24);
  assert.equal(tokens.depth.lift, 7);
  // The drop of the board is the depth the block stands at; the chip's drop is the rule's own 2px.
  assert.equal(CHARACTER_LEVEL.drop, 2);
  // The metrics of a variant carry what the board needs, the badge's own numbers from badge-state.
  const m = characterMetrics("full", 56, 2);
  assert.deepEqual([m.badgePadX, m.badgePadY, m.badgeBorder], [12, 2, 2]);
  assert.equal(m.compact, false);
  assert.equal(characterMetrics("compact", 56, 0).compact, true);
  assert.equal(characterMetrics("compact", 56, 0).portraitSide, 64);
  // The actions under the sheet are the kit's small buttons (.gz-button--sm): the lengths button-state keeps.
  plastic.declares(".gz-character__actions", "display: flex", "flex-wrap: wrap", "gap: var(--gz-space-2)");
  assert.equal(CHARACTER.actionsGap, tokens.space["2"]);
  assert.deepEqual([m.actionHeight, m.actionMargin, m.actionBorder], [tokens.size.controlSm, tokens.depth.liftSm + 3, tokens.border.thick]);
  assert.equal(characterMetrics("full", 56, 0, 0).actionBorder, 0, "a capsule under Liquid Glass has no border");
});

test("the actions are the kit's own small buttons, in a row that wraps as .gz-character__actions does", () => {
  // The 2D sheet renders what the app gives it under its last block, in .gz-character__actions; the 2D demo
  // gives it two small buttons. The 3D sheet had none of them: the demo's CTAs were missing.
  assert.ok(twoDee.includes('{actions != null && <div className="gz-character__actions">{actions}</div>}'), "the 2D sheet renders its actions in .gz-character__actions");
  const demo = source("../src/docs/examples/character-info-demo.tsx");
  assert.ok(
    demo.includes('<Button size="sm" variant="reward">Visit farm</Button><Button size="sm" variant="secondary">Send gift</Button>'),
    "the 2D demo's actions are two small buttons",
  );
  // Every character 10px wide: "Visit farm" is 100px of label, and its button as wide as the label, its room and
  // its border make it (buttonWidth): 130.
  const m = characterMetrics("full", 56, 2);
  const sheet = { ...SHEET, actions: [{ label: "Visit farm" }, { label: "Send gift" }] };
  const withActions = layoutCharacter(460, sheet, m, measure);
  const [visit, gift] = withActions.actions;
  assert.deepEqual([visit.width, visit.height], [buttonWidth(100, "sm", false), m.actionHeight]);
  assert.equal(visit.width, 130);
  assert.equal(visit.x, m.padding);
  assert.equal(gift.x, visit.x + visit.width + m.actionsGap, "the second stands a gap after the first");
  assert.equal(gift.y, visit.y, "both on one row while the row holds them");
  // The row is the sheet's last block: it begins a grid gap under the equipment, and each button keeps the rule's
  // room under it, so the sheet is the taller for the row.
  const plain = layoutCharacter(460, SHEET, m, measure);
  const side = m.actionHeight + m.actionMargin;
  assert.equal(visit.y, plain.height - m.padding + m.gap);
  assert.equal(withActions.height, visit.y + side + m.padding);
  assert.deepEqual(plain.actions, [], "a sheet given no actions lays none out, and is as tall as it was");
  // One the row does not hold starts the next row, at the left, under the room the buttons above keep: four
  // labels of 100px are 130 wide each, and three fill the 428px of room.
  const four = layoutCharacter(460, { ...SHEET, actions: [1, 2, 3, 4].map((n) => ({ label: `xxxxxxxxx${n}` })) }, m, measure);
  assert.deepEqual(
    four.actions.map((box) => [box.x, box.y]),
    [
      [m.padding, visit.y],
      [m.padding + 130 + m.actionsGap, visit.y],
      [m.padding + 2 * (130 + m.actionsGap), visit.y],
      [m.padding, visit.y + side + m.actionsGap],
    ],
  );
  assert.equal(four.height, visit.y + 2 * side + m.actionsGap + m.padding);
  // Under Liquid Glass the buttons have no border, and the row is the sheet's last block still.
  const glassM = characterMetrics("full", 56, 0, 0);
  const underGlass = layoutCharacter(460, sheet, glassM, measure);
  assert.equal(underGlass.actions[0].width, buttonWidth(100, "sm", true));
  assert.equal(underGlass.actions[0].y, layoutCharacter(460, SHEET, glassM, measure).height - glassM.padding + glassM.gap);
});

test("the bars are the kit's own progress bars, and the head around them is .gz-statbar's", () => {
  plastic.declares(".gz-statbar", "gap: 4px");
  plastic.declares(".gz-statbar__head", "gap: 6px", "font-size: var(--gz-font-size-sm)");
  plastic.declares(".gz-statbar__icon", "width: 18px", "height: 18px");
  plastic.declares(".gz-statbar__label", "color: var(--gz-text)");
  plastic.declares(".gz-statbar__value", "margin-left: auto", "color: var(--gz-text-muted)", "font-variant-numeric: tabular-nums");
  plastic.declares(
    ".gz-statbar__track",
    "height: 14px",
    "border: var(--gz-border-thin) solid var(--gz-outline)",
    "border-radius: var(--gz-radius-full)",
    "background: var(--gz-surface-sunken)",
    "box-shadow: var(--gz-shadow-well)",
  );
  // The track of .gz-statbar stands exactly where .gz-progress--sm stands (the fill the kit's own bar draws).
  plastic.declares(".gz-progress--sm", "height: 14px", "border-width: var(--gz-border-thin)");
  assert.deepEqual([tokens.size.controlSm, 14], [36, 14]);
  // The tones of --fill are the ones spatialAccent names, info included — ProgressTone's own set now.
  const TONES = gameCore.slice(gameCore.indexOf("const TONES = [") + "const TONES = [".length, gameCore.indexOf('];', gameCore.indexOf("const TONES = ["))).split(",").map((tone) => tone.trim().replace(/"/g, ""));
  assert.deepEqual(TONES, ["success", "info", "reward", "primary", "danger"]);
  for (const tone of TONES) {
    assert.equal(progressState(50, 100, false, false, tone).tone, tone, `${tone} fills as its own`);
  }
  assert.equal(spatialAccent(palette, "info"), palette.info, "info is the palette's own");
  assert.equal(spatialAccent(palette, "success"), palette.successBright, "success fills with the bright one, as --gz-progress--success does");
  // The xp bar of the id block is the 2D component's own: a StatBar labelled XP, filled in the reward tone.
  assert.equal(XP_BAR.label, "XP");
  assert.equal(XP_BAR.tone, "reward");
  assert.ok(twoDee.includes('label="XP"'), 'the 2D xp bar is the StatBar labelled "XP"');
  assert.ok(twoDee.includes('tone="reward"'), "the 2D xp bar fills in the reward tone");
  // The bars stand --gz-space-2 apart, each the head's line, 4px, and the 14px track.
  const m = characterMetrics("full", 56, 2);
  assert.equal(barHeight(m), LINE.title + 4 + 14);
  // One bar of the sheet: the head's label at the left (after an 18px icon when there is one), the value at
  // the right, the track as wide as the board.
  const layout = layoutCharacter(460, SHEET, m, measure);
  const [first] = layout.bars;
  assert.deepEqual([first.label.x, first.value.x + first.value.width], [m.padding + 18 + 6, m.padding + 460 - 2 * m.padding]);
  assert.deepEqual([first.track.x, first.track.width, first.track.height], [m.padding, 460 - 2 * m.padding, 14]);
  assert.deepEqual([first.icon.x, first.icon.width], [m.padding, 18]);
  assert.equal(first.label.x, m.padding + 18 + 6);
});

test("the status chips are the kit's own badges, and the row the layout makes is the row they draw", () => {
  // The 2D component renders a chip per status, its tone the badge variant of the same name.
  assert.ok(twoDee.includes('cn("gz-badge", s.tone && s.tone !== "default" && `gz-badge--${s.tone}`)'), "the 2D status is a badge of its tone");
  const m = characterMetrics("full", 56, 2);
  const layout = layoutCharacter(460, SHEET, m, measure);
  const labels = SHEET.status.map((chip) => measure(chip.label, "badge"));
  layout.status.forEach((box, i) => {
    const badge = badgeSize(labels[i], m.badgePadX, m.badgePadY, m.badgeBorder);
    assert.deepEqual([box.width, box.height], [badge.width, badge.height], `${SHEET.status[i].label} chip`);
  });
  assert.equal(layout.status[1].x, layout.status[0].x + layout.status[0].width + m.statusGap);
  // The 2D component's own component source renders the chips only when the sheet is not compact.
  assert.ok(twoDee.includes("!compact && c.status?.length"), "the compact sheet renders no status");
});

test("the equipment slots are the 2D .gz-slot tiles, composed from the rule's own words", () => {
  plastic.declares(
    ".gz-slot",
    "--slot: 64px",
    "--edge: var(--rarity, var(--gz-outline-soft))",
    "border: var(--gz-border-thick) solid color-mix(in srgb, var(--edge) 80%, var(--gz-outline))",
    "border-radius: var(--gz-radius-md)",
    "background: radial-gradient(circle at 50% 38%, color-mix(in srgb, var(--rarity, transparent) 22%, transparent), transparent 70%), var(--gz-surface-sunken)",
    "box-shadow: var(--gz-shadow-well)",
  );
  plastic.declares(".gz-slot[data-selected]", "border-color: var(--gz-reward)", "box-shadow: var(--gz-shadow-well), 0 0 0 3px color-mix(in srgb, var(--gz-reward) 55%, transparent)");
  plastic.declares(".gz-slot__icon", "width: 72%", "height: 72%");
  plastic.declares(".gz-slot__qty", "right: 4px", "bottom: 2px", "color: #fff", "font-size: 14px", "-webkit-text-stroke: 3px #2a1c12");
  plastic.declares(".gz-slot__corner", "left: 3px", "top: 3px", "min-width: 16px", "height: 16px", "padding: 0 4px", "border-radius: 6px", "background: var(--gz-outline)", "color: #fff", "font-size: 11px");
  plastic.declares(".gz-slot__meter", "left: 5px", "right: 5px", "bottom: 4px", "height: 4px", "border-radius: 99px", "background: color-mix(in srgb, var(--gz-outline) 25%, transparent)");
  plastic.declares(".gz-slot__meter::after", "background: var(--gz-success)");
  plastic.declares(
    ".gz-slot[data-locked]",
    "background: repeating-linear-gradient(-45deg, transparent 0 6px, color-mix(in srgb, var(--gz-outline) 8%, transparent) 6px 12px), var(--gz-surface-sunken)",
    "color: color-mix(in srgb, var(--gz-text-muted) 70%, transparent)",
  );
  glass.declares(".gz-slot", "border-color: color-mix(in srgb, var(--rarity, rgb(255 255 255)) 55%, transparent)", "border-radius: calc(var(--gz-radius-md) + 4px)");
  glass.declares(".gz-slot", "background: radial-gradient(circle at 50% 38%, color-mix(in srgb, var(--rarity, transparent) 26%, transparent), transparent 70%), var(--gz-glass-fill)");
  glass.declares(".gz-slot", "box-shadow: var(--gz-glass-rim), inset 0 2px 6px rgb(0 0 0 / 0.08)");
  glass.declares(".gz-slot[data-selected]", "box-shadow: var(--gz-glass-rim), 0 0 0 3px color-mix(in srgb, var(--gz-reward) 55%, transparent), var(--gz-glass-float)");
  // What the state keeps is the rule's own: the wash, the edge, the ring of a chosen tile, the meter, the count.
  assert.equal(CHARACTER_SLOT.background, plastic.declaration(".gz-slot", "background"));
  assert.equal(CHARACTER_SLOT.boxShadow, plastic.declaration(".gz-slot", "box-shadow"));
  assert.equal(
    CHARACTER_SLOT.border,
    plastic.declaration(".gz-slot", "border").match(/^var\(--gz-border-thick\) solid (.*)$/)[1],
  );
  assert.equal(CHARACTER_SLOT.selectedRing, plastic.declaration(".gz-slot[data-selected]", "box-shadow").split(", ").slice(1).join(", "));
  assert.equal(CHARACTER_SLOT.meterTrack, plastic.declaration(".gz-slot__meter", "background"));
  assert.equal(CHARACTER_SLOT.meterFill, plastic.declaration(".gz-slot__meter::after", "background"));
  assert.equal(CHARACTER_SLOT.cornerBackground, plastic.declaration(".gz-slot__corner", "background"));
  assert.equal(CHARACTER_SLOT.cornerInk, plastic.declaration(".gz-slot__corner", "color"));
  assert.equal(CHARACTER_SLOT.qtyInk, plastic.declaration(".gz-slot__qty", "color"));
  assert.equal(`${CHARACTER_SLOT.qtyStrokeWidth}px ${CHARACTER_SLOT.qtyStrokeColour}`, plastic.declaration(".gz-slot__qty", "-webkit-text-stroke"));
  assert.equal(CHARACTER_SLOT.lockedBackground, plastic.declaration(".gz-slot[data-locked]", "background"));
  assert.equal(CHARACTER_SLOT.lockedInk, plastic.declaration(".gz-slot[data-locked]", "color"));
  assert.equal(CHARACTER_SLOT_GLASS.border, glass.declaration(".gz-slot", "border-color"));
  assert.equal(CHARACTER_SLOT_GLASS.background, glass.declaration(".gz-slot", "background"));
  assert.equal(CHARACTER_SLOT_GLASS.boxShadow, glass.declaration(".gz-slot", "box-shadow"));
  assert.equal(`${tokens.radius.md} + ${CHARACTER_SLOT_GLASS.radiusExtra}`, glass.declaration(".gz-slot", "border-radius").match(/^calc\(var\(--gz-radius-md\) \+ (\d+)px\)$/)[1] === "4" ? `${tokens.radius.md} + ${CHARACTER_SLOT_GLASS.radiusExtra}` : "");
  // The grid the sheet lays its slots out on: minmax(calc(var(--slot) + 8px), 1fr), --gz-space-2 apart.
  const m = characterMetrics("full", 56, 2);
  const layout = layoutCharacter(460, SHEET, m, measure);
  assert.deepEqual([layout.equip[0].slot.width, layout.equip[0].slot.height], [56, 56]);
  // 428px of inner room lays 6 columns of (428 - 5*8) / 6; each tile centres in its cell, its label under it.
  const track = (428 - 5 * 8) / 6;
  assert.ok(Math.abs(layout.equip[0].slot.x - (16 + (track - 56) / 2)) < 1e-9);
  assert.equal(layout.equip[1].slot.x, layout.equip[0].slot.x + track + 8);
  assert.equal(layout.equip[0].label.y, layout.equip[0].slot.y + 56 + 4);
});

test("the board is laid out as .gz-character lays its grid out, full and compact", () => {
  const m = characterMetrics("full", 56, 2);
  const layout = layoutCharacter(460, SHEET, m, measure);
  const inner = 460 - 2 * m.padding;
  // The top row: portrait at the left, the id block beside it, the chip standing out of the portrait's corner.
  assert.deepEqual([layout.portrait.x, layout.portrait.width], [m.padding, m.portraitSide]);
  assert.deepEqual([layout.name.x, layout.name.width], [m.padding + 96 + m.topGap, measure("Mai", "name").width]);
  assert.equal(layout.rarity.height, 22);
  assert.equal(layout.rarity.x, layout.title.x + layout.title.width + m.titleGap);
  // The xp bar: the head's line, 4px, the 14px track, as wide as the room the portrait leaves.
  assert.deepEqual([layout.xp.label.x, layout.xp.track.width, layout.xp.track.height], [m.padding + 96 + m.topGap, inner - 96 - m.topGap, 14]);
  assert.equal(layout.xp.track.y, layout.xp.label.y + LINE.title + 4);
  // The blocks stand a grid gap apart; the sheet is as tall as its content and its padding.
  assert.equal(layout.desc.width, inner);
  assert.ok(layout.height > m.padding * 2 + layout.top.height);
  // The attribute tiles: 3 columns of (428 - 12) / 3, each 2*6 + the head's line tall, 6px apart.
  const track = (inner - 2 * 6) / 3;
  assert.deepEqual([layout.attrs[0].tile.width, layout.attrs[0].tile.height], [track, 2 * 6 + LINE.title]);
  assert.equal(layout.attrs[1].tile.x, layout.attrs[0].tile.x + track + 6);
  const [str] = layout.attrs;
  assert.deepEqual([str.value.x + str.value.width + 4 + str.bonus.width], [str.tile.x + str.tile.width - 10]);
  assert.equal(str.good, true);
  assert.equal(layout.attrs[1].bonus, null);
  // A compact sheet carries no status, description, attributes or equipment, as the 2D one renders none.
  const compact = layoutCharacter(300, { name: "Bình", portrait: true, level: 4, xp: { value: 120, max: 400 }, bars: [{ id: "hp", label: "Health", value: 55, max: 80 }] }, characterMetrics("compact", 56, 0), measure);
  assert.deepEqual([compact.status, compact.desc, compact.attrs, compact.equip], [[], null, [], []]);
  assert.equal(compact.bars.length, 1);
  assert.deepEqual([compact.portrait.width, compact.xp.track.width], [64, 300 - 24 - 64 - 16]);
  // The level chip stands right -10px bottom -10px of the portrait, the rule's own offset.
  assert.equal(layout.level.x, layout.portrait.x + layout.portrait.width + 10 - layout.level.width);
  assert.equal(layout.level.y, layout.portrait.y + layout.portrait.height + 10 - layout.level.height);
});

test("the gear's +/- is the 2D component's own, in the inks the rule names", () => {
  // The 2D arithmetic, held line for line.
  for (const line of [
    'data-good={a.bonus > 0 || undefined}',
    '{a.bonus > 0 ? `+${a.bonus}` : a.bonus}',
  ]) {
    assert.ok(twoDee.includes(line), `the 2D bonus no longer says "${line}"`);
  }
  assert.deepEqual(characterBonus(2), { text: "+2", good: true });
  assert.deepEqual(characterBonus(-1), { text: "-1", good: false });
  assert.deepEqual(characterBonus(0), { text: "0", good: false });
  // The inks are the rule's: danger pulled to the text, and the plain success of a good one.
  assert.equal(CHARACTER_BONUS.ink, "var(--gz-danger-ink)");
  assert.equal(CHARACTER_BONUS.good, "var(--gz-success)");
  assert.equal(cssColorText(CHARACTER_BONUS.ink, withRoot), cssColorText(plastic.declaration(ROOT, "--gz-danger-ink"), theme));
  assert.equal(cssColorText(CHARACTER_BONUS.good, theme), palette.success.toLowerCase());
  assert.equal(cssColorText(CHARACTER_LEVEL.ink, theme), palette.rewardText.toLowerCase());
});

test("the sheet is the rules composed: painted from their words, built from the kit's own parts", () => {
  // The board paints the shared game board's own background and light; the drop is the wall of the block.
  assert.ok(spatial.includes("paintBackground(ctx, CHARACTER_BOARD.background, read, face, k)"), "the board is the rule's own background");
  assert.ok(spatial.includes("cssInsetShadows(CHARACTER_BOARD.boxShadow, read)"), "the light along the top edge is the rule's own box-shadow");
  assert.ok(spatial.includes("depth={glass ? undefined : tokens.depth.lift}"), "the drop stands at --gz-depth-lift");
  assert.ok(spatial.includes("wall={colors.surfaceWall}"), "the wall is the board's own --gz-surface-wall");
  assert.ok(spatial.includes("fillAlpha={glass ? tokens.glass.board : undefined}"), "under glass the board is the surface at --gz-glass-board");
  assert.ok(spatial.includes("shadow={CHARACTER_GLASS.boxShadow}"), "the soft drops are the glass rule's own");
  // The portrait, the chip and the tiles paint the rules' own words, never a colour of their own.
  assert.ok(spatial.includes("paintBackground(ctx, CHARACTER_PORTRAIT.background, reads,"), "the portrait's stage is the rule's own radial");
  assert.ok(spatial.includes("inkOf(glass ? CHARACTER_PORTRAIT_GLASS.border : CHARACTER_PORTRAIT.border)"), "the ring is the rule's own mix of the rarity");
  assert.ok(spatial.includes("shadow={glass ? GLASS_FLOAT : `0 4px 0 ${colors.outline}`}"), "the portrait's drop is the rule's own, resolved for the cast");
  assert.ok(spatial.includes('inkOf("var(--gz-reward)")'), "the chip's face is --gz-reward");
  assert.ok(spatial.includes('paintGradient(ctx, "var(--gz-shadow-plastic)", read,'), "the chip wears the dome of the kit, the rule's own first layer");
  assert.ok(spatial.includes("inkOf(CHARACTER_LEVEL.ink)"), "the level is in --gz-reward-text");
  assert.ok(spatial.includes("paintBackground(ctx, CHARACTER_ATTR_GLASS.background, read,"), "a glass tile lies at half its sunken tone, the rule's own");
  assert.ok(spatial.includes("paintBackground(ctx, locked ? CHARACTER_SLOT.lockedBackground : look.background, reads,"), "a slot tile paints the wash of the rule, or the stripes of a locked one");
  assert.ok(spatial.includes('inkOf("color-mix(in srgb, var(--gz-reward) 55%, transparent)")'), "the chosen tile's ring is the rule's own");
  assert.ok(spatial.includes("{ stroke: { width: CHARACTER_SLOT.qtyStrokeWidth, color: CHARACTER_SLOT.qtyStrokeColour } }"), "the stack count wears the rule's own stroke");
  // The bars and the chips are the kit's own parts, on the board.
  assert.ok(spatial.includes("<SpatialProgress"), "the bars are the kit's own progress bars");
  assert.ok(spatial.includes('size="sm"'), "the bars stand at the sm track .gz-statbar stands at");
  assert.ok(spatial.includes("<SpatialBadge"), "the status chips are the kit's own badges");
  assert.ok(spatial.includes("variant={chip.tone ?? \"default\"}"), "a chip is the badge variant of its tone");
  // A slot is a control on the mirror, chosen in the ring, pressing back the slot as the 2D onClick does.
  assert.ok(spatial.includes("useSpatialControl({"), "a slot takes the pointer, the keyboard and the mirror");
  assert.ok(spatial.includes("onEquipmentSelect?.(data)"), "a press hands the slot back");
  assert.ok(spatial.includes('registerMirror({ id: controlId, kind: "panel", label: character.name })'), "the sheet is a named board on the mirror");
  assert.ok(progress.includes('kind: "progress", label, value: state.now, min: 0, max, pending, invalid: error'), "a bar registers its value and range");
  // The level chip: its two layers are painted inside its rounded edge, as a 2D background is, and its planes
  // stand a gap apart — the chip over the portrait's face and art, its label over the chip's own face. The dome
  // painted to the corners of the square face showed as a light square round the chip; on one plane with the
  // chip's face, the label fought it for depth and showed in fragments.
  const dome = spatial.slice(spatial.indexOf('paintGradient(ctx, "var(--gz-shadow-plastic)') - 420, spatial.indexOf('paintGradient(ctx, "var(--gz-shadow-plastic)'));
  assert.ok(/drawRoundedRect\(ctx, inner\.x, inner\.y, inner\.w, inner\.h, inner\.h \/ 2\);\n\s*ctx\.clip\(\);\n/.test(dome), "the chip's dome is painted inside its rounded edge");
  assert.ok(spatial.includes("const LEVEL_Z = { over: 3 * SPATIAL_PLANE_GAP, label: 2 * SPATIAL_PLANE_GAP };"), "the chip stands a gap above the portrait, and its label a gap above the chip");
  assert.ok(spatial.includes("<group position={[levelAt![0], levelAt![1], LEVEL_Z.over]}>") && spatial.includes("z={LEVEL_Z.label}"), "and each of its planes is placed where that says");
  // It comes after the portrait in the order of the face too — its drop on the portrait, the chip on it, the
  // label on the chip — since three.js draws by each mesh's origin and not by what overlaps.
  assert.ok(spatial.includes("const LEVEL_ORDER = { over: 4, label: 3 };"), "the chip's planes come four steps up the face's order, its label three on");
  assert.ok(
    spatial.includes("<SpatialOrderContext.Provider value={order + LEVEL_ORDER.over}>") && spatial.includes("renderOrder={order + LEVEL_ORDER.over + LEVEL_ORDER.label}"),
    "and are drawn in that order",
  );
  // The level stands in the middle of its chip (.gz-character__level: place-items center). A block is painted from
  // the top of its first line box: it starts half its own size up and left of the middle. (It started at the
  // middle, and the level stood low and to the right.)
  plastic.declares(".gz-character__level", "display: grid", "place-items: center");
  assert.ok(
    spatial.includes("const at = { x: 1 + (side.width - levelBlock.width) / 2, y: 1 + (side.height - levelBlock.height) / 2 };"),
    "the level is centred in the chip",
  );
  assert.ok(!spatial.includes('{ x: (layout.level!.width / 2) * k, y: (layout.level!.height / 2) * k }, "center"'), "and no longer starts at the middle");
  // The actions under the sheet are the kit's own small buttons, each where its row laid it out, in the variant
  // the 2D one asks for.
  assert.ok(spatial.includes("actions?: SpatialCharacterAction[];"), "the sheet takes the app's actions, as the 2D one does");
  assert.ok(
    spatial.includes('<SpatialButton key={id} id={id} label={action.label} variant={variant} disabled={action.disabled} onPress={action.onPress} box={box} size="sm" />'),
    "each is the kit's small button, at the box its row laid out",
  );
  assert.ok(spatial.includes('variant: ITEMINFO_ACTION_VARIANT[action.variant ?? "default"]'), "in the variant the 2D one asks for: the primary by default, as the 2D Button's");
  assert.ok(spatial.includes('role === "label" ? "label-sm"'), "an action's label is read as the small button sets it");
  assert.ok(spatial.includes("characterMetrics(variant, slotSize, glass ? 0 : 2, glass ? 0 : BUTTON.border)"), "a capsule under Liquid Glass has no border");
  // Nothing is a colour literal: the painters read the rules.
  const code = spatial.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  assert.ok(!/["'][#][0-9a-fA-F]{3,8}["']/.test(code) && !/\brgba?\(/.test(code), "no colour literal in the component");
  // The rarity colour comes from the same table the item card reads, and --edge always has its fallback.
  assert.ok(spatial.includes('"--edge": colour ?? "var(--gz-outline-soft)"'), "--edge is set with --rarity, on the rule's own fallback");
  assert.equal(rarityColour("rare"), "var(--gz-rarity-rare)");
});

test("the page stands in the Game kit and shows the demo", () => {
  const entry = source("../src/docs/entries/spatial-character-info.ts");
  assert.equal(entry.match(/section: "([^"]+)"/)[1], "Game kit");
  assert.ok(entry.includes('id: "spatial-character-info-demo"'), "the page shows the demo");
  assert.ok(entry.includes("onEquipmentSelect, actions"), "and names the actions among the sheet's props");
  // The demo gives the sheet the 2D demo's two actions, and stands its two sheets by the stage rule: nothing of
  // it is hand-placed, and nothing of it is cut.
  const demo = source("../src/docs/examples/spatial-character-info-demo.tsx");
  assert.ok(demo.includes('{ id: "visit", label: "Visit farm", variant: "reward"') && demo.includes('{ id: "gift", label: "Send gift", variant: "secondary"'), "the demo's actions are the 2D demo's");
  assert.ok(demo.includes(`<MeasuredBoard distance={CAMERA.distance} gap={tokens.space["6"]}>`), "the sheets stand in a row for what they draw, by the stage rule");
  assert.ok(!demo.includes("position={["), "nothing of the demo is hand-placed");
  // The 2D component imports the piece this one is built beside: the kit's own item card.
  assert.ok(twoDee.includes('from "./item-info"'), "the 2D sheet wears the item card's tooltip on its slots");
});
