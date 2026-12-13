// The perk picker's state (src/spatial/perk-picker-state.ts) held against the rule that draws it (.gz-perks in
// components.css and glass.css) and the 2D component it copies (src/components/ui/perk-picker.tsx): the card's
// declarations and states, the numbers of the layout, the labels, the press that chooses or confirms, the row.
// Run: node --import ./tests/resolve-ts.mjs --test tests/spatial-perk-picker.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { glass, plastic } from "./kit-css.mjs";
import {
  PERK_CARD_RULE,
  PERK_PICKER,
  PERK_PICKER_LABELS,
  cardLabel,
  cardLift,
  cardsInRow,
  chosenText,
  fill,
  isLocked,
  levelText,
  lockReason,
  plainName,
  pressOutcome,
  revealKey,
  rowCardWidth,
  rowColumns,
  rowsOf,
  stepChoice,
  tabStopId,
} from "../src/spatial/perk-picker-state.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const twoD = source("../src/components/ui/perk-picker.tsx");
const css = source("../src/styles/components.css");
const glassCss = source("../src/styles/glass.css");
const spatial = source("../src/spatial/components/spatial-perk-picker.tsx");

const perks = [
  { id: "a", name: "Fire Ring", rarity: "rare", level: 0 },
  { id: "b", name: "Iron Heart", rarity: "epic", level: 2, maxLevel: 3 },
  { id: "c", name: "Locked Charm", locked: "Needs level 5" },
  { id: "d", name: "Old Coin", locked: true },
  { id: "e", name: "Moon Leaf", level: 3, maxLevel: 3 },
];

test("the card is drawn with the declarations of .gz-perks__card, as the stylesheet writes them", () => {
  plastic.declares(".gz-perks__card", ...PERK_CARD_RULE.base);
  plastic.declares(".gz-perks__card[data-selected]", PERK_CARD_RULE.selected);
  plastic.declares(".gz-perks__card[data-locked]", PERK_CARD_RULE.locked, PERK_CARD_RULE.lockedShadow);
  plastic.declares(".gz-perks__card:hover:not([data-locked])", PERK_CARD_RULE.hover);
  plastic.declares(".gz-perks__card:active:not([data-locked])", PERK_CARD_RULE.press);
  plastic.declares(".gz-perks__card:focus-visible", PERK_CARD_RULE.focus);
  plastic.declares(".gz-perks__check", PERK_CARD_RULE.check, PERK_CARD_RULE.checkBackground, PERK_CARD_RULE.checkColour, PERK_CARD_RULE.checkBox);
  plastic.declares(".gz-perks__level", PERK_CARD_RULE.level);
  plastic.declares(".gz-perks__level[data-new]", PERK_CARD_RULE.levelNew);
  assert.ok(css.includes(PERK_CARD_RULE.wideCards), "the wide row of cards is not the one .gz-perks__cards writes");
});

test("the glass half of the card keeps its rim and its sheen, as glass.css writes them", () => {
  glass.declares(".gz-perks__card[data-selected]", "box-shadow: var(--gz-glass-rim), 0 0 0 4px color-mix(in srgb, var(--gz-reward) 75%, transparent), 0 16px 30px -12px rgb(0 0 0 / 0.35)");
  glass.declares(".gz-perks__card[data-locked]", "border-color: color-mix(in srgb, var(--gz-outline) 35%, transparent)", "box-shadow: var(--gz-glass-rim)");
  assert.ok(glassCss.includes(".gz-perks__card:where(:not([data-locked]))"), "glass.css no longer draws the unlocked card by :where");
});

