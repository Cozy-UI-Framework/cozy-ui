# Spatial Gallery

3D gallery, the `.gz-gallery` of the kit with real depth: the shared game board with the title and the found/total bar in its head, the tools row the bag shows too (the group tabs and the search), and the grid, a list of card rows in a `SpatialScroller`, from the first row whatever the length. A card is the 2D `.gz-gallery__card`: rarity wash and edge, art, name, caption and reward badge; locked ones are the rule's silhouettes. Opening an entry shows the viewer on the dialog package's `SpatialDialog`, stepping prev and next over what opens.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/spatial-gallery/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/spatial-gallery`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialGallery } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0.12, 1.4, 4.6], fov: 38 }}>
    <SpatialGallery
      entries={collection}
      groups={groups}
      search
      title="Collection"
      openId={openId}
      onOpenChange={(id) => setOpenId(id)}
    />
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| entries | `SpatialGalleryEntry[]` | – | The collection, in the order the grid and the viewer step through it. An entry carries name (and label for the search and the labels), icon (one <svg>) or image (a URL, contained in the art box), rarity, group (a tab's id), unlocked (false shows the silhouette and hides the caption and the badge), caption, description, badge, and data, handed back in onOpenChange. |
| groups, allLabel | `{ id, label }[], string` | – | Tabs to filter the grid by, an "All" one before them — the 2D GalleryGroup and allLabel. The tabs are the bag's own row: .gz-inventory__tab in its tray, the chosen one the dome of the kit. |
| search | `boolean \| string` | – | The search field of the kit's own SpatialInput (true gives the 2D placeholder, "Search…"). It looks in the found entries' plain names, trimmed and caseless, as the 2D query does — a locked entry is never found by it. |
| showProgress, progressLabel | `boolean, string` | `true, "Found"` | The found/total bar of the head (.gz-gallery__progress): its label in the muted ink and the track of .gz-statbar filling in --gz-reward to found over total, on the rule's own slow bounce. On the mirror it is the meter it is, under the 2D aria-label's words ("3 of 8 found"). |
| cardSize | `number` | `132` | The least width a column gives a card, in design px — --card. The columns are as many cards of at least this as the board's width fills, each standing at its 1fr share. |
| cardHeight | `number` | `the tallest of the row` | A fixed card height in design px (--card-h); by default every row stands as tall as its tallest card, as grid-auto-rows: 1fr evens them. |
| artScale | `number` | `0.74` | The art as a share of the card's inner width (--art), a square. |
| lockedName, openLocked | `string, boolean` | `"???", false` | The name shown for locked entries, and whether the silhouettes open at all (their label then says "Not found yet" without ", locked"). A locked card's art stands dark in brightness(0) — for an image, with its 28% of itself in the one filter the canvas takes. |
| openId, defaultOpenId, onOpenChange | `string \| null, string \| null, (id, entry) => void` | `uncontrolled` | The entry the viewer shows (controlled; null closes it), and what opening a card or stepping prev and next lands on — the id and the entry, as the 2D onOpenChange is. |
| emptyText | `string` | `"Nothing here yet"` | The muted line where the grid would stand, when a filter or an empty collection leaves nothing — the rule .gz-inventory__empty says. |
| title, label | `string, string` | – | The board's title in the head at its own size, and the accessible name of the board (the title, or "Gallery"). |
| height | `number` | `all the rows` | Height of the grid's window in design px, when the board is given one shorter than its rows: the rows scroll and the scrollbar stands at the window's inner edge, outside the rule's padding. |
| width | `number` | `four columns of --card` | Width of the board in design px; the columns fill what it gives them. |
| material | `"plastic" \| "glass"` | `inherits data-material` | Tactile plastic: the raised board and cards on their outline walls. Liquid Glass: the board is the glass board the rule makes of it, the unlocked cards the glass face on the rim and the float, the tools and the track frosted as glass.css says. |
| position, rotation, scale | `[x, y, z], [x, y, z], number` | `[0, 0, 0]` | Where the board stands, turned and sized. |

The grid is a list (PLAYBOOK section 4): a SpatialList of rows of cards in a SpatialScroller on the board, from the first row, whatever the length — the cellar's twenty-eight jars cost what their window shows. The window is the grid's own, inside the rule's --gz-space-4 of padding, and the scrollbar stands at the window's inner edge. By default the window is as tall as the rows and never scrolls, as the 2D board grows with its content; the `height` prop is the board given a shorter window. A filter or a search re-lays the rows, as the 2D visible does.

The tools are the bag's own row: SpatialInventoryTools, the piece the inventory exports, laid out by the same layoutInventoryTools the bag lays its row out with, fed the gallery's groups and search — the tabs a tab list on the mirror, the search the kit's own text field. The 2D gallery renders the same classes (.gz-inventory__tools, .gz-inventory__tabs, .gz-inventory__tab, .gz-inventory__search), and nothing of the row is drawn twice.

To assistive technology: the board is the named set the mirror steps through (the mirror's own kind for a stepped grid of items is a grid, where the 2D grid is role="list"), each card a button under the 2D aria-label's words — "River carp", "Not found yet, locked" — and told disabled where it cannot open; the found/total bar is a meter under the 2D aria-label's words; the viewer is the dialog's own board under the entry's name, with the kit's close control, Escape and a press outside closing it, and the nav's buttons the kit's own. The 2D grid's roving keyboard (an arrow a card, --columns up, +columns down, Home and End) is held in gallery-state's galleryFocusStep — the bag's own map, shared — while the mirror steps the rows as a list's rows.

Not carried yet, said plainly: the 2D viewer puts the stage before the name; on the dialog package's board the name comes first (the board's own title, at the kit's heading — the `.gz-gallery__vname` size), and the stage follows it with the rows. `renderCard`, `renderDetail` and `detailActions` — the 2D renderers and buttons are React nodes, which a canvas face has no half of (the viewer's rows are the rule's: stage, chip, description, nav); the 2D viewer's detailActions slot between the count and Next has no counterpart; the nav buttons' visible words ("‹ Prev", "Next ›") are also their mirror names, where the 2D ones say "Previous" and "Next" on the aria-label; the search field's name on the mirror is the bag's own ("Search items", the label SpatialInventoryTools gives its field — the inventory's own 2D aria-label), where the 2D gallery says "Search" on the input; the face shows the gallery's own placeholder ("Search…", the 2D default), and the label would follow the same word the day the bag's row takes a search label of its own; the locked card's and stage's dashed border-style (a DOM border, which a canvas stroke has no rule-given pattern of — the sunken face and the dark art carry the state, as the inventory's locked tiles do); a locked entry's <svg> art stands undimmed, where the 2D rule's brightness(0) needs a filter the kit's glyph pieces do not take (an image is filtered whole); font-variant-numeric: tabular-nums on the count; the 2D board's `max-width` shrinking with a narrow container; and the viewer's `max-width: 70vw` on the stage, which a scene of the app's own sizing has no viewport half of — the stage stands at its 220px.

A filter in this component's rules is carried only by SpatialImage's filter prop: `.gz-gallery__card[data-locked] .gz-gallery__art > *` and `.gz-gallery__stage[data-locked] > *` say brightness(0) (with their 0.28 and 0.30 of opacity) and land on an image as the one filter the canvas takes — "brightness(0) opacity(0.28)"; over an <svg> icon, which has no filter of its own, neither is carried and the icon stands undimmed. No other rule of the gallery draws with a filter.

In detail: 3D gallery, the `.gz-gallery` of the kit with real depth: the shared game board — the one rule names with the bag and the character sheet, whose words inventory-state keeps once and the tests hold against `.gz-gallery` too — with the head of `.gz-gallery__head` (the title at its own size and the found/total progress of `.gz-gallery__progress` at the row's right, its label in the muted ink over `.gz-statbar`'s 14px track, the reward filling it on the rule's own slow bounce) and the tools row the gallery shows with the bag's — `SpatialInventoryTools`, the group tabs of `.gz-inventory__tab` in their sunken tray and the search field of the kit's own SpatialInput — laid out by the same function the bag lays its row out with. The grid is a list (PLAYBOOK section 4): rows of cards in a `SpatialList` in a `SpatialScroller` on the board, from the first row, whatever the length — the columns as many cards of at least `--card` (132) as the width fills, each at its 1fr share of the row, the rows as tall as the tallest card of the row (or `cardHeight`, where the app gives one) — and the scrollbar at the window's inner edge, outside the rule's padding. A card is the 2D `.gz-gallery__card`: the rarity wash fading into the surface inside its rarity-tinted edge (the sunken face on a locked one), the light along its top edge, the 4px drop of outline it stands on, rising 3px under the pointer on the rule's own fast bounce and sinking 2px while held, the art at `--art` (74%) of the card, the name on its 1.25 line, the caption under it in the muted ink, and the reward badge in its corner — locked ones the rule's silhouettes, "???" at brightness(0), and (with `openLocked`) opening as silhouettes too. Opening an entry shows the viewer on the dialog package's own `SpatialDialog`: the board stands as wide as `.gz-gallery__viewer` keeps it (420px), says the name before its rows at the kit's own heading (the `.gz-gallery__vname` size), and Escape, a press outside and the kit's close control close it, with the scene dimmed behind. On it the stage's halo rounds the art (the rarity's radial wash on the 220px stage, the art at 78% of it popping in on the rule's own gz-pop, dark at brightness(0) on a locked one), then the rarity chip of the kit with the caption after it, the description, and `.gz-gallery__vnav` — prev, the "n / m" count, and next — stepping over what opens, skipping the locked, as the 2D step does; the board stays open while they step, as the 2D viewer stays open. The filter of the tabs and the search is the 2D visible, held line for line: every entry of the chosen group, and where a query stands only the found ones whose plain name carries its words. To assistive technology the board is the named set the mirror steps through (the 2D grid's role="list"), each card a button that says what the 2D aria-label says, the tools the bag's own tab list and field, the found/total bar the meter it is, and the viewer the dialog board under the entry's name.

### Example

```tsx
import * as React from "react";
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
  id: `jar-${i + 1}`,
  name: `Jar ${i + 1}`,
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
    const tallest = Math.max(...[...COLLECTION, ...CELLAR].map((entry, index) => viewerBoardHeight(entry, `${index + 1} / 10`, tokens)));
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
      status={log || (opened ? `Showing ${opened.name}` : "Pick a card of the grid.")}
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
            setLog(id ? `Opened ${entries.find((entry) => entry.id === id)?.name ?? id}.` : "Closed the viewer.");
          }}
          height={view === "cellar" ? 220 : undefined}
        />
        )}
      </OnDesk>
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-gallery.tsx)

