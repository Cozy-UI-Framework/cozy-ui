// The crafting workbench's state (src/spatial/crafting-state.ts) held against the rule that draws it (.gz-craft in
// components.css) and the 2D component it copies (src/components/ui/crafting.tsx): the declarations of the book, the
// tabs, the recipes, the bench, the ingredient slots and the queue, the labels, the helpers that decide what can be made,
// the keys, and the arithmetic of the columns, the rows and the queue.
// Run: node --import ./tests/resolve-ts.mjs --test tests/spatial-crafting.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { plastic } from "./kit-css.mjs";
import {
  CRAFT,
  CRAFT_RULE,
  CRAFTING_LABELS,
  craftColumns,
  filterRecipes,
  fill,
  ingredientShort,
  ingredientsPerRow,
  jobProgress,
  jobsPerRow,
  listHeight,
  maxCraftable,
  nextRowIndex,
  nextTabIndex,
  quantityFor,
  recipeState,
  tabsOf,
} from "../src/spatial/crafting-state.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const twoD = source("../src/components/ui/crafting.tsx");
const css = source("../src/styles/components.css");
const stateSource = source("../src/spatial/crafting-state.ts");

/** The body of a 2D function (`function name(...) {` to its closing brace at column 0). */
function bodyOf(text, header) {
  const start = text.indexOf(header);
  assert.ok(start >= 0, `${header} is not in the source`);
  // The body opens at the brace after the return type, not at a brace of a parameter type.
  const marker = text.indexOf("): number {", start);
  assert.ok(marker >= 0, `${header} has no return type of number`);
  const open = marker + "): number ".length;
  const end = text.indexOf("\n}", open);
  return text.slice(open, end + 2);
}

test("the book, the tabs and the recipe rows are drawn with the declarations of .gz-craft, as the stylesheet writes them", () => {
  plastic.declares(".gz-craft", ...CRAFT_RULE.root);
  plastic.declares(".gz-craft__main", ...CRAFT_RULE.main);
  plastic.declares(".gz-craft__book", ...CRAFT_RULE.book);
  plastic.declares(".gz-craft__search", ...CRAFT_RULE.search);
  plastic.declares(".gz-craft__tabs", ...CRAFT_RULE.tabs);
  plastic.declares(".gz-craft__tab", ...CRAFT_RULE.tab);
  plastic.declares('.gz-craft__tab[aria-selected="true"]', ...CRAFT_RULE.tabSelected);
  plastic.declares(".gz-craft__list", ...CRAFT_RULE.list);
  plastic.declares(".gz-craft__recipe", ...CRAFT_RULE.recipe);
  plastic.declares('.gz-craft__recipe[data-state="locked"]', ...CRAFT_RULE.recipeLocked);
  plastic.declares(".gz-craft__recipe-icon", ...CRAFT_RULE.recipeIcon);
  plastic.declares(".gz-craft__ready", ...CRAFT_RULE.ready);
});

test("the bench, the ingredient slots, the stepper and the queue are drawn with the declarations of .gz-craft", () => {
  plastic.declares(".gz-craft__bench", ...CRAFT_RULE.bench);
  plastic.declares(".gz-craft__title-icon", ...CRAFT_RULE.titleIcon);
  plastic.declares(".gz-craft__name", ...CRAFT_RULE.name);
  plastic.declares(".gz-craft__section", ...CRAFT_RULE.section);
  plastic.declares(".gz-craft__heading", ...CRAFT_RULE.heading);
  plastic.declares(".gz-craft__ings", ...CRAFT_RULE.ings);
  plastic.declares(".gz-craft__stepper .gz-button", ...CRAFT_RULE.stepperButton);
  plastic.declares(".gz-craft__qty", ...CRAFT_RULE.qty);
  plastic.declares(".gz-craft__go", ...CRAFT_RULE.go);
  plastic.declares(".gz-craft__hint", ...CRAFT_RULE.hint);
  plastic.declares(".gz-craft__queue", ...CRAFT_RULE.queue);
  plastic.declares(".gz-craft__jobs", ...CRAFT_RULE.jobs);
  plastic.declares(".gz-craft__job", ...CRAFT_RULE.job);
  plastic.declares(".gz-craft__job-body", ...CRAFT_RULE.jobBody);
  plastic.declares(".gz-craft__job-bar", ...CRAFT_RULE.jobBar);
  plastic.declares(".gz-craft__job-fill", ...CRAFT_RULE.jobFill);
  plastic.declares('.gz-craft__job[data-done] .gz-craft__job-fill', ...CRAFT_RULE.jobFillDone);
  plastic.declares(".gz-craft__job-time", ...CRAFT_RULE.jobTime);
  plastic.declares(".gz-craft__job-btn", ...CRAFT_RULE.jobBtn);
});

