var e=`import * as React from "react";
import { useArt } from "@/docs/art/plate";
import type { MapMarker, MapPoint } from "@/components/ui/game-map";
import { Button } from "@/components/ui/button";
import { SpatialButton, SpatialGameMap, iconMarkup } from "@/spatial";
import { villageMapImage } from "@/docs/art/map";
import { useMaterial } from "@/docs/site/palette";
import type { MapView } from "@/spatial/game-map-state";
import { GoozzConsole, DemoField, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { KINDS, MAP_H, MAP_W, MARKERS, PLAYER_ICON, REGIONS, ROUTE } from "./map-data";

/** Where the player stands, as the 2D demo holds it. */
const PLAYER = { x: 520, y: 300, heading: 120, label: "Mai (you)" };

/** The ferry across the river: the one solid route of the board, the kind its dashed ones are dashed against. */
const FERRY = { id: "ferry", label: "River ferry", points: [[300, 560], [420, 600]] as MapPoint[] };



/** The places of the 2D demo, each where the 2D demo has it: "Your house" with its picture as an image URL, the only form a
 *  WebGL face draws (the 2D demo gives the same painted picture as a React node, <Scene />). */
const placesWith = (homePicture: string) => MARKERS.map((marker) => (marker.id === "home" ? { ...marker, image: homePicture } : marker));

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
  const art = useArt();
  // The village map and home picture of the 2D demo, as the image URLs a WebGL face draws: the map's terrain and painted
  // objects are put together on a canvas once, again when the material changes.
  const material = useMaterial();
  const [mapArt, setMapArt] = React.useState<string>();
  React.useEffect(() => {
    let live = true;
    villageMapImage(material, iconMarkup).then((url) => live && setMapArt(url), (error: unknown) => console.error("The village map could not be drawn", error));
    return () => { live = false; };
  }, [material]);
  const homePicture = art("village-scene");
  const places = React.useMemo(() => placesWith(homePicture), [homePicture]);
  const underClouds = regions.filter((region) => region.discovered === false).length;
  const cloudsAtFirst = REGIONS.filter((region) => region.discovered === false).length;
  const chosen = places.find((marker: MapMarker) => marker.id === selected);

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
        background={mapArt}
        regions={regions}
        paths={[...ROUTE, FERRY]}
        markers={places}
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