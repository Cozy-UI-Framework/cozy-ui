# Spatial Game Map

3D game map, the `.gz-map` of the kit as a block you orbit: water inside its 3px outline on its outline band, with the regions in their dashed colour, the clouds of what is not discovered yet and the names; and on it the pins of the places, the bubbles close pins gather into, the player with its `gz-map-ping` ring, and the flag of a waypoint. Press a pin with the pointer, a touch or a controller ray. Drag the water to pan the map and wheel over it to zoom, as the 2D map does; the search, the filter chips, the zoom controls and the place sheet are on the board.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/spatial-game-map/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/spatial-game-map`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialGameMap } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas shadows camera={{ position: [0.15, 0.9, 1.7], fov: 38 }}>
    <SpatialGameMap
      mapWidth={1200}
      mapHeight={800}
      regions={[
        { id: "village", name: "Village", points: [[360, 190], [800, 190], [820, 520], [360, 440]], color: "#E9A23B" },
        { id: "grove", name: "Bamboo grove", points: [[20, 140], [230, 140], [230, 280], [20, 280]], discovered: false },
      ]}
      paths={[{ id: "route", dashed: true, points: [[470, 290], [500, 320], [560, 340]] }]}
      markers={[{ id: "market", x: 746, y: 466, label: "Market", kind: "shop", alert: true }]}
      kinds={{ shop: { label: "Shops", color: "#7FC4E0" } }}
      player={{ x: 520, y: 300, heading: 120 }}
      waypoint={[560, 360]}
      rotation={[-0.4, 0, 0]}
    />
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| mapWidth / mapHeight | `number` | `required` | Map size in the game's own units (x 0..mapWidth, y 0..mapHeight), as MapData carries them. The face holds the whole map at whatever design px its width shares out: one map unit is the zoom the 2D world's --z stands for. |
| background | `string` | – | The art of .gz-map__bg, as an image URL, fitted to the board the way the 2D <img> is (object-fit: cover). The 2D component's React-node art is a DOM node, which no WebGL face can draw. |
| regions | `MapRegion[]` | – | The regions of the map, the 2D component's own type: points in map units, a colour of their own (--rc) or the primary, and discovered: false for one still under clouds, named with lockedName in the pill of clouds. A pin standing in a fogged one shows nothing. |
| paths | `MapPath[]` | – | The routes across the board (MapPath of the 2D component): points, a colour of their own (--pc) or the reward, 4px wide or their own width, and dashed for one the rule marches (gz-map-march). |
| markers | `MapMarker[]` | – | The pins of the places (MapMarker of the 2D component). One hidden, or standing under clouds, shows nothing. Press one and it scales 1.35, lifts 6px and wears its 3px ring of --gz-reward; press it again and onMarkerSelect hears null, as the 2D component does. |
| kinds | `Record<string, MapKind>` | – | The kinds of the pins: the colour (--kc) and the icon of each. A bubble of pins that are not all of one kind takes --gz-surface-top instead of --kc, as the 2D component does. |
| player | `MapPlayer \| null` | – | The player, as MapData carries it: the arrow of the 2D component, or the icon it brings in its disc of --gz-reward, turned to its heading about the place it stands at, with the ring of gz-map-ping swelling out around it. |
| waypoint | `MapPoint \| null` | – | The flag the player placed, anchored a quarter in from its left and almost all the way down, as the 2D component anchors it. |
| selectedId / defaultSelectedId / onMarkerSelect | `string \| null / fn` | `uncontrolled` | The chosen pin. Pressing the chosen pin deselects it and calls onMarkerSelect(null), as the 2D component does. |
| onClusterActivate | `(members) => void` | – | Called when a bubble is pressed, after the board has zoomed into the places it gathers (as the 2D component does). |
| view / defaultView / onViewChange | `{ x, y, zoom } / Partial / fn` | `uncontrolled, the whole map` | The view: the centre in map units and the zoom (design px of the board per map unit). Controlled by `view`; `onViewChange` hears each change (zoom, find me, follow, a chosen place or a search result). |
| minZoom / maxZoom | `number` | `the fill zoom / 4` | The zoom range. The fill zoom is where the whole map just fits the board. |
| focusZoom | `number` | `1.8 × the fill zoom` | The zoom find me, and a chosen search result, fly to when the view is further out. |
| followPlayer | `boolean` | `false` | Keep the player centred on the board when it moves. |
| controls | `boolean` | `true` | The zoom in (+), zoom out (−) and find-me buttons, at the board's top-right corner. A key, + or - (0 or Home for find me), works while one of them holds the focus; a key typed into the search field is text. |
| search | `boolean \| string` | `none` | A search for the places: a field on the board, six results at most (the places whose name holds the text), and a clear button. A result is selected and the view flies to it. |
| legend / hiddenKinds / defaultHiddenKinds / onHiddenKindsChange | `boolean / string[] / fn` | `legend on when kinds are given` | A chip per kind, as a group of pressed toggles: a pressed kind shows on the board, a kind pressed off leaves its pins off it, and hiding the chosen place's kind un-chooses it. |
| markerActions | `(marker) => ReactNode` | – | Buttons in the place sheet, under its heading: each is given its own slot in a row (a SpatialButton takes a box), so pass the buttons as the children of the function's return. Travel is the 2D example. |
| cluster | `number` | `34` | Pins nearer than this many screen px gather into one bubble (the chosen pin never joins). 0 turns gathering off. |
| lockedName | `string` | `"???"` | What an undiscovered region is called while it is under clouds. |
| label | `string` | `"Map"` | The board's name, as the 2D component's label prop is. |
| material | `"plastic" \| "glass"` | `inherits data-material` | Tactile plastic, or Liquid Glass: the board is a glass slab, and the locked pill takes the 80% clouds and the sheen glass.css gives it. |
| width | `number` | `1.44` | Physical width in metres; the height follows the map's own aspect. The default is the 384px the kit's own demos give a piece. |
| position / rotation / scale | `[number, number, number] / number` | `[0, 0, 0] / 1` | 3D transform in scene units (meters). |

The board is the rule composed once: the water of `--gz-map-water` inside the 3px outline and the `--gz-radius-lg` corner of `.gz-map`, standing 5px off its outline band (the solid drop of the rule's box-shadow). The regions are the rule's own mixes of `--rc` (10% inside, 55% round), the outline dashed 8 and 8 at a screen-width 2px (`vector-effect: non-scaling-stroke`), the routes `--pc` at `--pw` with the 1.5px shadow their filter throws, the fog the tile of clouds the 2D component draws as its `<pattern>`, clipped tile by tile, under a 6px stroke of the clouds.

A pin is a SpatialPaint of its own: the teardrop of `--kc` turned -45° (three 14px corners and the 4px tip of the rule), the catchlight of its radial at 35% 30% read whole by `cssGradient`, the 2.5px outline and the -1.5px 2.5px shadow of the rule, the 12px disc of --gz-danger at right -5px top -5px, and the chosen and focus rings of the rule painted in. Hovered it lifts 3px, chosen it scales 1.35 and lifts 6px, on the rule's `--gz-motion-base` ease-bounce (a `useSpatialTween` each).

The pins gather into bubbles and their labels take the side of the pin that touches nothing, the layout `useLayout` makes, read pure in `mapMarkerLayout`; the region names come after the pins' room, as they do in the 2D component. A bubble is the pill of `--kc` with its 4px halo and the count in it; a label is 13.5px with its 3.5px halo (15px at the top when chosen), and a hidden one rises on hover in the pill of `--gz-surface-top` the rule gives it.

The player and the waypoint are the 2D component's own `<svg>` shapes, kept in `map-path.ts` as they are written there (MAP_SHAPES), with their drop-shadows of no blur painted as the offset copies they are. The player turns about the place it stands at, as `rotate(var(--heading))` does about its 0 0 origin; its ring is a `SpatialLoop` of `gz-map-ping 2s ease-out infinite`.

On the mirror a pin is the 2D component's own button with `aria-pressed` (kind "toggle"), named as the 2D aria-label is; a bubble is its button; and the player and the flag are `role="img"` pictures — a new kind of mirror item ("image"), added as the playbook says and held by the map's test.

Every word is read from the rule through the theme, once, in `game-map-state.ts` (MAP_LOOK, MAP_BOARD, MAP_MARK, MARK_ANIMATION), and the shapes are painted by `game-map-paint.ts` on the face canvas and on each mark's own. `map-path.ts` keeps the path data of the board: the fog tile, the centroid a name hangs from, the box a polygon covers, the region that contains a point, and the arrow and the flag.

The march of a dashed route (`gz-map-march 1.2s linear infinite`) is a stroke's dash offset, which no pose of the kit carries: the dashes draw where the rule starts them and are named `unsupported` by the kit's own reader, not dropped in silence.

Under Liquid Glass the board is a glass slab and the locked pill takes the 80% clouds and the sheen of glass.css; the faint 30%-outline border the rule keeps on a glass board is not carried (the slab wears its own rim), and neither is the soft cast of the rule's box-shadow, which the block's own depth stands in for.

The view is a window onto the map: the zoom is the design px of the board per map unit, and the default is the whole map at the fill zoom, so a map not told a view looks as before. A drag on the water pans it and the wheel zooms about the pointer (`mapPanView`, `mapWheelFactor`, `mapZoomAt`); the marks, labels and names are clipped to the water, and a label that would stand under the search, the chips or the zoom buttons is not drawn. Pins, bubbles, the names and the player are placed by the view (the map's origin is carried by a group, and the marks off the board are not drawn); the zoom changes what the marks are placed at, while the marks keep the screen sizes their rule writes (a pin stays 30 × 38). The view arithmetic (fill zoom, clamp, zoom about a point, find me) is the 2D component's, copied into `game-map-state.ts` and held to it by `tests/spatial-game-map-view.test.mjs`.

The sheet is a `SpatialLayer` of the kind the rule matches: the 2D map opens its place panel as a sheet (`gz-map-sheet-in` on the narrow layout), so it is the layer's — its face and its rim are the sheet kind's (`LAYER_LOOK.sheet`: a frame of `--gz-border-frame` and the shade of `.gz-sheet`, where the 2D panel wears a 2.5px outline on `--gz-surface-top` with a `0 4px 0` drop), its room is the sheet kind's padding (24px above, 20px at the sides, where the panel pads 16px), and its slide in from the foot of the board is the layer's own (`--gz-motion-slow` on ease-bounce, out on `--gz-motion-base` ease-in — the 280ms of `gz-map-sheet-in` and the 260ms of `gz-map-panel-in` are the 2D ones; the wide layout's side panel is the one of the two not carried, for a board has one shape). A press outside closes it, as a press on the 2D map clears the chosen pin, and it takes no veil, as the 2D panel does.

The sheet's own lines are the rule's: the art of the place, given as an image URL, on its sunken strip over the 2.5px outline; the chip of `--kc` (46px, radius 14, `0 2.5px` shadow) with the place's icon turned upright in it; the title in the kit's 20px type (`SpatialText`, variant title); the small of its kind and region, its second line and its description painted at the rule's own 13.5px, 14px and 14.5px, wrapped to the sheet's room, the description under its 2px dashed edge. The close disc is the rule's — a 32px disc of `--gz-surface-top` on a 2px outline, over its `0 2px` shadow (`SpatialCast`), with the kit's own × glyph — a `role="button"` on the mirror named `Close` and the place, with the keyboard ring of the rule; the drag handle of the 2D sheet is not carried (nothing drags a sheet in the scene).

Not carried yet: `renderDetails`, a gap by reason: the sheet's height is measured from the text it lays out, and a node the app gives is a DOM node that no WebGL face can draw (the reason `background` takes an image URL), so a custom body has no height to be given; the pinch; the scale bar; a struck-through chip for a hidden kind (the chip shows its pressed state only); and the wide layout's side panel (the sheet is always the narrow one, so it opens over the bottom half of the board: a pin pressed under it is brought above it, but a route that lies under the sheet stays hidden until it closes).

### Example

```tsx
import * as React from "react";
import type { MapMarker, MapPoint } from "@/components/ui/game-map";
import { Button } from "@/components/ui/button";
import { SpatialButton, SpatialGameMap, iconMarkup } from "@/spatial";
import type { MapView } from "@/spatial/game-map-state";
import { GoozzConsole, DemoField, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { VillageMapArt } from "@/docs/art/map";
import { KINDS, MAP_H, MAP_W, MARKERS, PLAYER_ICON, REGIONS, ROUTE } from "./map-data";

/** Where the player stands, as the 2D demo holds it. */
const PLAYER = { x: 520, y: 300, heading: 120, label: "Mai (you)" };

/** The ferry across the river: the one solid route of the board, the kind its dashed ones are dashed against. */
const FERRY = { id: "ferry", label: "River ferry", points: [[300, 560], [420, 600]] as MapPoint[] };

/**
 * The picture of a place, as an image URL: the only form a WebGL face draws. The 2D demo gives "Your house" a
 * React node (<Scene />), which is the same picture in the form a DOM draws.
 */
const HOME_PICTURE =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 140"><rect width="320" height="140" fill="#B5D86A"/><rect x="118" y="68" width="84" height="56" fill="#F3E2C0"/><polygon points="96,72 160,28 224,72" fill="#C0563A"/><rect x="150" y="94" width="20" height="30" fill="#8A5B3C"/><rect x="126" y="82" width="18" height="18" fill="#9CC9E8"/></svg>',
  );

