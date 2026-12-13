import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-crafting",
  title: "Spatial Crafting",
  file: "spatial-crafting",
  section: "Game kit",
  order: 93,
  short: "3D Goozz crafting workbench: a recipe book with tabs and search, a bench with ingredients and a stepper, and a queue of timed jobs.",
  card: {
    what: "The workbench in depth: pick a recipe, see what it takes and what the player has, craft, and collect the job when its timer runs out.",
    props: "recipes, have, queue, onCraft, onCollect, onSelectedChange, categories",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "The 2D crafting workbench on the kit's surfaces: a recipe book (a search box, category tabs, and the recipes in a list where a locked recipe shows its reason) beside a bench (the picked recipe, its ingredients with have and need, what it makes and how long it takes, a quantity stepper capped at what the player can make, and Craft). Under them a queue of running jobs, each with a progress bar, a timer and Collect when it is done. The game owns the inventory and the queue.",
  examples: [
    {
      id: "spatial-crafting-demo",
      description: "Pick a recipe, change the quantity, craft it and collect the job when its bar is full. A locked recipe shows why it cannot be made.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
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
</SpatialProvider>`,
  props: [
    { name: "recipes", type: "SpatialRecipe[]", default: "required", description: "The recipes: id, name, icon, category, ingredients ({ id, name, icon, qty }), output ({ name, icon, qty }), time (ms), locked ({ reason }), data." },
    { name: "have", type: "Record<string, number>", default: "required", description: "What the player has, keyed by item id." },
    { name: "categories", type: "{ id, label, icon }[]", default: "", description: 'The tabs after "All". Without them, one tab per category the recipes name.' },
    { name: "search", type: "boolean", default: "true", description: "Shows the search box above the tabs." },
    { name: "selectedId / defaultSelectedId", type: "string | null", default: "null", description: "The recipe on the bench. selectedId is controlled." },
    { name: "onSelectedChange", type: "(recipe) => void", default: "", description: "Called when a recipe is picked." },
    { name: "onCraft", type: "(recipe, qty) => void", default: "", description: "Craft was pressed with everything for qty in hand. Take the ingredients and start the job." },
    { name: "queue", type: "SpatialCraftJob[]", default: "[]", description: "Running jobs: id, recipeId, qty, startedAt, endsAt (epoch ms)." },
    { name: "onCollect", type: "(job, recipe) => void", default: "", description: "Collect was pressed on a finished job. Remove it from queue and give the output." },
    { name: "maxQty", type: "number", default: "99", description: "The largest quantity the stepper allows." },
    { name: "labels", type: "Partial<CraftingLabels>", default: "English", description: "Overrides the built-in text." },
    { name: "id", type: "string", default: "auto", description: "Stable id for SpatialA11yMirror." },
    { name: "material", type: '"plastic" | "glass"', default: "inherits data-material", description: "Tactile plastic, or Liquid Glass." },
    { name: "position / rotation / scale", type: "[number, number, number] / number", default: "[0, 0, 0] / 1", description: "3D transform in scene units (meters)." },
  ],
  notes: [
    "The board is 560 design px wide, so the book and the bench stand side by side (5 to 6), as the 2D workbench does from its 520px container. Under 520px it would stack; this board does not stack.",
    "Carried: the search, the tabs (All first, or one per category), the recipe list in a SpatialList (a locked recipe stays in it with its reason), the bench with its title, ingredient slots with have of need (short ones in danger), the output with its count and time, the stepper capped at what can be made, Craft (with its ×qty label), the queue with a progress bar and a timer per job, Collect when done, and the 2D rules: the quantity, the locked and short states, and the keys of the list and the tabs.",
    "Not carried yet: the locked lock glyph (a locked recipe is drawn faded, its reason says why); the 2D hover lift of a recipe row (the surface's own hover is the kit's); the 2D `icon` as an image URL (a React node only: an app's own icon); the 2D scroll of the list at 440px is the SpatialScroller's own; a 2D stack under 520px.",
    "The chosen recipe takes the kit's primary face in full, where the 2D row takes an 18% tint of it under a ring: the kit's tones have no tint of the primary. A locked recipe is drawn on a plain sunken face. The ready, short and locked states are told apart on the mirror by the sub line and the chosen one by aria-selected.",
  ],
};