```tsx
// The kit's gallery with real depth (.gz-gallery in components.css, its Liquid Glass half in glass.css, drawn
// in 2D by src/components/ui/gallery.tsx on the shared pieces of game-core.tsx): the shared game board — the
// one rule names it with the bag and the character sheet, and whose words inventory-state keeps once — with the
// head (the title and the found/total progress of .gz-gallery__progress on .gz-statbar's track and fill,
// filled in --gz-reward on the rule's own slow bounce) and the tools row the gallery shows with the bag's —
// SpatialInventoryTools, the tabs in their tray and the search — over the grid. The grid is a list (PLAYBOOK
// section 4): rows of cards in a SpatialList in a SpatialScroller on the board, from the first row, whatever
// the length, the columns as many cards of at least --card as the width fills, each at its 1fr share, the rows
// as tall as the tallest card of the row. A card is the 2D .gz-gallery__card: the rarity wash fading into the
// surface (the sunken face on a locked one), the light along its top edge, the 4px drop of outline it stands
// on, rising 3px under the pointer on the rule's own fast bounce and sinking 2px while held, the art at --art
// of the card, the name on its 1.25 line, the caption, the reward badge in its corner — locked ones the rule's
// silhouette at brightness(0). Opening an entry shows the viewer: the dialog's own board with the stage's halo
// round the art (popping on the rule's gz-pop), the name, the rarity chip with the caption, the description,
// and the nav of prev, count and next that steps over what opens. Every number and colour is read once from
// the rule in gallery-state.ts; the filter of the tabs and the search and the viewer's step are the 2D
// arithmetic, held line for line.
import * as React from "react";
import type { RarityConfig } from "@/components/ui/game-core";
import { cssColorText, cssInsetShadows, cssOuterShadows, cssPx, withVars, type CssRead } from "../css";
import { SpatialCast } from "../cast";
import {
  GALLERY,
  GALLERY_BADGE,
  GALLERY_BOARD,
  GALLERY_CARD,
  GALLERY_CARD_GLASS,
  GALLERY_CARD_LOCKED,
  GALLERY_FILL,
  GALLERY_GLASS,
  GALLERY_PADDING,
  GALLERY_GAP,
  GALLERY_STAGE,
  GALLERY_TRACK,
  GALLERY_TRACK_GLASS,
  GALLERY_VIEWER,
  galleryCardWidth,
  galleryColumns,
  galleryFound,
  galleryOpenable,
  galleryPlain,
  galleryStep,
  galleryUnlocked,
  galleryVisible,
  layoutGalleryBoard,
  layoutGalleryCard,
  layoutGalleryHead,
  layoutGalleryTools,
  layoutGalleryViewer,
  type GalleryEntry,
  type GalleryGroup,
  type GalleryHeadLayout,
  type GalleryMeasure,
} from "../gallery-state";
import { ITEMINFO_RARITY_CHIP, rarityColour, rarityLabel } from "../item-info-state";
import { SpatialGroupContext, useOptionalSpatialContext, useSpatialControl, useSpatialGroup } from "../input";
import { colorWithAlpha, type GoozzSpatialMaterial } from "../material";
import { drawRoundedRect, measureTextBlock, paintTextBlock, type TextBlock } from "../paint";
import { paintBackground } from "../gradient";
import { paintInsetShadows } from "../shadows";
import { useSpatialFontsReady } from "../fonts";
import { SpatialImage } from "../image";
import { SpatialIcon } from "../icon";
import { SpatialPaint } from "../paint-plane";
import { SpatialList } from "../list";
import { SpatialScroller } from "../scroller";
import { centredFrame, innerFrame, SPATIAL_PLANE_GAP, SpatialSurface, SpatialSurfaceFrameContext, useSpatialFrame, type SpatialBox } from "../surface";
import { SpatialMaterialContext, useGoozzSpatialTheme } from "../theme";
import { SpatialText } from "../text";
import { useKitAnimation, useSpatialPose, useSpatialTween } from "../use-motion";
import { SpatialPoseGroup } from "../pose-group";
import { SpatialButton } from "./spatial-button";
import { SpatialDialog, useSpatialDialogFlow } from "./spatial-dialog";
import { SpatialInventoryTools } from "./spatial-inventory";

/**
 * What of the 2D GalleryEntry one entry carries, read as strings; the art is one <svg> (an app's own icon) or
 * an image URL, as the 2D GameIcon takes a node or a string.
 */
export type SpatialGalleryEntry = GalleryEntry & { icon?: React.ReactNode };

export type SpatialGalleryProps = {
  /** Stable id for SpatialA11yMirror: automatic when omitted. The pieces take `${id}-…`. */
  id?: string;
  /** The collection, in the order the grid and the viewer step through it. */
  entries: SpatialGalleryEntry[];
  /** Groups for the filter tabs; an "All" tab stands before them, as the 2D groups are. */
  groups?: GalleryGroup[];
  /** The first tab's label. Default "All", the 2D allLabel is. */
  allLabel?: string;
  /** Show a search box (true) or set its placeholder. It looks in the found entries' plain names. */
  search?: boolean | string;
  /** Show the "found / total" progress bar. Default true, as the 2D showProgress is. */
  showProgress?: boolean;
  /** The word before the count. Default "Found", the 2D progressLabel is. */
  progressLabel?: string;
  /** The least width a column gives a card, in design px (--card). Default 132, the 2D cardSize is. */
  cardSize?: number;
  /** A fixed card height in design px (--card-h); by default every row stands as tall as its tallest card. */
  cardHeight?: number;
  /** The art as a share of the card's inner width, 0–1. Default 0.74, the 2D artScale is. */
  artScale?: number;
  /** The name shown for locked entries. Default "???", the 2D lockedName is. */
  lockedName?: string;
  /** Let the silhouettes open too. Default false, as the 2D openLocked is. */
  openLocked?: boolean;
  /** What each rarity is called and what colour it is; the five defaults of game-core when not given. */
  rarities?: Record<string, RarityConfig>;
  /** The entry the viewer shows (controlled); null closes it. */
  openId?: string | null;
  defaultOpenId?: string | null;
  /** Told when the viewer opens or closes, with the entry it stands on, as the 2D onOpenChange is. */
  onOpenChange?: (id: string | null, entry: SpatialGalleryEntry | null) => void;
  /** The muted line when nothing stands in the grid. Default "Nothing here yet", the 2D emptyText is. */
  emptyText?: string;
  /** The board's title, in the head with the progress beside it (.gz-gallery__head). */
  title?: string;
  /** The accessible name of the board. Default the title, or "Gallery", as the 2D label is. */
  label?: string;
  /**
   * Height of the grid's window, in design px, when the board is given one shorter than its rows: the rows
   * scroll and the scrollbar stands at its inner edge. All the rows by default, as the 2D board grows.
   */
  height?: number;
  /** Width of the board, in design px. Default: what four columns of --card fill, with room for the head. */
  width?: number;
  /**
   * How far in front of the camera the viewer's board stands, in metres (SpatialDialog's `distance`). Default:
   * the dialog's own, 1.2 m, where a board taller than the view scrolls inside, as the 2D dialog does past its
   * max-height. A viewer is a tall board (a 220px stage over its rows): give it the distance at which it is seen
   * whole, as a camera with a narrow field of view needs.
   */
  viewerDistance?: number;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
};

/** The ink a rule's word names, read whole; what cannot be read is named, never guessed. */
function inkOf(words: string, reads: CssRead, what: string): string {
  const ink = cssColorText(words, reads);
  if (!ink) throw new Error(`Goozz Spatial: "${words}" cannot be read as ${what}`);
  return ink;
}

/** The vars a piece of the entry reads its rules through: its rarity's colour, where it has one. */
function rarityVar(rarity: string | undefined, rarities?: Record<string, RarityConfig>): Record<string, string> {
  const colour = rarity ? rarityColour(rarity, rarities) : undefined;
  return colour ? { "--rarity": colour } : {};
}

/** The colour of a border word: what follows the rule's "solid", where the word is a whole border shorthand. */
function borderInk(word: string): string {
  return word.includes(" solid ") ? word.slice(word.indexOf(" solid ") + " solid ".length) : word;
}

/** The rule's own outer shadows, resolved through `reads`, as SpatialCast takes one. */
function castOf(words: string, reads: CssRead): string {
  const shadows = cssOuterShadows(words, reads);
  if (!shadows) throw new Error(`Goozz Spatial: "${words}" cannot be read as a shadow of the gallery`);
  return shadows.map(({ x, y, blur, spread, color, alpha }) => `${x}px ${y}px ${blur}px ${spread}px ${colorWithAlpha(color, alpha)}`).join(", ");
}

/** What a card of the grid reads off its entry, as the 2D cell does: the locked one the lockedName shows. */
function cardSpecOf(entry: GalleryEntry, lockedName: string) {
  const isLocked = !galleryUnlocked(entry);
  return {
    name: isLocked ? lockedName : galleryPlain(entry),
    locked: isLocked,
    image: entry.image ?? null,
    caption: !isLocked ? entry.caption ?? null : null,
    badge: !isLocked ? entry.badge ?? null : null,
  };
}

/** The measure every piece of the gallery reads its lines with: the kit's own sizes, the card name on the
   rule's own 1.25 line, the viewer's name at the kit's own xl, the badge at its 11px. Whoever frames the
   viewer before it stands (the docs demo) measures its board with the same. */
export function galleryMeasureOf(tokens: ReturnType<typeof useGoozzSpatialTheme>["tokens"], family: string): GalleryMeasure {
  return (text: string, role: Parameters<GalleryMeasure>[1], maxWidth?: number) => {
    const style =
      role === "title"
        ? { size: tokens.font.sizeLg, lineHeight: tokens.font.lineHeight }
        : role === "display"
          ? { size: tokens.font.sizeXl, lineHeight: tokens.font.lineHeightHeading }
          : role === "name"
            ? { size: tokens.font.sizeSm, lineHeight: GALLERY.nameLine }
            : role === "small"
              ? { size: tokens.font.sizeSm, lineHeight: tokens.font.lineHeight }
              : role === "badge"
                ? { size: GALLERY.badgeSize, lineHeight: tokens.font.lineHeight }
                : role === "button"
                  ? { size: tokens.font.sizeSm, lineHeight: tokens.font.lineHeightTight }
                  : { size: tokens.font.sizeXs, lineHeight: tokens.font.lineHeight };
    return measureTextBlock(text, { size: style.size, weight: tokens.font.weightRegular, lineHeight: style.lineHeight }, family, maxWidth);
  };
}

/** One line of a face, painted where its box puts it — centred in the box, as the rule's text-align is. */
function LinePaint({
  box,
  block,
  style,
  family,
  ink,
  align = "center",
}: {
  box: SpatialBox;
  block: TextBlock;
  style: { size: number; lineHeight: number };
  family: string;
  ink: string;
  align?: "left" | "center";
}) {
  const frame = useSpatialFrame();
  const { tokens } = useGoozzSpatialTheme();
  if (!frame) return null;
  const wide = align === "center" ? box.width : block.width;
  const at = align === "center" ? (wide - block.width) / 2 : 0;
  return (
    <group position={frame.place(box)}>
      <SpatialPaint
        size={{ width: Math.max(1, wide), height: Math.max(1, block.height) }}
        paint={(ctx, k) => paintTextBlock(ctx, block, { size: style.size, weight: tokens.font.weightRegular, lineHeight: style.lineHeight }, family, ink, { x: at * k, y: 0 }, "left", k)}
      />
    </group>
  );
}

/**
 * 3D gallery, the .gz-gallery of the kit with real depth: the shared game board with its head and the
 * bag's tools over the grid of cards, a list in a window on the board from the first row, whatever the length.
 * A filter of the tabs or the search re-lays the grid; opening an entry shows the viewer in the dialog's own
 * board, stepping prev and next over what opens.
 */
function SpatialGallery({
  id,
  entries,
  groups,
  allLabel = "All",
  search,
  showProgress = true,
  progressLabel = "Found",
  cardSize = GALLERY.card,
  cardHeight,
  artScale,
  lockedName = "???",
  openLocked = false,
  rarities,
  openId: openProp,
  defaultOpenId = null,
  onOpenChange,
  emptyText = "Nothing here yet",
  title,
  label,
  height,
  width,
  viewerDistance,
  material,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
}: SpatialGalleryProps) {
  const controlId = id ?? `spatial-gallery-${React.useId()}`;
  const parentMaterial = React.useContext(SpatialMaterialContext);
  const inherited = material ?? parentMaterial;
  const { tokens, px, colors, read } = useGoozzSpatialTheme(material);
  const spatial = useOptionalSpatialContext();
  const glass = colors.isGlass;
  const name = label ?? title ?? "Gallery";
  const family = tokens.font.family;
  const fontsReady = useSpatialFontsReady(family, [tokens.font.weightRegular, tokens.font.weightStrong, tokens.font.weightThin]);
  const measure = React.useMemo(() => galleryMeasureOf(tokens, family), [tokens, family, fontsReady]);

  // The grid is the named set the mirror steps through (the 2D grid's role="list"; the mirror's own kind for a
  // stepped grid of items is a grid), under the board's own name.
  const gridId = `${controlId}-grid`;
  const grid = useSpatialGroup(gridId, name, "grid");

  // What the tools hold, and what they show, as the 2D component holds them.
  const [group, setGroup] = React.useState("__all");
  const [query, setQuery] = React.useState("");
  const visible = React.useMemo(() => galleryVisible(entries, group, query), [entries, group, query]);
  const found = React.useMemo(() => galleryFound(entries), [entries]);
  const [innerOpen, setInnerOpen] = React.useState<string | null>(defaultOpenId);
  const setOpen = (next: string | null) => {
    if (openProp === undefined) setInnerOpen(next);
    onOpenChange?.(next, next ? entries.find((entry) => entry.id === next) ?? null : null);
  };
  const openId = openProp !== undefined ? openProp : innerOpen;
  const openIdx = visible.findIndex((entry) => entry.id === openId);
  const current = openIdx >= 0 ? visible[openIdx] : entries.find((entry) => entry.id === openId) ?? null;
  const locked = current ? !galleryUnlocked(current) : false;
  /** The 2D step: the next entry over that opens, skipping the locked where openLocked is false. */
  const step = (direction: number) => {
    if (openIdx < 0) return;
    const at = galleryStep(openIdx, direction, (index) => galleryOpenable(visible[index], openLocked), visible.length);
    if (at >= 0) setOpen(visible[at].id);
  };

  // The lengths of the rule, read through the theme: what cannot be read is an error that names it, never a guess.
  const padding = cssPx(GALLERY_PADDING, read);
  const gap = cssPx(GALLERY_GAP, read);
  if (padding === null || gap === null) throw new Error(`Goozz Spatial: the padding or the gap of the gallery cannot be read as a length`);

  // The board: the head and the tools laid out already, the cards at their 1fr of the row, the rows as tall as
  // the tallest card of the row (or --card-h, where the app gives one).
  const boardWidth = width ?? 4 * cardSize + 3 * GALLERY.gridGap + 2 * padding + 240;
  const inner = Math.max(0, boardWidth - 2 * padding);
  const head = React.useMemo(
    () => (title != null || showProgress ? layoutGalleryHead(inner, { title: title ?? null, progress: showProgress ? { found, total: entries.length } : null, progressLabel }, measure) : null),
    [title, showProgress, found, entries.length, inner, progressLabel, measure],
  );
  const tools = React.useMemo(() => {
    if (!groups?.length && search == null) return null;
    return layoutGalleryTools(inner, {
      tabs: [{ id: "__all", label: allLabel, icon: false }, ...(groups ?? []).map((one) => ({ id: one.id, label: one.label, icon: false }))],
      search: search != null ? (typeof search === "string" ? search : "Search…") : null,
      sorts: [],
    }, measure);
  }, [groups, search, allLabel, inner, measure]);
  const columns = galleryColumns(inner, cardSize, GALLERY.gridGap);
  const cardWidth = galleryCardWidth(inner, columns, GALLERY.gridGap);
  const cardMetrics = React.useMemo(
    () => ({ padTop: tokens.space["3"], padX: tokens.space["2"], padBottom: tokens.space["2"], gap: GALLERY.cellGap, artFill: artScale ?? GALLERY.artFill, nameLine: GALLERY.nameLine }),
    [tokens, artScale],
  );
  const cardLayouts = React.useMemo(
    () => visible.map((entry) => layoutGalleryCard(cardWidth, cardSpecOf(entry, lockedName), cardMetrics, measure)),
    [visible, cardWidth, cardMetrics, lockedName, measure],
  );
  const rowHeights = React.useMemo(() => {
    const rows = Math.ceil(visible.length / columns);
    return Array.from({ length: rows }, (_, row) => {
      if (cardHeight != null) return cardHeight;
      const ofRow = cardLayouts.slice(row * columns, row * columns + columns);
      return Math.max(0, ...ofRow.map((one) => one.height));
    });
  }, [cardLayouts, cardHeight, columns, visible.length]);
  const board = React.useMemo(
    () => layoutGalleryBoard(boardWidth, { padding, gap, gridGap: GALLERY.gridGap, card: cardSize }, { head, tools, rowHeights, cardHeight: cardHeight ?? null, emptyText: visible.length === 0 ? emptyText : null }, height ?? null, measure),
    [boardWidth, padding, gap, cardSize, head, tools, rowHeights, cardHeight, visible.length, emptyText, height, measure],
  );
  const size: [number, number] = [px(boardWidth), px(board.height)];

  // The board's own paint in plastic: the shared rule's surface fading from top to bottom, and the light along
  // its top edge. The drop is the wall the raised block stands on; under glass the surface paints the glass
  // board the rule makes of it.
  const paintBoard = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      if (glass) return;
      const line = tokens.border.thick * k;
      const face = { x: line, y: line, w: boardWidth * k - 2 * line, h: board.height * k - 2 * line };
      paintBackground(ctx, GALLERY_BOARD.background, read, face, k);
      const light = cssInsetShadows(GALLERY_BOARD.boxShadow, read);
      if (!light) throw new Error(`Goozz Spatial: "${GALLERY_BOARD.boxShadow}" cannot be read as the light of the gallery board`);
      paintInsetShadows(ctx, light, face, k, (tokens.radius.lg - tokens.border.thick) * k);
    },
    [glass, read, boardWidth, board.height, tokens.radius.lg, tokens.border.thick],
  );

  // The found/total bar is the meter it is, on the mirror under the 2D aria-label's words.
  const meterLabel = `${found} of ${entries.length} found`;
  React.useEffect(() => {
    const register = spatial?.registerMirror;
    const unregister = spatial?.unregisterMirror;
    if (!showProgress || !register || !unregister) return;
    const meterId = `${controlId}-progress`;
    register({ id: meterId, kind: "progress", label: meterLabel, value: found, min: 0, max: Math.max(1, entries.length) });
    return () => unregister(meterId);
  }, [spatial, showProgress, controlId, meterLabel, found, entries.length]);

  // The rows of the grid over the entries a filter leaves, as a list in a window on the board.
  const rows = React.useMemo(() => Array.from({ length: board.rows }, (_, row) => row), [board.rows]);
  const lastRow = board.rows - 1;
  const fraction = entries.length > 0 ? found / entries.length : 0;

  return (
    <SpatialMaterialContext.Provider value={inherited}>
      <group position={position} rotation={rotation} scale={scale} name={controlId} userData={{ spatialLabel: name }}>
        {glass && <SpatialCast size={size} radius={tokens.radius.lg} shadow={GALLERY_GLASS.boxShadow} />}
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
          {board.empty ? (
            // .gz-inventory__empty: the rule's own line where the grid would stand.
            <SpatialText variant="small" tone="muted" align="center" box={board.empty}>
              {emptyText}
            </SpatialText>
          ) : (
            <SpatialScroller box={board.window} material={material}>
            {/* The grid stands round its cards on the mirror: the tools are not of it. */}
            <SpatialGroupContext.Provider value={grid}>
                <SpatialList items={rows} itemSize={(row) => (row === lastRow ? rowHeights[row] : rowHeights[row] + GALLERY.gridGap)} keyOf={(row) => row}>
                  {(row, _index, rowBox) => (
                    <>
                      {Array.from({ length: Math.min(columns, visible.length - row * columns) }, (_, column) => {
                        const place = row * columns + column;
                        const entry = visible[place];
                        if (!entry) return null;
                        const box: SpatialBox = { x: rowBox.x + column * (cardWidth + GALLERY.gridGap), y: rowBox.y, width: cardWidth, height: rowHeights[row] };
                        return (
                          <GalleryCard
                            key={entry.id}
                            id={`${controlId}-card-${entry.id}`}
                            entry={entry}
                            lockedName={lockedName}
                            openLocked={openLocked}
                            box={box}
                            layout={cardLayouts[place]}
                            reads={withVars(read, rarityVar(entry.rarity, rarities))}
                            glass={glass}
                            tokens={tokens}
                            measure={measure}
                            onOpen={galleryOpenable(entry, openLocked) ? () => setOpen(entry.id) : undefined}
                            material={material}
                          />
                        );
                      })}
                    </>
                  )}
                </SpatialList>
            </SpatialGroupContext.Provider>
            </SpatialScroller>
          )}
          {/* The head: the title and the found/total progress of .gz-gallery__progress. */}
          {board.head && head && (head.title || head.track) && (
            <GalleryHeadRow box={board.head} head={head} title={title} fraction={fraction} tokens={tokens} measure={measure} material={material} />
          )}
          {/* The tools: the bag's own row — the tabs in their tray and the search. */}
          {board.tools && tools && (
            <group name={`${controlId}-tools`}>
              <ToolsRow box={board.tools} width={inner} groups={groups} allLabel={allLabel} search={search} group={group} onGroup={setGroup} query={query} onQuery={setQuery} material={material} />
            </group>
          )}
        </SpatialSurface>
        {/* The viewer: the dialog's own board, over the scene while it stands. */}
        <GalleryViewer
          id={controlId}
          distance={viewerDistance}
          entry={current}
          locked={locked}
          lockedName={lockedName}
          rarities={rarities}
          count={openIdx >= 0 ? `${openIdx + 1} / ${visible.length}` : null}
          canStep={openIdx >= 0}
          onStep={step}
          onClose={() => setOpen(null)}
          open={current != null}
          material={material}
        />
      </group>
    </SpatialMaterialContext.Provider>
  );
}

/**
 * One card of the grid: the 2D .gz-gallery__card — a button on the mirror — the rarity wash over the surface,
 * the light along its top edge, the drop it stands on, its art, its name, its caption and its badge.
 */
function GalleryCard({
  id,
  entry,
  lockedName,
  openLocked,
  box,
  layout,
  reads,
  glass,
  tokens,
  measure,
  onOpen,
  material,
}: {
  id: string;
  entry: SpatialGalleryEntry;
  lockedName: string;
  openLocked: boolean;
  box: SpatialBox;
  layout: ReturnType<typeof layoutGalleryCard>;
  reads: CssRead;
  glass: boolean;
  tokens: ReturnType<typeof useGoozzSpatialTheme>["tokens"];
  measure: GalleryMeasure;
  onOpen?: () => void;
  material?: GoozzSpatialMaterial;
}) {
  const frame = useSpatialFrame();
  const { px, colors } = useGoozzSpatialTheme(material);
  const isLocked = !galleryUnlocked(entry);
  // The 2D aria-label, word for word: "Not found yet, locked" where it cannot open, the plain name where it can.
  const label = isLocked ? `Not found yet${openLocked ? "" : ", locked"}` : galleryPlain(entry);
  const { state, pointerHandlers } = useSpatialControl({ id, label, role: "button", disabled: onOpen == null, onPress: onOpen ?? undefined });
  const radius = tokens.radius.lg;
  const look = {
    background: isLocked ? GALLERY_CARD_LOCKED.background : glass ? GALLERY_CARD_GLASS.background : GALLERY_CARD.background,
    border: isLocked || !glass ? borderInk(GALLERY_CARD.border) : GALLERY_CARD_GLASS.border,
    boxShadow: isLocked ? GALLERY_CARD_LOCKED.boxShadow : glass ? GALLERY_CARD_GLASS.boxShadow : GALLERY_CARD.boxShadow,
  };
  const cast = glass && !isLocked ? castOf(GALLERY_CARD_GLASS.boxShadow, reads) : null;
  const paint = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      const wide = box.width * k;
      const tall = box.height * k;
      ctx.save();
      drawRoundedRect(ctx, 0, 0, wide, tall, radius * k);
      ctx.clip();
      paintBackground(ctx, look.background, reads, { x: 0, y: 0, w: wide, h: tall }, k);
      ctx.restore();
      // The light along the top edge, or the locked card's well — the rule's own box-shadows, laid on the padding
      // box from its edge and clipped there, as a browser lays an inset one (the card's border is --gz-border-thick).
      const line = tokens.border.thick * k;
      const insets = cssInsetShadows(look.boxShadow, reads);
      if (!insets) throw new Error(`Goozz Spatial: "${look.boxShadow}" cannot be read as the light of a gallery card`);
      paintInsetShadows(ctx, insets, { x: line, y: line, w: wide - 2 * line, h: tall - 2 * line }, k, (radius - tokens.border.thick) * k);
      // The rarity-tinted edge (--gz-border-thick), the same word under glass where the rule says nothing new.
      ctx.lineWidth = line;
      ctx.strokeStyle = inkOf(look.border, reads, "the border of a gallery card");
      drawRoundedRect(ctx, line / 2, line / 2, wide - line, tall - line, (radius - tokens.border.thick / 2) * k);
      ctx.stroke();
    },
    [box.width, box.height, look, reads, radius, tokens.border.thick],
  );
  if (!frame) return null;
  return (
    <group position={frame.place(box)} name={id}>
      {cast && <SpatialCast size={[box.width * px(1), box.height * px(1)]} radius={radius} shadow={cast} position={[0, 0, -SPATIAL_PLANE_GAP / 2]} />}
      <SpatialSurface
        size={[box.width * px(1), box.height * px(1)]}
        finish="none"
        relief={glass || isLocked ? "flat" : "raised"}
        depth={glass || isLocked ? undefined : state.phase === "pressed" ? GALLERY.pressSink : GALLERY.drop}
        wall={colors.outline}
        band={0}
        border={0}
        radius={radius}
        animate={false}
        handlers={pointerHandlers}
        focus={state.focused}
        name={id}
        userData={{ spatialLabel: label }}
        paint={paint}
      >
        {/* The art at --art of the card: an image, or the app's own icon — a locked one the rule's
           brightness(0) and its 28% of itself, in the one filter the canvas takes (an icon has no filter of
           its own, and shows undimmed; nothing is invented). */}
        {/* Placed in the card's own face (the frame of what it holds), not by the frame that placed the card. */}
        <group position={[(layout.art.x + layout.art.width / 2 - box.width / 2) * px(1), (box.height / 2 - layout.art.y - layout.art.height / 2) * px(1), 0]}>
          {entry.image != null ? (
            <SpatialImage src={entry.image} fit="contain" size={{ width: layout.art.width, height: layout.art.height }} filter={isLocked ? `${GALLERY.lockedArtFilter} opacity(${GALLERY.lockedArtAlpha})` : undefined} />
          ) : (
            entry.icon != null && <SpatialIcon icon={entry.icon} size={Math.min(layout.art.width, layout.art.height)} />
          )}
        </group>
        {/* The name on its 1.25 line, the caption under it, centred as the rule's text-align is. */}
        <LinePaint
          box={layout.name}
          block={measure(isLocked ? lockedName : galleryPlain(entry), "name", layout.name.width)}
          style={{ size: tokens.font.sizeSm, lineHeight: GALLERY.nameLine }}
          family={tokens.font.family}
          ink={inkOf("var(--gz-text)", reads, "the ink of a gallery card")}
        />
        {layout.caption && entry.caption != null && !isLocked && (
          <LinePaint
            box={layout.caption}
            block={measure(entry.caption, "meta", layout.caption.width)}
            style={{ size: tokens.font.sizeXs, lineHeight: tokens.font.lineHeight }}
            family={tokens.font.family}
            ink={inkOf("var(--gz-text-muted)", reads, "the caption's ink")}
          />
        )}
        {layout.badge && entry.badge != null && !isLocked && <BadgePaint box={layout.badge} badge={entry.badge} reads={reads} tokens={tokens} measure={measure} />}
      </SpatialSurface>
    </group>
  );
}

/** .gz-gallery__badge: the reward chip in the card's corner, its mark at the rule's own 11px. */
function BadgePaint({
  box,
  badge,
  reads,
  tokens,
  measure,
}: {
  box: SpatialBox;
  badge: string;
  reads: CssRead;
  tokens: ReturnType<typeof useGoozzSpatialTheme>["tokens"];
  measure: GalleryMeasure;
}) {
  const frame = useSpatialFrame();
  if (!frame) return null;
  const block = measure(badge, "badge");
  return (
    <group position={frame.place(box)}>
      <SpatialPaint
        size={{ width: box.width, height: box.height }}
        radius={box.height / 2}
        paint={(ctx, k) => {
          drawRoundedRect(ctx, 0, 0, box.width * k, box.height * k, (box.height / 2) * k);
          ctx.fillStyle = inkOf(GALLERY_BADGE.background, reads, "the badge's face");
          ctx.fill();
          const line = tokens.border.thin * k;
          ctx.lineWidth = line;
          ctx.strokeStyle = inkOf(borderInk(GALLERY_BADGE.border), reads, "the badge's border");
          drawRoundedRect(ctx, line / 2, line / 2, box.width * k - line, box.height * k - line, (box.height * k - line) / 2);
          ctx.stroke();
          paintTextBlock(ctx, block, { size: GALLERY.badgeSize, weight: tokens.font.weightRegular, lineHeight: tokens.font.lineHeight }, tokens.font.family, inkOf(GALLERY_BADGE.color, reads, "the badge's ink"), { x: ((box.width - block.width) / 2) * k, y: ((box.height - block.height) / 2) * k }, "left", k);
        }}
      />
    </group>
  );
}

/** The head of the board: the title at its own size, the found/total progress at the row's right. */
function GalleryHeadRow({
  box,
  head,
  title,
  fraction,
  tokens,
  measure,
  material,
}: {
  box: SpatialBox;
  head: GalleryHeadLayout;
  title?: string;
  fraction: number;
  tokens: ReturnType<typeof useGoozzSpatialTheme>["tokens"];
  measure: GalleryMeasure;
  material?: GoozzSpatialMaterial;
}) {
  const frame = useSpatialFrame();
  const { read } = useGoozzSpatialTheme(material);
  if (!frame) return null;
  // The title and the progress are laid out from the head's own top-left corner: the frame of the head places
  // them, once (PLAYBOOK section 3) — a group at the head's box round them set each twice as far up the board.
  return (
    <SpatialSurfaceFrameContext.Provider value={innerFrame(frame, box)}>
      <group name="gallery-head">
        {head.title && title != null && (
          <LinePaint
            box={head.title}
            block={measure(title, "title")}
            style={{ size: tokens.font.sizeLg, lineHeight: tokens.font.lineHeight }}
            family={tokens.font.family}
            ink={inkOf("var(--gz-text)", read, "the title's ink")}
            align="left"
          />
        )}
        {head.progress && head.progressLabel && head.progressText && (
          <group name="gallery-progress">
            <LinePaint
              box={head.progressLabel}
              block={measure(head.progressText, "small")}
              style={{ size: tokens.font.sizeSm, lineHeight: tokens.font.lineHeight }}
              family={tokens.font.family}
              ink={inkOf("var(--gz-text-muted)", read, "the progress label's ink")}
              align="left"
            />
            {head.track && <ProgressTrack box={head.track} fraction={fraction} tokens={tokens} material={material} />}
          </group>
        )}
      </group>
    </SpatialSurfaceFrameContext.Provider>
  );
}

/** .gz-gallery__progress's track and fill: the well, the thin border, and the reward filling to found/total on
   the rule's own slow bounce. */
function ProgressTrack({
  box,
  fraction,
  tokens,
  material,
}: {
  box: SpatialBox;
  fraction: number;
  tokens: ReturnType<typeof useGoozzSpatialTheme>["tokens"];
  material?: GoozzSpatialMaterial;
}) {
  const { colors, read } = useGoozzSpatialTheme(material);
  const glass = colors.isGlass;
  const fill = useSpatialTween(fraction, tokens.motion.slow, tokens.motion.easeBounce);
  const frame = useSpatialFrame();
  const look = glass ? GALLERY_TRACK_GLASS : GALLERY_TRACK;
  const paint = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      const wide = box.width * k;
      const tall = box.height * k;
      ctx.save();
      drawRoundedRect(ctx, 0, 0, wide, tall, tall / 2);
      ctx.clip();
      paintBackground(ctx, look.background, read, { x: 0, y: 0, w: wide, h: tall }, k);
      // The fill: the gloss over the bar's colour, to the share the tween holds.
      paintBackground(ctx, GALLERY_FILL.background, withVars(read, { "--fill": GALLERY_FILL.fill }), { x: 0, y: 0, w: Math.max(0, wide * fill.current), h: tall }, k);
      ctx.restore();
      const line = tokens.border.thin * k;
      ctx.lineWidth = line;
      ctx.strokeStyle = inkOf(glass ? GALLERY_TRACK_GLASS.borderColor : borderInk(GALLERY_TRACK.border), read, "the track's border");
      drawRoundedRect(ctx, line / 2, line / 2, wide - line, tall - line, (tall - line) / 2);
      ctx.stroke();
      const insets = cssInsetShadows(look.boxShadow, read);
      if (insets) paintInsetShadows(ctx, insets, { x: line, y: line, w: wide - 2 * line, h: tall - 2 * line }, k, (tall - 2 * line) / 2);
    },
    [box.width, box.height, glass, read, fill, tokens.border.thin, look],
  );
  if (!frame) return null;
  return (
    <group position={frame.place(box)} name="gallery-progress-track">
      <SpatialPaint size={{ width: box.width, height: box.height }} radius={box.height / 2} paint={paint} z={SPATIAL_PLANE_GAP * 2} />
    </group>
  );
}

/** The tools row: the bag's own piece, placed where the board's layout says. */
function ToolsRow({
  box,
  width,
  groups,
  allLabel,
  search,
  group,
  onGroup,
  query,
  onQuery,
  material,
}: {
  box: SpatialBox;
  width: number;
  groups?: GalleryGroup[];
  allLabel: string;
  search?: boolean | string;
  group: string;
  onGroup: (id: string) => void;
  query: string;
  onQuery: (value: string) => void;
  material?: GoozzSpatialMaterial;
}) {
  const frame = useSpatialFrame();
  if (!frame) return null;
  // The tools are laid out from their row's own top-left corner and placed by the frame they stand in: the
  // frame of the row (the bag's own row is placed the same way), never a group at the row's box as well.
  return (
    <SpatialSurfaceFrameContext.Provider value={innerFrame(frame, box)}>
      <SpatialInventoryTools
        width={width}
        categories={groups}
        allLabel={allLabel}
        search={search}
        category={group}
        onCategoryChange={onGroup}
        query={query}
        onQueryChange={onQuery}
        material={material}
      />
    </SpatialSurfaceFrameContext.Provider>
  );
}

/** The viewer's own width: .gz-gallery__viewer's max-width, inside the dialog the rule gives it. */
const VIEWER_WIDTH = GALLERY.viewerWidth;

/**
 * The viewer: the dialog package's own SpatialDialog — the board that says the name (the kit's own heading,
 * the vname size), that Escape, a press outside and the close control close, and that the scene dims behind —
 * with the stage's halo round the art, the rarity chip with the caption, the description, and the nav of prev,
 * count and next on it. The board is opened from the grid's cards, not from a trigger of its own: the dialog's
 * trigger stands empty, and the app drives `open`.
 */
function GalleryViewer({
  id,
  distance,
  entry,
  locked,
  lockedName,
  rarities,
  count,
  canStep,
  onStep,
  onClose,
  open,
  material,
}: {
  id: string;
  /** How far in front of the camera the board stands, in metres; the dialog's own when left out. */
  distance?: number;
  entry: SpatialGalleryEntry | null;
  locked: boolean;
  lockedName: string;
  rarities?: Record<string, RarityConfig>;
  count: string | null;
  canStep: boolean;
  onStep: (direction: number) => void;
  onClose: () => void;
  open: boolean;
  material?: GoozzSpatialMaterial;
}) {
  // The 2D viewer's words: the locked one "Not found yet. Keep exploring!" under the lockedName.
  const name = entry ? (locked ? lockedName : galleryPlain(entry)) : "";
  const description = entry ? (locked ? "Not found yet. Keep exploring!" : entry.description ?? "") : "";
  return (
    <SpatialDialog
      trigger={<group name={`${id}-viewer-trigger`} />}
      title={name}
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
      width={VIEWER_WIDTH}
      distance={distance}
      material={material}
    >
      {entry && (
        <ViewerBody
          id={id}
          entry={entry}
          locked={locked}
          rarities={rarities}
          count={count}
          canStep={canStep}
          onStep={onStep}
          description={description}
          open={open}
          material={material}
        />
      )}
    </SpatialDialog>
  );
}

/** .gz-rarity, the chip of the viewer's meta line: the rarity washed over the surface, in a thin border of it,
   its label in the kit's own ink — the same chip the item card shows. */
function RarityChip({
  box,
  label,
  reads,
  tokens,
  measure,
  ink,
}: {
  box: SpatialBox;
  label: string;
  reads: CssRead;
  tokens: ReturnType<typeof useGoozzSpatialTheme>["tokens"];
  measure: GalleryMeasure;
  ink: string;
}) {
  const frame = useSpatialFrame();
  if (!frame) return null;
  const block = measure(label, "meta");
  return (
    <group position={frame.place(box)}>
      <SpatialPaint
        size={{ width: box.width, height: box.height }}
        radius={box.height / 2}
        paint={(ctx, k) => {
          const wide = box.width * k;
          const tall = box.height * k;
          drawRoundedRect(ctx, 0, 0, wide, tall, tall / 2);
          ctx.fillStyle = inkOf(ITEMINFO_RARITY_CHIP.background, reads, "the rarity chip's face");
          ctx.fill();
          const line = tokens.border.thin * k;
          ctx.lineWidth = line;
          ctx.strokeStyle = inkOf(ITEMINFO_RARITY_CHIP.border, reads, "the rarity chip's border");
          drawRoundedRect(ctx, line / 2, line / 2, wide - line, tall - line, (tall - line) / 2);
          ctx.stroke();
          paintTextBlock(ctx, block, { size: tokens.font.sizeXs, weight: tokens.font.weightRegular, lineHeight: tokens.font.lineHeight }, tokens.font.family, ink, { x: ((box.width - block.width) / 2) * k, y: ((box.height - block.height) / 2) * k }, "left", k);
        }}
      />
    </group>
  );
}

/** What stands on the viewer's board, under the board's own title: the rows begin where the board tells them
   to (useSpatialDialogFlow), a dialog gap under the name. */
function ViewerBody({
  id,
  entry,
  locked,
  rarities,
  count,
  canStep,
  onStep,
  description,
  open,
  material,
}: {
  id: string;
  entry: SpatialGalleryEntry;
  locked: boolean;
  rarities?: Record<string, RarityConfig>;
  count: string | null;
  canStep: boolean;
  onStep: (direction: number) => void;
  description: string;
  open: boolean;
  material?: GoozzSpatialMaterial;
}) {
  const frame = useSpatialFrame();
  // Where the board's own rows begin, and how wide the room is: the dialog board's answer.
  const flow = useSpatialDialogFlow();
  const { tokens, colors, read } = useGoozzSpatialTheme(material);
  const glass = colors.isGlass;
  const fontsReady = useSpatialFontsReady(tokens.font.family, [tokens.font.weightRegular, tokens.font.weightStrong, tokens.font.weightThin]);
  const measure = React.useMemo(() => galleryMeasureOf(tokens, tokens.font.family), [tokens, fontsReady]);
  const layout = React.useMemo(
    () =>
      flow
        ? layoutGalleryViewer(
            flow.width,
            {
              locked,
              rarityLabel: !locked && entry.rarity ? rarityLabel(entry.rarity, rarities) ?? null : null,
              caption: !locked && (entry.rarity || entry.caption != null) ? entry.caption ?? null : null,
              description: description || null,
              count,
            },
            // A capsule under Liquid Glass has no border: the nav's buttons are that much narrower.
            { ...GALLERY_VIEWER, buttonBorder: glass ? 0 : GALLERY_VIEWER.buttonBorder },
            measure,
          )
        : null,
    [flow, locked, entry, rarities, description, count, measure, glass],
  );
  // The stage's art pops on the rule's own animation, when the viewer shows it and again when another entry
  // takes its place, as the 2D animation on .gz-gallery__stage > * runs each time the viewer opens.
  const pop = useKitAnimation(GALLERY_STAGE.animation);
  const pose = useSpatialPose(pop, entry.id, open, layout ? { width: layout.stageArt.width, height: layout.stageArt.height } : undefined);
  const stageReads = withVars(read, rarityVar(entry.rarity, rarities));
  const ink = inkOf("var(--gz-text)", stageReads, "the ink of the viewer");
  const muted = inkOf("var(--gz-text-muted)", stageReads, "the muted ink of the viewer");
  const rarityLabelText = !locked && entry.rarity ? rarityLabel(entry.rarity, rarities) ?? null : null;
  if (!frame || !flow || !layout) return null;
  // Where a row stands: under the board's own title, at the place its layout says.
  const place = (box: SpatialBox): SpatialBox => ({ x: box.x, y: flow.at + box.y, width: box.width, height: box.height });
  // The art is carried by the stage's group, which stands at the stage's centre: a frame of the stage's own size,
  // centred on it, places what pops in, once. (An icon places itself by the frame it stands in, at the centre of
  // the face; by the board's frame inside the stage's group it stood a face away, off the board.)
  const stage = place(layout.stage);
  const inStage = centredFrame(layout.stage.width, layout.stage.height, frame.px);
  const art: SpatialBox = { x: layout.stageArt.x - layout.stage.x, y: layout.stageArt.y - layout.stage.y, width: layout.stageArt.width, height: layout.stageArt.height };
  return (
    <group name={`${id}-viewer`}>
      {/* .gz-gallery__stage: the rarity's halo, and the art at 78% of it, popping in. */}
      <group position={frame.place(stage)}>
        <SpatialPaint
          size={{ width: layout.stage.width, height: layout.stage.height }}
          radius={tokens.radius.xl}
          paint={(ctx, k) => paintBackground(ctx, GALLERY_STAGE.background, stageReads, { x: 0, y: 0, w: layout.stage.width * k, h: layout.stage.height * k }, k)}
        />
        <SpatialPoseGroup pose={pose}>
          <SpatialSurfaceFrameContext.Provider value={inStage}>
            {entry.image != null ? (
              <group position={inStage.place(art)}>
                <SpatialImage src={entry.image} fit="contain" size={{ width: art.width, height: art.height }} filter={locked ? `${GALLERY.lockedStageFilter} opacity(${GALLERY.lockedStageAlpha})` : undefined} />
              </group>
            ) : (
              entry.icon != null && <SpatialIcon icon={entry.icon} size={Math.min(art.width, art.height)} at={{ x: art.x + art.width / 2, y: art.y + art.height / 2 }} />
            )}
          </SpatialSurfaceFrameContext.Provider>
        </SpatialPoseGroup>
      </group>
      {/* .gz-gallery__vmeta: the rarity chip of the kit, the caption after it. */}
      {layout.rarity && rarityLabelText && (
        <RarityChip box={place(layout.rarity)} label={rarityLabelText} reads={stageReads} tokens={tokens} measure={measure} ink={ink} />
      )}
      {layout.meta && entry.caption != null && !locked && (
        <LinePaint
          box={place(layout.meta)}
          block={measure(entry.caption, "small")}
          style={{ size: tokens.font.sizeSm, lineHeight: tokens.font.lineHeight }}
          family={tokens.font.family}
          ink={muted}
        />
      )}
      {layout.description && description && (
        <LinePaint
          box={place(layout.description)}
          block={measure(description, "small", layout.description.width)}
          style={{ size: tokens.font.sizeSm, lineHeight: tokens.font.lineHeight }}
          family={tokens.font.family}
          ink={muted}
        />
      )}
      {/* .gz-gallery__vnav: prev, the count, next — the kit's own small outline buttons. The board wears the
         kit's close control of its own (SpatialDialog's showCloseButton). */}
      <SpatialButton id={`${id}-prev`} label="‹ Prev" variant="outline" size="sm" disabled={!canStep} onPress={() => onStep(-1)} box={place(layout.prev)} material={material} />
      {layout.count && count && (
        <LinePaint
          box={place(layout.count)}
          block={measure(count, "small")}
          style={{ size: tokens.font.sizeSm, lineHeight: tokens.font.lineHeight }}
          family={tokens.font.family}
          ink={muted}
        />
      )}
      <SpatialButton id={`${id}-next`} label="Next ›" variant="outline" size="sm" disabled={!canStep} onPress={() => onStep(1)} box={place(layout.next)} material={material} />
    </group>
  );
}

export { SpatialGallery };
```

npm: `import { SpatialGallery, galleryMeasureOf } from "@0xtrou/goozz-ui/spatial"` (after `npm install @0xtrou/goozz-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).

Types: `import type { SpatialGalleryEntry } from "@0xtrou/goozz-ui/spatial"`