/**
 * The 2D demo's art of the village, in the form a face draws: the same drawing as an image URL. The 2D demo gives a
 * React node (<VillageMapArt />), which a DOM draws and no WebGL face can; the kit's renderer reads it once loaded.
 */
function useMapArt(): string | undefined {
  const [url, setUrl] = React.useState<string>();
  React.useEffect(() => {
    let live = true;
    // An image of its own needs the namespace a DOM gives an <svg> for free, and a size to be drawn at.
    iconMarkup(<VillageMapArt xmlns="http://www.w3.org/2000/svg" width={2400} height={1600} />)
      .then((svg) => {
        if (live) setUrl(`data:image/svg+xml,${encodeURIComponent(svg)}`);
      })
      .catch((error: unknown) => console.error("The village art could not be drawn", error));
    return () => {
      live = false;
    };
  }, []);
  return url;
}

/** The places of the 2D demo, each where the 2D demo has it: one of them with its picture in the form a face draws. */
const PLACES = MARKERS.map((marker) => (marker.id === "home" ? { ...marker, image: HOME_PICTURE } : marker));

export default function SpatialGameMapDemo() {
  const [regions, setRegions] = React.useState(REGIONS);
  // The quest's place is chosen at first, as the route and the waypoint lead to it: the sheet stands open on the page.
  const [selected, setSelected] = React.useState<string | null>("festival");
  const [waypoint, setWaypoint] = React.useState(false);
  const [clusterNote, setClusterNote] = React.useState<string | null>(null);
  // The last travel chosen from a place's sheet, reported on the status line.
  const [travel, setTravel] = React.useState<string | null>(null);
  const travelNote = travel ? ` · travel to ${travel}` : "";
  // The view the map reports after each change: its zoom and the map point at its centre, read on the status line.
  const [view, setViewReport] = React.useState<MapView | null>(null);
  // The kinds the chips hide, reported on the status line.
  const [hiddenKinds, setHiddenKinds] = React.useState<string[]>([]);
  const hiddenNote = hiddenKinds.length ? ` · hidden ${hiddenKinds.join(", ")}` : "";
  const viewNote = view ? ` · zoom ${view.zoom.toFixed(2)} · centre ${Math.round(view.x)}, ${Math.round(view.y)}` : "";
  const art = useMapArt();
  const underClouds = regions.filter((region) => region.discovered === false).length;
  const cloudsAtFirst = REGIONS.filter((region) => region.discovered === false).length;
  const chosen = PLACES.find((marker: MapMarker) => marker.id === selected);

  return (
    <SpatialDemoFrame
      toggles={[{ id: "waypoint", label: "Waypoint", checked: waypoint, onChange: setWaypoint }]}
      controls={
        <DemoField label="Map">
          <Button
            size="sm"
            variant="secondary"
            disabled={!underClouds}
            onClick={() => setRegions((rs) => rs.map((region) => (region.discovered === false ? { ...region, discovered: true } : region)))}
          >
            {underClouds ? `Explore (${underClouds} under clouds)` : "Everything explored"}
          </Button>
          {underClouds < cloudsAtFirst && (
            <Button size="sm" variant="outline" onClick={() => setRegions(REGIONS)}>
              Clouds again
            </Button>
          )}
          {selected && (
            <Button size="sm" variant="outline" onClick={() => setSelected(null)}>
              Deselect
            </Button>
          )}
        </DemoField>
      }
      status={
        chosen
          ? `${chosen.label}${waypoint ? " · waypoint set" : ""}${clusterNote ? ` · ${clusterNote}` : ""}${hiddenNote}${travelNote}${viewNote}`
          : `${regions.length - underClouds} of ${regions.length} regions named${waypoint ? " · waypoint set" : ""}${clusterNote ? ` · ${clusterNote}` : ""}${hiddenNote}${travelNote}${viewNote}`
      }
      camera={{ position: [0.15, 0.85, 1.85], fov: 38 }}
      target={[0, 0.45, 0]}
      orbit={{ minDistance: 0.6, maxDistance: 4.5 }}
    >
      <GoozzConsole />
      {/* The village board of the 2D demo: the same regions, pins and routes, propped toward the camera like a map on a table. */}
      <SpatialGameMap
        id="demo-game-map"
        label="Village map"
        mapWidth={MAP_W}
        mapHeight={MAP_H}
        background={art}
        regions={regions}
        paths={[...ROUTE, FERRY]}
        markers={PLACES}
        kinds={KINDS}
        player={{ x: PLAYER.x, y: PLAYER.y, heading: PLAYER.heading, label: PLAYER.label, icon: PLAYER_ICON }}
        waypoint={waypoint ? [560, 360] : null}
        selectedId={selected}
        search
        legend
        markerActions={(marker) => (
          <SpatialButton id="demo-travel" label="Travel" variant="primary" size="sm" onPress={() => setTravel(marker.label)} />
        )}
        hiddenKinds={hiddenKinds}
        onHiddenKindsChange={setHiddenKinds}
        onMarkerSelect={(marker) => setSelected(marker ? marker.id : null)}
        onClusterActivate={(members) => setClusterNote(`bubble of ${members.length}: ${members.map((m) => m.label).join(", ")}`)}
        onViewChange={setViewReport}
        position={[0, 0.52, 0.15]}
        rotation={[-0.4, 0, 0]}
      />
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-game-map.tsx)

```tsx
// The kit's map board with real depth (.gz-map in components.css, drawn in 2D by src/components/ui/game-map.tsx):
// the board itself and what stands on it — the water face, the background art, the regions and their dashed
// outlines, the routes, the clouds of the undiscovered and the names over all of it, and the pins of the places
// with their labels, the bubbles the close pins gather into, the alert dots, the player with its gz-map-ping
// ring and the flag of a waypoint. The block is the rule's: a 3px outline in --gz-radius-lg, the water inside
// it, standing 5px off its outline band. Every number and colour is read once from the rule in
// game-map-state.ts; the board's shapes are painted by game-map-paint.ts on the face, and each mark is a piece
// of its own (SpatialPaint) with its icon the foundation rasterises (SpatialIcon), its keyboard and screen
// reader told for by useSpatialToggle — a pin is the 2D component's own button with aria-pressed, a bubble its
// button, the player and the flag role="img" pictures on the mirror. A chosen place opens the sheet a narrow map
// opens (PlaceSheet); the search, the filter chips, the zoom controls and a view that pans (a drag on the water)
// and zooms (the wheel) are on the board; the side panel of a wide map is not carried.
import * as React from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import type { MapKind, MapMarker, MapPath, MapPlayer, MapPoint, MapRegion } from "@/components/ui/game-map";
import { MAP_BOARD, MAP_LAYERS, MAP_MARK, MAP_PANEL, MARK_ANIMATION, PANEL_LOOK, mapClusterHalo, mapLabelColour, mapLook, mapMarkColour, mapMarkerColour, mapMarkerIcon, mapMarkerLayout, mapPanelDivider, mapPathLook, mapRegionLook, mapLabelLineHeight, mapRegionNames, mapSheetHeight, visibleMarkers, type MapLook, type MapMarkerCluster, type MapMarkerLike, MAP_ZOOM_STEP, mapClampView, mapFillZoom, mapFindMe, mapFocusZoom, mapOrigin, mapPanView, mapRevealView, mapWheelFactor, mapZoomAt, mapZoomRange } from "../game-map-state";
import type { MapView } from "../game-map-state";
import { mapClamp } from "../game-map-state";
import { paintCloseDisc, paintCluster, paintFlag, paintLabel, paintPanelIcon, paintPin, paintPlayerArrow, paintPlayerDisc, paintRing, pinLabelBox, paintMapBoard } from "../game-map-paint";
import { mapRegionAt, MAP_SHAPES } from "../map-path";
import { SpatialCast } from "../cast";
import { SpatialGlyph } from "../glyph";
import { SpatialIcon } from "../icon";
import { SpatialImage } from "../image";
import { SpatialLayer, useSpatialLayerSpace } from "../layer";
import { SpatialButton } from "./spatial-button";
import { SpatialInput } from "./spatial-input";
import { SpatialToggleGroup, SpatialToggleGroupItem } from "./spatial-toggle-group";
import { LAYER_RULE } from "../layer-rule";
import { SpatialPaint } from "../paint-plane";
import { useSpatialImage } from "../image";
import { useSpatialFontsReady } from "../fonts";
import { useOptionalSpatialContext, useSpatialControl, useSpatialToggle } from "../input";
import { measureCanvasText, measureTextBlock, paintPolyline, paintTextBlock } from "../paint";
import { SPATIAL_PLANE_GAP, SpatialInkContext, SpatialOrderContext, SpatialSurface, SpatialSurfaceFrameContext, useSpatialFrame, type SpatialBox, type SpatialSurfaceFrame, type SpatialSurfacePointerEvent, type SpatialSurfaceWheelEvent } from "../surface";
import { layoutColumn, type LayoutItem } from "../layout";
import { SpatialUnlitMaterial } from "../materials";
import { SpatialWindow } from "../window";
import { SpatialLoop } from "../pose-group";
import { SpatialText } from "../text";
import { useGoozzSpatialTheme } from "../theme";
import { useSpatialTween } from "../use-motion";
import type { GoozzSpatialMaterial } from "../material";
import type { CssRead } from "../css";

export type SpatialGameMapProps<T = unknown> = {
  /** Controlled view: the centre in map units and the zoom (design px of the board per map unit). */
  view?: MapView;
  /** The view a map starts at, when it is not controlled. Default: the whole map. */
  defaultView?: Partial<MapView>;
  /** Called with the view after each change (zoom, locate, follow, a chosen place). */
  onViewChange?: (view: MapView) => void;
  /** The smallest zoom. Default: the fill zoom, where the whole map just fits the board. */
  minZoom?: number;
  /** The largest zoom. Default 4. */
  maxZoom?: number;
  /** The zoom "find me" uses when it is smaller than this. Default 1.8 × the fill zoom. */
  focusZoom?: number;
  /** Keep the player centred when it moves. Default false. */
  followPlayer?: boolean;
  /** The zoom buttons and the find-me button, on the board. Default true. */
  controls?: boolean;
  /** A search for the places, on the board: true, or the placeholder of its field. Default none. */
  search?: boolean | string;
  /** Buttons in the place sheet, e.g. Travel: the sheet lays them out in a row under the place. */
  markerActions?: (marker: MapMarker<T>) => React.ReactNode;
  /** Filter chips, one per kind, on the board. Default true when kinds are given. */
  legend?: boolean;
  /** The kinds hidden from the board (controlled). */
  hiddenKinds?: string[];
  /** The kinds hidden at first, when the list is not controlled. */
  defaultHiddenKinds?: string[];
  /** Called with the hidden kinds after each change. */
  onHiddenKindsChange?: (kinds: string[]) => void;
  /** Stable id for the scene node and the mirror: automatic when omitted. */
  id?: string;
  /** The board's name, as the 2D component's label prop is. Default "Map". */
  label?: string;
  /** Map size in the game's own units (x 0..mapWidth, y 0..mapHeight), as MapData carries them. */
  mapWidth: number;
  mapHeight: number;
  /** The art of .gz-map__bg, as an image URL. The 2D component's React-node art is a DOM node, which no WebGL face can draw. */
  background?: string;
  /** The regions of the map, discovered or still under clouds (MapRegion of the 2D component). */
  regions?: MapRegion[];
  /** The routes across it (MapPath of the 2D component). */
  paths?: MapPath[];
  /** The pins of the places (MapMarker of the 2D component). One under clouds, or hidden, shows nothing. */
  markers?: MapMarker<T>[];
  /** The kinds of the pins: their colour, their icon and their name (MapKind of the 2D component). */
  kinds?: Record<string, MapKind>;
  /** The flag the player placed (MapPoint of the 2D component). */
  waypoint?: MapPoint | null;
  /** The player, as MapData carries it: turned to its heading, with the ring of gz-map-ping. */
  player?: MapPlayer | null;
  /** The pin the map shows as chosen: its pin scales 1.35, lifts 6px and wears its 3px ring of --gz-reward. */
  selectedId?: string | null;
  defaultSelectedId?: string | null;
  /** Called when a pin is pressed; the chosen pin pressed again is given as null, as the 2D component does. */
  onMarkerSelect?: (marker: MapMarker<T> | null) => void;
  /** Called when a bubble is pressed. The 2D component zooms into the cluster; this board has no view to zoom yet. */
  onClusterActivate?: (members: MapMarker<T>[]) => void;
  /** Pins nearer than this many screen px gather into one bubble. 0 turns gathering off. Default 34. */
  cluster?: number;
  /** Name for regions still under clouds. Default "???". */
  lockedName?: string;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /** Physical width in metres; the height follows the map's own aspect. Default the 384px the kit's demos give a piece. */
  width?: number;
};

/** A board on its own is as wide as the kit's own demos give a piece: a max-w-sm block (24rem, 384px). */
const BOARD_WIDTH_M = 1.44;
/** The place sheet's row of actions: a button's height, and the room between two of them, in design px. */
const ACTION_ROW = 36;
const ACTION_GAP = 8;
/** The face of the close disc draws between its cast (a step above the board) and its × (two steps): over the one, under the other. */
const DISC_ORDER = 1.5;
/** A pin's label draws half a step over its own pin: a chosen pin is lifted toward the camera, and would cover the start of its name. */
const LABEL_ORDER = 0.5;

/** A frame whose boxes are a mark's own design px about a centre, for what stands in a group of its own, turned or lifted. */
function localFrame(frame: SpatialSurfaceFrame, centre: { x: number; y: number }): SpatialSurfaceFrame {
  return {
    width: frame.width,
    height: frame.height,
    px: frame.px,
    place: (box: SpatialBox, lift = 0) => [(box.x + box.width / 2 - centre.x) * frame.px, -(box.y + box.height / 2 - centre.y) * frame.px, frame.px * lift],
  };
}

/** One pin of a place, as .gz-map__marker draws it: a teardrop of --kc on its outline, its icon turned upright, its alert dot of --gz-danger; hovered it lifts 3px, chosen it scales 1.35, lifts 6px and wears its ring of --gz-reward, on --gz-motion-base ease-bounce. To the mirror it is the 2D component's own button with aria-pressed. */
function MapPin({
  boardId,
  marker,
  icon,
  side,
  selected,
  unit,
  kindLabel,
  colour,
  look,
  onSelect,
  covers,
}: {
  boardId: string;
  marker: MapMarkerLike;
  /** The icon the pin's disc draws: the marker's own, or its kind's (mapMarkerIcon). A string is an image URL, which no WebGL face rasterises. */
  icon: React.ReactNode;
  /** The side of the pin its label stands on, where the layout found room; null keeps the label hidden until hover. */
  side: "right" | "left" | null;
  selected: boolean;
  unit: number;
  kindLabel: string | undefined;
  colour: string;
  look: MapLook;
  onSelect: (marker: MapMarkerLike) => void;
  /** Whether a box of the mark's own (its x, y from the marks' origin, in design px) stands under the map's controls: a label that does is not drawn. */
  covers: (x: number, y: number, w: number, h: number) => boolean;
}) {
  const { tokens, px, colors, read } = useGoozzSpatialTheme();
  const frame = useSpatialFrame();
  const order = React.useContext(SpatialOrderContext);
  const controlId = `${boardId}-pin-${marker.id}`;
  const { state, pointerHandlers } = useSpatialToggle({
    id: controlId,
    label: `${marker.label}${kindLabel ? `, ${kindLabel}` : ""}`,
    role: "toggle",
    checked: selected,
    onChange: () => onSelect(marker),
  });
  const mark = MAP_MARK.marker;
  // z-index: 5 chosen, 4 hovered, 1 otherwise (MAP_LAYERS), each a step above the board's face: the pin, its icon
  // and its label draw where the rule puts the whole marker.
  const drawOrder = order + 1 + (selected ? MAP_LAYERS.selected : state.phase === "hovered" ? MAP_LAYERS.hovered : MAP_LAYERS.marker);
  // transition: scale, translate var(--gz-motion-base) var(--gz-motion-ease-bounce).
  const lift = useSpatialTween(selected ? mark.selectLift : state.phase === "hovered" ? mark.hoverLift : 0, tokens.motion.base, tokens.motion.easeBounce);
  const grow = useSpatialTween(selected ? mark.selectScale : 1, tokens.motion.base, tokens.motion.easeBounce);
  const pin = React.useRef<THREE.Group>(null);
  useFrame(() => {
    if (!pin.current) return;
    pin.current.position.z = lift.current * px(1);
    pin.current.scale.set(grow.current, grow.current, 1);
  });
  const paint = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) =>
      paintPin(ctx, {
        box: { x: mark.canvasMargin * k, y: mark.canvasMargin * k, w: mark.width * k, h: mark.height * k },
        colour,
        catchlight: look.pinCatchlight,
        outline: colors.outline,
        selected,
        focus: state.focused,
        alert: !!marker.alert,
        ring: colors.ring,
        danger: colors.danger,
        reward: colors.reward,
        scale: k,
      }),
    [mark.canvasMargin, mark.width, mark.height, colour, look.pinCatchlight, colors.outline, colors.ring, colors.danger, colors.reward, selected, state.focused, marker.alert],
  );
  if (!frame) return null;
  const box: SpatialBox = { x: marker.x * unit - mark.width / 2, y: marker.y * unit - mark.height, width: mark.width, height: mark.height };
  const centre = { x: marker.x * unit, y: marker.y * unit - mark.height + mark.inset + mark.pin / 2 };
  return (
    <group name={controlId}>
      {/* The volume the pointer and the controller ray take, where the 2D button is. */}
      <SpatialSurface size={[mark.width * px(1), mark.height * px(1)]} position={frame.place(box)} finish="none" relief="flat" animate={false} handlers={pointerHandlers} hitPadding={0} />
      <group ref={pin} position={frame.place({ x: centre.x, y: centre.y, width: 0, height: 0 })}>
        <SpatialPaint size={{ width: mark.width + 2 * mark.canvasMargin, height: mark.height + 2 * mark.canvasMargin }} paint={paint} z={SPATIAL_PLANE_GAP} renderOrder={drawOrder} />
        {icon != null && typeof icon !== "string" && <PinIcon frame={frame} icon={icon} size={mark.pin - 2 * mark.iconInset} drawOrder={drawOrder} />}
      </group>
      <MapLabel marker={marker} side={side} hovered={state.phase === "hovered"} selected={selected} unit={unit} colour={mapMarkColour(read, colour)} look={look} read={read} drawOrder={drawOrder + LABEL_ORDER} covers={covers} />
    </group>
  );
}

/** A pin's icon, turned upright inside the pin that turned it 45°, at the pin's centre. */
function PinIcon({ frame, icon, size, drawOrder }: { frame: SpatialSurfaceFrame; icon: React.ReactNode; size: number; drawOrder: number }) {
  // The pin group already stands at the pin's centre, so the icon's frame is design px about that origin —
  // as the player's icon takes the turned player group's own frame. Offsetting about frame.place(centre) as
  // well paid the group's place twice and threw the icon to the top-left corner of the board's face.
  const about = localFrame(frame, { x: 0, y: 0 });
  return (
    <SpatialSurfaceFrameContext.Provider value={about}>
      {/* Upright: the rule's 45deg on .gz-map__pin-icon only cancels its pin's own -45deg, and the pin's turn is
          already inside the paint of the pin here. */}
      <SpatialIcon icon={icon} size={size} at={{ x: 0, y: 0 }} lift={2} renderOrder={drawOrder} />
    </SpatialSurfaceFrameContext.Provider>
  );
}

/** A label beside its pin, as .gz-map__label draws it: the halo under the letters, or the pill a hidden one rises in on hover; chosen, it is 15px at the top of the pin. */
function MapLabel({
  marker,
  side,
  hovered,
  selected,
  unit,
  colour,
  look,
  read,
  drawOrder,
  covers,
}: {
  marker: MapMarkerLike;
  side: "right" | "left" | null;
  hovered: boolean;
  selected: boolean;
  unit: number;
  colour: string;
  look: MapLook;
  read: (name: string) => string | undefined;
  /** Where the label draws: the step of its pin (MAP_LAYERS), so a chosen pin's label is over every other pin, as the marker is — and over its own. */
  drawOrder: number;
  /** Whether a box stands under the map's controls (search, chips, zoom buttons): such a label is not drawn. */
  covers: (x: number, y: number, w: number, h: number) => boolean;
}) {
  const { tokens } = useGoozzSpatialTheme();
  const frame = useSpatialFrame();
  const label = MAP_MARK.label;
  const size = selected ? label.selectedSize : label.size;
  const pill = side === null && hovered;
  const info = React.useMemo(
    () =>
      pinLabelBox(
        marker.label,
        { size, weight: tokens.font.weightRegular, lineHeight: mapLabelLineHeight(size), family: tokens.font.family },
        pill,
        pill ? null : look.labelStroke,
        label.hoverPadX,
        label.hoverBorder,
      ),
    [marker.label, size, tokens.font, label.hoverPadX, label.hoverBorder, pill, look.labelStroke],
  );
  const paint = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) =>
      paintLabel(ctx, {
        box: info.block,
        colour: mapLabelColour(read, colour),
        stroke: pill ? null : look.labelStroke,
        size,
        weight: tokens.font.weightRegular,
        lineHeight: mapLabelLineHeight(size),
        family: tokens.font.family,
        pill: pill
          ? { background: look.hoverPillBackground, border: look.hoverPillBorder, shadow: look.hoverPillShadow, padX: label.hoverPadX, borderWidth: label.hoverBorder }
          : null,
        scale: k,
      }),
    [info.block, read, colour, pill, look, size, tokens.font, label.hoverPadX, label.hoverBorder],
  );
  if (!frame) return null;
  const mark = MAP_MARK.marker;
  const box: SpatialBox = { x: marker.x * unit - mark.width / 2, y: marker.y * unit - mark.height, width: mark.width, height: mark.height };
  const over = label.overlap;
  const x = side === "left" ? box.x + over - info.width : box.x + mark.width - over;
  const at = { x, y: box.y + (selected ? label.selectedTop : label.top) };
  if (!(side !== null || hovered) || covers(at.x, at.y, info.width, info.height)) return null;
  return (
    <group position={frame.place({ x: at.x, y: at.y, width: info.width, height: info.height })}>
      <SpatialPaint size={info} paint={paint} z={SPATIAL_PLANE_GAP} renderOrder={drawOrder} />
    </group>
  );
}

/** One bubble the close pins gathered into, as .gz-map__cluster draws it: a pill of --kc on its outline and its 4px halo, the count set in it. To the mirror it is the 2D component's own button. */
function MapCluster({
  boardId,
  cluster,
  label,
  unit,
  colour,
  read,
  onActivate,
}: {
  boardId: string;
  cluster: MapMarkerCluster;
  /** The bubble's name for the mirror: its places, and that a press zooms in. */
  label: string;
  unit: number;
  colour: string;
  read: (name: string) => string | undefined;
  onActivate: (members: MapMarkerLike[]) => void;
}) {
  const { tokens, px, colors } = useGoozzSpatialTheme();
  const controlId = `${boardId}-${cluster.id}`;

  const { pointerHandlers } = useSpatialControl({
    id: controlId,
    label,
    role: "button",
    onPress: () => onActivate(cluster.members),
  });
  const mark = MAP_MARK.cluster;
  const count = React.useMemo(
    () => measureTextBlock(String(cluster.members.length), { size: mark.text, weight: tokens.font.weightRegular, lineHeight: 1 }, tokens.font.family),
    [cluster.members.length, mark.text, tokens.font],
  );
  const width = Math.max(mark.side, count.width + 2 * mark.padX);
  const margin = mark.halo + 4;
  const paint = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) =>
      paintCluster(ctx, {
        box: { x: margin * k, y: margin * k, w: width * k, h: mark.side * k },
        colour,
        halo: mapClusterHalo(read, colour),
        outline: colors.outline,
        danger: colors.danger,
        alert: cluster.members.some((member) => member.alert),
        scale: k,
        count: String(cluster.members.length),
        countColour: colors.text,
        countSize: mark.text,
        countWeight: tokens.font.weightRegular,
        countFamily: tokens.font.family,
      }),
    [margin, width, mark.side, mark.text, colour, read, colors.outline, colors.danger, colors.text, cluster.members, tokens.font],
  );
  const frame = useSpatialFrame();
  if (!frame) return null;
  return (
    <group name={controlId}>
      <SpatialSurface
        size={[width * px(1), mark.side * px(1)]}
        position={frame.place({ x: cluster.x * unit - width / 2, y: cluster.y * unit - mark.side / 2, width, height: mark.side })}
        finish="none"
        relief="flat"
        animate={false}
        handlers={pointerHandlers}
        hitPadding={0}
      />
      {/* Where its pins gathered: the box the 2D button takes. Standing in the group unplaced, the bubble drew at the
          centre of the board, wherever its pins were. */}
      <group position={frame.place({ x: cluster.x * unit - width / 2, y: cluster.y * unit - mark.side / 2, width, height: mark.side })}>
        <SpatialPaint size={{ width: width + 2 * margin, height: mark.side + 2 * margin }} paint={paint} z={SPATIAL_PLANE_GAP} />
      </group>
    </group>
  );
}

/** The player, as .gz-map__player draws it: the arrow of the 2D component, or the icon an app gives in its disc of --gz-reward, turned to its heading about the place it stands at, with the ring of gz-map-ping swelling out around it. To the mirror it is role="img". */
/** The room the player's paint keeps round its mark, in design px: the canvas is the mark and this, all round. */
const PLAYER_MARGIN = 3;

function MapPlayerMark({
  boardId,
  x,
  y,
  heading = 0,
  label,
  icon,
  unit,
  look,
}: {
  boardId: string;
  x: number;
  y: number;
  heading?: number;
  label: string | undefined;
  icon: React.ReactNode;
  unit: number;
  look: MapLook;
}) {
  const { px, colors } = useGoozzSpatialTheme();
  const order = React.useContext(SpatialOrderContext);
  const spatial = useOptionalSpatialContext();
  const registerMirror = spatial?.registerMirror;
  const unregisterMirror = spatial?.unregisterMirror;
  const playerId = `${boardId}-player`;
  React.useEffect(() => {
    if (!registerMirror || !unregisterMirror) return;
    registerMirror({ id: playerId, kind: "image", label: label ?? "You" });
    return () => unregisterMirror(playerId);
  }, [playerId, label, registerMirror, unregisterMirror]);
  const frame = useSpatialFrame();
  const mark = MAP_MARK.player;
  const discPaint = React.useCallback(
    // The canvas is the mark and 3px round it: the mark is drawn from there.
    (ctx: CanvasRenderingContext2D, k: number) => {
      ctx.translate(PLAYER_MARGIN * k, PLAYER_MARGIN * k);
      paintPlayerDisc(ctx, { reward: colors.reward, outline: colors.outline, shadow: look.playerShadow, scale: k, side: mark.side, border: mark.iconBorder });
    },
    [colors.reward, colors.outline, look.playerShadow, mark.side, mark.iconBorder],
  );
  const arrowPaint = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      ctx.translate(PLAYER_MARGIN * k, PLAYER_MARGIN * k);
      paintPlayerArrow(ctx, { fill: look.playerFill, stroke: look.playerStroke, shadow: look.playerShadow, scale: k, side: mark.side });
    },
    [look.playerFill, look.playerStroke, look.playerShadow, mark.side],
  );
  const ringPaint = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => paintRing(ctx, { colour: colors.reward, border: mark.ringBorder, side: mark.side + 2 * mark.ring, scale: k }),
    [colors.reward, mark.ringBorder, mark.side, mark.ring],
  );
  if (!frame) return null;
  const half = mark.side / 2;
  const ringSide = mark.side + 2 * mark.ring;
  // z-index: 2 (MAP_LAYERS): over the pins, under the flag of a waypoint, a hovered pin and a chosen one.
  const playerOrder = order + 1 + MAP_LAYERS.player;
  const about = localFrame(frame, { x: 0, y: 0 });
  return (
    // transform-origin 0 0: the mark turns about the place it stands at, as rotate(var(--heading)) does.
    <group name={playerId} position={frame.place({ x: x * unit, y: y * unit, width: 0, height: 0 })} rotation={[0, 0, (-heading * Math.PI) / 180]}>
      {/* translate(-50%, -50%) after the turn: the mark's centre sits half its side back and up in the turned frame. */}
      <group position={[-half * px(1), half * px(1), 0]}>
        <SpatialPaint
          size={{ width: mark.side + 2 * PLAYER_MARGIN, height: mark.side + 2 * PLAYER_MARGIN }}
          paint={icon ? discPaint : arrowPaint}
          z={SPATIAL_PLANE_GAP}
          renderOrder={playerOrder}
        />
        {icon != null && typeof icon !== "string" && (
          <SpatialSurfaceFrameContext.Provider value={about}>
            <SpatialIcon icon={icon} size={mark.side * mark.iconFill} at={{ x: 0, y: 0 }} lift={2} renderOrder={playerOrder} />
          </SpatialSurfaceFrameContext.Provider>
        )}
        {/* .gz-map__player-ring: inset -10px, 3px of --gz-reward, gz-map-ping 2s ease-out infinite. */}
        <SpatialLoop animation={MARK_ANIMATION.ping} unit={px(1)}>
          <SpatialPaint size={{ width: ringSide, height: ringSide }} paint={ringPaint} z={2 * SPATIAL_PLANE_GAP} renderOrder={playerOrder} />
        </SpatialLoop>
      </group>
    </group>
  );
}

/** The flag of a waypoint, as .gz-map__waypoint draws it: the 2D component's own flag, anchored a quarter in from its left and almost all the way down. To the mirror it is role="img". */
function MapWaypointMark({ boardId, point, unit, look }: { boardId: string; point: MapPoint; unit: number; look: MapLook }) {
  const order = React.useContext(SpatialOrderContext);
  const spatial = useOptionalSpatialContext();
  const registerMirror = spatial?.registerMirror;
  const unregisterMirror = spatial?.unregisterMirror;
  const flagId = `${boardId}-waypoint`;
  React.useEffect(() => {
    if (!registerMirror || !unregisterMirror) return;
    registerMirror({ id: flagId, kind: "image", label: "Waypoint" });
    return () => unregisterMirror(flagId);
  }, [flagId, registerMirror, unregisterMirror]);
  const frame = useSpatialFrame();
  const mark = MAP_MARK.waypoint;
  const paint = React.useCallback(
    // The canvas is the flag and 3px round it: the flag is drawn from there, so its anchor point is where the
    // rule's translate(-25%, -96%) puts it.
    (ctx: CanvasRenderingContext2D, k: number) => {
      ctx.translate(3 * k, 3 * k);
      paintFlag(ctx, { fill: look.flagFill, stroke: look.flagStroke, shadow: look.flagShadow, scale: k, side: mark.width, poleWidth: MAP_SHAPES.flag.pole.width });
    },
    [look.flagFill, look.flagStroke, look.flagShadow, mark.width],
  );
  if (!frame) return null;
  const margin = 3;
  return (
    <group name={flagId} position={frame.place({ x: point[0] * unit + mark.anchorX * mark.width, y: point[1] * unit + mark.anchorY * mark.height, width: mark.width, height: mark.height })}>
      <SpatialPaint
        size={{ width: mark.width + 2 * margin, height: mark.height + 2 * margin }}
        paint={paint}
        z={SPATIAL_PLANE_GAP}
        renderOrder={order + 1 + MAP_LAYERS.waypoint}
      />
    </group>
  );
}

/**
 * 3D game map, the .gz-map of the kit as a block you orbit: the water in a 3px outline, the regions in
 * their dashed colour, the routes in theirs, the clouds over what is not discovered yet and the names over all
 * of it, each with its halo of --gz-map-halo, an undiscovered one in the locked pill of clouds; and on it the
 * pins of the places with their labels, the bubbles the close pins gather into, the player with its ping ring
 * and the flag of a waypoint. In Liquid Glass the board is a glass slab and the locked pill takes the 80%
 * clouds and the sheen glass.css gives it.
 */
/** The board's own buttons: the zoom in and out, and find me, at its right edge, as the 2D controls stand. */
function MapControls({ boardId, box, inset, canIn, canOut, hasPlayer, onIn, onOut, onFind }: { boardId: string; box: { w: number; h: number }; inset: number; canIn: boolean; canOut: boolean; hasPlayer: boolean; onIn: () => void; onOut: () => void; onFind: () => void }) {
  // Down the top-right corner, inside the water (12px in from its edge): a place sheet stands at the bottom of the board, so the buttons never sit under it.
  const right = inset + box.w - 12 - 36;
  const top = inset + 12;
  return (
    <>
      <SpatialButton id={`${boardId}-zoom-in`} label="+" variant="outline" size="sm" disabled={!canIn} onPress={onIn} box={{ x: right, y: top, width: 36, height: 36 }} />
      <SpatialButton id={`${boardId}-zoom-out`} label="−" variant="outline" size="sm" disabled={!canOut} onPress={onOut} box={{ x: right, y: top + 42, width: 36, height: 36 }} />
      <SpatialButton id={`${boardId}-find`} label={hasPlayer ? "Find me" : "Show the whole map"} variant="outline" size="sm" onPress={onFind} box={{ x: right, y: top + 84, width: 36, height: 36 }} />
    </>
  );
}

/** The search field and its results, at the board's top-left corner, as the 2D search stands. */
function MapSearch({ boardId, box, inset, placeholder, query, results, kinds, top, inputTop, onQuery, onPick }: { boardId: string; box: { w: number; h: number }; inset: number; placeholder: string; query: string; results: readonly MapMarkerLike[]; kinds?: Record<string, { label?: string }>; top: number; inputTop: number; onQuery: (value: string) => void; onPick: (marker: MapMarkerLike) => void }) {
  const width = Math.min(box.w - 24, 260);
  const x = inset + 12;
  return (
    <>
      <SpatialInput id={`${boardId}-search`} label="Search places" value={query} onValueChange={onQuery} placeholder={placeholder} box={{ x, y: inset + inputTop, width, height: 34 }} />
      {query && (
        <SpatialButton id={`${boardId}-search-clear`} label="Clear" variant="outline" size="sm" onPress={() => onQuery("")} box={{ x: x + width - 58, y: inset + inputTop + 34 + 6, width: 52, height: 28 }} />
      )}
      {results.map((marker, i) => (
        <SpatialButton key={marker.id} id={`${boardId}-result-${marker.id}`} label={[marker.label, marker.kind ? kinds?.[marker.kind]?.label : undefined].filter(Boolean).join(" · ")} variant="outline" size="sm" onPress={() => onPick(marker)} box={{ x, y: inset + top + i * 34, width, height: 28 }} />
      ))}
    </>
  );
}

/** The filter chips of the kinds, as a group of pressed toggles: a pressed kind is shown on the board. */
function MapLegend({ boardId, faceH, inset, metres, kinds, kindIds, hidden, onChange, top }: { boardId: string; faceH: number; inset: number; metres: number; kinds: Record<string, MapKind>; kindIds: readonly string[]; hidden: readonly string[]; onChange: (hidden: string[]) => void; top: number }) {
  const shownKinds = kindIds.filter((k) => !hidden.includes(k));
  return (
    <SpatialToggleGroup
      id={`${boardId}-legend`}
      label="Show on map"
      type="multiple"
      value={shownKinds}
      onValueChange={(value) => {
        const on = Array.isArray(value) ? value : [value];
        onChange(kindIds.filter((k) => !on.includes(k)));
      }}
      // Centred in its own row at the top of the water: `top` is the row's centre in the water's design px, and the
      // group's position is its centre, measured from the face's centre (y up).
      position={[-20 * metres, (faceH / 2 - inset - top) * metres, 0]}
      // Narrower than the zoom buttons' column, so the two rows never meet.
      scale={0.72}
    >
      {kindIds.map((k) => (
        <SpatialToggleGroupItem key={k} value={k} label={kinds[k].label ?? k} />
      ))}
    </SpatialToggleGroup>
  );
}

/** The pointer of a press, as the scene names it (a controller's ray has none of its own: its DOM event does). */
function pointerIdOf(e: { pointerId?: number; nativeEvent?: unknown }): number {
  if (e.pointerId !== undefined) return e.pointerId;
  const native = e.nativeEvent as { pointerId?: number } | undefined;
  return native?.pointerId ?? 0;
}

function SpatialGameMap<T = unknown>({
  id,
  label = "Map",
  mapWidth,
  mapHeight,
  background,
  regions,
  paths,
  markers,
  kinds,
  waypoint,
  player,
  selectedId: selectedProp,
  defaultSelectedId = null,
  onMarkerSelect,
  onClusterActivate,
  cluster = MAP_MARK.cluster.distance,
  lockedName = "???",
  material,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  width: widthMetres = BOARD_WIDTH_M,
  view: viewProp,
  defaultView,
  onViewChange,
  minZoom,
  maxZoom = 4,
  focusZoom,
  followPlayer = false,
  controls = true,
  search,
  legend,
  markerActions,
  hiddenKinds: hiddenProp,
  defaultHiddenKinds = [],
  onHiddenKindsChange,
}: SpatialGameMapProps<T>) {
  const boardId = id ?? `spatial-game-map-${React.useId()}`;
  const boardAnchor = React.useRef<THREE.Group>(null);
  const faceRef = React.useRef<THREE.Group>(null);
  const gl = useThree((state) => state.gl);
  const spatial = useOptionalSpatialContext();
  // The layer the HUD (search, chips, zoom buttons) draws over the marks: above every mark's step (MAP_LAYERS) of this face.
  const faceOrder = React.useContext(SpatialOrderContext);
  const hudOrder = faceOrder + 12;
  const { colors, tokens, px, read } = useGoozzSpatialTheme(material);
  // A web font only loads once something asks for it; the first paint may be in the fallback face and is redone.
  const fontsReady = useSpatialFontsReady(tokens.font.family, [tokens.font.weightRegular]);
  const image = useSpatialImage(background ?? "");

  const glass = colors.isGlass;
  const look = React.useMemo(() => mapLook(read), [read]);

  // The face is the map inside its border, at whatever design px its width shares out: one map unit is `unit`
  // design px, the zoom the 2D world's --z stands for. The height follows the map, as the rule's board fills
  // its box with the whole map. The marks keep the screen sizes their rule writes (a pin stays 30 × 38).
  const border = MAP_BOARD.border;
  const faceWidth = widthMetres / px(1);
  const fitUnit = (faceWidth - 2 * border) / mapWidth;
  const faceHeight = fitUnit * mapHeight + 2 * border;

  // The view: a window onto the map, its centre and its zoom. The zoom is the design px per map unit, `unit` below.
  // Its default is the whole map at the fill zoom, which is the board as it was: a map not told a view looks as before.
  const box = { w: faceWidth - 2 * border, h: faceHeight - 2 * border };
  const mapSize = { w: mapWidth, h: mapHeight };
  const fill = mapFillZoom(box.w, box.h, mapWidth, mapHeight);
  const { minZ, maxZ } = mapZoomRange(fill, minZoom, maxZoom);
  const focZ = mapFocusZoom(focusZoom, fill, minZ, maxZ);
  const [viewInner, setViewInner] = React.useState<MapView | null>(null);
  const rawView: MapView = viewProp ?? viewInner ?? { x: defaultView?.x ?? player?.x ?? mapWidth / 2, y: defaultView?.y ?? player?.y ?? mapHeight / 2, zoom: defaultView?.zoom ?? fill };
  const view = mapClampView(rawView, box, mapSize, minZ, maxZ);
  const viewRef = React.useRef(view);
  viewRef.current = view;
  const unit = view.zoom;
  // Where the map's point (0, 0) stands in the board, in design px from the board's top-left corner.
  const origin = mapOrigin(view, box);
  const setView = (next: MapView) => {
    const clamped = mapClampView(next, box, mapSize, minZ, maxZ);
    if (viewProp === undefined) setViewInner(clamped);
    onViewChange?.(clamped);
  };
  const zoomBy = (factor: number) => {
    const v = viewRef.current;
    setView(mapZoomAt(v, v.zoom * factor, box.w / 2, box.h / 2, box, mapSize, minZ, maxZ));
  };
  const findMe = () => setView(mapFindMe(player, viewRef.current, focZ, fill, mapSize));
  // A press on a bubble zooms into the places it gathers: the 2D onCluster's view, with no panel to keep clear.
  const zoomToCluster = (members: readonly MapMarkerLike[]) => {
    const xs = members.map((m) => m.x);
    const ys = members.map((m) => m.y);
    const v = viewRef.current;
    const spanX = Math.max(...xs) - Math.min(...xs) + 1;
    const spanY = Math.max(...ys) - Math.min(...ys) + 1;
    const z = mapClamp(Math.min((box.w * 0.5) / spanX, (box.h * 0.5) / spanY, v.zoom * 3), v.zoom * 1.6, maxZ);
    setView({ x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2, zoom: z });
  };
  // The marks in the window: a mark off the board is not drawn, as it would stand over the frame.
  const inWindow = (x: number, y: number) => {
    const m = MAP_MARK.marker.height;
    const px = origin.x + x * unit;
    const py = origin.y + y * unit;
    return px > -m && px < box.w + m && py > -m && py < box.h + m;
  };
  const followed = React.useRef<string | undefined>(undefined);
  React.useEffect(() => {
    if (!followPlayer || !player) return;
    const key = `${player.x},${player.y}`;
    if (followed.current === key) return;
    followed.current = key;
    setView({ ...viewRef.current, x: player.x, y: player.y });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [followPlayer, player?.x, player?.y]);
  // + and - zoom, 0 finds the player, while one of the map's own controls holds the focus (its mirror node names it).
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const focused = (document.activeElement as HTMLElement | null)?.closest?.("[data-spatial-mirror]")?.getAttribute("data-spatial-mirror") ?? "";
      if (!focused.startsWith(`${boardId}-`)) return;
      // A key typed into the search field is text, not a zoom.
      const el = document.activeElement as HTMLElement | null;
      if (el?.getAttribute("role") === "textbox" || el?.tagName === "INPUT" || el?.tagName === "TEXTAREA") return;
      if (e.key === "+" || e.key === "=") { e.preventDefault(); zoomBy(MAP_ZOOM_STEP); }
      else if (e.key === "-" || e.key === "_") { e.preventDefault(); zoomBy(1 / MAP_ZOOM_STEP); }
      else if (e.key === "0" || e.key === "Home") { e.preventDefault(); findMe(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // The width of a name and of a label, as the 2D component measures them: canvas text at the rule's sizes.
  const measure = React.useCallback((text: string) => measureCanvasText(`${MAP_BOARD.nameSize}px ${tokens.font.family}`, text), [tokens.font.family]);
  const measureLabel = React.useCallback((text: string) => measureCanvasText(`${MAP_MARK.label.size}px ${tokens.font.family}`, text), [tokens.font.family]);

  // The pins that show: not hidden, and not under the clouds of an undiscovered region.
  // The chips: a kind hidden from the board leaves its pins off it (and, when it held the chosen place, un-chooses it).
  const [hiddenInner, setHiddenInner] = React.useState<string[]>(defaultHiddenKinds);
  const hidden = hiddenProp ?? hiddenInner;
  const hiddenSet = React.useMemo(() => new Set(hidden), [hidden]);
  const kindIds = Object.keys(kinds ?? {});
  const showLegend = (legend ?? kindIds.length > 0) && kindIds.length > 0;
  const shown = React.useMemo(() => visibleMarkers(markers, regions, hiddenSet), [markers, regions, hiddenSet]);
  const [selectedInner, setSelectedInner] = React.useState<string | null>(defaultSelectedId);
  const selectedId = selectedProp !== undefined ? selectedProp : selectedInner;
  const select = (marker: MapMarkerLike) => {
    const next = selectedId === marker.id ? null : marker.id;
    if (selectedProp === undefined) setSelectedInner(next);
    onMarkerSelect?.(next === null ? null : (marker as MapMarker<T>));
    // A pin the place sheet would cover is brought up above it, as the sheet opens over the bottom of the board.
    if (next !== null) {
      const revealed = mapRevealView(viewRef.current, marker, box, mapSheetHeight(faceHeight), mapSize, minZ, maxZ);
      // Only a view that moves is reported: a pin the sheet does not cover leaves the view, and the status, as they were.
      const was = viewRef.current;
      if (revealed.x !== was.x || revealed.y !== was.y || revealed.zoom !== was.zoom) setView(revealed);
    }
  };
  const layout = React.useMemo(() => mapMarkerLayout(shown, unit, measureLabel, selectedId, cluster), [shown, unit, measureLabel, selectedId, cluster]);
  const selected = shown.find((marker) => marker.id === selectedId) ?? null;
  const deselect = React.useCallback(() => {
    if (selectedProp === undefined) setSelectedInner(null);
    onMarkerSelect?.(null);
  }, [selectedProp, onMarkerSelect]);
  // The search: the visible places whose name holds the query, six at most; a chosen one is selected and flown to.
  const [query, setQuery] = React.useState("");
  const q = query.trim().toLowerCase();
  const results = q ? shown.filter((marker) => marker.label.toLowerCase().includes(q)).slice(0, 6) : [];
  const chooseSearch = (marker: MapMarkerLike) => {
    if (selectedProp === undefined) setSelectedInner(marker.id);
    onMarkerSelect?.(marker as MapMarker<T>);
    setView({ x: marker.x, y: marker.y, zoom: Math.max(viewRef.current.zoom, focZ) });
    setQuery("");
  };
  const setHidden = (next: string[]) => {
    if (hiddenProp === undefined) setHiddenInner(next);
    onHiddenKindsChange?.(next);
    if (selected && selected.kind && next.includes(selected.kind)) {
      if (selectedProp === undefined) setSelectedInner(null);
      onMarkerSelect?.(null);
    }
  };
  const selectedRegion = selected ? (mapRegionAt(regions, selected.x, selected.y) as MapRegion | undefined) : undefined;
  const selectedRegionName = selectedRegion && selectedRegion.discovered !== false ? selectedRegion.name : undefined;

  // The names give way to the pins and the bubbles: the room the marks have taken is theirs first.
  const names = React.useMemo(
    () => mapRegionNames(regions ?? [], unit, measure, lockedName, layout.taken),
    // fontsReady lays the names out again once the real face has loaded
    [regions, unit, measure, lockedName, layout.taken, fontsReady],
  );

  // A drag on the water pans the map, and the wheel zooms about the pointer, as the 2D map does. The camera does not
  // orbit under either: the pointer is held (holdNavigation) from the press on, as the skill tree's stage holds it.
  const drag = React.useRef<{ id: number; start: { x: number; y: number }; view0: MapView; active: boolean } | null>(null);
  /** A point of the world as the water's design px from its own top-left corner. */
  const toWater = (point: { x: number; y: number; z: number } | undefined) => {
    const g = faceRef.current;
    if (!point || !g) return null;
    const local = g.worldToLocal(new THREE.Vector3(point.x, point.y, point.z));
    const unitM = px(1);
    return { x: local.x / unitM + faceWidth / 2 - border, y: faceHeight / 2 - local.y / unitM - border };
  };
  const onFaceDown = (e: SpatialSurfacePointerEvent) => {
    if (drag.current) return;
    const p = toWater(e.point);
    if (!p) return;
    const id = pointerIdOf(e);
    spatial?.holdNavigation?.(id);
    drag.current = { id, start: p, view0: viewRef.current, active: false };
  };
  const onFaceMove = (e: SpatialSurfacePointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== pointerIdOf(e)) return;
    const p = toWater(e.point);
    if (!p) return;
    const dx = p.x - d.start.x, dy = p.y - d.start.y;
    if (!d.active) {
      if (Math.hypot(dx, dy) < 6) return;
      d.active = true;
      try {
        gl.domElement.setPointerCapture(d.id);
      } catch {
        /* a pointer that is already up cannot be held: the drag ends on its own */
      }
    }
    setView(mapPanView(d.view0, dx, dy, box, mapSize, minZ, maxZ));
  };
  const onFaceUp = (e: SpatialSurfacePointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== pointerIdOf(e)) return;
    spatial?.releaseNavigation?.(d.id);
    drag.current = null;
  };
  const onFaceWheel = (e: SpatialSurfaceWheelEvent) => {
    const p = toWater(e.point);
    if (!p) return;
    const v = viewRef.current;
    setView(mapZoomAt(v, v.zoom * mapWheelFactor(e.deltaY, e.deltaMode), p.x, p.y, box, mapSize, minZ, maxZ));
  };

  // The map's own controls, in the water's design px: a label that stands under one of them is not drawn.
  const hudRects: { x: number; y: number; w: number; h: number }[] = [];
  if (controls) hudRects.push({ x: box.w - 60, y: 12, w: 48, h: 132 });
  if (showLegend) hudRects.push({ x: 12, y: 12, w: box.w - 72, h: 34 });
  if (search) {
    const inputTop = showLegend ? 12 + 40 : 12;
    hudRects.push({ x: 12, y: inputTop, w: Math.min(box.w - 24, 260), h: 34 });
    if (results.length) hudRects.push({ x: 12, y: inputTop + 40, w: Math.min(box.w - 24, 260), h: results.length * 34 });
  }
  const covers = (x: number, y: number, w: number, h: number) => {
    const r = { x: origin.x + x, y: origin.y + y, w, h };
    return hudRects.some((o) => r.x < o.x + o.w && o.x < r.x + r.w && r.y < o.y + o.h && o.y < r.y + r.h);
  };

  const paint = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      paintMapBoard(ctx, k, {
        box: { x: border * k, y: border * k, w: (faceWidth - 2 * border) * k, h: (faceHeight - 2 * border) * k },
        radius: Math.max(0, (tokens.radius.lg - border) * k),
        water: look.water,
        background: image || null,
        unit: unit * k,
        origin: { x: (border + origin.x) * k, y: (border + origin.y) * k },
        mapSize: { w: mapWidth * unit * k, h: mapHeight * unit * k },
        regions: (regions ?? []).filter((region) => region.discovered !== false).map((region) => ({ points: region.points, ...mapRegionLook(read, region.color) })),
        paths: (paths ?? []).map((path) => ({ points: path.points, colour: mapPathLook(read, path.color), width: path.width ?? MAP_BOARD.pathWidth, dashed: !!path.dashed })),
        fog: (regions ?? []).filter((region) => region.discovered === false).map((region) => ({ points: region.points })),
        fogColour: look.fog,
        pathShadow: look.pathShadow,
        fogStroke: look.fogStroke,
        fogShadow: look.fogShadow,
        names,
        name: {
          size: MAP_BOARD.nameSize,
          weight: tokens.font.weightRegular,
          lineHeight: tokens.font.lineHeight,
          family: tokens.font.family,
          colour: look.name,
          stroke: look.nameStroke,
          shadows: look.nameShadow,
          spacing: MAP_BOARD.nameSpacing,
        },
        fogName: {
          colour: look.fogNameText,
          borderColour: glass ? look.glassFogNameBorder : look.fogNameBorder,
          background: look.fogNameBackground,
          glassBackground: look.glassFogNameBackground,
          borderWidth: MAP_BOARD.fogNameBorder,
          padX: MAP_BOARD.fogNamePadX,
          padY: MAP_BOARD.fogNamePadY,
        },
        sheen: glass ? { alpha: tokens.glass.sheenAlpha, fade: tokens.glass.sheenFade } : null,
      });
    },
    [border, faceWidth, faceHeight, tokens, glass, look, image, unit, origin.x, origin.y, mapWidth, mapHeight, regions, paths, read, names],
  );

  return (
    <group ref={boardAnchor} position={position} rotation={rotation} scale={scale} name={boardId} userData={{ spatialLabel: label }}>
      <SpatialSurface
        ref={faceRef}
        size={[widthMetres, faceHeight * px(1)]}
        tone="surface"
        finish="plain"
        relief="raised"
        material={material}
        radius={tokens.radius.lg}
        border={border}
        depth={MAP_BOARD.depth}
        animate={false}
        paint={paint}
        handlers={{ onPointerDown: onFaceDown, onPointerMove: onFaceMove, onPointerUp: onFaceUp, onPointerCancel: onFaceUp, onWheel: onFaceWheel }}
      >
        {/* The marks are clipped to the water: a label or a pin the view has carried past its edge is not drawn over the frame. */}
        <SpatialWindow size={{ width: box.w, height: box.h }} radius={Math.max(0, tokens.radius.lg - border)}>
        <group position={[(origin.x + border) * px(1), -(origin.y + border) * px(1), 0]}>
        {layout.singles.filter((marker) => inWindow(marker.x, marker.y)).map((marker) => (
          <MapPin
            key={marker.id}
            boardId={boardId}
            marker={marker}
            icon={mapMarkerIcon(marker, kinds)}
            side={layout.labels.get(marker.id) ?? null}
            selected={marker.id === selectedId}
            unit={unit}
            kindLabel={marker.kind ? kinds?.[marker.kind]?.label : undefined}
            colour={mapMarkColour(read, mapMarkerColour(marker, kinds))}
            look={look}
            onSelect={select}
            covers={covers}
          />
        ))}
        {layout.clusters.filter((gathered) => inWindow(gathered.x, gathered.y)).map((gathered) => (
          <MapCluster
            key={gathered.id}
            boardId={boardId}
            cluster={gathered}
            label={`${gathered.members.length} places: ${gathered.members.map((member) => member.label).join(", ")}. Zoom in`}
            unit={unit}
            colour={mapMarkColour(
              read,
              gathered.members.every((member) => member.kind === gathered.members[0].kind)
                ? mapMarkerColour(gathered.members[0], kinds)
                : "var(--gz-surface-top)",
            )}
            read={read}
            onActivate={(members) => {
              zoomToCluster(members);
              onClusterActivate?.(members as MapMarker<T>[]);
            }}
          />
        ))}
        {player && (
          <MapPlayerMark boardId={boardId} x={player.x} y={player.y} heading={player.heading} label={player.label} icon={player.icon} unit={unit} look={look} />
        )}
        {waypoint && <MapWaypointMark boardId={boardId} point={waypoint} unit={unit} look={look} />}
        </group>
        </SpatialWindow>
        {/* The HUD stands over the marks: its own step of the face, above every pin, label and bubble. */}
        <SpatialOrderContext.Provider value={hudOrder}>
        {showLegend && (
          <MapLegend
            boardId={boardId}
            faceH={faceHeight}
            inset={border}
            metres={px(1)}
            kinds={kinds ?? {}}
            kindIds={kindIds}
            hidden={hidden}
            onChange={setHidden}
            top={12 + 14}
          />
        )}
        {search && (
          <MapSearch
            boardId={boardId}
            box={box}
            inset={border}
            placeholder={typeof search === "string" ? search : "Search places"}
            query={query}
            results={results}
            kinds={kinds}
            top={showLegend ? 12 + 40 + 40 : 12 + 40}
            inputTop={showLegend ? 12 + 40 : 12}
            onQuery={setQuery}
            onPick={chooseSearch}
          />
        )}
        {controls && <MapControls boardId={boardId} box={box} inset={border} canIn={unit < maxZ - 1e-6} canOut={unit > minZ + 1e-6} hasPlayer={!!player} onIn={() => zoomBy(MAP_ZOOM_STEP)} onOut={() => zoomBy(1 / MAP_ZOOM_STEP)} onFind={findMe} />}
        </SpatialOrderContext.Provider>
      </SpatialSurface>
      {selected && (
        <PlaceSheet
          boardId={boardId}
          boardAnchor={boardAnchor}
          mapHeight={faceHeight}
          marker={selected}
          icon={mapMarkerIcon(selected, kinds)}
          kindLabel={selected.kind ? kinds?.[selected.kind]?.label : undefined}
          regionName={selectedRegionName}
          colour={mapMarkColour(read, mapMarkerColour(selected, kinds))}
          read={read}
          onClose={deselect}
          actions={markerActions ? React.Children.toArray(markerActions(selected as MapMarker<T>)) : undefined}
        />
      )}
    </group>
  );
}


/** The sheet a chosen place opens: the layer the 2D map's panel (.gz-map__panel, gz-map-sheet-in) is drawn as, and nothing else — its board is PlaceSheetBoard, the layer's child. */
function PlaceSheet({
  boardId,
  boardAnchor,
  mapHeight,
  marker,
  icon,
  kindLabel,
  regionName,
  colour,
  read,
  onClose,
  actions,
}: {
  boardId: string;
  boardAnchor: React.RefObject<THREE.Group | null>;
  /** The buttons of the place (markerActions), laid out in a row under its description. */
  actions?: React.ReactNode[];
  /** The map's own height in design px, border included: the sheet grows to half of it, and no further. */
  mapHeight: number;
  marker: MapMarkerLike;
  /** The icon the chip of --kc draws: the marker's own, or its kind's (mapMarkerIcon). A string is an image URL, which no WebGL face rasterises. */
  icon: React.ReactNode;
  kindLabel: string | undefined;
  regionName: string | undefined;
  colour: string;
  read: CssRead;
  onClose: () => void;
}) {
  return (
    // The kind the rule matches: the 2D map opens its place panel as a sheet (gz-map-sheet-in), and the layer
    // is the sheet's — its face, its slide in from its edge, its place at the foot of the board and its
    // dismissal are the layer's, once. The 2D panel takes no veil: not modal. It grows with the place it shows
    // to half the map and no further (mapSheetHeight); what is past that scrolls, as the rule's overflow does.
    <SpatialLayer
      kind="sheet"
      size={{ width: MAP_PANEL.width, height: "auto" }}
      maxHeight={mapSheetHeight(mapHeight)}
      anchor={boardAnchor}
      side="bottom"
      open
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
      label={marker.label}
      modal={false}
    >
      <PlaceSheetBoard boardId={boardId} marker={marker} icon={icon} kindLabel={kindLabel} regionName={regionName} colour={colour} read={read} onClose={onClose} actions={actions} />
    </SpatialLayer>
  );
}

/**
 * The board of the sheet (.gz-map__panel): the art of the place on its sunken strip, the chip of --kc with the
 * place's icon and its title, the small of its kind and region, its second line, its description under the dashed
 * edge — and the close disc, which speaks to the mirror as the 2D component's own button. It stands inside the
 * sheet's layer, where the room a layer gives its content and the frame of its board are: read anywhere else
 * there is none, and the sheet never showed.
 */
function PlaceSheetBoard({
  boardId,
  marker,
  icon,
  kindLabel,
  regionName,
  colour,
  read,
  onClose,
  actions = [],
}: {
  boardId: string;
  marker: MapMarkerLike;
  /** The buttons of the place: each is given its slot in the row under the description (a SpatialButton takes a box). */
  actions?: React.ReactNode[];
  /** The icon the chip of --kc draws: the marker's own, or its kind's (mapMarkerIcon). A string is an image URL, which no WebGL face rasterises. */
  icon: React.ReactNode;
  kindLabel: string | undefined;
  regionName: string | undefined;
  colour: string;
  read: CssRead;
  onClose: () => void;
}) {
  const { tokens, px, colors } = useGoozzSpatialTheme();
  const panel = MAP_PANEL;
  const pad = LAYER_RULE.sheet.padding;
  // What the sheet holds draws by the layer's own order, as the paint and the text of any layer do: a number of
  // its own (the picture's edge, the close disc) stood under the face of the sheet.
  const order = React.useContext(SpatialOrderContext);
  const closeId = `${boardId}-close`;
  const { state, pointerHandlers } = useSpatialControl({ id: closeId, label: `Close ${marker.label}`, role: "button", onPress: onClose });
  const space = useSpatialLayerSpace();
  const frame = useSpatialFrame();
  // A web font only loads once something asks for it; the lines are measured again once the real face has loaded.
  const fontsReady = useSpatialFontsReady(tokens.font.family, [tokens.font.weightRegular]);
  const subtitle = [kindLabel, regionName].filter(Boolean).join(" · ");
  const small = React.useMemo(
    () => measureTextBlock(subtitle, { size: panel.subtitleSize, weight: tokens.font.weightRegular, lineHeight: panel.titleLineHeight }, tokens.font.family),
    [subtitle, panel.subtitleSize, panel.titleLineHeight, tokens.font, fontsReady],
  );
  const line = React.useMemo(
    () => (typeof marker.subtitle === "string" ? measureTextBlock(marker.subtitle, { size: panel.subSize, weight: tokens.font.weightRegular, lineHeight: tokens.font.lineHeight }, tokens.font.family) : null),
    [marker.subtitle, panel.subSize, tokens.font],
  );
  const description = React.useMemo(
    () =>
      typeof marker.description === "string"
        ? measureTextBlock(marker.description, { size: panel.descSize, weight: tokens.font.weightRegular, lineHeight: tokens.font.lineHeight }, tokens.font.family, frame?.width)
        : null,
    [marker.description, panel.descSize, tokens.font, frame?.width, fontsReady],
  );
  const title = React.useMemo(
    () => measureTextBlock(marker.label, { size: panel.titleSize, weight: tokens.font.weightRegular, lineHeight: panel.titleLineHeight }, tokens.font.family),
    [marker.label, panel.titleSize, panel.titleLineHeight, tokens.font, fontsReady],
  );
  if (!frame || !space) return null;
  const innerW = frame.width;
  const hasImage = typeof marker.image === "string";
  const headHeight = Math.max(panel.iconSide, title.height + small.height + (small.height ? 2 : 0));
  const blocks: LayoutItem[] = [
    ...(hasImage ? [{ width: "fill" as const, height: panel.imageHeight }] : []),
    { width: "fill" as const, height: headHeight },
    // The place's own buttons come straight under its heading: a sheet that scrolls keeps them in view.
    ...(actions.length ? [{ width: "fill" as const, height: ACTION_ROW }] : []),
    ...(line ? [{ width: "fill" as const, height: line.height }] : []),
    ...(description ? [{ width: "fill" as const, height: panel.descEdge + panel.descGapTop + description.height }] : []),
  ];
  const rows = layoutColumn({ width: innerW, height: blocks.reduce((sum, b) => sum + (b.height as number), 0) + panel.gap * (blocks.length - 1) }, blocks, { gap: panel.gap, align: "start" });
  const headBox = rows[hasImage ? 1 : 0];
  const iconCentre = { x: headBox.x + panel.iconSide / 2, y: headBox.y + panel.iconSide / 2 };
  const titleBox = { x: headBox.x + panel.iconSide + panel.headGap, y: headBox.y };
  const firstAfterHead = hasImage ? 2 : 1;
  const subBox = rows[firstAfterHead + (actions.length ? 1 : 0)];
  // The description follows the second line when the place has one, and the head when it has none: the rows are only the blocks that exist.
  const actionsBox = actions.length ? rows[firstAfterHead] : null;
  const descBox = rows[firstAfterHead + (actions.length ? 1 : 0) + (line ? 1 : 0)];
  // In the frame of the content, which starts inside the sheet's padding and ends before its scrollbar: 10px in from the edge the padding keeps, at the rule's top.
  const closeBox = { x: innerW - panel.closeRight - panel.closeSide, y: panel.closeTop - pad.top, width: panel.closeSide, height: panel.closeSide };
  const discPaint = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      // The canvas is the disc and 2px round it: the disc is drawn from there, over its own hit volume and cast.
      ctx.translate(2 * k, 2 * k);
      paintCloseDisc(ctx, {
        side: panel.closeSide,
        border: panel.closeBorder,
        background: mapMarkColour(read, PANEL_LOOK.panelBackground),
        outline: colors.outline,
        ring: colors.ring,
        focused: false,
        focusRing: 3,
        focusOffset: 2,
        shadow: panel.closeShadow,
        scale: k,
      });
    },
    [panel.closeSide, panel.closeBorder, panel.closeShadow, read, colors.outline, colors.ring],
  );
  const ink = React.useContext(SpatialInkContext) ?? colors.text;
  return (
    <>
      {/* .gz-map__panel-image: the art of the place, cover, over a 2.5px outline, on the sunken surface. */}
      {hasImage && (
        <group position={frame.place({ x: -pad.left, y: -pad.top, width: innerW + pad.left + pad.right, height: panel.imageHeight })}>
          <SpatialImage src={marker.image as string} size={{ width: innerW + pad.left + pad.right, height: panel.imageHeight }} fit="cover" color={colors.surfaceSunken} />
          <mesh position={[0, (panel.imageHeight / 2 - panel.imageBorder / 2) * px(1), SPATIAL_PLANE_GAP]} renderOrder={order + 4}>
            <planeGeometry args={[(innerW + pad.left + pad.right) * px(1), panel.imageBorder * px(1)]} />
            <SpatialUnlitMaterial color={colors.outline} />
          </mesh>
        </group>
      )}
      {/* .gz-map__panel-head: the chip of --kc and its icon, the title, and the small of its kind and region. */}
      <group position={frame.place({ x: headBox.x, y: headBox.y, width: panel.iconSide, height: panel.iconSide })}>
        <SpatialPaint
          size={{ width: panel.iconSide, height: panel.iconSide }}
          paint={(ctx, k) => paintPanelIcon(ctx, { box: { x: 0, y: 0, w: panel.iconSide * k, h: panel.iconSide * k }, colour, outline: colors.outline, scale: k })}
        />
      </group>
      {icon != null && typeof icon !== "string" && (
        <SpatialIcon icon={icon} size={panel.iconSide - 2 * panel.iconPad} at={iconCentre} lift={2} />
      )}
      <SpatialText variant="title" box={{ x: titleBox.x, y: titleBox.y, width: Math.max(0, innerW - panel.headRoom - panel.iconSide - panel.headGap), height: title.height }} maxWidth={Math.max(0, innerW - panel.headRoom - panel.iconSide - panel.headGap)}>
        {marker.label}
      </SpatialText>
      {subtitle && (
        <group position={frame.place({ x: titleBox.x, y: titleBox.y + title.height, width: small.width, height: small.height })}>
          <SpatialPaint
            size={{ width: small.width + 2, height: small.height + 2 }}
            paint={(ctx, k) => paintTextBlock(ctx, small, { size: panel.subtitleSize, weight: tokens.font.weightRegular, lineHeight: panel.titleLineHeight }, tokens.font.family, colors.textMuted, { x: k, y: k }, "left", k, {})}
          />
        </group>
      )}
      {/* .gz-map__panel-sub: the place's own second line. */}
      {line && (
        <group position={frame.place({ x: 0, y: subBox.y, width: line.width, height: line.height })}>
          <SpatialPaint
            size={{ width: line.width + 2, height: line.height + 2 }}
            paint={(ctx, k) => paintTextBlock(ctx, line, { size: panel.subSize, weight: tokens.font.weightRegular, lineHeight: tokens.font.lineHeight }, tokens.font.family, ink, { x: k, y: k }, "left", k, {})}
          />
        </group>
      )}
      {/* .gz-map__panel-desc: the text of the place, under the rule's dashed edge. */}
      {actionsBox && (
        <>
          {actions.map((child, i) => {
            const slot = innerW / actions.length;
            if (!React.isValidElement(child)) return null;
            return React.cloneElement(child as React.ReactElement<{ box?: SpatialBox }>, { key: i, box: { x: i * slot + ACTION_GAP / 2, y: actionsBox.y, width: slot - ACTION_GAP, height: ACTION_ROW } });
          })}
        </>
      )}
      {description && (
        <group position={frame.place({ x: 0, y: descBox.y, width: innerW, height: panel.descEdge + panel.descGapTop + description.height })}>
          <SpatialPaint
            size={{ width: innerW, height: panel.descEdge + panel.descGapTop + description.height }}
            paint={(ctx, k) => {
              paintPolyline(ctx, [{ x: k, y: (panel.descEdge / 2) * k }, { x: innerW * k, y: (panel.descEdge / 2) * k }], panel.descEdge * k, mapPanelDivider(read), { dash: [3 * panel.descEdge * k, 3 * panel.descEdge * k] });
              paintTextBlock(ctx, description, { size: panel.descSize, weight: tokens.font.weightRegular, lineHeight: tokens.font.lineHeight }, tokens.font.family, ink, { x: 0, y: (panel.descEdge + panel.descGapTop) * k }, "left", k, {});
            }}
          />
        </group>
      )}
      {/* .gz-map__panel-close: the close disc of the rule, over its 0 2px shadow, with the kit's own × in it. */}
      <group position={frame.place(closeBox)}>
        {/* The volume the 2D button takes; with the keyboard on it, the foundation's own focus ring. */}
        <SpatialSurface size={[panel.closeSide * px(1), panel.closeSide * px(1)]} shape="rect" radius={panel.closeSide / 2} finish="none" relief="flat" animate={false} handlers={pointerHandlers} hitPadding={0} focus={state.focused} />
        <SpatialCast size={[panel.closeSide * px(1), panel.closeSide * px(1)]} radius={panel.closeSide / 2} shadow={`0 ${panel.closeShadow[1]}px 0 ${colors.outline}`} />
        <SpatialPaint
          size={{ width: panel.closeSide + 4, height: panel.closeSide + 4 }}
          paint={discPaint}
          z={SPATIAL_PLANE_GAP}
          renderOrder={order + DISC_ORDER}
        />
      </group>
      <SpatialGlyph glyph="close" size={panel.closeGlyph} tone="auto" at={{ x: closeBox.x + panel.closeSide / 2, y: closeBox.y + panel.closeSide / 2 }} lift={3} />
    </>
  );
}

export { SpatialGameMap };
```

npm: `import { SpatialGameMap } from "@0xtrou/goozz-ui/spatial"` (after `npm install @0xtrou/goozz-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).
