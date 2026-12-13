# Spatial Crafting

The 2D crafting workbench on the kit's surfaces: a recipe book (a search box, category tabs, and the recipes in a list where a locked recipe shows its reason) beside a bench (the picked recipe, its ingredients with have and need, what it makes and how long it takes, a quantity stepper capped at what the player can make, and Craft). Under them a queue of running jobs, each with a progress bar, a timer and Collect when it is done. The game owns the inventory and the queue.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/spatial-crafting/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/spatial-crafting`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialCrafting } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0.1, 0.5, 1.9], fov: 38 }}>
    <SpatialCrafting
      recipes={recipes}
      have={inventory}
      queue={jobs}
      onCraft={(recipe, qty) => startJob(recipe, qty)}
      onCollect={(job, recipe) => giveOutput(job, recipe)}
    />
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| recipes | `SpatialRecipe[]` | `required` | The recipes: id, name, icon, category, ingredients ({ id, name, icon, qty }), output ({ name, icon, qty }), time (ms), locked ({ reason }), data. |
| have | `Record<string, number>` | `required` | What the player has, keyed by item id. |
| categories | `{ id, label, icon }[]` | – | The tabs after "All". Without them, one tab per category the recipes name. |
| search | `boolean` | `true` | Shows the search box above the tabs. |
| selectedId / defaultSelectedId | `string \| null` | `null` | The recipe on the bench. selectedId is controlled. |
| onSelectedChange | `(recipe) => void` | – | Called when a recipe is picked. |
| onCraft | `(recipe, qty) => void` | – | Craft was pressed with everything for qty in hand. Take the ingredients and start the job. |
| queue | `SpatialCraftJob[]` | `[]` | Running jobs: id, recipeId, qty, startedAt, endsAt (epoch ms). |
| onCollect | `(job, recipe) => void` | – | Collect was pressed on a finished job. Remove it from queue and give the output. |
| maxQty | `number` | `99` | The largest quantity the stepper allows. |
| labels | `Partial<CraftingLabels>` | `English` | Overrides the built-in text. |
| id | `string` | `auto` | Stable id for SpatialA11yMirror. |
| material | `"plastic" \| "glass"` | `inherits data-material` | Tactile plastic, or Liquid Glass. |
| position / rotation / scale | `[number, number, number] / number` | `[0, 0, 0] / 1` | 3D transform in scene units (meters). |

The board is 560 design px wide, so the book and the bench stand side by side (5 to 6), as the 2D workbench does from its 520px container. Under 520px it would stack; this board does not stack.

Carried: the search, the tabs (All first, or one per category), the recipe list in a SpatialList (a locked recipe stays in it with its reason), the bench with its title, ingredient slots with have of need (short ones in danger), the output with its count and time, the stepper capped at what can be made, Craft (with its ×qty label), the queue with a progress bar and a timer per job, Collect when done, and the 2D rules: the quantity, the locked and short states, and the keys of the list and the tabs.