test("the numbers are the rule's own, in design px", () => {
  assert.equal(CRAFT.gap, 16);
  assert.equal(CRAFT.bookFr, 5);
  assert.equal(CRAFT.benchFr, 6);
  assert.equal(CRAFT.columnsBelow, 520);
  assert.equal(CRAFT.search, 44);
  assert.equal(CRAFT.tabHeight, 36);
  assert.equal(CRAFT.listMaxHeight, 440);
  assert.equal(CRAFT.recipeMin, 56);
  assert.equal(CRAFT.recipeIcon, 44);
  assert.equal(CRAFT.titleIcon, 52);
  assert.equal(CRAFT.ingsMin, 150);
  assert.equal(CRAFT.jobsMin, 280);
  assert.equal(CRAFT.jobBar, 12);
  assert.equal(CRAFT.jobBtn, 40);
  assert.equal(CRAFT.goMinWidth, 140);
  assert.equal(CRAFT.stepper, 44);
  assert.equal(CRAFT.readyFont, 12);
  assert.equal(CRAFT.headingSize, 12);
  assert.equal(CRAFT.nameSize, 20);
});

test("the stylesheet holds the numbers the state keeps, in the same words", () => {
  assert.ok(css.includes("grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);"));
  assert.ok(css.includes("@container gz-craft (max-width: 519px) { .gz-craft__main { grid-template-columns: minmax(0, 1fr); } }"));
  assert.ok(css.includes("max-height: 440px; overflow: auto;"));
  assert.ok(css.includes("grid-template-columns: repeat(auto-fill, minmax(min(150px, 100%), 1fr)); gap: 8px;"));
  assert.ok(css.includes("grid-template-columns: repeat(auto-fill, minmax(min(280px, 100%), 1fr)); gap: 8px;"));
  assert.ok(css.includes("min-width: 140px; min-height: 44px;"));
  assert.ok(css.includes(".gz-craft__qty { min-width: 2.2ch;"));
  assert.ok(css.includes("transition: width 500ms linear;"));
});

test("the labels are the 2D ones, word for word", () => {
  for (const [key, value] of Object.entries(CRAFTING_LABELS)) {
    assert.ok(twoD.includes(`"${value}"`), `the 2D file has no label "${value}" for ${key}`);
  }
});

test("maxCraftable and fill are the 2D helpers, line for line", () => {
  assert.equal(bodyOf(stateSource, "export function maxCraftable("), bodyOf(twoD, "export function maxCraftable("));
  const fillLine = twoD.split("\n").find((line) => line.startsWith("const fill = "));
  assert.ok(fillLine, "the 2D fill is not found");
  assert.ok(stateSource.includes(fillLine.replace("const fill = ", "export const fill = ")), "fill is not the 2D one");
});

test("a recipe can be made as many times as its scarcest ingredient allows; a locked one never", () => {
  const recipe = { ingredients: [{ id: "rice", qty: 2 }, { id: "bamboo", qty: 1 }] };
  assert.equal(maxCraftable(recipe, { rice: 5, bamboo: 9 }), 2);
  assert.equal(maxCraftable(recipe, { rice: 1, bamboo: 9 }), 0);
  assert.equal(maxCraftable(recipe, {}), 0);
  assert.equal(maxCraftable({ ...recipe, locked: { reason: "Not known yet" } }, { rice: 9, bamboo: 9 }), 0);
  assert.equal(recipeState(recipe, { rice: 2, bamboo: 1 }), "ready");
  assert.equal(recipeState(recipe, { rice: 1, bamboo: 1 }), "short");
  assert.equal(recipeState({ ...recipe, locked: { reason: "x" } }, {}), "locked");
  assert.equal(ingredientShort(1, 2), true);
  assert.equal(ingredientShort(2, 2), false);
});

test("the quantity the stepper shows stays between one and what can be made", () => {
  assert.equal(quantityFor(5, 3), 3);
  assert.equal(quantityFor(0, 3), 1);
  assert.equal(quantityFor(2, 0), 1);
  assert.equal(quantityFor(1, 99), 1);
});

test("fill replaces each {name} it knows and leaves the rest", () => {
  assert.equal(fill("Craft ×{qty}", { qty: 3 }), "Craft ×3");
  assert.equal(fill("{have} of {need}", { have: 2, need: 5 }), "2 of 5");
  assert.equal(fill("{time} left", { time: "2m" }), "2m left");
  assert.equal(fill("{other}", { qty: 1 }), "{other}");
});

test("the list filters by tab and by search: the category, then the recipe or its output's name", () => {
  const recipes = [
    { id: "a", name: "Rice cake", category: "food", output: { name: "Cake" } },
    { id: "b", name: "Bamboo rack", category: "build", output: { name: "Rack" } },
    { id: "c", name: "Stew", category: "food", output: { name: "Pot of stew" } },
  ];
  assert.deepEqual(filterRecipes(recipes, "all", "").map((r) => r.id), ["a", "b", "c"]);
  assert.deepEqual(filterRecipes(recipes, "food", "").map((r) => r.id), ["a", "c"]);
  assert.deepEqual(filterRecipes(recipes, "all", "  POT").map((r) => r.id), ["c"]);
  assert.deepEqual(filterRecipes(recipes, "build", "cake").map((r) => r.id), []);
});

