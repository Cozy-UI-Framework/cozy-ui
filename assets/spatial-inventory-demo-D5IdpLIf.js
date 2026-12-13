var e=`import * as React from "react";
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
  i % 7 === 3 ? null : { name: \`Jar \${i + 1}\`, icon: <Grain />, quantity: 1 + (i % 9), rarity: (["common", "common", "uncommon", "rare", "epic"] as const)[i % 5], category: "decor" },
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
  if (change.type === "merge") return \`Merged into slot \${change.to + 1}: \${change.moved} moved.\`;
  if (change.type === "move") return \`Slot \${change.from + 1} swapped with slot \${change.to + 1}.\`;
  return \`Sorted by \${change.sortId}.\`;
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
  const status = item ? \`Picked slot \${(picked ?? 0) + 1}: \${item.name}\` : view === "empty" ? "The bag holds no slot at all." : "Pick a slot of the bag.";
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
`;export{e as default};