// The pause menu's state (src/spatial/game-menu-state.ts) held against the rule that draws it (.gz-gamemenu in
// components.css) and the 2D component it copies (src/components/ui/game-menu.tsx): the board and the item's numbers,
// the declarations, what a press does, where Escape goes, the grouping of the settings and the tabs.
// Run: node --import ./tests/resolve-ts.mjs --test tests/spatial-game-menu.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { glass, plastic } from "./kit-css.mjs";
import {
  GAME_MENU,
  GAME_MENU_LABELS,
  GAME_MENU_RULE,
  activeSection,
  confirmInRow,
  escapeOutcome,
  groupSections,
  menuItems,
  pickOutcome,
  primaryItemId,
  settingRowHeight,
  settingsAsTabs,
  sliderText,
  sliderValue,
} from "../src/spatial/game-menu-state.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const twoD = source("../src/components/ui/game-menu.tsx");
const css = source("../src/styles/components.css");
const spatial = source("../src/spatial/components/spatial-game-menu.tsx");

test("the board and its parts are drawn with the declarations of .gz-gamemenu, as the stylesheet writes them", () => {
  plastic.declares(".gz-gamemenu", ...GAME_MENU_RULE.root);
  plastic.declares('.gz-gamemenu[data-view="settings"]', GAME_MENU_RULE.rootSettings);
  plastic.declares(".gz-gamemenu__item.gz-button", ...GAME_MENU_RULE.item);
  plastic.declares('.gz-gamemenu__item[aria-disabled="true"]', ...GAME_MENU_RULE.itemDisabled);
  plastic.declares(".gz-gamemenu__icon", ...GAME_MENU_RULE.icon);
  plastic.declares(".gz-gamemenu__text small", ...GAME_MENU_RULE.textSmall);
  plastic.declares(".gz-gamemenu__list", ...GAME_MENU_RULE.list);
  plastic.declares(".gz-gamemenu__confirm", ...GAME_MENU_RULE.confirm);
  plastic.declares(".gz-gamemenu__buttons", ...GAME_MENU_RULE.buttons);
  plastic.declares(".gz-gamemenu__row", ...GAME_MENU_RULE.row);
  plastic.declares(".gz-gamemenu__bar", ...GAME_MENU_RULE.bar);
  plastic.declares(".gz-gamemenu__settings", ...GAME_MENU_RULE.settings);
  plastic.declares(".gz-gamemenu__sections", ...GAME_MENU_RULE.sections);
  plastic.declares(".gz-gamemenu__heading", ...GAME_MENU_RULE.heading);
  plastic.declares(".gz-gamemenu__info", ...GAME_MENU_RULE.info);
  plastic.declares(".gz-gamemenu__desc", ...GAME_MENU_RULE.desc);
  plastic.declares(".gz-gamemenu__slider", ...GAME_MENU_RULE.slider);
  plastic.declares(".gz-gamemenu__value", ...GAME_MENU_RULE.value);
  assert.ok(css.includes(GAME_MENU_RULE.rowWide), "the wide row is not the one the stylesheet writes");
});

test("the numbers are the rule's own, in design px", () => {
  assert.equal(GAME_MENU.width, 420);
  assert.equal(GAME_MENU.settingsWidth, 680);
  assert.equal(GAME_MENU.itemMinHeight, 56);
  assert.equal(GAME_MENU.itemPadY, 8);
  assert.equal(GAME_MENU.listGap, 14);
  assert.equal(GAME_MENU.icon, 30);
  assert.equal(GAME_MENU.rowPadY, 12);
  assert.equal(GAME_MENU.rowRule, 2);
  assert.equal(GAME_MENU.wideRowBelow, 640);
  assert.equal(GAME_MENU.controlMin, 200);
  assert.equal(GAME_MENU.controlMax, 270);
  assert.equal(GAME_MENU.buttonsGap, 14);
  assert.equal(GAME_MENU.wideButtonsBelow, 480);
  assert.equal(GAME_MENU.disabledAlpha, 0.55);
});

test("the labels are the 2D defaults, word for word", () => {
  for (const text of ["Settings", "Back", "Cancel", "Are you sure?", "Menu"]) assert.ok(twoD.includes(`"${text}"`), `the 2D default "${text}" is gone`);
  assert.equal(GAME_MENU_LABELS.sure, "Are you sure?");
});