Not carried yet: the locked lock glyph (a locked recipe is drawn faded, its reason says why); the 2D hover lift of a recipe row (the surface's own hover is the kit's); the 2D `icon` as an image URL (a React node only: an app's own icon); the 2D scroll of the list at 440px is the SpatialScroller's own; a 2D stack under 520px.

The chosen recipe takes the kit's primary face in full, where the 2D row takes an 18% tint of it under a ring: the kit's tones have no tint of the primary. A locked recipe is drawn on a plain sunken face. The ready, short and locked states are told apart on the mirror by the sub line and the chosen one by aria-selected.

### Example

```tsx
import * as React from "react";
import { SpatialCrafting, type SpatialCraftJob, type SpatialRecipe } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { fitStage } from "@/docs/spatial/stage-fit";
import { Barn, Grain, Tools, Tree } from "@/docs/art";
import { Gem, Lantern, Teapot } from "@/docs/art/game";
import { DropGlyph } from "@/components/ui/glyphs";

/**
 * The board is 560 design px wide; its height is the book or the bench, whichever is taller, and the queue under them:
 * about 470 design px with a picked recipe and a job running. The stage frames that, so the board is never shrunk to
 * fit the view by accident.
 */
const FRAME = fitStage(560, 470);

const RECIPES: SpatialRecipe[] = [
  { id: "cake", name: "Rice cake", category: "food", icon: <Grain />, ingredients: [{ id: "rice", name: "Rice", qty: 2, icon: <Grain /> }], output: { name: "Rice cake", icon: <Grain />, qty: 1 }, time: 3000 },
  { id: "wine", name: "Rice wine", category: "food", icon: <Teapot />, ingredients: [{ id: "rice", name: "Rice", qty: 3, icon: <Grain /> }, { id: "water", name: "Water", qty: 1, icon: <DropGlyph /> }], output: { name: "Rice wine", icon: <Teapot />, qty: 1 }, time: 8000 },
  { id: "fence", name: "Bamboo fence", category: "build", icon: <Barn />, ingredients: [{ id: "bamboo", name: "Bamboo", qty: 3, icon: <Tree /> }, { id: "scrap", name: "Iron scrap", qty: 1, icon: <Tools /> }], output: { name: "Fence", icon: <Barn />, qty: 1 }, time: 6000 },
  { id: "lantern", name: "Paper lantern", category: "build", icon: <Lantern />, ingredients: [{ id: "bamboo", name: "Bamboo", qty: 2, icon: <Tree /> }, { id: "gem", name: "Moon gem", qty: 1, icon: <Gem /> }], output: { name: "Lantern", icon: <Lantern />, qty: 1 }, locked: { reason: "Not known yet" } },
];

export default function SpatialCraftingDemo() {
  const [have, setHave] = React.useState<Record<string, number>>({ rice: 5, bamboo: 2, scrap: 1, water: 2, gem: 0 });
  const [queue, setQueue] = React.useState<SpatialCraftJob[]>([]);
  const [status, setStatus] = React.useState("Pick a recipe on the book.");
  const [picked, setPicked] = React.useState<string | null>(null);

  return (
    <SpatialDemoFrame status={status} camera={FRAME.camera} target={FRAME.target} orbit={FRAME.orbit}>
      <GoozzConsole />
      <group position={FRAME.position} scale={FRAME.scale}>
      <SpatialCrafting
        id="demo-crafting"
        recipes={RECIPES}
        have={have}
        selectedId={picked}
        onSelectedChange={(r) => {
          setPicked(r.id);
          setStatus(`Selected: ${r.name}.`);
        }}
        onCraft={(r, qty) => {
          setHave((h) => {
            const next = { ...h };
            for (const g of r.ingredients) next[g.id] = (next[g.id] ?? 0) - g.qty * qty;
            return next;
          });
          const now = Date.now();
          setQueue((q) => [...q, { id: `job-${now}`, recipeId: r.id, qty, startedAt: now, endsAt: now + (r.time ?? 1000) * qty }]);
          setStatus(`Crafting: ${r.name}.`);
        }}
        queue={queue}
        onCollect={(job, r) => {
          setQueue((q) => q.filter((j) => j.id !== job.id));
          setStatus(`Collected: ${r?.output.name ?? job.recipeId}.`);
        }}
      />
      </group>
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-crafting.tsx)

```tsx
// The kit's crafting workbench with real depth (.gz-craft in components.css, drawn in 2D by src/components/ui/crafting.tsx):
// a recipe book (a search, the category tabs and the recipes in a list) beside a bench (the picked recipe's title, its
// ingredients with what the player has, what it makes and how long, a quantity stepper and Craft), and under them a queue
// of running jobs with a progress bar and a timer each, and Collect when a job is done. The board is a surface that gives
// its pieces their frame; the recipes are a SpatialList in a SpatialScroller; every control is the kit's own. The game
// owns the inventory (`have`) and the queue: `onCraft` starts a job, `onCollect` hands the output over. The arithmetic of
// the layout, the labels and the helpers are crafting-state.ts's.
import * as React from "react";
import type { GoozzSpatialMaterial } from "../material";
import { SpatialGroupContext, useSpatialControl, useSpatialGroup, useSpatialNote } from "../input";
import { SpatialSurface, useSpatialFrame, useSpatialPlacement, type SpatialBox } from "../surface";
import { SpatialText, useSpatialMeasure } from "../text";
import { SpatialIcon } from "../icon";
import { SpatialList } from "../list";
import { SpatialScroller } from "../scroller";
import { useGoozzSpatialTheme } from "../theme";
import { useSpatialNow } from "../use-now";
import { formatDuration } from "../game-time";
import { CRAFT, CRAFTING_LABELS, craftColumns, filterRecipes, fill, ingredientShort, ingredientsPerRow, jobProgress, jobsPerRow, listHeight, maxCraftable, quantityFor, recipeState, tabsOf, type CraftingLabels } from "../crafting-state";
import { SpatialButton } from "./spatial-button";
import { SpatialInput } from "./spatial-input";
import { SpatialProgress } from "./spatial-progress";

/** An ingredient of a recipe, as the 2D RecipeIngredient carries it. */
export type SpatialRecipeIngredient = {
  /** Item id; the key into `have`. */
  id: string;
  name: string;
  icon?: React.ReactNode;
  /** How many one craft uses. */
  qty: number;
};

/** A recipe, as the 2D Recipe carries it. */
export type SpatialRecipe<T = unknown> = {
  id: string;
  name: string;
  icon?: React.ReactNode;
  /** Category id; matches an entry of `categories`, or becomes a tab named after it. */
  category?: string;
  ingredients: SpatialRecipeIngredient[];
  output: { name: string; icon?: React.ReactNode; qty: number };
  /** How long one craft takes, in ms. Shown as "2m". */
  time?: number;
  /** The recipe is not known yet: it stays in the list and cannot be crafted. */
  locked?: { reason: string };
  data?: T;
};

/** A running job, as the 2D CraftJob carries it. Times are epoch ms. */
export type SpatialCraftJob<T = unknown> = {
  id: string;
  recipeId: string;
  qty: number;
  startedAt: number;
  endsAt: number;
  data?: T;
};

export type SpatialCraftingProps<T = unknown, J = unknown> = {
  /** Stable id for SpatialA11yMirror: automatic when omitted. */
  id?: string;
  recipes: SpatialRecipe<T>[];
  /** What the player has, keyed by item id: { rice: 12, bamboo: 4 }. */
  have: Record<string, number>;
  /** Tabs. An "All" tab is added first. Without it, tabs come from the recipes' `category` values. */
  categories?: { id: string; label: string; icon?: React.ReactNode }[];
  /** Show the search box. Default true. */
  search?: boolean;
  /** The recipe shown on the bench. Controlled. */
  selectedId?: string | null;
  defaultSelectedId?: string | null;
  onSelectedChange?: (recipe: SpatialRecipe<T>) => void;
  /** Craft was pressed. Only called when the player has everything for `qty`. */
  onCraft?: (recipe: SpatialRecipe<T>, qty: number) => void;
  /** Running jobs: a progress bar and a timer each. */
  queue?: SpatialCraftJob<J>[];
  /** Collect was pressed on a finished job. Remove it from `queue` and give the output. */
  onCollect?: (job: SpatialCraftJob<J>, recipe: SpatialRecipe<T> | undefined) => void;
  /** Largest quantity the stepper allows. Default 99. */
  maxQty?: number;
  labels?: Partial<CraftingLabels>;
  material?: GoozzSpatialMaterial;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
};

/** The bench's inner padding, in design px (.gz-craft__bench padding: var(--gz-space-4)). */
const PAD = CRAFT.benchPad;
/** The stepper's buttons, square (.gz-craft__stepper .gz-button: 44px). */
const STEP = CRAFT.stepper;
/** The bench's height when no recipe is picked (.gz-craft__bench[data-empty]: min-height 160px). */
const EMPTY_BENCH = 160;

/** The mirror state a control's surface wears: pressed while held, hover over it, else at rest. */
function surfaceStateOf(phase: string): "pressed" | "hover" | "rest" {
  return phase === "pressed" ? "pressed" : phase === "hovered" ? "hover" : "rest";
}

/** One tab of the book: a control of the tablist, the chosen one raised on its outline as the 2D tab is. */
/** A category tab's icon: 20px, with 6px between it and the label (.gz-craft__tab-icon, gap 6px). */
const TAB_ICON = 20;
const TAB_ICON_GAP = 6;

function CraftTab({
  id, label, icon, x, y, width, chosen, onPress, material,
}: {
  id: string;
  label: string;
  /** The category's icon (the 2D tab's `icon`), drawn before its label. */
  icon?: React.ReactNode;
  x: number;
  y: number;
  width: number;
  chosen: boolean;
  onPress: () => void;
  material?: GoozzSpatialMaterial;
}) {
  const { state, pointerHandlers } = useSpatialControl({ id, label, role: "tab", checked: chosen, onPress });
  const frame = useSpatialFrame();
  const { px } = useGoozzSpatialTheme(material);
  const measure = useSpatialMeasure();
  if (!frame) return null;
  const height = CRAFT.tabHeight;
  const textH = measure(label, "small", width).height;
  // The tab's icon and label stand together in the middle of it, as .gz-craft__tab lays them out (a 20px icon, 6px apart).
  const textW = measure(label, "small").width;
  const group = icon != null ? TAB_ICON + TAB_ICON_GAP + textW : textW;
  const start = (width - group) / 2;
  return (
    <SpatialSurface
      size={[width * px(1), height * px(1)]}
      tone={chosen ? "surface" : "sunken"}
      finish={chosen ? "button" : "none"}
      relief={chosen ? "raised" : "flat"}
      state={surfaceStateOf(state.phase)}
      animate={false}
      focus={state.focused}
      handlers={pointerHandlers}
      hitPadding={0}
      position={frame.place({ x, y, width, height }, 0)}
      name={id}
    >
      {icon != null && <SpatialIcon icon={icon} size={TAB_ICON} at={{ x: start + TAB_ICON / 2, y: height / 2 }} />}
      <SpatialText variant="small" tone={chosen ? "auto" : "muted"} align={icon != null ? "left" : "center"} box={icon != null ? { x: start + TAB_ICON + TAB_ICON_GAP, y: (height - textH) / 2, width: textW, height: textH } : { x: 0, y: (height - textH) / 2, width, height: textH }} maxWidth={width}>
        {label}
      </SpatialText>
    </SpatialSurface>
  );
}

/** The sub line of a recipe row: what it takes, or why it is locked. */
function recipeSub(recipe: SpatialRecipe<unknown>): string {
  return recipe.locked ? recipe.locked.reason : recipe.ingredients.map((g) => `${g.qty} ${g.name}`).join(", ");
}

/** A small chip of the rule's tag face: the success lamp that says "Ready". */
function SurfaceChip({ box, label }: { box: SpatialBox; label: string }) {
  const frame = useSpatialFrame();
  const { px } = useGoozzSpatialTheme();
  const measure = useSpatialMeasure();
  if (!frame) return null;
  const textH = measure(label, "label-sm").height;
  return (
    <SpatialSurface size={[box.width * px(1), box.height * px(1)]} tone="success" finish="tag" relief="flat" animate={false} radius={box.height / 2} position={frame.place(box, 1)} hitPadding={0}>
      <SpatialText variant="label-sm" align="center" box={{ x: 0, y: (box.height - textH) / 2, width: box.width, height: textH }} maxWidth={box.width}>
        {label}
      </SpatialText>
    </SpatialSurface>
  );
}

/** One recipe row of the book: an option of the listbox, chosen or not, drawn as the 2D recipe is. */
function CraftRecipe({
  id, label, recipe, rowState, chosen, box, onSelect, material,
}: {
  id: string;
  /** The recipe's name, as the option is named on the mirror and found by a pointer. */
  label: string;
  recipe: SpatialRecipe<unknown>;
  rowState: "locked" | "ready" | "short";
  chosen: boolean;
  box: SpatialBox;
  onSelect: () => void;
  material?: GoozzSpatialMaterial;
}) {
  const { state, pointerHandlers } = useSpatialControl({ id, label, role: "option", checked: chosen, onPress: onSelect });
  const { px, tokens } = useGoozzSpatialTheme(material);
  const measure = useSpatialMeasure();
  const placed = useSpatialPlacement(box, 0, [0, 0, 0], px(1));
  if (!placed.size) return null;
  const width = box.width;
  const height = box.height;
  const iconY = (height - CRAFT.recipeIcon) / 2;
  const textX = CRAFT.recipePadLeft + CRAFT.recipeIcon + CRAFT.recipeGap;
  const ready = rowState === "ready";
  const readyLabel = CRAFTING_LABELS.ready;
  const readyTextH = measure(readyLabel, "label-sm").height;
  const readyWidth = ready ? measure(readyLabel, "label-sm").width + 16 : 0;
  const textWidth = Math.max(40, width - textX - CRAFT.recipePadRight - (readyWidth ? readyWidth + CRAFT.recipeGap : 0));
  const sub = recipeSub(recipe);
  const nameH = measure(recipe.name, "small", textWidth).height;
  const subH = measure(sub, "label-sm", textWidth).height;
  const textTop = (height - nameH - subH - 2) / 2;
  const icon = recipe.icon ?? recipe.output.icon;
  return (
    <SpatialSurface
      size={placed.size}
      tone={chosen ? "primary" : rowState === "locked" ? "sunken" : "surface"}
      finish={rowState === "locked" ? "plain" : "button"}
      relief={rowState === "locked" ? "flat" : "raised"}
      radius={tokens.radius.lg}
      state={surfaceStateOf(state.phase)}
      animate
      focus={state.focused}
      handlers={pointerHandlers}
      hitPadding={0}
      position={placed.at}
      name={id}
    >
      {/* .gz-craft__recipe-icon: 44px, the art inside it. */}
      {icon != null && <SpatialIcon icon={icon} size={CRAFT.recipeIcon - 2 * CRAFT.iconPad} at={{ x: CRAFT.recipePadLeft + CRAFT.recipeIcon / 2, y: iconY + CRAFT.recipeIcon / 2 }} />}
      <SpatialText variant="small" box={{ x: textX, y: textTop, width: textWidth, height: nameH }} maxWidth={textWidth}>
        {recipe.name}
      </SpatialText>
      <SpatialText variant="label-sm" tone="muted" box={{ x: textX, y: textTop + nameH + 2, width: textWidth, height: subH }} maxWidth={textWidth}>
        {sub}
      </SpatialText>
      {ready && <SurfaceChip box={{ x: width - CRAFT.recipePadRight - readyWidth, y: (height - readyTextH - 4) / 2, width: readyWidth, height: readyTextH + 4 }} label={readyLabel} />}
    </SpatialSurface>
  );
}

/** One ingredient or output slot: a 52px well with the item's icon in it (the 2D ItemSlot). */
function IngredientSlot({ at, icon }: { at: { x: number; y: number }; icon?: React.ReactNode }) {
  const frame = useSpatialFrame();
  const { px } = useGoozzSpatialTheme();
  if (!frame) return null;
  return (
    <SpatialSurface size={[CRAFT.slot * px(1), CRAFT.slot * px(1)]} tone="sunken" finish="well" relief="sunken" animate={false} hitPadding={0} position={frame.place({ x: at.x, y: at.y, width: CRAFT.slot, height: CRAFT.slot }, 0)}>
      {icon != null && <SpatialIcon icon={icon} size={CRAFT.slot - 2 * CRAFT.iconPad} at={{ x: CRAFT.slot / 2, y: CRAFT.slot / 2 }} />}
    </SpatialSurface>
  );
}

/** The rows of the bench, placed from its top-left corner in design px (the 2D bench's grid, a gap of 16 between sections). */
function BenchRows({
  prefix, recipe, have, qty, max, canCraft, L, headingH, hintH, inner, onQty, onCraft,
}: {
  prefix: string;
  recipe: SpatialRecipe<unknown>;
  have: Record<string, number>;
  qty: number;
  max: number;
  canCraft: boolean;
  L: CraftingLabels;
  headingH: number;
  hintH: number;
  inner: number;
  onQty: (n: number) => void;
  onCraft: () => void;
  material?: GoozzSpatialMaterial;
}) {
  const frame = useSpatialFrame();
  const measure = useSpatialMeasure();
  if (!frame) return null;
  const perRow = ingredientsPerRow(inner);
  const cell = (inner - (perRow - 1) * CRAFT.ingsGap) / perRow;
  const nodes: React.ReactNode[] = [];
  let y = PAD;

  // The title: the recipe's icon in its 52px well, and its name beside it.
  const titleIcon = recipe.icon ?? recipe.output.icon;
  const titleX = PAD + CRAFT.titleIcon + CRAFT.benchGap / 2;
  const titleW = inner - CRAFT.titleIcon - CRAFT.benchGap / 2;
  const titleH = measure(recipe.name, "heading", titleW).height;
  if (titleIcon != null) nodes.push(<SpatialIcon key="title-icon" icon={titleIcon} size={CRAFT.titleIcon - 2 * CRAFT.iconPad} at={{ x: PAD + CRAFT.titleIcon / 2, y: y + CRAFT.titleIcon / 2 }} />);
  nodes.push(
    <SpatialText key="title" variant="heading" box={{ x: titleX, y: y + (CRAFT.titleIcon - titleH) / 2, width: titleW, height: titleH }} maxWidth={titleW}>
      {recipe.name}
    </SpatialText>,
  );
  y += CRAFT.titleIcon + CRAFT.benchGap;

  // Ingredients: a heading, then a slot for each, its name and its count (have of need), short ones in danger.
  nodes.push(
    <SpatialText key="ing-heading" variant="label-sm" tone="muted" box={{ x: PAD, y, width: inner, height: headingH }} maxWidth={inner}>
      {L.ingredients}
    </SpatialText>,
  );
  y += headingH + CRAFT.bookGap;
  recipe.ingredients.forEach((g, i) => {
    const cx = PAD + (i % perRow) * (cell + CRAFT.ingsGap);
    const cy = y + Math.floor(i / perRow) * (CRAFT.slot + CRAFT.ingsGap);
    const need = g.qty * qty;
    const got = have[g.id] ?? 0;
    const textX = cx + CRAFT.slot + CRAFT.bookGap;
    const textW = cell - CRAFT.slot - CRAFT.bookGap;
    const nameH = measure(g.name, "label-sm", textW).height;
    const countText = `${got}/${need}`;
    const countH = measure(countText, "label-sm", textW).height;
    const lineY = cy + (CRAFT.slot - nameH - countH) / 2;
    nodes.push(<IngredientSlot key={`slot-${g.id}`} at={{ x: cx, y: cy }} icon={g.icon} />);
    nodes.push(
      <SpatialText key={`name-${g.id}`} variant="label-sm" box={{ x: textX, y: lineY, width: textW, height: nameH }} maxWidth={textW}>
        {g.name}
      </SpatialText>,
    );
    nodes.push(
      <SpatialText key={`count-${g.id}`} variant="label-sm" tone={ingredientShort(got, need) ? "danger" : "muted"} box={{ x: textX, y: lineY + nameH, width: textW, height: countH }} maxWidth={textW}>
        {countText}
      </SpatialText>,
    );
  });
  const ingRows = Math.ceil(recipe.ingredients.length / perRow);
  y += ingRows * CRAFT.slot + Math.max(0, ingRows - 1) * CRAFT.ingsGap + CRAFT.benchGap;

  // Makes: a heading, the output's slot, its name with the count, and its time under it.
  nodes.push(
    <SpatialText key="out-heading" variant="label-sm" tone="muted" box={{ x: PAD, y, width: inner, height: headingH }} maxWidth={inner}>
      {L.makes}
    </SpatialText>,
  );
  y += headingH + CRAFT.bookGap;
  const outName = `${recipe.output.name}${recipe.output.qty * qty > 1 ? ` ×${recipe.output.qty * qty}` : ""}`;
  const timeText = recipe.time != null ? `${L.time} ${formatDuration(recipe.time * qty, "short")}` : "";
  const outX = PAD + CRAFT.slot + CRAFT.bookGap;
  const outW = inner - CRAFT.slot - CRAFT.bookGap;
  const outNameH = measure(outName, "small", outW).height;
  const timeH = timeText ? measure(timeText, "label-sm", outW).height : 0;
  const outTop = y + (CRAFT.slot - outNameH - timeH) / 2;
  nodes.push(<IngredientSlot key="out-slot" at={{ x: PAD, y }} icon={recipe.output.icon ?? recipe.icon} />);
  nodes.push(
    <SpatialText key="out-name" variant="small" box={{ x: outX, y: outTop, width: outW, height: outNameH }} maxWidth={outW}>
      {outName}
    </SpatialText>,
  );
  if (timeText) {
    nodes.push(
      <SpatialText key="out-time" variant="label-sm" tone="muted" box={{ x: outX, y: outTop + outNameH, width: outW, height: timeH }} maxWidth={outW}>
        {timeText}
      </SpatialText>,
    );
  }
  y += CRAFT.slot + CRAFT.benchGap;

  // The actions: the stepper (Fewer, the count, More) and Craft, which takes the rest of the row.
  nodes.push(<SpatialButton key="fewer" id={`${prefix}-fewer`} label={L.decrease} variant="secondary" size="sm" disabled={qty <= 1} box={{ x: PAD, y, width: STEP, height: STEP }} onPress={() => onQty(qty - 1)} />);
  const qtyText = String(qty);
  const qtyH = measure(qtyText, "value").height;
  const qtyW = Math.max(24, measure(qtyText, "value").width + 8);
  const qtyX = PAD + STEP + CRAFT.bookGap;
  nodes.push(
    <SpatialText key="qty" variant="value" align="center" box={{ x: qtyX, y: y + (STEP - qtyH) / 2, width: qtyW, height: qtyH }} maxWidth={qtyW}>
      {qtyText}
    </SpatialText>,
  );
  const moreX = qtyX + qtyW + CRAFT.bookGap;
  nodes.push(<SpatialButton key="more" id={`${prefix}-more`} label={L.increase} variant="secondary" size="sm" disabled={qty >= max} box={{ x: moreX, y, width: STEP, height: STEP }} onPress={() => onQty(qty + 1)} />);
  const goX = moreX + STEP + CRAFT.bookGap;
  const goW = Math.max(CRAFT.goMinWidth, PAD + inner - goX);
  nodes.push(
    <SpatialButton key="craft" id={`${prefix}-craft`} label={qty > 1 ? fill(L.craftQty, { qty }) : L.craft} variant="success" disabled={!canCraft} box={{ x: goX, y, width: goW, height: CRAFT.goHeight }} onPress={onCraft} />,
  );
  y += STEP;

  // Why Craft is not there: the locked reason, or the missing ingredients.
  if (!canCraft && hintH > 0) {
    const hint = recipe.locked ? recipe.locked.reason : L.missing;
    nodes.push(
      <SpatialText key="hint" variant="label-sm" tone="danger" box={{ x: PAD, y: y + CRAFT.bookGap, width: inner, height: hintH - CRAFT.bookGap }} maxWidth={inner}>
        {hint}
      </SpatialText>,
    );
  }
  return <>{nodes}</>;
}

/** The bench: the empty one (the pick text), or the picked recipe's rows. */
function BenchFace({
  prefix, box, recipe, have, qty, max, canCraft, L, headingH, hintH, onQty, onCraft, material,
}: {
  prefix: string;
  box: SpatialBox;
  recipe: SpatialRecipe<unknown> | undefined;
  have: Record<string, number>;
  qty: number;
  max: number;
  canCraft: boolean;
  L: CraftingLabels;
  headingH: number;
  hintH: number;
  onQty: (n: number) => void;
  onCraft: () => void;
  material?: GoozzSpatialMaterial;
}) {
  const { px, tokens } = useGoozzSpatialTheme(material);
  const measure = useSpatialMeasure();
  const placed = useSpatialPlacement(box, 0, [0, 0, 0], px(1));
  if (!placed.size) return null;
  const inner = box.width - 2 * PAD;
  const pickH = measure(L.pick, "small", box.width).height;
  return (
    <SpatialSurface
      size={placed.size}
      tone={recipe ? "surface" : "sunken"}
      finish={recipe ? "plastic" : "well"}
      relief={recipe ? "raised" : "sunken"}
      radius={tokens.radius.lg}
      animate={false}
      hitPadding={0}
      position={placed.at}
      name={`${prefix}-bench`}
    >
      {recipe ? (
        <BenchRows prefix={prefix} recipe={recipe} have={have} qty={qty} max={max} canCraft={canCraft} L={L} headingH={headingH} hintH={hintH} inner={inner} onQty={onQty} onCraft={onCraft} />
      ) : (
        <SpatialText variant="small" tone="muted" align="center" box={{ x: 0, y: (box.height - pickH) / 2, width: box.width, height: pickH }} maxWidth={box.width}>
          {L.pick}
        </SpatialText>
      )}
    </SpatialSurface>
  );
}

/** One queued job: its icon, its name, the bar of its progress and its time left, or Collect when it is done. */
function JobRow({
  id, job, recipe, box, now, onCollect, material, L,
}: {
  id: string;
  job: SpatialCraftJob<unknown>;
  recipe: SpatialRecipe<unknown> | undefined;
  box: SpatialBox;
  now: number;
  onCollect: () => void;
  material?: GoozzSpatialMaterial;
  L: CraftingLabels;
}) {
  const { px } = useGoozzSpatialTheme(material);
  const measure = useSpatialMeasure();
  const { pct, left, finished } = jobProgress(job, now);
  const name = recipe?.output.name ?? job.recipeId;
  const label = `${name}${recipe ? ` ×${recipe.output.qty * job.qty}` : job.qty > 1 ? ` ×${job.qty}` : ""}`;
  const timeText = finished ? "" : fill(L.timeLeft, { time: formatDuration(left, "short") });
  useSpatialNote(`${id}-status`, "status", label, finished ? L.done : timeText);
  const placed = useSpatialPlacement(box, 0, [0, 0, 0], px(1));
  if (!placed.size) return null;
  const iconX = CRAFT.jobPadLeft;
  const bodyX = iconX + CRAFT.recipeIcon + CRAFT.jobGap;
  const btnW = 96;
  const bodyW = box.width - bodyX - CRAFT.jobPadRight - (finished ? btnW + CRAFT.jobGap : 0);
  const nameH = measure(label, "small", bodyW).height;
  const timeH = timeText ? measure(timeText, "label-sm", bodyW).height : 0;
  const jobIcon = recipe?.output.icon ?? recipe?.icon;
  return (
    <SpatialSurface size={placed.size} tone="surface" finish="plastic" relief="flat" animate={false} hitPadding={0} position={placed.at}>
      {jobIcon != null && <SpatialIcon icon={jobIcon} size={CRAFT.recipeIcon - 2 * CRAFT.iconPad} at={{ x: iconX + CRAFT.recipeIcon / 2, y: box.height / 2 }} />}
      <SpatialText variant="small" box={{ x: bodyX, y: CRAFT.jobPadY, width: bodyW, height: nameH }} maxWidth={bodyW}>
        {label}
      </SpatialText>
      <SpatialProgress id={`${id}-bar`} label={label} value={Math.round(pct * 100)} max={100} tone={finished ? "success" : "info"} size="sm" box={{ x: bodyX, y: CRAFT.jobPadY + nameH + 6, width: bodyW, height: CRAFT.jobBar }} />
      {timeText && (
        <SpatialText variant="label-sm" tone="muted" box={{ x: bodyX, y: box.height - CRAFT.jobPadY - timeH, width: bodyW, height: timeH }} maxWidth={bodyW}>
          {timeText}
        </SpatialText>
      )}
      {finished && <SpatialButton id={`${id}-collect`} label={L.collect} variant="reward" size="sm" box={{ x: box.width - CRAFT.jobPadRight - btnW, y: (box.height - CRAFT.jobBtn) / 2, width: btnW, height: CRAFT.jobBtn }} onPress={onCollect} />}
    </SpatialSurface>
  );
}

/**
 * 3D crafting workbench: the recipe book (a search, the category tabs, the recipes in a list) beside the bench, and
 * under them the queue. Pick a recipe; the stepper sets how many; Craft starts it when the player has everything; a job
 * that is done is collected. The board is 560 design px wide: the book and the bench side by side, as the 2D one is from
 * its 520px container breakpoint.
 */
function SpatialCrafting<T = unknown, J = unknown>({
  id,
  recipes,
  have,
  categories,
  search = true,
  selectedId,
  defaultSelectedId = null,
  onSelectedChange,
  onCraft,
  queue,
  onCollect,
  maxQty = 99,
  labels: labelsProp,
  material,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
}: SpatialCraftingProps<T, J>) {
  const L: CraftingLabels = { ...CRAFTING_LABELS, ...labelsProp };
  const groupId = id ?? `spatial-crafting-${React.useId()}`;
  const { px } = useGoozzSpatialTheme(material);
  const measure = useSpatialMeasure();
  const [category, setCategory] = React.useState("all");
  const [query, setQuery] = React.useState("");
  const [inner, setInner] = React.useState<string | null>(defaultSelectedId);
  const currentId = selectedId !== undefined ? selectedId : inner;
  const [qtyById, setQtyById] = React.useState<Record<string, number>>({});
  const tabs = React.useMemo(() => tabsOf(categories, recipes, L.all), [categories, recipes, L.all]);
  const recipe = recipes.find((r) => r.id === currentId);
  const list = filterRecipes(recipes, category, query);
  const jobs = queue ?? [];
  const queueNow = useSpatialNow(500, jobs.length > 0);

  const select = (r: SpatialRecipe<T>) => {
    if (selectedId === undefined) setInner(r.id);
    onSelectedChange?.(r);
  };
  const max = recipe ? Math.min(maxQty, maxCraftable(recipe, have)) : 0;
  const wanted = recipe ? qtyById[recipe.id] ?? 1 : 1;
  const qty = quantityFor(wanted, max);
  const setQty = (n: number) => recipe && setQtyById((m) => ({ ...m, [recipe.id]: quantityFor(n, max) }));
  const canCraft = !!recipe && max >= 1;

  // The layout, in design px from the board's top-left corner: the book, then the bench beside it (or under it).
  const { columns, bookWidth, benchWidth, gap } = craftColumns(CRAFT.width);
  const width = CRAFT.width;
  const tabsY = search ? CRAFT.search + CRAFT.bookGap : 0;
  // A category's icon is the one the app gives it (categories), drawn in its tab.
  const iconOf = (id: string) => categories?.find((c) => c.id === id)?.icon;
  const tabCells = tabs.map((t) => ({ id: t.id, label: t.label, icon: iconOf(t.id), w: measure(t.label, "small").width + 2 * CRAFT.tabPadX + (iconOf(t.id) != null ? TAB_ICON + TAB_ICON_GAP : 0) }));
  const placedTabs: { id: string; label: string; icon?: React.ReactNode; x: number; y: number; w: number }[] = [];
  let tabX = CRAFT.tabsPad;
  let tabY = CRAFT.tabsPad;
  for (const t of tabCells) {
    if (tabX + t.w > bookWidth - CRAFT.tabsPad && tabX > CRAFT.tabsPad) {
      tabX = CRAFT.tabsPad;
      tabY += CRAFT.tabHeight + CRAFT.tabsGap;
    }
    placedTabs.push({ id: t.id, label: t.label, icon: t.icon, x: tabX, y: tabY, w: t.w });
    tabX += t.w + CRAFT.tabsGap;
  }
  const tabsHeight = placedTabs.length ? tabY + CRAFT.tabHeight + CRAFT.tabsPad : 0;
  const listY = tabsY + (tabs.length ? tabsHeight + CRAFT.bookGap : 0);
  const listH = listHeight(list.length) || CRAFT.recipeMin;
  const bookHeight = listY + listH;

  const ingPerRow = ingredientsPerRow(benchWidth - 2 * PAD);
  const ingRows = recipe ? Math.ceil(recipe.ingredients.length / ingPerRow) : 0;
  const headingH = measure(L.ingredients, "label-sm", benchWidth - 2 * PAD).height;
  const hintText = recipe ? (recipe.locked ? recipe.locked.reason : L.missing) : "";
  const hintH = !canCraft && recipe ? measure(hintText, "label-sm", benchWidth - 2 * PAD).height + CRAFT.bookGap : 0;
  const benchHeight = recipe
    ? PAD + CRAFT.titleIcon + CRAFT.benchGap + headingH + CRAFT.bookGap + ingRows * CRAFT.slot + Math.max(0, ingRows - 1) * CRAFT.ingsGap + CRAFT.benchGap + headingH + CRAFT.bookGap + CRAFT.slot + CRAFT.benchGap + STEP + hintH + PAD
    : EMPTY_BENCH;
  const benchX = columns === 2 ? bookWidth + gap : 0;
  const benchY = columns === 2 ? 0 : bookHeight + gap;
  const boardTop = columns === 2 ? Math.max(bookHeight, benchHeight) : bookHeight + gap + benchHeight;
  const perRow = jobsPerRow(width);
  const jobRows = Math.ceil(jobs.length / perRow);
  const queueTitleH = measure(L.queue, "label-sm", width).height;
  const queueY = boardTop + gap;
  const queueHeight = jobs.length ? queueTitleH + CRAFT.bookGap + jobRows * CRAFT.recipeMin + Math.max(0, jobRows - 1) * CRAFT.jobsGap : 0;
  const totalHeight = queueY + queueHeight;

  // The mirror's groups: the tabs are a tablist, the recipes a listbox, the queue a list.
  const tablist = useSpatialGroup(`${groupId}-tabs`, L.recipes, "tablist");
  const listbox = useSpatialGroup(`${groupId}-list`, L.recipes, "listbox");
  const queueGroup = useSpatialGroup(`${groupId}-queue`, L.queue, "list");

  return (
    <group position={position} rotation={rotation} scale={scale} name={groupId} userData={{ spatialLabel: L.recipes }}>
      <SpatialSurface size={[width * px(1), totalHeight * px(1)]} finish="none" relief="flat" depth={0} band={0} animate={false} hitPadding={0} material={material} name={`${groupId}-board`}>
        {/* The book: the search, the tabs and the recipes. */}
        {search && <SpatialInput id={`${groupId}-search`} label={L.search} placeholder={L.search} value={query} onValueChange={setQuery} box={{ x: 0, y: 0, width: bookWidth, height: CRAFT.search }} material={material} />}
        <SpatialGroupContext.Provider value={tablist}>
          {placedTabs.map((tab) => (
            <CraftTab key={tab.id} id={`${groupId}-tab-${tab.id}`} label={tab.label} icon={tab.icon} x={tab.x} y={tabsY + tab.y} width={tab.w} chosen={category === tab.id} onPress={() => setCategory(tab.id)} material={material} />
          ))}
        </SpatialGroupContext.Provider>
        <SpatialGroupContext.Provider value={listbox}>
          <SpatialScroller box={{ x: 0, y: listY, width: bookWidth, height: listH }} padding={{ top: CRAFT.listPadTop, right: CRAFT.listPadX, bottom: CRAFT.listPadBottom, left: CRAFT.listPadX }} material={material}>
            <SpatialList items={list} itemSize={CRAFT.recipeMin + CRAFT.listGap} itemAcross={bookWidth - 2 * CRAFT.listPadX} keyOf={(r) => r.id}>
              {(r, _index, rowBox) => (
                <CraftRecipe
                  key={r.id}
                  id={`${groupId}-recipe-${r.id}`}
                  label={r.name}
                  recipe={r as SpatialRecipe<unknown>}
                  rowState={recipeState(r, have)}
                  chosen={r.id === currentId}
                  box={{ x: rowBox.x, y: rowBox.y, width: rowBox.width, height: CRAFT.recipeMin }}
                  onSelect={() => select(r)}
                  material={material}
                />
              )}
            </SpatialList>
          </SpatialScroller>
        </SpatialGroupContext.Provider>

        {/* The bench: the recipe picked, its ingredients, what it makes, the stepper and Craft. */}
        <BenchFace
          prefix={groupId}
          box={{ x: benchX, y: benchY, width: benchWidth, height: benchHeight }}
          recipe={recipe as SpatialRecipe<unknown> | undefined}
          have={have}
          qty={qty}
          max={max}
          canCraft={canCraft}
          L={L}
          headingH={headingH}
          hintH={hintH}
          onQty={setQty}
          onCraft={() => recipe && canCraft && onCraft?.(recipe, qty)}
          material={material}
        />

        {/* The queue: a bar and a timer for each running job, and Collect when it is done. */}
        {jobs.length > 0 && (
          <>
            <SpatialText variant="label-sm" tone="muted" box={{ x: 0, y: queueY, width, height: queueTitleH }} maxWidth={width}>
              {L.queue}
            </SpatialText>
            <SpatialGroupContext.Provider value={queueGroup}>
              {jobs.map((job, i) => {
                const jw = (width - (perRow - 1) * CRAFT.jobsGap) / perRow;
                const box = { x: (i % perRow) * (jw + CRAFT.jobsGap), y: queueY + queueTitleH + CRAFT.bookGap + Math.floor(i / perRow) * (CRAFT.recipeMin + CRAFT.jobsGap), width: jw, height: CRAFT.recipeMin };
                const r = recipes.find((x) => x.id === job.recipeId) as SpatialRecipe<unknown> | undefined;
                return <JobRow key={job.id} id={`${groupId}-job-${job.id}`} job={job} recipe={r} box={box} now={queueNow} onCollect={() => onCollect?.(job as SpatialCraftJob<J>, recipes.find((x) => x.id === job.recipeId))} material={material} L={L} />;
              })}
            </SpatialGroupContext.Provider>
          </>
        )}
      </SpatialSurface>
    </group>
  );
}

export { SpatialCrafting };
```

npm: `import { SpatialCrafting } from "@0xtrou/goozz-ui/spatial"` (after `npm install @0xtrou/goozz-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).

Types: `import type { SpatialRecipeIngredient, SpatialRecipe, SpatialCraftJob } from "@0xtrou/goozz-ui/spatial"`
