# Spatial Inventory

3D inventory, the `.gz-inventory` of the kit with real depth: the shared game board — the title and the used/capacity chip, the tools (category tabs in their sunken tray, search, sorts) over a grid of `.gz-slot` tiles: rarity wash, icon, stack count, corner chip and meter strip. A filled tile rises under the pointer; the chosen one stands in its reward ring. An item moves: a ghost follows the pointer and letting go swaps or merges the two slots. The grid is a list in a `SpatialScroller`, from the first row.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/spatial-inventory/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/spatial-inventory`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialInventory } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0.15, 0.85, 3.4], fov: 38 }}>
    <SpatialInventory
      items={bag}
      onItemsChange={(next, change) => setBag(next)}
      columns={6}
      lockedFrom={18}
      selected={picked}
      onSelect={(item, index) => pick(item, index)}
    />
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| items | `(SpatialInventoryItem \| null)[]` | – | Slot contents in order; null is an empty slot (controlled). An item carries name, icon (one <svg>) or iconImage (a URL, contain in the tile), quantity, rarity, meter (0–1), corner, locked, stackKey and maxStack — the two the merges read — category, type, tags, level, description, stats and value, which the tabs, the search and the item's own card read, and data, handed back in the callbacks. |
| defaultItems | `(SpatialInventoryItem \| null)[]` | `[]` | The slots of an uncontrolled bag: without `items` the bag starts here and keeps what its moves make of it, as the 2D defaultItems is. |
| onItemsChange | `(items, change) => void` | – | Called with the next slots and the change that made them — { type: "move", from, to }, { type: "merge", from, to, moved } or { type: "sort", sortId } — after a drag, a merge or a keyboard drop. The sort arrives through the same door when the tools step lays its buttons on the board; its arithmetic is `applySort` in inventory-state.ts. |
| slots | `number` | `items.length` | Total slots, padded with empties — the 24 of a bag upgrade, whatever is in it so far. |
| lockedFrom | `number` | – | Slots from this index on are locked: the rule's stripes and its muted ink, and no icon. An item with locked of its own locks its slot too, as the 2D item.locked does. |
| columns | `number` | `auto-fill` | Fixed column count; the tiles shrink alike on a narrow board instead of overflowing it (minmax(0, var(--slot))), as the 2D grid does. Without it, as many --slot columns as fill the width. |
| slotSize | `number` | `64` | Tile size in px (--slot) — the rule's own default. |
| title, showCapacity | `string, boolean` | – | The board's title, in the head of .gz-inventory__head at its own size, with the capacity chip of .gz-inventory__cap beside it — "used / capacity", counted over the whole bag and stopping at the lock, as the 2D used and capacity are. The chip is the 2D showCapacity's, on when a title is set. |
| categories, allLabel | `{ id, label, icon?, match? }[], string` | – | Tabs to filter the bag by, an "All" one before them (the 2D allLabel, "All"). A tab shows the slots whose item is of its id — or that its own match accepts — as the 2D category is; the icon is one <svg>. While a filter holds the empty slots hide, and nothing moves (the 2D canDrag). |
| search | `boolean \| string` | – | The search field of the kit's own SpatialInput, 40px tall in its row (the rule's min-height), taking what its line gives it between 160px and 260px. It looks in each item's name, type and tags, trimmed and caseless, as the 2D query does; true gives the 2D placeholder, "Search items…". |
| sorts | `{ id, label, compare }[]` | – | Sort buttons: each lays the bag's filled unlocked slots out again by its compare — applySort in inventory-state.ts, the 2D sortBy — locked slots keeping theirs, empties last, and hands the next slots back through onItemsChange with the { type: "sort", sortId } change. |
| tooltip | `boolean` | `true` | Show an item's own card — the compact SpatialItemInfo — beside its tile on hover (after the 2D TooltipProvider's 250ms) and at once for the keyboard; it hides while the pointer carries an item, as the 2D tag is. The card reads the item's name, icon, count, rarity, type, level, description, stats and value. |
| selected, defaultSelected, onSelect | `number \| null, number \| null, (item, index) => void` | `uncontrolled` | The slot that wears .gz-slot[data-selected], and what pressing a tile — pointer, touch, controller ray or the mirror — hands back: the slot and what it holds, null when it holds nothing. With movable on, the mirror's activation of a filled, unlocked tile picks its item up instead (the 2D Space); the pointer's click always selects, as the 2D click is. |
| movable | `boolean` | `true` | Whether items move at all: a drag from a filled, unlocked tile picks the item up, and the mirror's activation does instead of selecting. Off, the tiles only select, as the 2D Space does while !canDrag. |
| stacking | `boolean` | `true` | Merge stacks of the same item (the same stackKey, or name) when they meet, up to the landing stack's maxStack; off, or a full stack, every drop is a swap. |
| canMove | `(from, to, items) => boolean` | – | Return false to refuse a move (e.g. quest items), as the 2D canMove is. The bag's own gate — not onto itself, not out of or into a locked slot, not from an empty one — runs first, as moveAllowed in inventory-state.ts. |
| rarities | `Record<string, RarityConfig>` | `game-core's five` | What each rarity is called and what colour it is; --rarity and --edge are set to it per tile, and the wash, the edge and the glow read their rules through them. |
| placeholder | `React.ReactNode` | – | An icon for the empty slots (one <svg>), at the rule's 54% of the tile. The 2D one dims it to 30% — a share of opacity the kit's 3D pieces do not carry yet. |
| emptyText | `string` | `"Nothing here"` | The muted line .gz-inventory__empty stands in, when the bag holds no slot at all. |
| height | `number` | `all the rows` | Height of the grid's window in design px, when the bag is given one shorter than its rows: the rows scroll and the scrollbar stands at the window's inner edge, outside the rule's padding. |
| label | `string` | `"Inventory"` | The accessible name of the board, as the 2D role="group" is named. |
| material | `"plastic" \| "glass"` | `inherits data-material` | Tactile plastic: tiles that rise on their walls and the chosen ring cast round them. Liquid Glass: the glass board the rule makes of it, the tiles over the clear fill at calc(--gz-radius-md + 4px), the chosen tile wearing the rim, the ring and the float. |
| position, rotation, scale | `[x, y, z], [x, y, z], number` | `[0, 0, 0]` | Where the board stands, turned and sized. It is as wide as its columns need and as tall as its rows — or the height its window is given. |
| width | `number` | `six --slot columns` | Width of the board in design px; the columns fill what it gives them. |

The grid is a list (PLAYBOOK section 4): a SpatialList of rows of tiles in a SpatialScroller on the board, from the first row, whatever the length — a bag of two hundred slots costs what its window shows. The window is the grid's own, inside the rule's --gz-space-4 of padding, and the scrollbar stands at the window's inner edge, outside the padding. By default the window is as tall as the rows and never scrolls, as the 2D board grows with its content; the `height` prop is the bag given a shorter window.

To assistive technology the board is a named group (the 2D role="group" under its label), each tile a button that says what the 2D aria-label says — "Slot 3: Rice seeds, 24, Common", "Slot 18, locked", "Slot 5, empty" — and whether it is pressed (aria-pressed on the chosen one). The arrows step the rows of the grid as a list's rows, wrapping at the ends; the window shows the row the focus comes to.

