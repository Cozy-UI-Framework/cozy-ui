# Crafting

A recipe book with a workbench. The list has category tabs and search and marks what can be made now; the selected recipe shows its ingredients as slots with have / need (missing in red), the output, the time, a quantity stepper capped at the most the player can make, and a Craft button. An optional queue lists running jobs with progress bars and a Collect button. Stacks into one column on phones.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/crafting/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/crafting`

### Usage

```tsx
import { Crafting, type Recipe, type CraftJob } from "@/components/ui/crafting"

const recipes: Recipe[] = [
  {
    id: "dumpling", name: "Rice dumplings", category: "cooking", icon: <Grain />,
    ingredients: [{ id: "rice", name: "Rice", icon: <Grain />, qty: 3 }],
    output: { name: "Rice dumplings", icon: <Grain />, qty: 2 },
    time: 8_000,
  },
]

<Crafting
  recipes={recipes}
  have={{ rice: 14 }}
  queue={jobs}
  onCraft={(recipe, qty) => game.startCraft(recipe.id, qty)}
  onCollect={(job) => game.collect(job.id)}
/>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| recipes | `Recipe<T>[]` | – | { id, name, icon?, category?, ingredients: { id, name, icon?, qty }[], output: { name, icon?, qty }, time?, locked?: { reason }, data? }. `time` is ms for one craft. A locked recipe stays in the list, dimmed, and cannot be crafted. |
| have | `Record<string, number>` | – | What the player has, keyed by ingredient `id`. Your game owns it. |
| categories | `{ id, label, icon? }[]` | `from recipes` | Tabs. An "All" tab is added first. Without it, tabs come from the recipes' `category` values. |
| search | `boolean` | `true` | Show the search box (matches the recipe and output names). |
| selectedId / defaultSelectedId / onSelectedChange | `string \| null / string \| null / (recipe) => void` | `null` | Control the recipe shown on the workbench. |
| onCraft | `(recipe, qty) => void` | – | Craft was pressed. Only called when `have` covers `qty` crafts. Take the ingredients and start the job in your game. |
| queue | `CraftJob<J>[]` | – | { id, recipeId, qty, startedAt, endsAt, data? } with epoch ms times. Shown as a progress list. |
| onCollect | `(job, recipe) => void` | – | Collect was pressed on a finished job. Remove it from `queue` and give the output. |
| maxQty | `number` | `99` | Largest quantity the stepper allows, on top of what the player can make. |
| labels | `Partial<CraftingLabels>` | `English` | recipes, search, all, empty, pick, ingredients, makes, time, haveOf, craft, craftQty, quantity, decrease, increase, ready, missing, queue, collect, done, timeLeft. |
| maxCraftable(recipe, have) | `function` | – | Exported helper: how many times a recipe can be made with `have` (0 when locked or short). |

The quantity stepper changes the needed amounts live, so a recipe the player can make once but not twice turns red at 2.

Arrow keys move through the recipe list and the tabs. The slots are decorative: each ingredient row has one accessible label with its have / need.

Reduced motion removes the hover lift and the progress transition.

### Example

```tsx
import * as React from "react";
import { Crafting, type CraftJob, type Recipe } from "@/components/ui/crafting";
import { Button } from "@/components/ui/button";
import { CRAFT_CATEGORIES, RECIPES, START_HAVE } from "./crafting-data";

export default function Demo() {
  const [have, setHave] = React.useState<Record<string, number>>(START_HAVE);
  const [queue, setQueue] = React.useState<CraftJob[]>([]);
  const [log, setLog] = React.useState("");

  const craft = (recipe: Recipe, qty: number) => {
    // The game takes the ingredients and starts the job.
    setHave((h) => { const n = { ...h }; for (const g of recipe.ingredients) n[g.id] = (n[g.id] ?? 0) - g.qty * qty; return n; });
    const now = Date.now();
    setQueue((q) => [...q, { id: `${recipe.id}-${now}`, recipeId: recipe.id, qty, startedAt: now, endsAt: now + (recipe.time ?? 0) * qty }]);
    setLog(`Started ${qty}× ${recipe.name}`);
  };
  const collect = (job: CraftJob, recipe?: Recipe) => {
    setQueue((q) => q.filter((j) => j.id !== job.id));
    setLog(`Collected ${recipe ? recipe.output.qty * job.qty : job.qty}× ${recipe?.output.name ?? job.recipeId}`);
  };

  return (
    <div className="grid w-full gap-4">
      <Crafting recipes={RECIPES} have={have} categories={CRAFT_CATEGORIES} defaultSelectedId="dumpling" onCraft={craft} queue={queue} onCollect={collect} />
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant="secondary" onClick={() => setHave((h) => ({ ...h, wood: (h.wood ?? 0) + 5, scrap: (h.scrap ?? 0) + 5, gem: (h.gem ?? 0) + 2 }))}>Gather materials</Button>
        <p className="text-sm text-[var(--gz-text-muted)]" aria-live="polite">{log || "Pick a recipe, set a quantity and press Craft."}</p>
      </div>
    </div>
  );
}
```

