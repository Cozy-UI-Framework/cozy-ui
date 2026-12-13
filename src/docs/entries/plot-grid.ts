import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "plot-grid", title: "Plot Grid", file: "plot-grid", extraFiles: ["game-core"], dependencies: [],
  description: "A field of tiles for farming and building games: locked, empty, tilled, planted, growing, ready and withered plots. Growing plots show the current stage icon and a small progress ring, watered soil turns dark and wet, ripe crops bounce and harvesting pops. The game passes the active tool; a click calls `onTileAction`, dragging across plots paints, and items dragged from an Inventory land on a plot with `onDropItem`. Arrow keys move between plots.",
  examples: [
    { id: "plot-grid-demo", description: "A mini farm. The hotbar is an Inventory that picks the tool: hoe, watering can, rice or pumpkin seeds and the harvest basket. Click a plot, drag across several to paint, or drag a seed from the hotbar onto tilled soil. The side card uses a GrowthTimer with a gem speed-up. The farming rules live in the example, not in the component." },
    { id: "plot-grid-states", title: "Every state", description: "Locked, empty, tilled, watered, planted, three growing stages, ready, fertilised and withered." },
  ],
  usage: `import { PlotGrid, type PlotTile } from "@/components/ui/plot-grid"\n\nconst [tiles, setTiles] = useState<PlotTile[]>([\n  { id: "a1", state: "growing", crop: { name: "Rice", icon: <Grain />, stageIcons: [<Seedling />, <Sprout />, <GreenRice />] }, plantedAt: Date.now() - 5000, endsAt: Date.now() + 11000 },\n  { id: "a2", state: "tilled", watered: true },\n  { id: "a3", state: "locked" },\n])\n\n<PlotGrid\n  tiles={tiles}\n  columns={3}\n  tool={hotbarItem?.data}                       // anything: a string, an object\n  onTileAction={(tile, tool) => game.use(tool, tile.id)}\n  onTilesAction={(list, tool) => game.useMany(tool, list.map((t) => t.id))}\n  onDropItem={(tile, item) => game.use(item.data, tile.id)}\n  onTileReady={(tile) => game.markReady(tile.id)}\n/>`,
  props: [
    { name: "tiles", type: "PlotTile<T>[]", default: "", description: "{ id, state, crop?, plantedAt?, endsAt?, watered?, fertilized?, label?, data? }. state is \"locked\" | \"empty\" | \"tilled\" | \"planted\" | \"growing\" | \"ready\" | \"withered\". crop is { name, icon?, stageIcons? }. Times are epoch ms." },
    { name: "columns", type: "number", default: "4", description: "Plots per row." },
    { name: "tileSize", type: "number", default: "72", description: "Tile width in px. Tiles shrink on narrow screens." },
    { name: "tool", type: "unknown", default: "", description: "The active tool: any string or object. PlotGrid only hands it back in callbacks." },
    { name: "onTileAction", type: "(tile, tool) => void", default: "", description: "A click, tap, or Enter and Space on a plot. Also called once per plot of a paint stroke when `onTilesAction` is missing." },
    { name: "onTilesAction", type: "(tiles, tool) => void", default: "", description: "Dragging across 2 or more plots paints. Called once on release with every plot touched, in order. A single click still calls `onTileAction`." },
    { name: "onDropItem", type: "(tile, item: GameItem) => void", default: "", description: "An item dropped on a plot from an Inventory (or any HTML drag carrying a GameItem as application/json). Locked plots refuse drops." },
    { name: "onTileReady", type: "(tile) => void", default: "", description: "Called once when a growing plot reaches `endsAt`. Move it to \"ready\" in your state." },
    { name: "selectedId", type: "string | null", default: "", description: "Plot to highlight, e.g. the one you show details for." },
    { name: "paint", type: "boolean", default: "true", description: "Painting by dragging. On touch screens it stops the page scrolling when you drag on the grid; set false for a scrollable page." },
    { name: "labels", type: "Partial<PlotGridLabels>", default: "English", description: "grid, plot (\"Plot {n}\"), the seven state names, watered, fertilized, progress (\"{percent}%\"), timeLeft, help, harvested." },
  ],
  notes: [
    "The stage icon follows progress between `plantedAt` and `endsAt`: with 3 `stageIcons`, each shows for a third of the time. Without `stageIcons` the crop icon grows from 45% to full size.",
    "A growing plot past `endsAt` is drawn as ready even before your state changes, and `onTileReady` fires so you can update it. Harvesting plays when a ready plot changes to another state.",
    "Keyboard: arrow keys move focus (Home and End go to the row ends, with Ctrl to the first and last plot), Enter and Space use the tool. Plot names say state, crop, progress and time left to screen readers.",
    "Inventory announces dragged items on window (`gz-item-drag`, `gz-item-drop` released outside the bag, `gz-item-dragend`, each with detail { item, x, y }); PlotGrid listens for them, so no wiring is needed between the two.",
    "Reduced motion stops the bounce, sparkle and pop.",
  ],
};