Items move as the 2D bag's arithmetic runs them: `applyMove` (the swap, and the merge of two stacks of one item up to the landing stack's room), the gate `moveAllowed` and the app's own `canMove`, and `applySort` for the sort — all in inventory-state.ts, held line for line against the 2D component. Every change comes back through onItemsChange with the next slots; an uncontrolled bag keeps them itself from defaultItems, as the 2D commit does. What moves the pointer's drag: past the drag's own 6px the tile claims its press along the window's own axis (so the window does not scroll under the drag, as it does not under a slider's thumb), holds the pointer to itself, dims to 45% and shrinks to 0.94, and a ghost of the tile — icon, count, rarity wash and edge — follows the pointer turned -6° and swollen to 1.12, casting the contact shadow its rule lays. The tile hung over takes the primary edge, the 4px ring at 35% and a swell to 1.06. The release moves the item — the drop's own cue with it — and chooses the tile it landed on; a release over nothing leaves the bag as it was.

On the mirror the keyboard move runs as the 2D Space does: activating a filled, unlocked tile picks its item up (the drag's own cue, and the 2D words — "Picked up Rice seeds. Use the arrow keys, then Space to drop or Escape to cancel." — on the mirror's live region), the arrows step the rows, and a second activation drops there or gives up on the tile it came from, as the 2D self-drop does. The pointer's click always selects, as the 2D click does: the mirror's one activation is the 2D Space, so a screen reader's click picks an item up where a 2D click would have selected — the one place the two cannot say the same thing.

The 2D grid moves the focus a tile at a time — an arrow left or right, --columns up, +columns down, Home and End the first and the last, all clamped, and Enter uses the item. The mirror carries the row stepping; the whole per-tile map is `inventoryFocusStep` in inventory-state.ts, held there against the 2D component, and Enter's own use (the 2D onActivate, with the double click) has no counterpart yet.

The head and the tools say what they hold the ways the 2D ones do: the tray is the 2D aria-label's tab list ("Categories"), each tab a tab on the mirror that says whether it is chosen; the search is the kit's own text field under the 2D aria-label ("Search items"); the sorts are buttons; the capacity chip is a named piece of the board, its "used of capacity slots used" the 2D aria-label's words. The item's own card is the compact SpatialItemInfo — the same card the item card page shows — carrying the rarity's own name, the type and level line, the description, the stat rows and the "{value} coins" line.

Not carried yet, said plainly: the tag's own face behind the item card — the 2D tag has none of itself here (`.gz-iteminfo-tip` strips the tag to a bare wrapper), while the layer's one board per kind is the rule's and stands behind the card; the "gz-item-drag", "gz-item-drop" and "gz-item-dragend" window events the 2D bag announces for another component to catch a drop with (a 3D scene has no other surface listening for them yet, and a release over nothing leaves the bag as it was); the Escape that cancels a keyboard pick-up (the mirror's activation gives up on the tile it came from, as the 2D self-drop does; Escape itself is no mirror key of a tile); `headerEnd` (the app's own React nodes at the head's right); `formatValue` (the card's value line is the 2D default's "{value} coins"); `onActivate` (Enter, double click — Enter on the mirror is the pick-up); `renderStats` and `children` on the card (React nodes); the 2D focus reset to the first slot when a tab or the query changes (the mirror's tab order re-flows by itself); `canDrag`'s touch-action (the 3D tile holds its pointer by capture instead). The capacity chip's "aria-label" is the board's own words on the face — the mirror has no text node of it yet. The locked, grabbed and drop-target tiles' dashed border-style is a DOM border, which a canvas stroke has no half of: the washes, rings and dims carry those states.

Not carried yet, too: the lock's own <svg> of the 2D ItemSlot (the kit has no glyph of it; a locked tile keeps the stripes and its muted ink); the 30% dim of an empty slot's placeholder icon; the 2D glow's spill past a tile is carried whole here by casting it (SpatialCast) round the tile instead of clipping it at the tile's canvas; `hideSingleQuantity` (the count shows from two up, as the 2D default does); `font-variant-numeric: tabular-nums` on the count and the capacity (a canvas cannot set it); the 2D board's `max-width` shrinking with a narrow container; the ghost's distance off the face (the 2D ghost is position: fixed over the page; the 3D ghost floats the kit's own --gz-depth-lift off the board — a rendering distance the rule has no metre of, as a floating layer's distance is); `aria-describedby` between a tile and its card (the playbook's own list of what the mirror has not yet).

The glass rules read their numbers where the document keeps them: `--gz-glass-rim`, `--gz-glass-float` and `--gz-glass-fill` are defined on `[data-material="glass"]` (glass.css), and the reader asks the document for what neither the palette nor the tokens hold. On a page whose document does not carry the attribute, Liquid Glass cannot be read and a glass tile names the rule it could not read in an error — the character sheet's tiles do the same, and what cannot be read is never guessed. The site's own Liquid Glass switch sets `data-material="glass"` on `<html>`, and there every word reads.

In detail: 3D inventory, the `.gz-inventory` of the kit with real depth: the shared game board — the surface fading from top through 40% to the bottom inside its 3px outline, the 3px light along its top edge, the block standing on its own wall and outline ring — with the head of `.gz-inventory__head` (the title at its own size and the used/capacity chip of `.gz-inventory__cap` beside it) and the tools of `.gz-inventory__tools` over the grid of slots. The tools are their own piece too — `SpatialInventoryTools`, the gallery's row: the category tabs of `.gz-inventory__tab` in their sunken tray (the chosen one the dome of the kit on its 2px drop, under Liquid Glass the clear fill on the rule's own soft drop), the search field of the kit's own SpatialInput, and the sorts, each the dome standing 3px on its outline and sinking to 1px while held — filtering the bag as the 2D visible does, a filter hiding the empty slots and stopping every move. Every tile is the `.gz-slot` of game-core: the radial wash of its item's rarity over the sunken face (the rule's stripes at 8% on a locked tile, its pieces in the muted ink pulled to 70%), the well of `--gz-shadow-well` inside the rarity-tinted edge, the icon at 72% of the tile, the stack count in white over the rule's own stroke, the corner chip, the meter strip filled in `--gz-success`. A filled, unlocked tile rises 2px and swells to 1.04 under the pointer on the rule's own fast bounce; the chosen one stands 2px up on the reward edge, its 3px ring of `--gz-reward` at 55% cast round it — and an epic or a legendary item's ring and halo of rarity are cast with it. Its item moves: past the drag's own 6px the tile dims to 45% and shrinks to 0.94, a ghost of it follows the pointer turned -6° and swollen to 1.12 over the contact shadow it casts, the tile it hangs over takes the primary edge, its 4px ring at 35% and a swell to 1.06 — and letting go swaps the two slots, or merges two stacks of one item up to maxStack, as `applyMove` lays it out; on the mirror the 2D Space picks an item up, the arrows step the rows, and a second activation drops it (or gives it up on the tile it came from). An item's own card — the compact `SpatialItemInfo` — swings in beside its tile after the 250ms the 2D TooltipProvider gives the bag (every other tag of the kit waits 120), and at once for the keyboard, hiding while the pointer carries an item. The grid lays its columns as the 2D grid does — fixed, or as many `--slot` tiles as fill the width — and is a list: rows of tiles in a `SpatialList` in a `SpatialScroller` on the board, from the first row, whatever the length. Under Liquid Glass the board is the glass board the rule makes of it, and the tiles lie over the clear fill at `calc(--gz-radius-md + 4px)`.

### Example

```tsx
import * as React from "react";
import { SpatialInventory, type SpatialInventoryChange, type SpatialInventoryItem } from "@/spatial";
import { GoozzConsole, DemoField, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { fitStage } from "@/docs/spatial/stage-fit";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Coin, Fish, Grain, Pumpkin, Sprout, Tools, Tree } from "@/docs/art";
import { Gem, Hoe, Lantern, StrawHat, Teapot, WateringCan } from "@/docs/art/game";

/** The backpack's board, in design px: six 64px tiles 8px apart in the rule's 16px padding, over the head, the
 * tray of tabs (two rows of them at this width), the search with its sort, and four rows of tiles. */
const BOARD = { width: 456, height: 490 };

/** The bag of the 2D demo — the same slots in the same order, with the tail of the bag locked. The two piles
   of rice seeds carry the same stackKey and a maxStack, so a drop of one on the other merges them; the items
   carry what the tabs, the search and the item card read. */
const BAG: (SpatialInventoryItem | null)[] = [
  { name: "Rice seeds", icon: <Grain />, quantity: 24, maxStack: 99, stackKey: "rice", rarity: "common", category: "seeds", type: "Seed · Spring", description: "Plant in a flooded paddy. Ready in 4 minutes.", value: 5 },
  { name: "Corn seeds", icon: <Sprout />, quantity: 12, rarity: "uncommon", category: "seeds", type: "Seed · Summer", description: "Tall stalks, sweet ears. Likes sun.", value: 12 },
  { name: "Giant pumpkin", icon: <Pumpkin />, quantity: 2, rarity: "rare", category: "crops", type: "Crop · Autumn", description: "Wins ribbons at the harvest fair.", value: 95 },
  null,
  { name: "River carp", icon: <Fish />, quantity: 3, rarity: "uncommon", category: "fish", type: "Fish · River", description: "Caught at dawn near the bamboo bridge.", value: 40 },
  { name: "Lucky coin", icon: <Coin />, rarity: "epic", category: "treasure", type: "Charm", description: "Rubbing it before a harvest feels right.", value: 300 },
  { name: "Lotus hat", icon: <StrawHat />, rarity: "rare", category: "gear", type: "Head", description: "Woven by the best hands in the village.", value: 180, level: 8, stats: [{ label: "Heat resist", value: "+7", amount: 7 }, { label: "Charm", value: "+3", amount: 3 }] },
  { name: "Paper lantern", icon: <Lantern />, quantity: 4, rarity: "rare", category: "decor", type: "Decoration", description: "Hang it by the door for the mid-autumn festival.", value: 70 },
  { name: "Rice seeds", icon: <Grain />, quantity: 9, maxStack: 99, stackKey: "rice", rarity: "common", category: "seeds", type: "Seed · Spring", description: "Plant in a flooded paddy. Ready in 4 minutes.", value: 5 },
  { name: "Banana sapling", icon: <Tree />, quantity: 2, rarity: "common", category: "seeds", type: "Tree", description: "Fruits every three days once grown.", value: 30 },
  null,
  { name: "Moon gem", icon: <Gem />, rarity: "legendary", category: "treasure", type: "Gem", description: "Glows softly on festival nights.", value: 1200, corner: "★" },
  { name: "Jade teapot", icon: <Teapot />, rarity: "epic", category: "decor", type: "Decoration", description: "Guests stay longer when it is on the table.", value: 420 },
  { name: "Repair kit", icon: <Tools />, quantity: 5, rarity: "common", category: "gear", type: "Consumable", description: "Fixes one tool's durability.", value: 15 },
  { name: "Watering can", icon: <WateringCan />, rarity: "common", category: "gear", type: "Tool", description: "Waters three tiles in a row.", value: 40, meter: 0.6, corner: "2" },
  { name: "Iron hoe", icon: <Hoe />, rarity: "uncommon", category: "gear", type: "Tool", description: "Tills soil twice as fast as wood.", value: 90, meter: 0.85, corner: "1" },
];

/** The cellar: more slots than its window holds, so the window scrolls and its scrollbar stands at its edge. */
const CELLAR: (SpatialInventoryItem | null)[] = Array.from({ length: 54 }, (_, i) =>
  i % 7 === 3 ? null : { name: `Jar ${i + 1}`, icon: <Grain />, quantity: 1 + (i % 9), rarity: (["common", "common", "uncommon", "rare", "epic"] as const)[i % 5], category: "decor" },
);

const CATEGORIES = [
  { id: "seeds", label: "Seeds", icon: <Sprout /> },
  { id: "crops", label: "Crops", icon: <Pumpkin /> },
  { id: "fish", label: "Fish", icon: <Fish /> },
  { id: "gear", label: "Gear", icon: <Tools /> },
  { id: "decor", label: "Decor", icon: <Lantern /> },
  { id: "treasure", label: "Treasure", icon: <Gem /> },
];

const RANK: Record<string, number> = { legendary: 0, epic: 1, rare: 2, uncommon: 3, common: 4 };
const SORTS = [
  { id: "rarity", label: "Sort by rarity", compare: (a: SpatialInventoryItem, b: SpatialInventoryItem) => (RANK[a.rarity ?? "common"] ?? 9) - (RANK[b.rarity ?? "common"] ?? 9) || a.name.localeCompare(b.name) },
  { id: "name", label: "Sort A–Z", compare: (a: SpatialInventoryItem, b: SpatialInventoryItem) => a.name.localeCompare(b.name) },
];

/** The one sort the 2D demo offers, as it passes the first of its two. */
const SORT = SORTS[0];

/** What the change the bag hands back says, in the status line. */
const changeOf = (change: SpatialInventoryChange): string => {
  if (change.type === "merge") return `Merged into slot ${change.to + 1}: ${change.moved} moved.`;
  if (change.type === "move") return `Slot ${change.from + 1} swapped with slot ${change.to + 1}.`;
  return `Sorted by ${change.sortId}.`;
};

export default function SpatialInventoryDemo() {
  const [view, setView] = React.useState<"bag" | "cellar" | "empty">("bag");
  const [lockedTail, setLockedTail] = React.useState(true);
  const [movable, setMovable] = React.useState(true);
  const [tips, setTips] = React.useState(true);
  const [bags, setBags] = React.useState<{ bag: (SpatialInventoryItem | null)[]; cellar: (SpatialInventoryItem | null)[]; empty: (SpatialInventoryItem | null)[] }>({
    bag: BAG,
    cellar: CELLAR,
    empty: [],
  });
  const [picked, setPicked] = React.useState<number | null>(2);
  const [log, setLog] = React.useState("");
  const bag = bags[view];
  const item = picked != null ? bag[picked] : null;
  const status = item ? `Picked slot ${(picked ?? 0) + 1}: ${item.name}` : view === "empty" ? "The bag holds no slot at all." : "Pick a slot of the bag.";
  // The board fills the stage from top to bottom, standing on the console's wall: its text reads at its own size.
  const stage = fitStage(BOARD.width, BOARD.height);
  return (
    <SpatialDemoFrame
      toggles={[
        { id: "locked", label: "Locked tail", checked: lockedTail, onChange: setLockedTail },
        { id: "movable", label: "Movable", checked: movable, onChange: setMovable },
        { id: "tips", label: "Item cards", checked: tips, onChange: setTips },
      ]}
      controls={
        <DemoField label="Bag">
          <ToggleGroup
            type="single"
            value={view}
            onValueChange={(next) => {
              if (!next) return;
              setView(next as "bag" | "cellar" | "empty");
              setPicked(null);
              setLog("");
            }}
            aria-label="Which bag is shown"
          >
            <ToggleGroupItem value="bag">Backpack</ToggleGroupItem>
            <ToggleGroupItem value="cellar">Cellar</ToggleGroupItem>
            <ToggleGroupItem value="empty">Empty</ToggleGroupItem>
          </ToggleGroup>
        </DemoField>
      }
      status={log || status}
      camera={stage.camera}
      target={stage.target}
      orbit={stage.orbit}
    >
      <GoozzConsole />
      {/* The board of the 2D demo, on the console's wall: its head and its tools — the title and the capacity
         chip, the tabs of Seeds through Treasure in their tray, the search field, and the two sorts — over the
         grid of tiles. Drag a tile past a hair's width and its ghost follows the pointer; drop it on another
         tile to swap the two — on the rice seeds, to merge the stacks. Rest on a filled tile for its own card.
         The cellar is given a shorter window, and its rows scroll under the scrollbar at the window's edge; the
         empty bag shows the rule's own line where its grid would stand. */}
      <SpatialInventory
          id="demo-bag"
          items={bag}
          onItemsChange={(next, change) => {
            setBags((all) => ({ ...all, [view]: next }));
            setLog(changeOf(change));
          }}
          title="Backpack"
          columns={6}
          slots={24}
          categories={view === "bag" ? CATEGORIES : undefined}
          search={view === "bag" ? true : undefined}
          sorts={view === "bag" ? [SORT] : undefined}
          movable={movable}
          tooltip={tips}
          lockedFrom={view === "bag" && lockedTail ? 18 : undefined}
          selected={picked}
          onSelect={(_, index) => setPicked(index)}
          height={view === "cellar" ? 208 : undefined}
          scale={stage.scale}
          position={stage.position}
        />
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-inventory.tsx)

```tsx
// The kit's inventory with real depth (.gz-inventory in components.css, its Liquid Glass half in glass.css,
// drawn in 2D by src/components/ui/inventory.tsx on the shared pieces of game-core.tsx): the shared game board
// — the surface fading from top through 40% to the bottom, the light along its top edge, the block's wall and
// outline ring under it — with the head (the title and the used/capacity chip of .gz-inventory__cap) and the
// tools of .gz-inventory__tools over the grid of slots. The tools are their own piece, SpatialInventoryTools —
// the gallery shows the same row: the category tabs of .gz-inventory__tab in their sunken tray, the search
// field of the kit's own SpatialInput, and the sorts, each the dome of the kit on its drop, filtering the bag
// as the 2D visible does. Every tile of the grid is the 2D .gz-slot: the radial wash of its item's rarity over
// the sunken face (the rule's stripes on a locked tile), the well inside the rarity-tinted edge, the icon at
// 72% of the tile, the stack count over its stroke, the corner mark, the meter strip — hovered it rises 2px
// and swells to 1.04 on the rule's own fast bounce, chosen it stands on the reward edge with its 3px ring cast
// round it, and an epic or a legendary item's ring and halo are cast with it. An item's own card — the compact
// SpatialItemInfo — swings in beside its tile after the 250ms the 2D TooltipProvider gives it, and while the
// pointer rests there. Items move: dragging a tile past the 2D drag's own 6px picks its item up — the tile
// dims to 45% and shrinks to 0.94, a ghost of the tile follows the pointer at -6° and 1.12 over its cast
// contact shadow, the tile it hangs over takes the primary edge, its 4px ring and a swell to 1.06, and letting
// go moves the item (two stacks of one item merge up to maxStack), as applyMove lays it out; on the mirror the
// 2D Space picks an item up with Enter or Space, the arrows step the rows and another activation drops it.
// What moving makes of the bag is the app's: the bag hands the next slots and the change back through
// onItemsChange. The grid is a list (PLAYBOOK section 4): rows of tiles in a SpatialList in a SpatialScroller
// on the board, from the first row, whatever the length; the scrollbar stands at the window's inner edge,
// outside the rule's padding. Every number and colour is read once from the rule in inventory-state.ts. To
// assistive technology the board is a named group on its SpatialA11yMirror, each slot a button that says what
// it holds and whether it is pressed, the tabs a tab list, the search a text field, and what the keyboard does
// is said as the 2D component says it.
import * as React from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import type { RarityConfig } from "@/components/ui/game-core";
import { useOptionalGoozzSound } from "@/components/ui/sound";
import { cssColorText, cssInsetShadows, cssOuterShadows, cssPx, withVars, type CssRead } from "../css";
import { SpatialCast } from "../cast";
import { paintBackground } from "../gradient";
import { SpatialIcon } from "../icon";
import { SpatialImage } from "../image";
import {
  INVENTORY,
  INVENTORY_ANNOUNCE,
  INVENTORY_BOARD,
  INVENTORY_CAP_GLASS,
  INVENTORY_DRAG,
  INVENTORY_GAP,
  INVENTORY_GLASS,
  INVENTORY_PADDING,
  INVENTORY_SLOT,
  INVENTORY_SLOT_GLASS,
  INVENTORY_SLOT_GLOW,
  INVENTORY_TIP,
  INVENTORY_TOOLS,
  INVENTORY_TOOLS_GLASS,
  applyMove,
  applySort,
  inventorySlotFlags,
  inventorySlotBox,
  inventoryVisible,
  layoutInventory,
  layoutInventoryHead,
  layoutInventoryTools,
  moveAllowed,
  slotAtContent,
  slotLabel,
  slotLocked,
  type InventoryChange,
  type InventoryHeadLayout,
  type InventoryToolsLayout,
} from "../inventory-state";
import { ITEMINFO, rarityColour, rarityLabel } from "../item-info-state";
import { SpatialItemInfo, type SpatialItemInfoStat } from "./spatial-item-info";
import { SpatialInput } from "./spatial-input";
import { GLASS_INSET } from "../shadows";
import { reduceTooltip } from "../tooltip-state";
import { SPATIAL_HOLDS_TRIGGER, SpatialLayer } from "../layer";
import { LAYER_RULE } from "../layer-rule";
import { SpatialGroupContext, SpatialTriggerContext, useOptionalSpatialContext, useSpatialControl, useSpatialGroup, useSpatialTrigger } from "../input";
import { colorWithAlpha, type GoozzSpatialMaterial } from "../material";
import { drawRoundedRect, measureTextBlock, paintTextBlock } from "../paint";
import { paintInsetShadows } from "../shadows";
import { innerFrame, SPATIAL_PLANE_GAP, SpatialSurface, SpatialSurfaceFrameContext, useSpatialFrame, useSpatialPlacement, type SpatialBox, type SpatialSurfaceHandlers, type SpatialSurfacePointerEvent } from "../surface";
import { SpatialMaterialContext, useGoozzSpatialTheme } from "../theme";
import { SpatialText, useSpatialMeasure } from "../text";
import { SpatialList } from "../list";
import { SpatialSetMember } from "../list-set";
import { SpatialScroller } from "../scroller";

/** The item a slot holds, as the 2D ItemSlot reads it off its GameItem. */
export type SpatialInventoryItem = {
  name: string;
  /** An icon that renders one <svg> (a lucide icon, a piece of the app's art), as the 2D GameIcon takes a node. */
  icon?: React.ReactNode;
  /** The icon as an image URL, as the 2D GameIcon takes a string (object-fit: contain in the tile). */
  iconImage?: string;
  quantity?: number;
  rarity?: string;
  /** Cooldown or durability 0–1, the strip at the bottom of the tile (.gz-slot__meter, filled in --gz-success). */
  meter?: number;
  /** The mark in the tile's top-left corner (.gz-slot__corner, e.g. "E" for equipped). */
  corner?: string;
  /** This item's slot is locked, as the 2D item.locked is. */
  locked?: boolean;
  /** Items with the same stackKey (or name) merge when their stacks meet, as the 2D stackKey is. */
  stackKey?: string;
  /** Largest stack for this item; it enables merging when stacks meet, as the 2D maxStack is. */
  maxStack?: number;
  /** Anything the app needs, handed back in the callbacks, as the 2D data is. */
  data?: unknown;
  /** The category the tablist filters by, as the 2D category is. */
  category?: string;
  /** The free-text type line the query looks in and the card shows ("Seed · Spring"). */
  type?: string;
  /** Words the query looks in with the name and the type, as the 2D tags are. */
  tags?: string[];
  /** The card's level line ("Lv 8"). */
  level?: number;
  /** The card's description. */
  description?: string;
  /** The card's value line: "{value} coins", as the 2D formatValue writes it. */
  value?: number;
  /** The card's stat rows, with the +/- a compare would give (the card shows them bare). */
  stats?: SpatialItemInfoStat[];
};

/** What a move, a merge or a sort of the bag is, as the 2D component reports it. */
export type SpatialInventoryChange = InventoryChange;

export type SpatialInventoryProps = {
  /** Stable id for SpatialA11yMirror: automatic when omitted. Every slot takes `${id}-slot-${index}`. */
  id?: string;
  /**
   * Slot contents in order; null is an empty slot (controlled). The bag keeps no state of its own beyond what
   * an uncontrolled one is given: what is in it is the app's, and every move hands the next slots back.
   */
  items?: (SpatialInventoryItem | null)[];
  /** The slots of an uncontrolled bag. Default: none — the bag starts empty and fills from `items`. */
  defaultItems?: (SpatialInventoryItem | null)[];
  /** Called with the next slots and the change that made them, after a move, a merge or a drop. */
  onItemsChange?: (items: (SpatialInventoryItem | null)[], change: SpatialInventoryChange) => void;
  /** Total slots, padded with empties. Default: items.length. */
  slots?: number;
  /** Slots from this index on are locked (bag upgrades). */
  lockedFrom?: number;
  /** Fixed column count; by default as many --slot columns as fill the width (auto-fill). */
  columns?: number;
  /** Tile size in px (--slot). Default 64, the rule's own. */
  slotSize?: number;
  /** The slot that wears .gz-slot[data-selected] (controlled). */
  selected?: number | null;
  defaultSelected?: number | null;
  /** Pressing a slot — pointer, touch, controller ray or the mirror — hands the slot and what it holds back. */
  onSelect?: (item: SpatialInventoryItem | null, index: number) => void;
  /**
   * Whether items move at all: a drag from a filled, unlocked tile picks the item up, and on the mirror an
   * activation picks it up (the 2D Space) instead of the click's plain select. Default true, as the 2D is.
   */
  movable?: boolean;
  /** Merge stacks of the same item when they meet. Default true, as the 2D stacking is. */
  stacking?: boolean;
  /** Return false to refuse a move (e.g. quest items), as the 2D canMove is. */
  canMove?: (from: number, to: number, items: (SpatialInventoryItem | null)[]) => boolean;
  /** What each rarity is called and what colour it is; the five defaults of game-core when not given. */
  rarities?: Record<string, RarityConfig>;
  /** The board's title, in the head with the capacity chip beside it (.gz-inventory__head). */
  title?: string;
  /** Show "used / capacity" in the head. Default true when a title is set, as the 2D showCapacity is. */
  showCapacity?: boolean;
  /** Tabs to filter the bag by; an "All" tab stands before them, as the 2D categories are. */
  categories?: { id: string; label: string; icon?: React.ReactNode; match?: (item: SpatialInventoryItem) => boolean }[];
  /** The first tab's label. Default "All", the 2D allLabel is. */
  allLabel?: string;
  /** Show the search field (true) or set its placeholder. */
  search?: boolean | string;
  /** Sort buttons; sorting lays the filled unlocked slots out again, as the 2D sorts are. */
  sorts?: { id: string; label: string; compare: (a: SpatialInventoryItem, b: SpatialInventoryItem) => number }[];
  /** Show an item's own card beside its tile on hover and focus. Default true, as the 2D tooltip is. */
  tooltip?: boolean;
  /** An icon for the empty slots (one <svg>), at the rule's 54% of the tile. */
  placeholder?: React.ReactNode;
  /** Text when the bag holds no slot at all. Default "Nothing here", the 2D one's own. */
  emptyText?: string;
  /** The accessible name of the board. Default "Inventory". */
  label?: string;
  /**
   * Height of the grid's window, in design px, when the bag is given one shorter than its rows: the window
   * scrolls and the scrollbar stands at its inner edge. All the rows by default, as the 2D board grows.
   */
  height?: number;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /** Width of the board, in design px. Default: what the columns the tiles fill need, at --slot. */
  width?: number;
};

/** The rule's own outer shadows, resolved through `reads` (color-mix and all), as SpatialCast takes one. */
function castOf(words: string, reads: CssRead): string {
  const shadows = cssOuterShadows(words, reads);
  if (!shadows) throw new Error(`Goozz Spatial: "${words}" cannot be read as a shadow of a slot tile`);
  return shadows.map(({ x, y, blur, spread, color, alpha }) => `${x}px ${y}px ${blur}px ${spread}px ${colorWithAlpha(color, alpha)}`).join(", ");
}

/** The type and the weight a slot's count and corner mark are drawn at, from the numbers of their rules. */
function markStyle(tokens: ReturnType<typeof useGoozzSpatialTheme>["tokens"], size: number) {
  return { size, weight: tokens.font.weightRegular, lineHeight: 1 };
}

/**
 * What a slot's face paints itself with, from the rule's own words: the wash of the rarity over the sunken face
 * (the stripes on a locked tile), the well inside it — or, under Liquid Glass, the rim and inner light — and the
 * rarity-tinted edge, the reward's while the tile is chosen and the primary's while an item hangs over it. The
 * meter strip, the corner chip and the stack count stand on it where their rules put them. The tiles and the
 * ghost the drag carries paint the same face.
 */
function paintSlotFace(
  ctx: CanvasRenderingContext2D,
  k: number,
  side: number,
  radius: number,
  face: {
    reads: CssRead;
    glass: boolean;
    locked: boolean;
    selected: boolean;
    dropTarget: boolean;
    tokens: ReturnType<typeof useGoozzSpatialTheme>["tokens"];
    meter: number | null;
    corner?: string;
    qty: string | null;
  },
) {
  const { reads, glass, locked, selected, dropTarget, tokens, meter, corner, qty } = face;
  const look = glass ? INVENTORY_SLOT_GLASS : INVENTORY_SLOT;
  const inkOf = (words: string): string => {
    const ink = cssColorText(words, reads);
    if (!ink) throw new Error(`Goozz Spatial: "${words}" cannot be read as a colour of a slot tile`);
    return ink;
  };
  const wide = side * k;
  // The wash of the rule over the sunken face (or, on a locked tile, its stripes), clipped to the tile.
  ctx.save();
  drawRoundedRect(ctx, 0, 0, wide, wide, radius * k);
  ctx.clip();
  paintBackground(ctx, locked ? INVENTORY_SLOT.lockedBackground : look.background, reads, { x: 0, y: 0, w: wide, h: wide }, k);
  ctx.restore();
  if (!glass) {
    const well = cssInsetShadows(INVENTORY_SLOT.boxShadow, reads);
    if (!well) throw new Error(`Goozz Spatial: "${INVENTORY_SLOT.boxShadow}" cannot be read as the well of a slot tile`);
    ctx.save();
    drawRoundedRect(ctx, 0, 0, wide, wide, radius * k);
    ctx.clip();
    paintInsetShadows(ctx, well, { x: 0, y: 0, w: wide, h: wide }, k, radius * k);
    ctx.restore();
  } else {
    const rim = cssInsetShadows(look.boxShadow, reads);
    if (!rim) throw new Error(`Goozz Spatial: "${String(look.boxShadow)}" cannot be read as the rim of a slot tile`);
    ctx.save();
    drawRoundedRect(ctx, 0, 0, wide, wide, radius * k);
    ctx.clip();
    paintInsetShadows(ctx, rim, { x: 0, y: 0, w: wide, h: wide }, k, radius * k);
    ctx.restore();
  }
  // The rarity-tinted edge (--gz-border-thick), the reward's while the tile is chosen and the primary's while
  // an item hangs over it, as the cascade lays them. The 2D dashed border-style of a locked, grabbed or
  // drop-target tile is a DOM style, which a canvas stroke has no half of: the washes and rings carry them.
  const line = tokens.border.thick * k;
  ctx.lineWidth = line;
  ctx.strokeStyle = inkOf(dropTarget ? INVENTORY_DRAG.dropEdge : selected ? look.selectedBorder : look.border);
  drawRoundedRect(ctx, line / 2, line / 2, wide - line, wide - line, radius * k - line / 2);
  ctx.stroke();
  if (meter != null) {
    // .gz-slot__meter: the 4px strip inset 5px of the sides and 4px of the foot, filled to --meter.
    const trackX = INVENTORY.meterInsetX * k;
    const trackY = (side - INVENTORY.meterBottom - INVENTORY.meterHeight) * k;
    const trackW = (side - 2 * INVENTORY.meterInsetX) * k;
    drawRoundedRect(ctx, trackX, trackY, trackW, INVENTORY.meterHeight * k, (INVENTORY.meterHeight * k) / 2);
    ctx.fillStyle = inkOf(INVENTORY_SLOT.meterTrack);
    ctx.fill();
    drawRoundedRect(ctx, trackX, trackY, trackW * meter, INVENTORY.meterHeight * k, (INVENTORY.meterHeight * k) / 2);
    ctx.fillStyle = inkOf(INVENTORY_SLOT.meterFill);
    ctx.fill();
  }
  if (corner) {
    // .gz-slot__corner: the outline chip in the top-left corner, its mark in white.
    const style = markStyle(tokens, INVENTORY.cornerSize);
    const mark = measureTextBlock(corner, style, tokens.font.family);
    const chipW = Math.max(INVENTORY.cornerSide, mark.width + 2 * INVENTORY.cornerPadX) * k;
    drawRoundedRect(ctx, INVENTORY.cornerLeft * k, INVENTORY.cornerTop * k, chipW, INVENTORY.cornerSide * k, INVENTORY.cornerRadius * k);
    ctx.fillStyle = inkOf(INVENTORY_SLOT.cornerBackground);
    ctx.fill();
    paintTextBlock(
      ctx,
      mark,
      style,
      tokens.font.family,
      inkOf(INVENTORY_SLOT.cornerInk),
      { x: (INVENTORY.cornerLeft + chipW / k / 2) * k, y: (INVENTORY.cornerTop + INVENTORY.cornerSide / 2) * k },
      "center",
      k,
    );
  }
  if (qty) {
    // .gz-slot__qty: white over the rule's own stroke, paint-order: stroke, at right 4px bottom 2px — 9px up
    // while a meter strip stands under it (.gz-slot:has(.gz-slot__meter)).
    const bottom = meter != null ? INVENTORY.qtyBottomWithMeter : INVENTORY.qtyBottom;
    paintTextBlock(
      ctx,
      measureTextBlock(qty, markStyle(tokens, INVENTORY.qtySize), tokens.font.family),
      markStyle(tokens, INVENTORY.qtySize),
      tokens.font.family,
      inkOf(INVENTORY_SLOT.qtyInk),
      { x: (side - INVENTORY.qtyRight) * k, y: (side - bottom - INVENTORY.qtySize / 2) * k },
      "right",
      k,
      { stroke: { width: INVENTORY_SLOT.qtyStrokeWidth, color: INVENTORY_SLOT.qtyStrokeColour } },
    );
  }
}

/** One tile of the grid: the 2D .gz-slot — a button on the mirror — in its cell of the row. */
function InventoryTile({
  id,
  index,
  item,
  flags,
  label,
  box,
  reads,
  glass,
  tokens,
  movable,
  grabbed,
  pointerTarget,
  keyboardTarget,
  placeholder,
  onPress,
  onPressDown,
  onPressCancelled,
}: {
  id: string;
  index: number;
  item: SpatialInventoryItem | null;
  flags: ReturnType<typeof inventorySlotFlags>;
  /** What the slot says of itself, as the 2D aria-label is written. */
  label: string;
  box: SpatialBox;
  /** The theme's reader, with --rarity and --edge set to the item's own colour when it has one. */
  reads: CssRead;
  glass: boolean;
  tokens: ReturnType<typeof useGoozzSpatialTheme>["tokens"];
  movable: boolean;
  /** The keyboard has this tile picked up, or the pointer is dragging its item away (the 2D data-grabbed). */
  grabbed: boolean;
  /** The pointer's item hangs over this tile (the 2D data-drop-target of the tile under it). */
  pointerTarget: boolean;
  /** The keyboard is ready to drop its item here (the 2D drop-target of the tile the focus is on). */
  keyboardTarget: boolean;
  placeholder?: React.ReactNode;
  onPress: () => void;
  /** A press that may become a drag began here: which pointer pressed it, and where in the world it stands. */
  onPressDown: (index: number, pointerId: number | undefined, point: { x: number; y: number; z: number } | null) => void;
  /** The pointer that pressed this tile had its claim cancelled: the bag ends what it began, and the tile's press with it. */
  onPressCancelled: (pointerId: number) => void;
}) {
  const frame = useSpatialFrame();
  const { px } = useGoozzSpatialTheme();
  const spatial = useOptionalSpatialContext();
  const holdPress = spatial?.holdPress;
  const { state, pointerHandlers, dispatch } = useSpatialControl({
    id,
    label,
    // The 2D slot is a button that is pressed or not (aria-pressed on the chosen one).
    role: "toggle",
    checked: flags.selected,
    onPress,
  });
  if (!frame) return null;
  const side = box.width;
  const radius = glass ? tokens.radius.md + INVENTORY_SLOT_GLASS.radiusExtra : tokens.radius.md;
  const usable = !flags.empty && !flags.locked;
  // The tile an item hangs over — under the pointer's drag, or the keyboard's while the focus is on it.
  const dropTarget = pointerTarget || (keyboardTarget && state.focused);

  // The rule's hover and chosen rise: a filled, unlocked tile rises 2px and swells to 1.04 while it is used,
  // the chosen one stands 2px up; everything else keeps the tile in place (the 2D states write no filter).
  // A picked-up tile dims to 45% and shrinks to 0.94; one an item hangs over swells to 1.06 — neither lifts.
  const using = usable && !grabbed && !dropTarget && (state.phase === "pressed" || state.phase === "hovered");
  const lift = using ? INVENTORY.hoverLift : flags.selected ? INVENTORY.selectedLift : 0;
  const scale = grabbed ? INVENTORY_DRAG.grabbedScale : dropTarget ? INVENTORY_DRAG.dropScale : using ? INVENTORY.hoverScale : 1;

  // What the rule lays round the tile, beyond its face: the chosen ring of reward (and, under glass, the rim
  // and the float with it), the 4px ring of primary round the tile an item hangs over, or the ring and halo of
  // an epic or a legendary item — each later state taking the shadow's place, as the cascade does.
  const glow = !glass && !flags.selected && !dropTarget && (flags.rarity === "epic" || flags.rarity === "legendary");
  const cast = dropTarget
    ? castOf(INVENTORY_DRAG.dropRing, reads)
    : flags.selected
      ? castOf(glass ? INVENTORY_SLOT_GLASS.selectedRing : INVENTORY_SLOT.selectedRing, reads)
      : glow
        ? castOf(`${INVENTORY_SLOT_GLOW.ring}, ${INVENTORY_SLOT_GLOW.halo}`, reads)
        : null;

  const meter = item?.meter != null ? Math.max(0, Math.min(1, item.meter)) : null;
  const qty = item?.quantity != null && item.quantity > 1 ? `${item.quantity}` : null;
  const corner = flags.locked ? undefined : item?.corner;

  // The claim the press began with says nothing of an axis; an item is dragged along the window's own, so the
  // tile says so — the window then lets the drag keep the pointer, as it does for a slider's thumb — and holds
  // the pointer to this tile, wherever it goes, as the 2D slot's touch-action none holds a touch.
  const handlers: SpatialSurfaceHandlers = React.useMemo(
    () => ({
      ...pointerHandlers,
      onPointerDown: (event: SpatialSurfacePointerEvent) => {
        pointerHandlers.onPointerDown(event);
        const pointerId = event.pointerId;
        if (movable && usable && pointerId !== undefined) {
          event.target?.setPointerCapture?.(pointerId);
          holdPress?.(
            pointerId,
            () => {
              onPressCancelled(pointerId);
              dispatch({ type: "pointerCancel" });
            },
            "y",
          );
          onPressDown(index, pointerId, event.point ?? null);
        }
      },
      onLostPointerCapture: (event: SpatialSurfacePointerEvent) => {
        // The pointer was taken back mid-press: what the drag began ends, and the press with it. A click's own
        // capture lets go of itself after the release — nothing to cancel, and the hover stays.
        if (event.pointerId !== undefined && onPressCancelled(event.pointerId)) dispatch({ type: "pointerCancel" });
      },
    }),
    [pointerHandlers, movable, usable, holdPress, onPressCancelled, dispatch, onPressDown, index],
  );

  return (
    <group position={frame.place(box)}>
      {cast && (
        // The ring (and the rim and float with it, under glass) the rule's box-shadow lays round the tile.
        <SpatialCast size={[side * px(1), side * px(1)]} radius={radius} shadow={cast} position={[0, 0, -SPATIAL_PLANE_GAP / 2]} />
      )}
      <SpatialSurface
        size={[side * px(1), side * px(1)]}
        finish="none"
        relief={lift > 0 ? "raised" : "flat"}
        depth={lift > 0 ? lift : undefined}
        radius={radius}
        border={0}
        band={0}
        animate={false}
        feedback={{ brightness: 1, saturate: 1, scaleX: scale, scaleY: scale, lift: null }}
        opacity={grabbed ? INVENTORY_DRAG.grabbedAlpha : undefined}
        handlers={handlers}
        focus={state.focused}
        name={id}
        userData={{ spatialLabel: label }}
        paint={(ctx, k) =>
          paintSlotFace(ctx, k, side, radius, {
            reads,
            glass,
            locked: flags.locked,
            selected: flags.selected,
            dropTarget,
            tokens,
            meter,
            corner,
            qty,
          })
        }
      >
        {flags.empty ? (
          // .gz-slot__placeholder: the app's own icon at 54% of the tile.
          placeholder != null && <SpatialIcon icon={placeholder} size={side * INVENTORY.placeholderFill} />
        ) : (
          !flags.locked &&
          (item?.iconImage != null ? (
            <SpatialImage src={item.iconImage} fit="contain" size={{ width: side * INVENTORY.iconFill, height: side * INVENTORY.iconFill }} />
          ) : (
            item?.icon != null && <SpatialIcon icon={item.icon} size={side * INVENTORY.iconFill} />
          ))
        )}
      </SpatialSurface>
    </group>
  );
}

/**
 * 3D inventory, the .gz-inventory of the kit with real depth: the shared game board over the grid of
 * .gz-slot tiles, laid out as the 2D grid lays its columns — fixed, or as many --slot tiles as fill the width —
 * as rows of a list in a window on the board, from the first row, whatever the length. A tile is chosen in the
 * ring of --gz-reward, rises and swells under the pointer, carries its item's icon, rarity tint, stack count,
 * corner mark and meter, and a locked tile keeps the rule's stripes. Its item moves: drag a tile onto another
 * to swap the two (stacks of one item merge), or pick one up on the mirror and drop it with a second
 * activation; the bag hands the next slots and the change back through onItemsChange. Under Liquid Glass the
 * board is the glass board the rule makes of it, and the tiles lie over the clear fill at
 * calc(--gz-radius-md + 4px).
 */
function SpatialInventory({
  id,
  items,
  defaultItems,
  onItemsChange,
  slots,
  lockedFrom,
  columns,
  slotSize = INVENTORY.slot,
  selected: selectedProp,
  defaultSelected = null,
  onSelect,
  movable = true,
  stacking = true,
  canMove,
  rarities,
  title,
  showCapacity,
  categories,
  allLabel = "All",
  search,
  sorts,
  tooltip = true,
  placeholder,
  emptyText = "Nothing here",
  label,
  height,
  material,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  width,
}: SpatialInventoryProps) {
  const groupId = id ?? `spatial-inventory-${React.useId()}`;
  const parentMaterial = React.useContext(SpatialMaterialContext);
  const inherited = material ?? parentMaterial;
  const { tokens, px, colors, read } = useGoozzSpatialTheme(material);
  const unit = px(1);
  const measureBase = useSpatialMeasure();
  const spatial = useOptionalSpatialContext();
  const sfx = useOptionalGoozzSound();
  const glass = colors.isGlass;
  const name = label ?? "Inventory";

  // The board is the grid's name for a screen reader, as the 2D one labels its role="group".
  const board = useSpatialGroup(groupId, name, "group");

  // What is in the bag: the slots given — or, uncontrolled, what the bag was given to start with and what its
  // moves have made of it since — padded with empties, as the 2D component lays them out.
  const [inner, setInner] = React.useState<(SpatialInventoryItem | null)[]>(() => defaultItems ?? []);
  const source = items ?? inner;
  const total = Math.max(slots ?? 0, source.length);
  const padded = React.useMemo(
    () => Array.from({ length: total }, (_, i) => source[i] ?? null),
    [source, total],
  );
  // The tools' own state: the chosen category and the query, as the 2D component holds them. A filter shows the
  // slots it matches, the empty ones hidden, and nothing moves while it holds (the 2D canDrag).
  const [category, setCategory] = React.useState("__all");
  const [query, setQuery] = React.useState("");
  const tabTable = React.useMemo(() => [{ id: "__all" }, ...(categories ?? [])], [categories]);
  // The slots the bag was given, its empties among them, as the 2D grid lays them out.
  const visible = React.useMemo(() => inventoryVisible(padded, category, query, tabTable), [padded, category, query, tabTable]);
  const filtering = category !== "__all" || query !== "";
  const canDrag = movable && !filtering;
  const [innerSelected, setInnerSelected] = React.useState<number | null>(defaultSelected);
  const selected = selectedProp !== undefined ? selectedProp : innerSelected;
  const select = (index: number) => {
    if (selectedProp === undefined) setInnerSelected(index);
    onSelect?.(padded[index] ?? null, index);
  };
  const commit = (next: (SpatialInventoryItem | null)[], change: InventoryChange) => {
    if (items === undefined) setInner(next);
    onItemsChange?.(next, change);
  };

  // What moving an item makes of the bag: the 2D doMove's gate and applyMove, with the drop's own cue.
  const doMove = (from: number, to: number): boolean => {
    if (!moveAllowed(source, from, to, lockedFrom ?? null)) return false;
    if (canMove && !canMove(from, to, source)) return false;
    const [next, change] = applyMove(source, from, to, stacking);
    sfx?.play("drop");
    commit(next, change);
    return true;
  };

  // The 2D sortBy: the filled unlocked slots laid out again, the sort's own change with it.
  const sortBy = (id: string) => {
    const sort = sorts?.find((one) => one.id === id);
    if (!sort) return;
    commit(applySort(source, lockedFrom ?? null, sort.compare), { type: "sort", sortId: sort.id });
  };

  // The lengths of the rule, read through the theme: what cannot be read is an error that names it, never a guess.
  const padding = cssPx(INVENTORY_PADDING, read);
  const gap = cssPx(INVENTORY_GAP, read);
  if (padding === null || gap === null) throw new Error(`Goozz Spatial: the padding or the gap of the inventory cannot be read as a length`);

  // The board's width: what the columns the tiles fill need inside the rule's own padding, when none is given
  // — six --slot tiles and their gaps in the room the 2D board grows round its grid. A fixed column count never
  // overflows a given width: the tiles shrink alike (minmax(0, var(--slot))), as the 2D grid does.
  const boardWidth = width ?? (columns != null ? columns * slotSize + (columns - 1) * INVENTORY.gridGap : 6 * slotSize + 5 * INVENTORY.gridGap) + 2 * padding;
  // The head and the tools, laid out in the board's own measure: the title at its own size, everything else the
  // kit's small. The capacity's count is of the whole bag, as the 2D used and capacity are.
  const measureRow = React.useCallback(
    (text: string, role: "title" | "small") =>
      role === "title" ? measureTextBlock(text, { size: tokens.font.sizeLg, weight: tokens.font.weightRegular, lineHeight: tokens.font.lineHeight }, tokens.font.family) : measureBase(text, "small"),
    [tokens, measureBase],
  );
  const used = React.useMemo(() => source.filter(Boolean).length, [source]);
  const capacity = lockedFrom != null ? Math.min(lockedFrom, total) : total;
  const head = React.useMemo(
    () => (title != null ? layoutInventoryHead(boardWidth - 2 * padding, { title, cap: showCapacity ?? true ? { used, capacity } : null }, measureRow) : null),
    [title, showCapacity, used, capacity, boardWidth, padding, measureRow],
  );
  const tools = React.useMemo(() => {
    if (!categories?.length && search == null && !sorts?.length) return null;
    return layoutInventoryTools(
      boardWidth - 2 * padding,
      {
        tabs: [{ id: "__all", label: allLabel, icon: false }, ...(categories ?? []).map((one) => ({ id: one.id, label: one.label, icon: one.icon != null }))],
        search: search != null ? (typeof search === "string" ? search : "Search items…") : null,
        sorts: (sorts ?? []).map((one) => ({ id: one.id, label: one.label })),
      },
      measureRow,
    );
  }, [categories, search, sorts, allLabel, boardWidth, padding, measureRow]);
  const layout = React.useMemo(
    () =>
      layoutInventory(
        boardWidth,
        { padding, gap, gridGap: INVENTORY.gridGap, slot: slotSize },
        {
          head,
          tools,
          slots: visible.length,
          columns: columns ?? null,
          emptyText: visible.length === 0 ? emptyText : null,
        },
        height ?? null,
        (text) => measureBase(text, "small"),
      ),
    [boardWidth, padding, gap, slotSize, head, tools, visible.length, columns, emptyText, height, measureBase],
  );
  const boardHeight = layout.height;
  const size: [number, number] = [px(boardWidth), px(boardHeight)];

  // What the tiles read their rarity through: each tile sets --rarity to its own item's colour — where the 2D
  // rarityStyle() sets it, and where there is none it is left unset for the rules' own fallbacks — and --edge,
  // which the rule itself reads off --rarity (outline-soft where there is none).
  const readsOf = (item: SpatialInventoryItem | null): CssRead => {
    const colour = rarityColour(item?.rarity, rarities);
    return withVars(read, {
      ...(colour ? { "--rarity": colour } : {}),
      "--edge": colour ?? "var(--gz-outline-soft)",
    });
  };

  // The board's own paint in plastic: the surface fading from top to bottom, and the light along its top edge
  // (the first entry of the rule's box-shadow). The drop is the wall the raised block stands on; the rule's
  // blurred contact shadow is the shadow the scene's directional light casts for real. Under glass the surface
  // paints the glass board the rule makes of it.
  const paintBoard = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      if (glass) return;
      const line = tokens.border.thick * k;
      const face = { x: line, y: line, w: boardWidth * k - 2 * line, h: boardHeight * k - 2 * line };
      paintBackground(ctx, INVENTORY_BOARD.background, read, face, k);
      const light = cssInsetShadows(INVENTORY_BOARD.boxShadow, read);
      if (!light) throw new Error(`Goozz Spatial: "${INVENTORY_BOARD.boxShadow}" cannot be read as the light of the inventory board`);
      paintInsetShadows(ctx, light, face, k, (tokens.radius.lg - tokens.border.thick) * k);
    },
    [glass, read, boardWidth, boardHeight, tokens.radius.lg, tokens.border.thick],
  );

  // ---- moving items: what the pointer holds, and what the keyboard has picked up

  const boardRef = React.useRef<THREE.Group>(null);
  const scrollRef = React.useRef(0);
  /** The pointer's press that may become a drag: the tile it pressed, and where it pressed, in the grid's content. */
  const pressRef = React.useRef<{ index: number; pointerId: number; x: number; y: number } | null>(null);
  /** The drag under way: whose item, where the pointer stands in the grid's content, and the tile it hangs over. */
  const dragRef = React.useRef<{ from: number; pointerId: number; x: number; y: number; over: number | null } | null>(null);
  const [drag, setDrag] = React.useState<{ from: number; pointerId: number; x: number; y: number; over: number | null } | null>(null);
  /** The keyboard's pick-up (the 2D grabbed), and the press the pointer's release is about to make again. */
  const grabbedRef = React.useRef<number | null>(null);
  const [grabbed, setGrabbed] = React.useState<number | null>(null);
  const pointerPressRef = React.useRef<number | null>(null);
  const suppressRef = React.useRef(false);
  const hit = React.useMemo(() => new THREE.Vector3(), []);

  // What the frame the handlers run on read: no closure goes stale. `visible` maps a tile's place in the grid
  // back to the slot it stands in, as the 2D data-pos and data-inv-index do.
  const visibleRef = React.useRef(visible);
  visibleRef.current = visible;
  const live = React.useRef({ boardWidth, boardHeight, window: layout.window, cell: layout.cell, columns: layout.columns, total: visible.length, movable: canDrag });
  live.current = { boardWidth, boardHeight, window: layout.window, cell: layout.cell, columns: layout.columns, total: visible.length, movable: canDrag };
  const actions = React.useRef({ doMove, select, sfx, announce: spatial?.announce });
  actions.current = { doMove, select, sfx, announce: spatial?.announce };

  /** A point of the world in the grid's content, in design px: x to the right, y down the rows as they stand. */
  const pointOf = React.useCallback(
    (point: { x: number; y: number; z: number } | null | undefined) => {
      const root = boardRef.current;
      if (!root || !point) return null;
      hit.set(point.x, point.y, point.z);
      root.updateWorldMatrix(true, false);
      root.worldToLocal(hit);
      const now = live.current;
      const x = hit.x / unit + now.boardWidth / 2 - now.window.x;
      const y = now.boardHeight / 2 - hit.y / unit - now.window.y;
      return { x, y: y + scrollRef.current };
    },
    [unit, hit],
  );

  const endDrag = () => {
    dragRef.current = null;
    setDrag(null);
    if (typeof document !== "undefined") document.body.style.cursor = "";
  };

  /** The drag's pointer let go over the grid: the move runs (a merge when two stacks of one item meet), and the
     tile it landed on is chosen, as the 2D release is. Over nothing, the item stays where it was. */
  const dropDrag = () => {
    const held = dragRef.current;
    endDrag();
    if (!held) return;
    if (held.over != null) {
      actions.current.doMove(held.from, held.over);
      actions.current.select(held.over);
    }
  };

  /** The slot a place in the grid stands for: the visible tile's own slot, or nothing past them. */
  const slotOver = (place: number | null): number | null => {
    if (place == null) return null;
    return visibleRef.current[place]?.index ?? null;
  };

  /** The pointer's press was cancelled (its capture was taken back): the drag ends where it stands. Says
     whether anything of this pointer was under way — a click's own capture letting go cancels nothing. */
  const cancelDragFor = (pointerId: number): boolean => {
    let cancelled = false;
    const held = dragRef.current;
    if (held && held.pointerId === pointerId) {
      endDrag();
      cancelled = true;
    }
    if (pressRef.current?.pointerId === pointerId) {
      pressRef.current = null;
      cancelled = true;
    }
    return cancelled;
  };

  // What a pointer does from the moment a tile takes it down: past the 2D drag's own 6px the item is picked up
  // (its own cue, and the cursor of a grid that is dragging), until then it hangs over what it reaches, and the
  // release moves it or gives it back.
  React.useEffect(() => {
    if (!spatial?.subscribePointer) return;
    return spatial.subscribePointer((report) => {
      if (report.type === "move") {
        const held = pressRef.current;
        const drag = dragRef.current;
        if (!report.point || !held || report.pointerId !== held.pointerId) return;
        const at = pointOf(report.point);
        if (!at) return;
        const now = live.current;
        if (!drag) {
          if (now.movable && Math.hypot(at.x - held.x, at.y - held.y) >= INVENTORY_DRAG.slop) {
            const next = {
              from: held.index,
              pointerId: held.pointerId,
              x: at.x,
              y: at.y,
              over: slotOver(slotAtContent(at.x, at.y, now.cell, INVENTORY.gridGap, now.columns, now.total)),
            };
            dragRef.current = next;
            setDrag(next);
            actions.current.sfx?.play("drag");
            if (typeof document !== "undefined") document.body.style.cursor = "grabbing";
          }
          return;
        }
        if (report.pointerId === drag.pointerId) {
          const next = { ...drag, x: at.x, y: at.y, over: slotOver(slotAtContent(at.x, at.y, now.cell, INVENTORY.gridGap, now.columns, now.total)) };
          dragRef.current = next;
          setDrag(next);
        }
        return;
      }
      if (report.type === "up") {
        if (dragRef.current?.pointerId === report.pointerId) {
          dropDrag();
          // The captured tile hears the release after the drop has run: its press is not a click.
          suppressRef.current = true;
        }
        if (pressRef.current?.pointerId === report.pointerId) pressRef.current = null;
        return;
      }
      if (report.type === "cancel") cancelDragFor(report.pointerId);
    });
    // The reads run on the frame they happen: pointOf turns the world point, the rest reads what the refs hold.
  }, [spatial, pointOf]);

  /** What a press on a tile is, pointer or keyboard, as the 2D click and Space are: the pointer's press picks
     nothing up — it has already had its drag and its drop, or it selects. The keyboard's activation picks a
     filled, unlocked item up, drops it on another tile, and gives up on the one it came from. */
  const press = (index: number) => {
    if (suppressRef.current) {
      suppressRef.current = false;
      pointerPressRef.current = null;
      return;
    }
    const fromPointer = pointerPressRef.current === index;
    pointerPressRef.current = null;
    const up = grabbedRef.current;
    if (up != null && !fromPointer) {
      const ok = doMove(up, index);
      actions.current.announce?.(ok ? INVENTORY_ANNOUNCE.dropped(index) : INVENTORY_ANNOUNCE.cannotDrop);
      grabbedRef.current = null;
      setGrabbed(null);
      select(index);
      return;
    }
    const item = padded[index] ?? null;
    const locked = slotLocked(index, lockedFrom ?? null) || item?.locked === true;
    if (canDrag && !fromPointer && item && !locked) {
      grabbedRef.current = index;
      setGrabbed(index);
      sfx?.play("drag");
      actions.current.announce?.(INVENTORY_ANNOUNCE.pickedUp(item.name));
      return;
    }
    select(index);
  };

  /** A press that may become a drag began on a tile: where the pointer stands, before anything has moved. */
  const pressDown = React.useCallback(
    (index: number, pointerId: number | undefined, point: { x: number; y: number; z: number } | null) => {
      pointerPressRef.current = index;
      if (pointerId === undefined) return;
      const at = pointOf(point);
      if (at) pressRef.current = { index, pointerId, x: at.x, y: at.y };
    },
    [pointOf],
  );
  const pressCancelled = React.useCallback((pointerId: number) => cancelDragFor(pointerId), []);

  // The rows of the grid over the slots a filter leaves, as a list in a window on the board (PLAYBOOK section
  // 4): the last row ends the content, the rows before it keep a grid gap to the next.
  const rows = React.useMemo(() => Array.from({ length: layout.rows }, (_, row) => row), [layout.rows]);
  const toolsTabs = React.useMemo(
    () => [{ id: "__all", label: allLabel, icon: undefined as React.ReactNode }, ...(categories ?? []).map((one) => ({ id: one.id, label: one.label, icon: one.icon }))],
    [categories, allLabel],
  );
  const toolsSearch = search != null ? (typeof search === "string" ? search : "Search items…") : null;
  const toolsSorts = React.useMemo(() => (sorts ?? []).map((one) => ({ id: one.id, label: one.label })), [sorts]);

  // The ghost of the tile the drag carries: the tile's own face, turned -6° and swollen to 1.12, floating over
  // the board at the pointer and casting the shadow its rule lays under it. The 2D ghost is position: fixed at
  // the pointer; the distance it floats at is the kit's own off-the-face depth — a rendering distance the rule
  // has no metre of, as a floating layer's distance is.
  const ghostRef = React.useRef<THREE.Group>(null);
  const dragItem = drag ? padded[drag.from] ?? null : null;
  const ghostReads = readsOf(dragItem);
  const ghostRadius = glass ? tokens.radius.md + INVENTORY_SLOT_GLASS.radiusExtra : tokens.radius.md;
  const ghostCast = glass ? INVENTORY_SLOT_GLASS.boxShadow : INVENTORY_DRAG.ghostShadow;
  const onScrollChange = React.useCallback((value: number) => {
    scrollRef.current = value;
  }, []);
  useFrame(() => {
    const ghost = ghostRef.current;
    if (!ghost) return;
    const held = dragRef.current;
    if (!held) {
      ghost.visible = false;
      return;
    }
    const now = live.current;
    ghost.visible = true;
    ghost.position.set(
      (-now.boardWidth / 2 + now.window.x + held.x) * unit,
      (now.boardHeight / 2 - now.window.y - (held.y - scrollRef.current)) * unit,
      tokens.depth.lift * unit,
    );
  });

  return (
    <SpatialMaterialContext.Provider value={inherited}>
      <group ref={boardRef} position={position} rotation={rotation} scale={scale} name={groupId} userData={{ spatialLabel: name }}>
        {glass && <SpatialCast size={size} radius={tokens.radius.lg} shadow={INVENTORY_GLASS.boxShadow} />}
        <SpatialSurface
          size={size}
          tone="surface"
          finish="plain"
          relief={glass ? "flat" : "raised"}
          depth={glass ? undefined : tokens.depth.lift}
          wall={colors.surfaceWall}
          band={glass ? 0 : tokens.border.thick}
          border={glass ? 0 : tokens.border.thick}
          radius={tokens.radius.lg}
          fillAlpha={glass ? tokens.glass.board : undefined}
          animate={false}
          paint={paintBoard}
        >
          {layout.empty ? (
            // .gz-inventory__empty: a row of its own, the rule's --gz-space-4 of padding round a muted line.
            <SpatialText variant="small" tone="muted" align="center" box={layout.empty}>
              {emptyText}
            </SpatialText>
          ) : (
            // The slots are the members of the board's group on the mirror, as the 2D grid is the role=group's (the tabs
            // and the search stand outside it).
            <SpatialGroupContext.Provider value={board}>
            <SpatialScroller box={layout.window} material={material} onScrollChange={onScrollChange}>
              <SpatialList
                items={rows}
                itemSize={(row) => (row === layout.rows - 1 ? layout.cell : layout.cell + INVENTORY.gridGap)}
                keyOf={(row) => row}
              >
                {(row, _index, rowBox) => (
                  <>
                    {Array.from({ length: Math.min(layout.columns, visible.length - row * layout.columns) }, (_, column) => {
                      const place = row * layout.columns + column;
                      const entry = visible[place];
                      if (!entry) return null;
                      const index = entry.index;
                      const item = entry.item;
                      const flags = inventorySlotFlags(index, item, lockedFrom ?? null, selected);
                      const box = inventorySlotBox(place, layout.columns, layout.cell, INVENTORY.gridGap);
                      // The slot's place is among the visible slots (the 2D grid's), not the row's (SpatialSetMember).
                      const tile = (
                        <SpatialSetMember set={{ row: place, count: visible.length }}>
                        <InventoryTile
                          id={`${groupId}-slot-${index}`}
                          index={index}
                          item={item}
                          flags={flags}
                          label={slotLabel(index, item, flags.locked, rarityLabel(item?.rarity, rarities))}
                          box={{ x: rowBox.x + box.x, y: rowBox.y + box.y, width: box.width, height: box.height }}
                          reads={readsOf(item)}
                          glass={glass}
                          tokens={tokens}
                          movable={canDrag}
                          grabbed={grabbed === index || drag?.from === index}
                          pointerTarget={drag != null && drag.over === index && drag.from !== index}
                          keyboardTarget={grabbed != null && grabbed !== index}
                          placeholder={placeholder}
                          onPress={() => press(index)}
                          onPressDown={pressDown}
                          onPressCancelled={pressCancelled}
                        />
                        </SpatialSetMember>
                      );
                      // The item's own card beside its tile, as the 2D ItemTooltip wraps the slot — never while
                      // the pointer carries an item, as the 2D tooltip is not.
                      return item && tooltip && drag == null ? (
                        <InventoryTileTip
                          key={index}
                          item={item}
                          rarities={rarities}
                          material={material}
                        >
                          {tile}
                        </InventoryTileTip>
                      ) : (
                        <React.Fragment key={index}>{tile}</React.Fragment>
                      );
                    })}
                  </>
                )}
              </SpatialList>
            </SpatialScroller>
            </SpatialGroupContext.Provider>
          )}
          {/* The head: the title at its own size, the used/capacity chip beside it (.gz-inventory__head). */}
          {layout.head && head && title != null && (
            <InventoryHeadRow box={layout.head} head={head} title={title} glass={glass} label={`${used} of ${capacity} slots used`} />
          )}
          {/* The tools: the tabs, the search and the sorts, the gallery's own row too. */}
          {layout.tools && tools && (
            <InventoryToolsRow
              groupId={groupId}
              box={layout.tools}
              layout={tools}
              tabs={toolsTabs}
              searchPlaceholder={toolsSearch}
              searchValue={query}
              onSearch={setQuery}
              sorts={toolsSorts}
              category={category}
              onCategory={setCategory}
              onSort={sortBy}
              material={material}
            />
          )}
        </SpatialSurface>
        {drag && dragItem && (
          // .gz-inventory__ghost: the tile that follows the pointer, over everything the grid holds.
          <group ref={ghostRef} name={`${groupId}-ghost`} userData={{ spatialHit: true }}>
            <group rotation={[0, 0, (-INVENTORY_DRAG.rotate * Math.PI) / 180]} scale={INVENTORY_DRAG.scale}>
              <SpatialCast size={[layout.cell * unit, layout.cell * unit]} radius={ghostRadius} shadow={castOf(ghostCast, ghostReads)} position={[0, 0, -SPATIAL_PLANE_GAP / 2]} />
              <SpatialSurface
                size={[layout.cell * unit, layout.cell * unit]}
                finish="none"
                relief="flat"
                radius={ghostRadius}
                border={0}
                band={0}
                animate={false}
                paint={(ctx, k) =>
                  paintSlotFace(ctx, k, layout.cell, ghostRadius, {
                    reads: ghostReads,
                    glass,
                    locked: false,
                    selected: false,
                    dropTarget: false,
                    tokens,
                    meter: null,
                    qty: dragItem.quantity != null && dragItem.quantity > 1 ? `${dragItem.quantity}` : null,
                  })
                }
              >
                {dragItem.iconImage != null ? (
                  <SpatialImage src={dragItem.iconImage} fit="contain" size={{ width: layout.cell * INVENTORY.iconFill, height: layout.cell * INVENTORY.iconFill }} />
                ) : (
                  dragItem.icon != null && <SpatialIcon icon={dragItem.icon} size={layout.cell * INVENTORY.iconFill} />
                )}
              </SpatialSurface>
            </group>
          </group>
        )}
      </group>
    </SpatialMaterialContext.Provider>
  );
}


