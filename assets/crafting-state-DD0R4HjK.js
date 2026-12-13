var e=`// The arithmetic of the kit's crafting workbench (.gz-craft in components.css, drawn in 2D by
// src/components/ui/crafting.tsx): the lengths its rules write, the declarations its tabs, recipes, bench, ingredient
// slots and queue are drawn with (held to the stylesheet by tests/spatial-crafting.test.mjs), the 2D helpers that decide
// what a recipe can make, which tab and recipe a key reaches, what a queued job shows, and the labels. Dependency-free:
// pnpm test runs it without node_modules.

/** The labels the 2D workbench speaks (CraftingLabels). \`{qty}\`, \`{time}\`, \`{have}\`, \`{need}\` are filled in. */
export type CraftingLabels = {
  recipes: string;
  search: string;
  all: string;
  empty: string;
  pick: string;
  ingredients: string;
  makes: string;
  time: string;
  haveOf: string;
  craft: string;
  craftQty: string;
  quantity: string;
  decrease: string;
  increase: string;
  ready: string;
  missing: string;
  queue: string;
  collect: string;
  done: string;
  timeLeft: string;
};

/** The built-in strings (DEFAULT_LABELS in the 2D file). */
export const CRAFTING_LABELS: CraftingLabels = {
  recipes: "Recipes", search: "Search recipes", all: "All", empty: "No recipes match.", pick: "Pick a recipe", ingredients: "Ingredients", makes: "Makes", time: "Time",
  haveOf: "{have} of {need}", craft: "Craft", craftQty: "Craft ×{qty}", quantity: "Quantity", decrease: "Fewer", increase: "More", ready: "Ready",
  missing: "Missing ingredients", queue: "Queue", collect: "Collect", done: "Done", timeLeft: "{time} left",
};

/**
 * The numbers .gz-craft writes, in design px (a rem is 16px). The 2D workbench is as wide as its container; here the
 * board is CRAFT.width wide, and the two columns of the book and the bench are the grid's 5fr and 6fr below it.
 */
export const CRAFT = {
  /** The board's width in design px: over the container breakpoint, so the book and the bench stand side by side. */
  width: 560,
  /** @container gz-craft (max-width: 519px): one column under it. */
  columnsBelow: 520,
  /** .gz-craft { gap: var(--gz-space-4) }, .gz-craft__main { gap: var(--gz-space-4); grid-template-columns: minmax(0, 5fr) minmax(0, 6fr) } */
  gap: 16,
  bookFr: 5,
  benchFr: 6,
  /** .gz-craft__book { gap: var(--gz-space-2) } */
  bookGap: 8,
  /** .gz-craft__search { min-height: 44px } */
  search: 44,
  /** .gz-craft__tabs { gap: 4px; padding: 4px } */
  tabsGap: 4,
  tabsPad: 4,
  /** .gz-craft__tab { min-height: 36px; padding: 0 var(--gz-space-3); font-size: var(--gz-font-size-sm) } */
  tabHeight: 36,
  tabPadX: 12,
  /** .gz-craft__list { gap: 8px; max-height: 440px; padding: 4px 4px 6px } */
  listGap: 8,
  listMaxHeight: 440,
  listPadX: 4,
  listPadTop: 4,
  listPadBottom: 6,
  /** .gz-craft__recipe { min-height: 56px; padding: 6px var(--gz-space-3) 6px 6px; gap: var(--gz-space-3); border 3px } */
  recipeMin: 56,
  recipePadY: 6,
  recipePadLeft: 6,
  recipePadRight: 12,
  recipeGap: 12,
  /** .gz-craft__recipe-icon, .gz-craft__job-icon { width: 44px; height: 44px; padding: 4px } */
  recipeIcon: 44,
  iconPad: 4,
  /** .gz-craft__ready { padding: 1px 8px; font-size: 12px } */
  readyFont: 12,
  /** .gz-craft__bench { gap: var(--gz-space-4); padding: var(--gz-space-4); border: var(--gz-border-thick) solid } */
  benchGap: 16,
  benchPad: 16,
  benchBorder: 3,
  /** .gz-craft__title-icon { width: 52px; height: 52px }, .gz-craft__name { font-size: var(--gz-font-size-lg); line-height: 1.2 } */
  titleIcon: 52,
  nameSize: 20,
  nameLineHeight: 1.2,
  /** .gz-craft__ings { grid-template-columns: repeat(auto-fill, minmax(min(150px, 100%), 1fr)); gap: 8px } */
  ingsMin: 150,
  ingsGap: 8,
  /** The ingredient and output slot: ItemSlot at 52px, as the 2D one gives it. */
  slot: 52,
  /** .gz-craft__heading { font-size: var(--gz-font-size-xs); letter-spacing: 0.04em } */
  headingSize: 12,
  /** .gz-craft__stepper .gz-button { min-width: 44px; min-height: 44px }, .gz-craft__go { min-width: 140px; min-height: 44px } */
  stepper: 44,
  goMinWidth: 140,
  goHeight: 44,
  /** .gz-craft__qty { min-width: 2.2ch; font-size: var(--gz-font-size-lg) } */
  qtyMinCh: 2.2,
  /** .gz-craft__queue { gap: var(--gz-space-2) }, .gz-craft__jobs { grid-template-columns: repeat(auto-fill, minmax(min(280px, 100%), 1fr)); gap: 8px } */
  queueGap: 8,
  jobsMin: 280,
  jobsGap: 8,
  /** .gz-craft__job { gap: var(--gz-space-3); padding: 6px var(--gz-space-3) 6px 6px } */
  jobGap: 12,
  jobPadY: 6,
  jobPadLeft: 6,
  jobPadRight: 12,
  /** .gz-craft__job-bar { height: 12px }, .gz-craft__job-btn { min-height: 40px } */
  jobBar: 12,
  jobBtn: 40,
  /** .gz-craft__job-body { gap: 6px } */
  jobBodyGap: 6,
} as const;

/**
 * The declarations the workbench's rules write, whole, as the stylesheet has them (components.css). A selector that
 * stands in a list of selectors is held on its own.
 */
export const CRAFT_RULE = {
  root: ["display: grid", "gap: var(--gz-space-4)", "color: var(--gz-text)"],
  main: ["display: grid", "grid-template-columns: minmax(0, 5fr) minmax(0, 6fr)", "gap: var(--gz-space-4)", "align-items: start"],
  book: ["display: grid", "gap: var(--gz-space-2)", "min-width: 0"],
  search: ["min-height: 44px"],
  tabs: ["display: flex", "gap: 4px", "padding: 4px", "border-radius: var(--gz-radius-md)", "background: var(--gz-surface-sunken)", "box-shadow: var(--gz-shadow-well)"],
  tab: ["min-height: 36px", "padding: 0 var(--gz-space-3)", "border-radius: var(--gz-radius-sm)", "color: var(--gz-text-muted)", "font-size: var(--gz-font-size-sm)"],
  tabSelected: ["border-color: var(--gz-outline)", "color: var(--gz-text)", "box-shadow: 0 2px 0 var(--gz-outline)"],
  list: ["display: grid", "gap: 8px", "max-height: 440px", "padding: 4px 4px 6px"],
  recipe: [
    "min-height: 56px",
    "padding: 6px var(--gz-space-3) 6px 6px",
    "gap: var(--gz-space-3)",
    "border: var(--gz-border-thick) solid var(--gz-outline)",
    "border-radius: var(--gz-radius-lg)",
    "box-shadow: inset 0 3px 0 rgb(255 255 255 / 0.4), 0 3px 0 var(--gz-outline)",
  ],
  recipeLocked: ["background: var(--gz-surface-sunken)", "box-shadow: none"],
  recipeIcon: ["width: 44px", "height: 44px", "padding: 4px", "border-radius: var(--gz-radius-md)", "box-shadow: var(--gz-shadow-well)"],
  ready: ["padding: 1px 8px", "border-radius: var(--gz-radius-full)", "font-size: 12px"],
  bench: [
    "gap: var(--gz-space-4)",
    "padding: var(--gz-space-4)",
    "border: var(--gz-border-thick) solid var(--gz-outline)",
    "border-radius: var(--gz-radius-lg)",
    "box-shadow: inset 0 3px 0 rgb(255 255 255 / 0.4), 0 4px 0 var(--gz-outline)",
  ],
  titleIcon: ["width: 52px", "height: 52px"],
  name: ["font-size: var(--gz-font-size-lg)", "line-height: 1.2"],
  section: ["display: grid", "gap: var(--gz-space-2)"],
  heading: ["font-size: var(--gz-font-size-xs)", "letter-spacing: 0.04em", "text-transform: uppercase"],
  ings: ["grid-template-columns: repeat(auto-fill, minmax(min(150px, 100%), 1fr))", "gap: 8px"],
  stepperButton: ["min-width: 44px", "min-height: 44px"],
  qty: ["min-width: 2.2ch", "font-size: var(--gz-font-size-lg)"],
  go: ["flex: 1", "min-width: 140px", "min-height: 44px"],
  hint: ["font-size: var(--gz-font-size-sm)"],
  queue: ["display: grid", "gap: var(--gz-space-2)"],
  jobs: ["grid-template-columns: repeat(auto-fill, minmax(min(280px, 100%), 1fr))", "gap: 8px"],
  job: ["gap: var(--gz-space-3)", "padding: 6px var(--gz-space-3) 6px 6px", "border: var(--gz-border-thin) solid var(--gz-outline)", "border-radius: var(--gz-radius-lg)"],
  jobBody: ["gap: 6px"],
  jobBar: ["height: 12px", "border-radius: var(--gz-radius-full)"],
  jobFill: ["background: var(--gz-info)", "transition: width 500ms linear"],
  jobFillDone: ["background: var(--gz-success)"],
  jobTime: ["font-size: var(--gz-font-size-xs)"],
  jobBtn: ["min-height: 40px"],
} as const;

/** The 2D helpers, copied (the test holds maxCraftable and fill to the 2D file). */

/** How many times the player can make a recipe with what they have. 0 when locked or an ingredient is missing. */
export function maxCraftable(recipe: { locked?: unknown; ingredients: { id: string; qty: number }[] }, have: Record<string, number>): number {
  if (recipe.locked) return 0;
  let n = Infinity;
  for (const ing of recipe.ingredients) n = Math.min(n, Math.floor((have[ing.id] ?? 0) / Math.max(1, ing.qty)));
  return Number.isFinite(n) ? n : 0;
}

/** Replaces each {name} of a string with its value (the 2D \`fill\`). */
export const fill = (text: string, vars: Record<string, string | number>) => text.replace(/\\{(\\w+)\\}/g, (m, k) => (k in vars ? String(vars[k]) : m));

/** The state of a recipe row: locked, ready to make now, or short of an ingredient (the 2D data-state). */
export function recipeState(recipe: { locked?: unknown; ingredients: { id: string; qty: number }[] }, have: Record<string, number>): "locked" | "ready" | "short" {
  if (recipe.locked) return "locked";
  return maxCraftable(recipe, have) > 0 ? "ready" : "short";
}

/** The quantity the stepper shows: the wanted one, kept between 1 and what the player can make (and the largest allowed). */
export function quantityFor(wanted: number, max: number): number {
  return Math.max(1, Math.min(wanted, Math.max(1, max)));
}

/** The recipes of one tab and the search: the 2D list filter, line for line (the category, then the name or the output's name). */
export function filterRecipes<R extends { name: string; category?: string; output: { name: string } }>(recipes: readonly R[], category: string, query: string): R[] {
  const q = query.trim().toLowerCase();
  return recipes.filter((r) => (category === "all" || r.category === category) && (!q || r.name.toLowerCase().includes(q) || r.output.name.toLowerCase().includes(q)));
}

/** The tabs: "All" first, then the categories given, or else one per category the recipes name, capitalised. */
export function tabsOf(categories: readonly { id: string; label: string }[] | undefined, recipes: readonly { category?: string }[], allLabel: string): { id: string; label: string }[] {
  if (categories) return [{ id: "all", label: allLabel }, ...categories];
  const seen: string[] = [];
  for (const r of recipes) if (r.category && !seen.includes(r.category)) seen.push(r.category);
  return seen.length > 0 ? [{ id: "all", label: allLabel }, ...seen.map((id) => ({ id, label: id.charAt(0).toUpperCase() + id.slice(1) }))] : [];
}

/** Which tab an arrow, Home or End reaches from the one that is chosen (the 2D onTabKeyDown), or null for another key. */
export function nextTabIndex(key: string, current: number, count: number): number | null {
  if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(key)) return null;
  return key === "Home" ? 0 : key === "End" ? count - 1 : (current + (key === "ArrowRight" ? 1 : -1) + count) % count;
}

/** Which row an arrow, Home or End reaches in the recipe list (the 2D onListKeyDown), or null for another key. */
export function nextRowIndex(key: string, current: number, count: number): number | null {
  if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(key)) return null;
  return key === "Home" ? 0 : key === "End" ? count - 1 : Math.max(0, Math.min(count - 1, (current < 0 ? 0 : current) + (key === "ArrowDown" ? 1 : -1)));
}

/** A queued job's progress and what it shows: the share done, the time left and whether it is finished (the 2D queue). */
export function jobProgress(job: { startedAt: number; endsAt: number }, now: number): { pct: number; left: number; finished: boolean } {
  const total = Math.max(1, job.endsAt - job.startedAt);
  const left = job.endsAt - now;
  return { pct: Math.max(0, Math.min(1, 1 - left / total)), left, finished: left <= 0 };
}

/** Whether an ingredient is short for a quantity: the count the player has, and the count the craft needs. */
export function ingredientShort(got: number, need: number): boolean {
  return got < need;
}

/** The board's layout in columns: the book and the bench side by side (5fr and 6fr) from the breakpoint, else one column. */
export function craftColumns(width: number): { columns: 1 | 2; bookWidth: number; benchWidth: number; gap: number } {
  if (width < CRAFT.columnsBelow) return { columns: 1, bookWidth: width, benchWidth: width, gap: CRAFT.gap };
  const free = width - CRAFT.gap;
  const bookWidth = (free * CRAFT.bookFr) / (CRAFT.bookFr + CRAFT.benchFr);
  return { columns: 2, bookWidth, benchWidth: free - bookWidth, gap: CRAFT.gap };
}

/** How many ingredient slots fit a row of the bench's grid: auto-fill of at least 150px, else one per row. */
export function ingredientsPerRow(width: number): number {
  return Math.max(1, Math.floor((width + CRAFT.ingsGap) / (CRAFT.ingsMin + CRAFT.ingsGap)));
}

/** The jobs of the queue per row: auto-fill of at least 280px. */
export function jobsPerRow(width: number): number {
  return Math.max(1, Math.floor((width + CRAFT.jobsGap) / (CRAFT.jobsMin + CRAFT.jobsGap)));
}

/** The height of the recipe list: its rows, their gaps and its own padding, cut at the rule's 440px. */
export function listHeight(rows: number): number {
  if (rows <= 0) return 0;
  const full = CRAFT.listPadTop + CRAFT.listPadBottom + rows * CRAFT.recipeMin + (rows - 1) * CRAFT.listGap;
  return Math.min(CRAFT.listMaxHeight, full);
}
`;export{e as default};