test("a press: disabled does nothing, the settings item opens the settings, a question asks, anything else acts", () => {
  const settingsId = "settings";
  assert.equal(pickOutcome({ id: "resume", label: "Resume", disabled: true }, true, settingsId), "none");
  assert.equal(pickOutcome({ id: "settings", label: "Settings" }, true, settingsId), "settings");
  assert.equal(pickOutcome({ id: "settings", label: "Settings" }, false, settingsId), "action", "no settings, no settings view");
  assert.equal(pickOutcome({ id: "quit", label: "Quit", confirm: "Quit without saving?" }, true, settingsId), "confirm");
  assert.equal(pickOutcome({ id: "save", label: "Save" }, true, settingsId), "action");
});

test("a Settings item is added at the end when there are settings and no item has its id", () => {
  const items = [{ id: "resume", label: "Resume" }, { id: "quit", label: "Quit" }];
  assert.deepEqual(menuItems(items, true, "settings", "Settings").map((i) => i.id), ["resume", "quit", "settings"]);
  assert.deepEqual(menuItems(items, false, "settings", "Settings").map((i) => i.id), ["resume", "quit"]);
  const own = [{ id: "options", label: "Options" }];
  assert.deepEqual(menuItems(own, true, "options", "Settings").map((i) => i.id), ["options"], "an item with the id is the settings item");
});

test("the primary item is the flagged one, else the first that is neither destructive nor disabled", () => {
  assert.equal(primaryItemId([{ id: "a", label: "A" }, { id: "b", label: "B", primary: true }]), "b");
  assert.equal(primaryItemId([{ id: "quit", label: "Quit", destructive: true }, { id: "resume", label: "Resume" }]), "resume");
  assert.equal(primaryItemId([{ id: "x", label: "X", disabled: true }, { id: "y", label: "Y", destructive: true }]), undefined);
});

test("Escape goes out of a question first, then back from the settings, then closes", () => {
  assert.equal(escapeOutcome(true, "settings"), "cancel-confirm");
  assert.equal(escapeOutcome(false, "settings"), "to-main");
  assert.equal(escapeOutcome(false, "main"), "close");
});

test("the settings group into sections in the order each name first appears, and the shown tab is held", () => {
  const settings = [
    { id: "music", section: "Audio", type: "slider" },
    { id: "fullscreen", section: "Display", type: "switch" },
    { id: "sfx", section: "Audio", type: "slider" },
  ];
  const sections = groupSections(settings);
  assert.deepEqual(sections.map(([n, list]) => [n, list.map((s) => s.id)]), [["Audio", ["music", "sfx"]], ["Display", ["fullscreen"]]]);
  assert.equal(activeSection(sections, "Display"), "Display");
  assert.equal(activeSection(sections, "Nope"), "Audio", "an unknown tab shows the first section");
  assert.equal(activeSection([], "x"), undefined);
});

test("tabs from 640px, a list below; the two forced layouts ignore the width", () => {
  assert.equal(settingsAsTabs("auto", 639), false);
  assert.equal(settingsAsTabs("auto", 640), true);
  assert.equal(settingsAsTabs("tabs", 100), true);
  assert.equal(settingsAsTabs("list", 1000), false);
});

test("a slider reads its range's minimum when it holds no number, and its text is the app's format or the number", () => {
  assert.equal(sliderValue({ min: 10 }, undefined), 10);
  assert.equal(sliderValue({}, 40), 40);
  assert.equal(sliderText({ id: "m", section: "A", type: "slider" }, 40), "40");
  assert.equal(sliderText({ id: "m", section: "A", type: "slider" }, 40, (s, v) => `${v}%`), "40%");
});

test("a row is its info and its control, stacked under 640px and side by side from there on", () => {
  assert.equal(settingRowHeight(40, 44, false), 40 + 8 + 44 + 24 + 2);
  assert.equal(settingRowHeight(40, 44, true), 44 + 24 + 2);
  assert.equal(confirmInRow(479), false);
  assert.equal(confirmInRow(480), true);
});

test("the component draws its controls through the twins, with the 2D labels on the mirror", () => {
  assert.ok(spatial.includes("SpatialDialog"), "the board is not a SpatialDialog");
  assert.ok(spatial.includes("SpatialSlider") && spatial.includes("SpatialSwitch") && spatial.includes("SpatialSelect") && spatial.includes("SpatialToggleGroup"), "a control kind is missing");
  assert.ok(spatial.includes("SpatialTabs"), "the settings tabs are not SpatialTabs");
  assert.ok(spatial.includes("pickOutcome") && spatial.includes("escapeOutcome"), "the press or Escape is not the state module's");
  assert.ok(!/rgb\(|rgba\(|#[0-9a-f]{3,8}\b|getContext\(/i.test(spatial), "the component holds a colour literal or a canvas");
});

test("one negative: a number of the rule changed by one unit is named by the stylesheet", () => {
  assert.throws(() => plastic.declares(".gz-gamemenu__item.gz-button", "min-height: 57px"), /min-height/);
});