/** The tools' own pieces stand on a face with a box, the way the board's tiles do: what they read of the frame
   is their own to place. The row they stand in is the same row the gallery shows. */

/** One tab of the tray (.gz-inventory__tab): the chosen one the dome of the kit on its 2px drop — under Liquid
   Glass the clear fill on the rule's own soft drop — the others the muted ink that the pointer darkens. */
function InventoryTabButton({
  id,
  groupId,
  label,
  icon,
  selected,
  box,
  material,
  onPress,
}: {
  id: string;
  groupId: string;
  label: string;
  icon?: React.ReactNode;
  selected: boolean;
  box: SpatialBox;
  material?: GoozzSpatialMaterial;
  onPress: () => void;
}) {
  const theme = useGoozzSpatialTheme(material);
  const placed = useSpatialPlacement(box, 0, [0, 0, 0], theme.px(1));
  const { tokens, px, colors } = theme;
  const { state, pointerHandlers } = useSpatialControl({ id, label, role: "tab", checked: selected, group: groupId, onPress });
  const glass = colors.isGlass;
  const lit = selected || state.phase === "hovered" || state.phase === "pressed";
  return (
    <>
      {selected && glass && (
        <SpatialCast size={[box.width * px(1), box.height * px(1)]} radius={tokens.radius.full} shadow={INVENTORY_TOOLS_GLASS.selectedBoxShadow} position={[placed.at[0], placed.at[1], placed.at[2] - SPATIAL_PLANE_GAP / 2]} />
      )}
      <SpatialSurface
        size={[box.width * px(1), box.height * px(1)]}
        tone="surface"
        finish={selected && !glass ? "plastic" : "none"}
        relief={selected && !glass ? "raised" : "flat"}
        depth={selected && !glass ? INVENTORY_TOOLS.selectedDrop : undefined}
        wall={selected && !glass ? colors.outline : undefined}
        band={0}
        border={selected && !glass ? tokens.border.thin : 0}
        radius={glass ? tokens.radius.full : tokens.radius.sm}
        veil={selected && glass ? "hover" : undefined}
        animate={false}
        feedback={{ brightness: 1, saturate: 1, scaleX: 1, scaleY: 1, lift: null }}
        handlers={pointerHandlers}
        focus={state.focused}
        position={placed.at}
        name={id}
      >
        {icon != null && <SpatialIcon icon={icon} size={INVENTORY_TOOLS.iconSide} at={{ x: INVENTORY_TOOLS.tabPadX + INVENTORY_TOOLS.iconSide / 2, y: INVENTORY_TOOLS.tabHeight / 2 }} />}
        <SpatialText variant="small" tone={lit ? "auto" : "muted"} box={{ x: INVENTORY_TOOLS.tabPadX + (icon != null ? INVENTORY_TOOLS.iconSide + INVENTORY_TOOLS.tabGap : 0), y: 0, width: box.width - 2 * INVENTORY_TOOLS.tabPadX - (icon != null ? INVENTORY_TOOLS.iconSide + INVENTORY_TOOLS.tabGap : 0), height: INVENTORY_TOOLS.tabHeight }} align="center">
          {label}
        </SpatialText>
      </SpatialSurface>
    </>
  );
}