test("the numbers of the layout are the rule's own, in design px", () => {
  assert.equal(PERK_PICKER.wideWidth, 560, "the container breakpoint");
  assert.equal(PERK_PICKER.cardMinHeight, 56);
  assert.equal(PERK_PICKER.cardPadY, 12);
  assert.equal(PERK_PICKER.cardPadX, 14);
  assert.equal(PERK_PICKER.cardsGap, 12);
  assert.equal(PERK_PICKER.cardsPadX, 10);
  assert.equal(PERK_PICKER.wideCardMax, 240);
  assert.equal(PERK_PICKER.iconSize, 64);
  assert.equal(PERK_PICKER.wideIconSize, 84);
  assert.equal(PERK_PICKER.checkSize, 28);
  assert.equal(PERK_PICKER.checkOffset, 11);
  assert.equal(PERK_PICKER.popDuration, 440);
  assert.equal(PERK_PICKER.popStagger, 90);
  assert.equal(PERK_PICKER.footGap, 10);
  assert.equal(PERK_PICKER.selectedLift, 6);
  assert.equal(PERK_PICKER.hoverLift, 3);
  assert.equal(PERK_PICKER.pressLift, 2);
  assert.equal(PERK_PICKER.maxRow, 4);
});

test("the labels are the 2D defaults, word for word", () => {
  for (const text of ["Pick a perk", "New", "Lv {from} → {to}", "Max", "Take it", "Reroll", "Skip", "{name} chosen", "Locked", "No perks to offer."]) {
    assert.ok(twoD.includes(`"${text}"`), `the 2D default "${text}" is gone`);
  }
  assert.equal(PERK_PICKER_LABELS.upgrade, "Lv {from} → {to}");
});

test("fill and the level line are the 2D helpers, held by their source", () => {
  assert.ok(twoD.includes("const fill = (text: string, vars: Record<string, string | number>) => text.replace(/\\{(\\w+)\\}/g, (m, k) => (k in vars ? String(vars[k]) : m));"), "fill is no longer the 2D fill");
  assert.equal(fill("Lv {from} → {to}", { from: 2, to: 3 }), "Lv 2 → 3");
  assert.equal(fill("{name} chosen", { name: "Fire" }), "Fire chosen");
  assert.equal(fill("{missing}", {}), "{missing}");
  assert.equal(levelText({ id: "x", name: "x" }), null, "no level, no line");
  assert.equal(levelText({ id: "x", name: "x", level: 0, maxLevel: 3 }), "New");
  assert.equal(levelText({ id: "x", name: "x", level: 2, maxLevel: 3 }), "Lv 2 → 3");
  assert.equal(levelText({ id: "x", name: "x", level: 3, maxLevel: 3 }), "Max");
  assert.equal(levelText({ id: "x", name: "x", level: 4, maxLevel: 3 }), "Max", "a perk past its max is at max");
});

test("a card's aria label says its name, its level and why it is locked", () => {
  assert.equal(cardLabel(perks[0]), "Fire Ring, New");
  assert.equal(cardLabel(perks[1]), "Iron Heart, Lv 2 → 3");
  assert.equal(cardLabel(perks[2]), "Locked Charm, Needs level 5");
  assert.equal(cardLabel(perks[3]), "Old Coin, Locked");
  assert.equal(cardLabel({ id: "q", name: "Q", label: "Plain Q" }), "Plain Q");
  assert.equal(plainName({ id: "z", name: "" }), "", "an empty name is an empty name");
  assert.equal(lockReason(perks[2]), "Needs level 5");
  assert.equal(lockReason(perks[3]), "Locked");
  assert.equal(isLocked(perks[2]), true);
  assert.equal(isLocked(perks[0]), false);
  assert.equal(chosenText(perks[1]), "Iron Heart chosen");
});

test("a press chooses an unchosen card, confirms the chosen one, and a locked card does nothing", () => {
  assert.equal(pressOutcome(perks[0], null), "select");
  assert.equal(pressOutcome(perks[0], "b"), "select");
  assert.equal(pressOutcome(perks[1], "b"), "confirm");
  assert.equal(pressOutcome(perks[2], null), "none");
  assert.equal(pressOutcome(perks[2], "c"), "none", "a locked card is never confirmed");
  assert.equal(pressOutcome(perks[0], perks[0].id), "confirm", "a double press: the second press of the chosen card confirms");
});