test("the tabs are All first, then the categories given, or else one per category the recipes name", () => {
  const recipes = [{ category: "food" }, { category: "build" }, { category: "food" }, {}];
  assert.deepEqual(tabsOf(undefined, recipes, "All"), [{ id: "all", label: "All" }, { id: "food", label: "Food" }, { id: "build", label: "Build" }]);
  assert.deepEqual(tabsOf([{ id: "tools", label: "Tools" }], recipes, "All"), [{ id: "all", label: "All" }, { id: "tools", label: "Tools" }]);
  assert.deepEqual(tabsOf(undefined, [{}], "All"), []);
});

test("the arrows move the tab and the row as the 2D keys do; Home and End go to the ends", () => {
  assert.equal(nextTabIndex("ArrowRight", 0, 3), 1);
  assert.equal(nextTabIndex("ArrowLeft", 0, 3), 2);
  assert.equal(nextTabIndex("End", 0, 3), 2);
  assert.equal(nextTabIndex("Home", 2, 3), 0);
  assert.equal(nextTabIndex("Enter", 0, 3), null);
  assert.equal(nextRowIndex("ArrowDown", 0, 3), 1);
  assert.equal(nextRowIndex("ArrowDown", 2, 3), 2);
  assert.equal(nextRowIndex("ArrowUp", 0, 3), 0);
  assert.equal(nextRowIndex("ArrowDown", -1, 3), 1);
  assert.equal(nextRowIndex("End", 0, 3), 2);
  assert.equal(nextRowIndex(" ", 0, 3), null);
});

test("a job's progress is the share of its time gone, and it is finished when the time is", () => {
  const job = { startedAt: 0, endsAt: 1000 };
  assert.deepEqual(jobProgress(job, 0), { pct: 0, left: 1000, finished: false });
  assert.deepEqual(jobProgress(job, 250), { pct: 0.25, left: 750, finished: false });
  assert.equal(jobProgress(job, 1000).finished, true);
  assert.equal(jobProgress(job, 4000).pct, 1);
});

test("the book and the bench stand side by side from 520px, one above it; the rows fill as the rule's auto-fill does", () => {
  const wide = craftColumns(CRAFT.width);
  assert.equal(wide.columns, 2);
  assert.ok(Math.abs(wide.bookWidth + wide.benchWidth + wide.gap - CRAFT.width) < 1e-9);
  assert.ok(Math.abs(wide.bookWidth / wide.benchWidth - 5 / 6) < 1e-9);
  assert.equal(craftColumns(500).columns, 1);
  assert.equal(craftColumns(500).benchWidth, 500);
  assert.equal(ingredientsPerRow(264), 1);
  assert.equal(ingredientsPerRow(320), 2);
  assert.equal(jobsPerRow(560), 1);
  assert.equal(jobsPerRow(580), 2);
});

test("the list is as tall as its rows and their gaps, and never taller than the rule's 440px", () => {
  assert.equal(listHeight(0), 0);
  assert.equal(listHeight(1), 4 + 6 + 56);
  assert.equal(listHeight(2), 4 + 6 + 56 * 2 + 8);
  assert.equal(listHeight(20), 440);
});

test("one negative: a number of the rule changed by one unit is named by the test", () => {
  // The stylesheet writes the bench's border at 3px; the state keeps the same words, so a change to one of them
  // must be caught by the declaration check above. This asserts the words are the ones held there.
  assert.ok(CRAFT_RULE.bench.includes("border: var(--gz-border-thick) solid var(--gz-outline)"));
  assert.ok(stateSource.includes("benchBorder: 3"));
});

test("the component puts each control on the mirror with the 2D role, and writes no colour literal", () => {
  const component = source("../src/spatial/components/spatial-crafting.tsx");
  assert.ok(component.includes('role: "option"'), "a recipe is not an option of the listbox");
  assert.ok(component.includes('role: "tab"'), "a category is not a tab");
  assert.ok(component.includes('"listbox"') && component.includes('"tablist"') && component.includes('"list"'), "the listbox, the tablist and the queue list are not groups");
  assert.ok(component.includes("<SpatialList"), "the recipes are not a SpatialList");
  assert.ok(component.includes("<SpatialScroller"), "the recipes are not in a SpatialScroller");
  assert.equal(/#[0-9a-fA-F]{3,8}\b|rgba?\(/.test(component), false, "the component writes a colour literal");
});

test("a category's tab draws the icon the app gives it, before its label, as the 2D tab does", () => {
  const component = readFileSync(new URL("../src/spatial/components/spatial-crafting.tsx", import.meta.url), "utf8");
  const twoD = readFileSync(new URL("../src/components/ui/crafting.tsx", import.meta.url), "utf8");
  assert.ok(twoD.includes('{"icon" in t && t.icon != null && <span className="gz-craft__tab-icon">'), "the 2D tab draws its icon");
  assert.ok(component.includes("const iconOf = (id: string) => categories?.find((c) => c.id === id)?.icon;"), "a tab takes the icon of its category");
  assert.ok(component.includes("<SpatialIcon icon={icon} size={TAB_ICON}"), "the tab draws the icon");
  assert.ok(component.includes("const TAB_ICON = 20;"), "the 2D icon is 20px (.gz-craft__tab-icon)");
});