/** One sort button (.gz-inventory__sort): the dome of the kit standing 3px on its outline, sinking to 1px while
   it is held — under Liquid Glass the clear fill on the rule's own soft drop. */
function InventorySortButton({
  id,
  label,
  box,
  material,
  onPress,
}: {
  id: string;
  label: string;
  box: SpatialBox;
  material?: GoozzSpatialMaterial;
  onPress: () => void;
}) {
  const theme = useGoozzSpatialTheme(material);
  const placed = useSpatialPlacement(box, 0, [0, 0, 0], theme.px(1));
  const { tokens, px, colors } = theme;
  const { state, pointerHandlers } = useSpatialControl({ id, label, onPress });
  const glass = colors.isGlass;
  const held = state.phase === "pressed";
  return (
    <>
      {glass && (
        <SpatialCast size={[box.width * px(1), box.height * px(1)]} radius={tokens.radius.full} shadow={INVENTORY_TOOLS_GLASS.sortBoxShadow} position={[placed.at[0], placed.at[1], placed.at[2] - SPATIAL_PLANE_GAP / 2]} />
      )}
      <SpatialSurface
        size={[box.width * px(1), box.height * px(1)]}
        tone="surface"
        finish={glass ? "none" : "plastic"}
        relief={glass ? "flat" : "raised"}
        depth={glass ? undefined : held ? INVENTORY_TOOLS.sortPressDrop : INVENTORY_TOOLS.sortDrop}
        wall={glass ? undefined : colors.outline}
        band={0}
        border={glass ? 0 : tokens.border.thin}
        radius={glass ? tokens.radius.full : tokens.radius.sm}
        veil={glass ? "hover" : undefined}
        animate={false}
        feedback={{ brightness: 1, saturate: 1, scaleX: 1, scaleY: 1, lift: null }}
        handlers={pointerHandlers}
        focus={state.focused}
        position={placed.at}
        name={id}
      >
        <SpatialText variant="small" box={{ x: 0, y: 0, width: box.width, height: INVENTORY_TOOLS.tabHeight }} align="center">
          {label}
        </SpatialText>
      </SpatialSurface>
    </>
  );
}