test("the tab stop is the chosen card, else the first that can be chosen", () => {
  assert.equal(tabStopId(perks, "b"), "b");
  assert.equal(tabStopId(perks, "c"), "a", "a locked choice is not the tab stop");
  assert.equal(tabStopId(perks, null), "a");
  assert.equal(tabStopId([perks[2], perks[3]], null), undefined);
});

test("the arrows step through the cards that can be chosen, wrapping round", () => {
  assert.equal(stepChoice(perks, "a", 1), "b");
  assert.equal(stepChoice(perks, "b", 1), "e", "the locked ones are skipped");
  assert.equal(stepChoice(perks, "e", 1), "a", "the end wraps to the start");
  assert.equal(stepChoice(perks, "a", -1), "e");
  assert.equal(stepChoice(perks, "a", "last"), "e");
  assert.equal(stepChoice(perks, "e", "first"), "a");
  assert.equal(stepChoice([perks[2]], "c", 1), undefined);
});

test("the reveal replays when the set of ids changes", () => {
  assert.notEqual(revealKey(perks), revealKey(perks.slice(1)));
  assert.equal(revealKey(perks), revealKey(perks.map((p) => ({ ...p, name: "renamed" }))), "names do not replay the reveal");
});

test("the row: four cards sit two by two between 560 and 720px, and a list is never a row", () => {
  assert.equal(cardsInRow(undefined, 560), true);
  assert.equal(cardsInRow(undefined, 559), false);
  assert.equal(cardsInRow("cards", 100), true);
  assert.equal(cardsInRow("list", 1000), false);
  assert.equal(rowColumns(3, 600), 3);
  assert.equal(rowColumns(4, 600), 2);
  assert.equal(rowColumns(4, 720), 4);
  assert.equal(rowColumns(6, 900), 4, "the rule caps the row at four");
  assert.equal(rowCardWidth(3, 900, true), 240, "a card is never wider than 240px");
  assert.equal(rowCardWidth(3, 600, true), (580 - 2 * 16) / 3);
  assert.equal(rowCardWidth(1, 300, false), 280, "a list card is the width less its cards padding");
  assert.deepEqual(rowsOf([1, 2, 3, 4, 5], 2), [[1, 2], [3, 4], [5]]);
});

test("the lift follows the state: chosen up 6, hovered up 3, pressed down 2, locked none", () => {
  assert.equal(cardLift({ selected: true, hovered: true, pressed: true, locked: false }), 6);
  assert.equal(cardLift({ selected: false, hovered: true, pressed: false, locked: false }), 3);
  assert.equal(cardLift({ selected: false, hovered: false, pressed: true, locked: false }), -2);
  assert.equal(cardLift({ selected: true, hovered: false, pressed: false, locked: true }), 0);
});

test("the component draws every card through the mirror as a radio of the 2D radiogroup", () => {
  assert.ok(spatial.includes('role: "radio"') || spatial.includes('role="radio"') || spatial.includes("role: \"radio\""), "a card is not a radio on the mirror");
  assert.ok(spatial.includes("useSpatialGroup"), "the cards are not in a radiogroup");
  assert.ok(spatial.includes('"radiogroup"'), "the group is not a radiogroup");
  assert.ok(spatial.includes("pressOutcome"), "the press is not the state module's");
  assert.ok(!/rgb\(|#[0-9a-f]{3,8}\b|getContext\(/i.test(spatial), "the component holds a colour literal or a canvas");
});

test("one negative: a number of the rule changed by one unit is named by the stylesheet", () => {
  assert.throws(() => plastic.declares(".gz-perks__card", "min-height: 57px"), /min-height/);
  assert.throws(() => plastic.declares(".gz-perks__card[data-selected]", "box-shadow: 0 0 0 5px var(--gz-reward), 0 10px 0 var(--gz-outline), 0 0 18px color-mix(in srgb, var(--gz-reward) 55%, transparent)"));
});
