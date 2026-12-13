var e=`import * as React from "react";
import { SpatialIcon, SpatialPlotGrid, SpatialText, type SpatialPlotTile, useGoozzSpatialTheme } from "@/spatial";
import { SpatialSurface } from "@/spatial/surface";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { fitStage } from "@/docs/spatial/stage-fit";
import { plotName } from "@/spatial/plot-grid-state";
import type { GameItem } from "@/components/ui/game-core";
import { Grain, Pumpkin } from "@/docs/art";
import { WateringCan } from "@/docs/art/game";
import { RICE } from "@/docs/examples/plot-grid-data";

/** The board: four plots to a row (336px) and two rows, and the bag under them, as the rule stacks them. */
const FRAME = fitStage(360, 340, { distance: 1.8 });
/** The content (the grid and the bag under it) is centred in the frame: its centre sits 34 design px below the board's. */
const SHIFT = 34;
/** One design px in metres (the kit's). */
const PX = 0.00375;
/** The reference time the growing plots are planted at (epoch ms): thirty seconds ago, ripe in ninety. */
const T0 = Date.now();


const PLOTS: SpatialPlotTile<null>[] = [
  { id: "p1", state: "locked" },
  { id: "p2", state: "empty" },
  { id: "p3", state: "tilled", watered: true },
  { id: "p4", state: "planted", crop: RICE },
  { id: "p5", state: "growing", crop: RICE, plantedAt: T0 - 30000, endsAt: T0 + 90000 },
  { id: "p6", state: "ready", crop: RICE },
  { id: "p7", state: "withered", crop: RICE },
  { id: "p8", state: "empty" },
];

const BAG: GameItem[] = [
  { id: "seed", name: "Rice seed", icon: <Grain />, quantity: 4 },
  { id: "water", name: "Water", icon: <WateringCan />, quantity: 2 },
  { id: "pumpkin", name: "Pumpkin", icon: <Pumpkin />, quantity: 1 },
];

/** An item of the bag: a press-and-drag token. It announces the drag to the plots with the window events the 2D bag uses. */
function ItemToken({ item, x, y, label }: { item: GameItem; x: number; y: number; label: string }) {
  const { tokens } = useGoozzSpatialTheme();
  const side = 56;
  const [dragging, setDragging] = React.useState(false);
  const announce = React.useCallback((type: string, e: PointerEvent) => {
    window.dispatchEvent(new CustomEvent(type, { detail: { item, x: e.clientX, y: e.clientY } }));
  }, [item]);
  return (
    <group position={[x * PX, y * PX, 0]}>
      <SpatialSurface
        size={[side * PX, side * PX]}
        tone="surface"
        finish="card"
        relief="raised"
        depth={3}
        radius={tokens.radius.md}
        border={tokens.border.thin}
        band={0}
        animate={false}
        state={dragging ? "pressed" : "rest"}
        handlers={{
          onPointerDown: () => {
            setDragging(true);
            const move = (e: PointerEvent) => announce("gz-item-drag", e);
            const up = (e: PointerEvent) => {
              window.removeEventListener("pointermove", move);
              window.removeEventListener("pointerup", up);
              setDragging(false);
              announce("gz-item-drop", e);
              announce("gz-item-dragend", e);
            };
            window.addEventListener("pointermove", move);
            window.addEventListener("pointerup", up);
          },
        }}
      >
        <SpatialIcon icon={item.icon} size={side - 16} />
        <SpatialText variant="tiny" align="center" box={{ x: 0, y: side + 2, width: side, height: 14 }} maxWidth={side}>
          {label}
        </SpatialText>
      </SpatialSurface>
    </group>
  );
}

export default function SpatialPlotGridDemo() {
  const [tiles, setTiles] = React.useState(PLOTS);
  const [status, setStatus] = React.useState("Press a plot to use the hoe, or drag an item from the bag onto one.");
  const nameOf = (id: string) => {
    const index = tiles.findIndex((t) => t.id === id);
    return index < 0 ? id : plotName(tiles[index], index);
  };
  return (
    <SpatialDemoFrame status={status} camera={FRAME.camera} target={FRAME.target} orbit={FRAME.orbit}>
      <GoozzConsole />
      <group position={[FRAME.position[0], FRAME.position[1] + SHIFT * PX * FRAME.scale, FRAME.position[2]]} scale={FRAME.scale}>
        <SpatialPlotGrid
          id="demo-plots"
          tiles={tiles}
          columns={4}
          tool="hoe"
          onTileAction={(tile) => setStatus(\`Used: \${nameOf(tile.id)}.\`)}
          onTilesAction={(touched) => setStatus(\`Painted: \${touched.length} plots.\`)}
          onDropItem={(tile, item) => {
            setStatus(\`Dropped \${item.name} on \${nameOf(tile.id)}.\`);
            setTiles((current) => current.map((t) => (t.id === tile.id && t.state === "empty" ? { ...t, state: "planted", crop: RICE } : t)));
          }}
        />
        {BAG.map((item, i) => (
          <ItemToken key={item.id} item={item} label={item.name} x={(i - 1) * 72} y={-184 / 2 - 40} />
        ))}
      </group>
    </SpatialDemoFrame>
  );
}
`;export{e as default};