/** The capacity chip (.gz-inventory__cap): the sunken chip, its count in the muted ink — at half over the glass,
   with the rim the glass face carries of its own. */
function InventoryCapChip({ box, text, label, glass, material }: { box: SpatialBox; text: string; label: string; glass: boolean; material?: GoozzSpatialMaterial }) {
  const frame = useSpatialFrame();
  const { px, read } = useGoozzSpatialTheme(material);
  if (!frame) return null;
  const paint = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      const wide = box.width * k;
      const tall = box.height * k;
      ctx.save();
      drawRoundedRect(ctx, 0, 0, wide, tall, (box.height / 2) * k);
      ctx.clip();
      paintBackground(ctx, INVENTORY_CAP_GLASS.background, read, { x: 0, y: 0, w: wide, h: tall }, k);
      ctx.restore();
    },
    [box.width, box.height, read],
  );
  return (
    <group position={frame.place(box)} name={label}>
      <SpatialSurface
        size={[box.width * px(1), box.height * px(1)]}
        tone="sunken"
        finish="none"
        relief="flat"
        radius={box.height / 2}
        border={0}
        band={0}
        animate={false}
        paint={glass ? paint : undefined}
      >
        <SpatialText variant="small" tone="muted" box={{ x: 0, y: 0, width: box.width, height: box.height }} align="center">
          {text}
        </SpatialText>
      </SpatialSurface>
    </group>
  );
}