### Source (components/ui/crafting.tsx)

```tsx
import * as React from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatDuration, GameIcon, ItemSlot, useNow } from "./game-core";

/* A recipe book with a workbench: a searchable list of recipes with category
   tabs, the selected recipe's ingredients (have / need), its output, a
   quantity stepper capped at what the player can make, and an optional queue
   of running jobs. It only draws the workbench. The game owns the inventory
   (`have`) and the queue, takes the ingredients and starts the job from
   `onCraft`, and hands over the result from `onCollect`. */

export type RecipeIngredient = {
  /** Item id; the key into `have`. */
  id: string;
  name: string;
  /** A React node (SVG, sprite) or an image URL. */
  icon?: React.ReactNode;
  /** How many one craft uses. */
  qty: number;
};

export type Recipe<T = unknown> = {
  /** Stable id. */
  id: string;
  name: string;
  /** A React node (SVG, sprite) or an image URL. */
  icon?: React.ReactNode;
  /** Category id; matches an entry of `categories` (or becomes a tab named after it). */
  category?: string;
  ingredients: RecipeIngredient[];
  /** What one craft makes. */
  output: { name: string; icon?: React.ReactNode; qty: number };
  /** How long one craft takes, in ms. Shown as "2m". */
  time?: number;
  /** The recipe is not known yet. It stays in the list, dimmed, and cannot be crafted. */
  locked?: { reason: string };
  /** Your own object; passed back in callbacks. */
  data?: T;
};

/** A running job. Times are epoch ms (Date.now() scale). */
export type CraftJob<T = unknown> = {
  id: string;
  recipeId: string;
  qty: number;
  startedAt: number;
  endsAt: number;
  data?: T;
};

/** Every built-in string. `{qty}`, `{time}`, `{have}`, `{need}`, `{count}` and `{name}` are replaced. */
export type CraftingLabels = {
  /** Accessible name of the recipe list. Default "Recipes". */
  recipes: string;
  /** Placeholder and accessible name of the search box. Default "Search recipes". */
  search: string;
  /** First category tab. Default "All". */
  all: string;
  /** Default "No recipes match."  */
  empty: string;
  /** Pane title before a recipe is picked. Default "Pick a recipe". */
  pick: string;
  ingredients: string;
  /** Default "Makes". */
  makes: string;
  /** Default "Time". */
  time: string;
  /** Default "{have} of {need}". Used in accessible text. */
  haveOf: string;
  /** Default "Craft". */
  craft: string;
  /** Default "Craft ×{qty}". */
  craftQty: string;
  /** Default "Quantity". */
  quantity: string;
  decrease: string;
  increase: string;
  /** Tag in the list for recipes that can be made now. Default "Ready". */
  ready: string;
  /** Hint when something is missing. Default "Missing ingredients". */
  missing: string;
  /** Default "Queue". */
  queue: string;
  /** Default "Collect". */
  collect: string;
  /** Default "Done". */
  done: string;
  /** Default "{time} left". */
  timeLeft: string;
};

const DEFAULT_LABELS: CraftingLabels = {
  recipes: "Recipes", search: "Search recipes", all: "All", empty: "No recipes match.", pick: "Pick a recipe", ingredients: "Ingredients", makes: "Makes", time: "Time",
  haveOf: "{have} of {need}", craft: "Craft", craftQty: "Craft ×{qty}", quantity: "Quantity", decrease: "Fewer", increase: "More", ready: "Ready",
  missing: "Missing ingredients", queue: "Queue", collect: "Collect", done: "Done", timeLeft: "{time} left",
};
const fill = (text: string, vars: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));

/** How many times the player can make a recipe with what they have. 0 when locked or an ingredient is missing. */
export function maxCraftable(recipe: Recipe<any>, have: Record<string, number>): number {
  if (recipe.locked) return 0;
  let n = Infinity;
  for (const ing of recipe.ingredients) n = Math.min(n, Math.floor((have[ing.id] ?? 0) / Math.max(1, ing.qty)));
  return Number.isFinite(n) ? n : 0;
}

type CraftingProps<T = unknown, J = unknown> = Omit<React.ComponentProps<"div">, "children" | "onSelect"> & {
  recipes: Recipe<T>[];
  /** What the player has, keyed by item id: { rice: 12, bamboo: 4 }. */
  have: Record<string, number>;
  /** Tabs. An "All" tab is added first. Without it, tabs come from the recipes' `category` values. */
  categories?: { id: string; label: string; icon?: React.ReactNode }[];
  /** Show the search box. Default true. */
  search?: boolean;
  /** The recipe shown on the workbench. Controlled. */
  selectedId?: string | null;
  defaultSelectedId?: string | null;
  onSelectedChange?: (recipe: Recipe<T>) => void;
  /** Craft was pressed. Only called when the player has everything for `qty`. Take the ingredients and start the job in your game. */
  onCraft?: (recipe: Recipe<T>, qty: number) => void;
  /** Running jobs. Shown as a list with progress bars. */
  queue?: CraftJob<J>[];
  /** Collect was pressed on a finished job. Remove it from `queue` and give the output. */
  onCollect?: (job: CraftJob<J>, recipe: Recipe<T> | undefined) => void;
  /** Largest quantity the stepper allows. Default 99. */
  maxQty?: number;
  /** Override built-in text for translation. */
  labels?: Partial<CraftingLabels>;
};

/** A recipe book and workbench with ingredient slots, a quantity stepper and a craft queue. */
function Crafting<T = unknown, J = unknown>({
  recipes, have, categories: categoriesProp, search = true, selectedId, defaultSelectedId = null, onSelectedChange, onCraft, queue, onCollect, maxQty = 99, labels: labelsProp, className, ...props
}: CraftingProps<T, J>) {
  const L = { ...DEFAULT_LABELS, ...labelsProp };
  const uid = React.useId();
  const [category, setCategory] = React.useState("all");
  const [query, setQuery] = React.useState("");
  const [inner, setInner] = React.useState<string | null>(defaultSelectedId);
  const currentId = selectedId !== undefined ? selectedId : inner;
  const [qtyById, setQtyById] = React.useState<Record<string, number>>({});

  const tabs = React.useMemo(() => {
    if (categoriesProp) return [{ id: "all", label: L.all }, ...categoriesProp];
    const seen: string[] = [];
    for (const r of recipes) if (r.category && !seen.includes(r.category)) seen.push(r.category);
    return seen.length > 0 ? [{ id: "all", label: L.all }, ...seen.map((id) => ({ id, label: id.charAt(0).toUpperCase() + id.slice(1) }))] : [];
  }, [categoriesProp, recipes, L.all]);

  const q = query.trim().toLowerCase();
  const list = recipes.filter((r) => (category === "all" || r.category === category) && (!q || r.name.toLowerCase().includes(q) || r.output.name.toLowerCase().includes(q)));
  const recipe = recipes.find((r) => r.id === currentId);

  const select = (r: Recipe<T>) => {
    if (selectedId === undefined) setInner(r.id);
    onSelectedChange?.(r);
  };

  const onTabKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const keys = ["ArrowRight", "ArrowLeft", "Home", "End"];
    if (!keys.includes(e.key)) return;
    e.preventDefault();
    const i = tabs.findIndex((t) => t.id === category);
    const next = e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : (i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
    setCategory(tabs[next].id);
    requestAnimationFrame(() => e.currentTarget.querySelectorAll<HTMLElement>("[role=tab]")[next]?.focus());
  };

  const onListKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp" && e.key !== "Home" && e.key !== "End") return;
    e.preventDefault();
    const items = Array.from(e.currentTarget.querySelectorAll<HTMLElement>("[role=option]"));
    const at = items.indexOf(document.activeElement as HTMLElement);
    const next = e.key === "Home" ? 0 : e.key === "End" ? items.length - 1 : Math.max(0, Math.min(items.length - 1, (at < 0 ? 0 : at) + (e.key === "ArrowDown" ? 1 : -1)));
    items[next]?.focus();
    const r = list[next];
    if (r) select(r);
  };

  const max = recipe ? Math.min(maxQty, maxCraftable(recipe, have)) : 0;
  const wanted = recipe ? qtyById[recipe.id] ?? 1 : 1;
  const qty = Math.max(1, Math.min(wanted, Math.max(1, max)));
  const setQty = (n: number) => recipe && setQtyById((m) => ({ ...m, [recipe.id]: Math.max(1, Math.min(n, Math.max(1, max))) }));
  const canCraft = !!recipe && max >= 1;
  const queueNow = useNow(500, !!queue?.length);

  return (
    <div data-slot="crafting" className={cn("gz-craft", className)} {...props}>
      <div className="gz-craft__main">
      <div className="gz-craft__book">
        {search && (
          <Input type="search" className="gz-craft__search" placeholder={L.search} aria-label={L.search} value={query} onChange={(e) => setQuery(e.target.value)} />
        )}
        {tabs.length > 0 && (
          <div className="gz-craft__tabs" role="tablist" aria-label={L.recipes} onKeyDown={onTabKeyDown}>
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                id={`${uid}-tab-${t.id}`}
                aria-selected={category === t.id}
                aria-controls={`${uid}-list`}
                tabIndex={category === t.id ? 0 : -1}
                className="gz-craft__tab"
                onClick={() => setCategory(t.id)}
              >
                {"icon" in t && t.icon != null && <span className="gz-craft__tab-icon"><GameIcon icon={t.icon} alt="" /></span>}
                {t.label}
              </button>
            ))}
          </div>
        )}
        <div
          id={`${uid}-list`}
          role="listbox"
          aria-label={L.recipes}
          className="gz-craft__list"
          onKeyDown={onListKeyDown}
        >
          {list.map((r, i) => {
            const n = maxCraftable(r, have);
            const selected = r.id === currentId;
            const tab = selected || (!recipe && i === 0) ? 0 : -1;
            return (
              <button
                key={r.id}
                type="button"
                role="option"
                aria-selected={selected}
                aria-disabled={r.locked ? true : undefined}
                data-state={r.locked ? "locked" : n > 0 ? "ready" : "short"}
                tabIndex={tab}
                className="gz-craft__recipe"
                onClick={() => select(r)}
              >
                <span className="gz-craft__recipe-icon" aria-hidden><GameIcon icon={r.icon ?? r.output.icon} alt="" /></span>
                <span className="gz-craft__recipe-text">
                  <span className="gz-craft__recipe-name">{r.name}</span>
                  <span className="gz-craft__recipe-sub">{r.locked ? r.locked.reason : r.ingredients.map((g) => `${g.qty} ${g.name}`).join(", ")}</span>
                </span>
                {!r.locked && n > 0 && <span className="gz-craft__ready">{L.ready}</span>}
                {r.locked && (
                  <svg className="gz-craft__lock" viewBox="0 0 24 24" aria-hidden><rect x="5" y="10.5" width="14" height="10" rx="3" fill="currentColor" /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" /></svg>
                )}
              </button>
            );
          })}
          {list.length === 0 && <div className="gz-craft__empty" role="status">{L.empty}</div>}
        </div>
      </div>

      <div className="gz-craft__bench" data-empty={!recipe || undefined}>
        {!recipe ? (
          <div className="gz-craft__pick">{L.pick}</div>
        ) : (
          <>
            <div className="gz-craft__title">
              <span className="gz-craft__title-icon" aria-hidden><GameIcon icon={recipe.icon ?? recipe.output.icon} alt="" /></span>
              <h3 className="gz-craft__name">{recipe.name}</h3>
            </div>

            <div className="gz-craft__section">
              <div className="gz-craft__heading">{L.ingredients}</div>
              <ul className="gz-craft__ings">
                {recipe.ingredients.map((g) => {
                  const need = g.qty * qty;
                  const got = have[g.id] ?? 0;
                  const short = got < need;
                  return (
                    <li key={g.id} className="gz-craft__ing" data-short={short || undefined} aria-label={`${g.name}, ${fill(L.haveOf, { have: got, need })}${short ? `, ${L.missing}` : ""}`}>
                      <ItemSlot item={{ id: g.id, name: g.name, icon: g.icon, quantity: need }} size={52} tabIndex={-1} aria-hidden hideSingleQuantity className="gz-craft__slot" />
                      <span className="gz-craft__ing-name" aria-hidden>{g.name}</span>
                      <span className="gz-craft__ing-count" aria-hidden><b>{got}</b>/{need}</span>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="gz-craft__section">
              <div className="gz-craft__heading">{L.makes}</div>
              <div className="gz-craft__out">
                <ItemSlot item={{ id: "out", name: recipe.output.name, icon: recipe.output.icon ?? recipe.icon, quantity: recipe.output.qty * qty }} size={52} tabIndex={-1} aria-hidden className="gz-craft__slot" />
                <span className="gz-craft__out-name">{recipe.output.name}{recipe.output.qty * qty > 1 ? ` ×${recipe.output.qty * qty}` : ""}</span>
                {recipe.time != null && <span className="gz-craft__time"><span className="gz-craft__time-label">{L.time}</span> {formatDuration(recipe.time * qty, "short")}</span>}
              </div>
            </div>

            <div className="gz-craft__actions">
              <div className="gz-craft__stepper" role="group" aria-label={L.quantity}>
                <Button size="icon-sm" variant="secondary" aria-label={L.decrease} disabled={qty <= 1} onClick={() => setQty(qty - 1)}>−</Button>
                <output className="gz-craft__qty" aria-live="polite">{qty}</output>
                <Button size="icon-sm" variant="secondary" aria-label={L.increase} disabled={qty >= max} onClick={() => setQty(qty + 1)}>+</Button>
              </div>
              <Button variant="success" className="gz-craft__go" disabled={!canCraft} onClick={() => canCraft && onCraft?.(recipe, qty)}>
                {qty > 1 ? fill(L.craftQty, { qty }) : L.craft}
              </Button>
            </div>
            {!canCraft && <p className="gz-craft__hint" role="status">{recipe.locked ? recipe.locked.reason : L.missing}</p>}
          </>
        )}
      </div>
      </div>

      {queue && queue.length > 0 && (
        <div className="gz-craft__queue">
          <div className="gz-craft__heading">{L.queue}</div>
          <ul className="gz-craft__jobs" aria-label={L.queue}>
            {queue.map((job) => {
              const r = recipes.find((x) => x.id === job.recipeId);
              const total = Math.max(1, job.endsAt - job.startedAt);
              const left = job.endsAt - queueNow;
              const finished = left <= 0;
              const pct = Math.max(0, Math.min(1, 1 - left / total));
              const name = r?.output.name ?? job.recipeId;
              return (
                <li key={job.id} className="gz-craft__job" data-done={finished || undefined}>
                  <span className="gz-craft__job-icon" aria-hidden><GameIcon icon={r?.output.icon ?? r?.icon} alt="" /></span>
                  <span className="gz-craft__job-body">
                    <span className="gz-craft__job-name">{name}{r ? ` ×${r.output.qty * job.qty}` : job.qty > 1 ? ` ×${job.qty}` : ""}</span>
                    <span className="gz-craft__job-bar" role="progressbar" aria-label={name} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct * 100)}>
                      <span className="gz-craft__job-fill" style={{ width: `${pct * 100}%` }} />
                    </span>
                  </span>
                  {finished ? (
                    <Button size="sm" variant="reward" className="gz-craft__job-btn" onClick={() => onCollect?.(job, r)}>{L.collect}</Button>
                  ) : (
                    <span className="gz-craft__job-time">{fill(L.timeLeft, { time: formatDuration(left, "short") })}</span>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

export { Crafting, DEFAULT_LABELS as DEFAULT_CRAFTING_LABELS };
export type { CraftingProps };
```

npm: `import { Crafting, DEFAULT_CRAFTING_LABELS, maxCraftable } from "@0xtrou/goozz-ui"` (after `npm install @0xtrou/goozz-ui`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).

Types: `import type { RecipeIngredient, Recipe, CraftJob } from "@0xtrou/goozz-ui"`
