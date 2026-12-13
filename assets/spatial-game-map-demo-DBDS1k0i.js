var e=`import * as React from "react";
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
        if (live) setUrl(\`data:image/svg+xml,\${encodeURIComponent(svg)}\`);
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
  const travelNote = travel ? \` · travel to \${travel}\` : "";
  // The view the map reports after each change: its zoom and the map point at its centre, read on the status line.
  const [view, setViewReport] = React.useState<MapView | null>(null);
  // The kinds the chips hide, reported on the status line.
  const [hiddenKinds, setHiddenKinds] = React.useState<string[]>([]);
  const hiddenNote = hiddenKinds.length ? \` · hidden \${hiddenKinds.join(", ")}\` : "";
  const viewNote = view ? \` · zoom \${view.zoom.toFixed(2)} · centre \${Math.round(view.x)}, \${Math.round(view.y)}\` : "";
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
            {underClouds ? \`Explore (\${underClouds} under clouds)\` : "Everything explored"}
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
          ? \`\${chosen.label}\${waypoint ? " · waypoint set" : ""}\${clusterNote ? \` · \${clusterNote}\` : ""}\${hiddenNote}\${travelNote}\${viewNote}\`
          : \`\${regions.length - underClouds} of \${regions.length} regions named\${waypoint ? " · waypoint set" : ""}\${clusterNote ? \` · \${clusterNote}\` : ""}\${hiddenNote}\${travelNote}\${viewNote}\`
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
        onClusterActivate={(members) => setClusterNote(\`bubble of \${members.length}: \${members.map((m) => m.label).join(", ")}\`)}
        onViewChange={setViewReport}
        position={[0, 0.52, 0.15]}
        rotation={[-0.4, 0, 0]}
      />
    </SpatialDemoFrame>
  );
}
`;export{e as default};