/** What the tools row is made of, laid out already: what SpatialInventory lays out for its board, and what
   SpatialInventoryTools lays out for the face it stands on. */
function InventoryToolsRow({
  groupId,
  box,
  layout,
  tabs,
  searchPlaceholder,
  searchValue,
  onSearch,
  sorts,
  category,
  onCategory,
  onSort,
  material,
}: {
  groupId: string;
  /** Where the row stands on the face it is laid out for, in that face's design px. Without it, the row stands
     at its own origin (SpatialInventoryTools puts it there). */
  box?: SpatialBox;
  layout: InventoryToolsLayout;
  tabs: { id: string; label: string; icon?: React.ReactNode }[];
  searchPlaceholder: string | null;
  searchValue: string;
  onSearch: (value: string) => void;
  sorts: { id: string; label: string }[];
  category: string;
  onCategory: (id: string) => void;
  onSort: (id: string) => void;
  material?: GoozzSpatialMaterial;
}) {
  const frame = useSpatialFrame();
  const glass = useGoozzSpatialTheme(material).colors.isGlass;
  // .gz-inventory__tabs' aria-label, the set the tabs belong to.
  const tablistId = `${groupId}-categories`;
  useSpatialGroup(tablistId, "Categories", "tablist");
  const row = (
    <>
      {layout.tray && <TraySurface box={layout.tray} glass={glass} material={material} trayId={`${groupId}-tray`} />}
      {layout.tabs.map((tab, i) => (
        <InventoryTabButton
          key={tab.id}
          id={`${groupId}-tab-${tab.id}`}
          groupId={tablistId}
          label={tabs[i]?.label ?? tab.id}
          icon={tabs[i]?.icon}
          selected={category === tab.id}
          box={tab.box}
          material={material}
          onPress={() => onCategory(tab.id)}
        />
      ))}
      {layout.search && searchPlaceholder != null && (
        <SpatialInput
          id={`${groupId}-search`}
          label="Search items"
          placeholder={searchPlaceholder}
          value={searchValue}
          onValueChange={onSearch}
          box={layout.search}
          material={material}
        />
      )}
      {layout.sorts.map((sort, i) => (
        <InventorySortButton key={sort.id} id={`${groupId}-sort-${sort.id}`} label={sorts[i]?.label ?? sort.id} box={sort.box} material={material} onPress={() => onSort(sort.id)} />
      ))}
    </>
  );
  // With a box, the row stands inside it: its pieces are laid out from the box's own top-left corner, so they are
  // placed by the frame of the box and not moved again by the group they stand in.
  return box && frame ? <SpatialSurfaceFrameContext.Provider value={innerFrame(frame, box)}>{row}</SpatialSurfaceFrameContext.Provider> : row;
}

