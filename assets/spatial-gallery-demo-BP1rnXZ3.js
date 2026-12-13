var e=`import * as React from "react";
import { SpatialGallery, useGoozzSpatialTheme, type SpatialGalleryEntry } from "@/spatial";
import { galleryMeasureOf } from "@/spatial/components/spatial-gallery";
import { GALLERY, GALLERY_VIEWER, galleryPlain, galleryUnlocked, layoutGalleryViewer } from "@/spatial/gallery-state";
import { rarityLabel } from "@/spatial/item-info-state";
import { LAYER_RULE } from "@/spatial/layer-rule";
import { GoozzConsole, DemoField, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { fitStage, stageDistance } from "@/docs/spatial/stage-fit";
import { MeasuredBoard, MEASURED_STAND } from "@/docs/spatial/stage-measure";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Coin, Fish, Grain, Pumpkin, Sprout, Tree } from "@/docs/art";
import { Gem, Lantern, StrawHat, Teapot } from "@/docs/art/game";

/** The collection of the 2D demo, its pieces read as strings: three of the ten stand locked. */
const COLLECTION: SpatialGalleryEntry[] = [
  { id: "carp", name: "River carp", icon: <Fish />, rarity: "uncommon", group: "fish", caption: "River · Dawn", description: "Common in slow water. Best caught before the sun is high.", badge: "×3" },
  { id: "pumpkin", name: "Giant pumpkin", icon: <Pumpkin />, rarity: "rare", group: "crops", caption: "Autumn", description: "Needs rich soil and a lot of patience." },
  { id: "gem", name: "Moon gem", icon: <Gem />, rarity: "legendary", group: "treasure", caption: "Festival night", description: "Only appears when the moon is full.", badge: "New" },
  { id: "lantern", name: "Paper lantern", icon: <Lantern />, rarity: "rare", group: "decor", caption: "Workshop", description: "Red paper, bamboo ribs, warm light." },
  { id: "teapot", name: "Jade teapot", icon: <Teapot />, rarity: "epic", group: "decor", unlocked: false },
  { id: "rice", name: "Rice", icon: <Grain />, rarity: "common", group: "crops", caption: "Spring", description: "The village eats it every day." },
  { id: "coin", name: "Lucky coin", icon: <Coin />, rarity: "epic", group: "treasure", unlocked: false },
  { id: "corn", name: "Corn", icon: <Sprout />, rarity: "uncommon", group: "crops", caption: "Summer", description: "Grilled at the night market." },
  { id: "banana", name: "Banana tree", icon: <Tree />, rarity: "common", group: "crops", unlocked: false },
  { id: "hat", name: "Straw hat", icon: <StrawHat />, rarity: "uncommon", group: "decor", caption: "Market", description: "Every farmer owns at least two." },
];

/** The cellar: more rows than its window holds, so the rows scroll under the scrollbar at the window's edge. */
const CELLAR: SpatialGalleryEntry[] = Array.from({ length: 28 }, (_, i) => ({
  id: \`jar-\${i + 1}\`,
  name: \`Jar \${i + 1}\`,
  icon: <Grain />,
  rarity: (["common", "common", "uncommon", "rare", "epic"] as const)[i % 5],
  group: "decor",
  caption: "Cellar",
}));

const GROUPS = [
  { id: "crops", label: "Crops" },
  { id: "fish", label: "Fish" },
  { id: "decor", label: "Decor" },
  { id: "treasure", label: "Treasure" },
];

/**
 * Where the camera stands: 2.2 m in front of the board, as far back as the rule goes. The collection is a wide
 * board (five columns of cards over a head and a row of tools), which the rule frames there, a little shrunk.
 */
const CAMERA = { distance: 2.2 };
/** The camera, for a board of the collection's size; the board itself takes the rule's place and scale for what it draws. */
const FRAME = fitStage(760, 420, { centre: MEASURED_STAND, distance: CAMERA.distance });

/**
 * How tall the viewer's board is for an entry, in design px, as the rules make it: the dialog's border and its
 * padding round the name on the heading line, a grid gap, and the viewer's own rows (gallery-state.ts).
 */
function viewerBoardHeight(entry: SpatialGalleryEntry, count: string, tokens: ReturnType<typeof useGoozzSpatialTheme>["tokens"]): number {
  const measure = galleryMeasureOf(tokens, tokens.font.family);
  const dialog = LAYER_RULE.dialog;
  const border = 2 * tokens.border.frame;
  const room = GALLERY.viewerWidth - border - dialog.padding.left - dialog.padding.right;
  const locked = !galleryUnlocked(entry);
  const rows = layoutGalleryViewer(
    room,
    {
      locked,
      rarityLabel: !locked && entry.rarity ? (rarityLabel(entry.rarity) ?? null) : null,
      caption: !locked && (entry.rarity || entry.caption != null) ? (entry.caption ?? null) : null,
      description: locked ? "Not found yet. Keep exploring!" : entry.description ?? "",
      count,
    },
    GALLERY_VIEWER,
    measure,
  ).height;
  // The name is the dialog's own title, on the heading line (the measure's "display" is the viewer's name at the kit's xl).
  return border + dialog.padding.top + dialog.padding.bottom + measure(locked ? "???" : galleryPlain(entry), "display", room).height + tokens.space["4"] + rows;
}

/**
 * The board stands by the stage rule (fitStage), where the head, the tools and the filter make its own layout put
 * it: its size is read from what it draws (MeasuredBoard), every few frames, so that a filter, a font or another
 * collection moves it as its height changes. Nothing is shown until it is measured: the board is never seen
 * standing anywhere else.
 */
function OnDesk({ children }: { children: (viewerDistance: number) => React.ReactNode }) {
  const { tokens } = useGoozzSpatialTheme();
  /**
   * How far the viewer stands in front of the camera for its board to be seen whole: the distance at which the
   * tallest board the two collections make, with the dialog rule's margins, fills the stage (stageDistance). At
   * the dialog's own 1.2 m the view is 220px tall, and the viewer's board — a 220px stage over its rows — was
   * cut short and scrolled inside, its stage and nav under the fold.
   */
  const viewerDistance = React.useMemo(() => {
    const tallest = Math.max(...[...COLLECTION, ...CELLAR].map((entry, index) => viewerBoardHeight(entry, \`\${index + 1} / 10\`, tokens)));
    return stageDistance(GALLERY.viewerWidth, tallest + LAYER_RULE.dialog.margin.top + LAYER_RULE.dialog.margin.bottom);
  }, [tokens]);
  return <MeasuredBoard distance={CAMERA.distance}>{children(viewerDistance)}</MeasuredBoard>;
}

export default function SpatialGalleryDemo() {
  const [view, setView] = React.useState<"collection" | "cellar" | "empty">("collection");
  const [openLocked, setOpenLocked] = React.useState(false);
  const [openId, setOpenId] = React.useState<string | null>(null);
  const [log, setLog] = React.useState("");
  const entries = view === "collection" ? COLLECTION : view === "cellar" ? CELLAR : [];
  const opened = entries.find((entry) => entry.id === openId) ?? null;
  return (
    <SpatialDemoFrame
      toggles={[{ id: "open-locked", label: "Open locked", checked: openLocked, onChange: setOpenLocked }]}
      controls={
        <DemoField label="Collection">
          <ToggleGroup
            type="single"
            value={view}
            onValueChange={(next) => {
              if (!next) return;
              setView(next as "collection" | "cellar" | "empty");
              setOpenId(null);
              setLog("");
            }}
            aria-label="Which collection is shown"
          >
            <ToggleGroupItem value="collection">Collection</ToggleGroupItem>
            <ToggleGroupItem value="cellar">Cellar</ToggleGroupItem>
            <ToggleGroupItem value="empty">Empty</ToggleGroupItem>
          </ToggleGroup>
        </DemoField>
      }
      status={log || (opened ? \`Showing \${opened.name}\` : "Pick a card of the grid.")}
      camera={FRAME.camera}
      target={FRAME.target}
      orbit={FRAME.orbit}
    >
      <GoozzConsole />
      {/* The collection of the 2D demo, head and tools and all: the title and the found/total bar filling in
         the reward, the tabs of Crops through Treasure in their tray and the search field — the bag's own
         tools row — over the grid of cards. A card rises 3px under the pointer; the locked ones are the
         rule's silhouettes, and (with Open locked on) open as silhouettes too. Opening an entry shows the
         viewer in the dialog's own board — the stage's halo round the art, the name, the rarity chip, the
         description, and prev and next stepping over what opens. The cellar is given a shorter window and its
         rows scroll under the scrollbar at the window's edge; the empty collection shows the rule's own line. */}
      <OnDesk>
        {(viewerDistance) => (
        <SpatialGallery
          id="demo-gallery"
          entries={entries}
          groups={GROUPS}
          search
          title="Collection"
          openLocked={openLocked}
          openId={openId}
          viewerDistance={viewerDistance}
          onOpenChange={(id) => {
            setOpenId(id);
            setLog(id ? \`Opened \${entries.find((entry) => entry.id === id)?.name ?? id}.\` : "Closed the viewer.");
          }}
          height={view === "cellar" ? 220 : undefined}
        />
        )}
      </OnDesk>
    </SpatialDemoFrame>
  );
}
`;export{e as default};