/** The tray round the tabs (.gz-inventory__tabs): the sunken tray and its well — the track mix over the glass,
   with the tray's own inner light where the well was. */
function TraySurface({ box, glass, material, trayId }: { box: SpatialBox; glass: boolean; material?: GoozzSpatialMaterial; trayId: string }) {
  const theme = useGoozzSpatialTheme(material);
  const placed = useSpatialPlacement(box, 0, [0, 0, 0], theme.px(1));
  const { tokens, px, read } = theme;
  const radius = glass ? tokens.radius.full : tokens.radius.md;
  const paint = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      if (!glass) return;
      const wide = box.width * k;
      const tall = box.height * k;
      ctx.save();
      drawRoundedRect(ctx, 0, 0, wide, tall, radius * k);
      ctx.clip();
      paintBackground(ctx, INVENTORY_TOOLS_GLASS.trayBackground, read, { x: 0, y: 0, w: wide, h: tall }, k);
      ctx.restore();
    },
    [glass, box.width, box.height, radius, read],
  );
  return (
    <SpatialSurface
      size={[box.width * px(1), box.height * px(1)]}
      tone="sunken"
      finish="plain"
      relief={glass ? "flat" : "sunken"}
      glassShade={GLASS_INSET.tray}
      radius={radius}
      border={0}
      band={0}
      animate={false}
      paint={paint}
      position={placed.at}
      name={trayId}
      userData={{ spatialHit: true }}
    />
  );
}

export type SpatialInventoryToolsProps = {
  /** Stable id for SpatialA11yMirror: automatic when omitted. The pieces take `${id}-…`. */
  id?: string;
  /** The width the row lays itself out across, in design px: the face's inner width it stands on. */
  width: number;
  /** Tabs to filter by; an "All" tab stands before them, as the 2D categories are. */
  categories?: { id: string; label: string; icon?: React.ReactNode }[];
  /** The first tab's label. Default "All", the 2D allLabel is. */
  allLabel?: string;
  /** Show the search field (true) or set its placeholder. */
  search?: boolean | string;
  /** Sort buttons; the bag's own sorting is the app's to run from onSort. */
  sorts?: { id: string; label: string }[];
  /** The chosen tab (controlled). */
  category?: string;
  defaultCategory?: string;
  onCategoryChange?: (id: string) => void;
  query?: string;
  defaultQuery?: string;
  onQueryChange?: (value: string) => void;
  onSort?: (id: string) => void;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
  position?: [number, number, number];
  scale?: number;
};

/**
 * The tools row of the kit's game boards (.gz-inventory__tools), the gallery's too: the category tabs in their
 * sunken tray, the search field of the kit's own SpatialInput, and the sorts. It stands on the face it is put
 * on, laid out across its `width` as the 2D row wraps; the choice, the query and the sorts are the app's, told
 * back through onCategoryChange, onQueryChange and onSort.
 */
function SpatialInventoryTools({
  id,
  width,
  categories,
  allLabel = "All",
  search,
  sorts,
  category: categoryProp,
  defaultCategory = "__all",
  onCategoryChange,
  query: queryProp,
  defaultQuery = "",
  onQueryChange,
  onSort,
  material,
  position = [0, 0, 0],
  scale = 1,
}: SpatialInventoryToolsProps) {
  const groupId = id ?? `spatial-inventory-tools-${React.useId()}`;
  const { tokens } = useGoozzSpatialTheme(material);
  const measureBase = useSpatialMeasure();
  const [innerCategory, setInnerCategory] = React.useState(defaultCategory);
  const category = categoryProp !== undefined ? categoryProp : innerCategory;
  const choose = (id: string) => {
    if (categoryProp === undefined) setInnerCategory(id);
    onCategoryChange?.(id);
  };
  const [innerQuery, setInnerQuery] = React.useState(defaultQuery);
  const query = queryProp !== undefined ? queryProp : innerQuery;
  const write = (value: string) => {
    if (queryProp === undefined) setInnerQuery(value);
    onQueryChange?.(value);
  };
  const layout = React.useMemo(
    () =>
      layoutInventoryTools(width, {
        tabs: [{ id: "__all", label: allLabel, icon: false }, ...(categories ?? []).map((one) => ({ id: one.id, label: one.label, icon: one.icon != null }))],
        search: search != null ? (typeof search === "string" ? search : "Search items…") : null,
        sorts: (sorts ?? []).map((one) => ({ id: one.id, label: one.label })),
      }, (text, role) =>
        role === "title" ? measureTextBlock(text, { size: tokens.font.sizeLg, weight: tokens.font.weightRegular, lineHeight: tokens.font.lineHeight }, tokens.font.family) : measureBase(text, "small"),
      ),
    [width, categories, allLabel, search, sorts, tokens, measureBase],
  );
  const tabs = [{ id: "__all", label: allLabel, icon: undefined as React.ReactNode }, ...(categories ?? []).map((one) => ({ id: one.id, label: one.label, icon: one.icon }))];
  const placeholders = search != null ? (typeof search === "string" ? search : "Search items…") : null;
  return (
    <group position={position} scale={scale} name={groupId}>
      <InventoryToolsRow
        groupId={groupId}
        layout={layout}
        tabs={tabs}
        searchPlaceholder={placeholders}
        searchValue={query}
        onSearch={write}
        sorts={(sorts ?? []).map((one) => ({ id: one.id, label: one.label }))}
        category={category}
        onCategory={choose}
        onSort={(id) => onSort?.(id)}
        material={material}
      />
    </group>
  );
}

/** The head's row (.gz-inventory__head): the title at its own size, the capacity chip beside it — under it when
   the two do not share the row. */
function InventoryHeadRow({ box, head, title, glass, label }: { box: SpatialBox; head: InventoryHeadLayout; title: string; glass: boolean; label: string }) {
  const frame = useSpatialFrame();
  if (!frame) return null;
  // The title and the chip are laid out from the head's own top-left corner: the frame of the head places them.
  return (
    <SpatialSurfaceFrameContext.Provider value={innerFrame(frame, box)}>
      <SpatialText variant="title" box={head.title}>
        {title}
      </SpatialText>
      {head.cap && head.capText && <InventoryCapChip box={head.cap} text={head.capText} label={label} glass={glass} />}
    </SpatialSurfaceFrameContext.Provider>
  );
}

/** Runs `effect` when `value` is no longer what it was on the render before (spatial-tooltip's own helper, kept
   apart there; the bag's card tag opens the same way). */
function useOnChange<T>(value: T, effect: (value: T) => void) {
  const last = React.useRef(value);
  const run = React.useRef(effect);
  run.current = effect;
  React.useEffect(() => {
    if (last.current === value) return;
    last.current = value;
    run.current(value);
  }, [value]);
}

/** The item's own card (.gz-iteminfo-tip): the compact SpatialItemInfo swinging in beside its tile after the
   250ms the 2D TooltipProvider gives the bag, and at once for the keyboard. */
function InventoryTileTip({
  item,
  rarities,
  material,
  children,
}: {
  item: SpatialInventoryItem;
  rarities?: Record<string, RarityConfig>;
  material?: GoozzSpatialMaterial;
  children: React.ReactElement;
}) {
  const trigger = useSpatialTrigger();
  const control = React.useRef<THREE.Group>(null);
  const [wanted, setWanted] = React.useState({ open: false });
  const hovered = trigger.state?.hovered ?? false;
  const focused = trigger.state?.focused ?? false;
  const pressed = trigger.state?.pressed ?? false;
  useOnChange(hovered, (on) => setWanted((state) => reduceTooltip(state, { type: "hover", on })));
  useOnChange(focused, (on) => setWanted((state) => reduceTooltip(state, { type: "focus", on })));
  useOnChange(pressed, (press) => {
    if (press) setWanted((state) => reduceTooltip(state, { type: "press" }));
  });
  React.useEffect(() => {
    if (!hovered) return;
    const timer = window.setTimeout(() => setWanted((state) => reduceTooltip(state, { type: "tick", ms: INVENTORY_TIP.delay })), INVENTORY_TIP.delay);
    return () => window.clearTimeout(timer);
  }, [hovered]);
  // The card: what the 2D ItemInfo of the compact kind reads off the item.
  const card = React.useMemo(
    () => ({
      name: item.name,
      icon: item.icon,
      iconImage: item.iconImage,
      quantity: item.quantity,
      rarity: item.rarity,
      type: item.type,
      level: item.level,
      description: item.description,
      stats: item.stats,
      value: item.value,
    }),
    [item],
  );
  return (
    <>
      <group ref={control} userData={SPATIAL_HOLDS_TRIGGER}>
        <SpatialTriggerContext.Provider value={trigger.context}>{children}</SpatialTriggerContext.Provider>
      </group>
      {/* The tag of the kind's own rule comes in beside the tile; the card is what it holds. The 2D tag has no
         face of its own here (.gz-iteminfo-tip) — the layer's one board per kind is the rule's, and stands
         behind the card. */}
      <SpatialLayer
        kind="tooltip"
        size={{ width: ITEMINFO.compact.width + LAYER_RULE.tooltip.padding.left + LAYER_RULE.tooltip.padding.right, height: "auto" }}
        anchor={control}
        side={INVENTORY_TIP.side}
        open={wanted.open}
        onOpenChange={(next) => setWanted({ open: next })}
        label={item.name}
        material={material}
      >
        <SpatialItemInfo item={card} variant="compact" rarities={rarities} material={material} box={{ x: 0, y: 0 }} />
      </SpatialLayer>
    </>
  );
}

export { SpatialInventory, SpatialInventoryTools };
```

npm: `import { SpatialInventory, SpatialInventoryTools } from "@0xtrou/goozz-ui/spatial"` (after `npm install @0xtrou/goozz-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).

Types: `import type { SpatialInventoryItem, SpatialInventoryChange } from "@0xtrou/goozz-ui/spatial"`
