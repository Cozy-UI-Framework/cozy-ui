var e=`// The kit's plot grid with real depth (.gz-plot in components.css, its Liquid Glass half in glass.css, drawn in 2D by
// src/components/ui/plot-grid.tsx): a sunken tray of tiles, each tile a face in its state's own colour (tilled, planted,
// growing, ready, withered, locked), a crop standing in it at its growth stage, and a ring of progress on a growing one.
// A press on a tile is a click; a drag across tiles paints them and reports once on release; a drag from an item bag
// (the window's gz-item-drag, gz-item-drop and gz-item-dragend, as the 2D grid listens for them) drops the item on the
// tile under the pointer. The arithmetic is plot-grid-state.ts; every plot is a control on the DOM mirror, in a group
// named as the 2D grid is.
import * as React from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { cssColorText, withVars } from "../css";
import { SpatialIcon } from "../icon";
import { useSpatialControl, useSpatialGroup } from "../input";
import { prefersReducedMotion, type GoozzSpatialMaterial } from "../material";
import { SpatialSurface, SpatialSurfaceFrameContext, useSpatialFrame, type SpatialBox } from "../surface";
import { SpatialText } from "../text";
import { useGoozzSpatialTheme } from "../theme";
import { useSpatialNow } from "../use-now";
import { paintBackground } from "../gradient";
import { drawRoundedRect } from "../paint";
import {
  PLOT,
  PLOT_FACE,
  PLOT_GRID_LABELS,
  PLOT_WATERED,
  effectiveState,
  gridSize,
  gridSlot,
  isStroke,
  plotAriaLabel,
  plotProgress,
  stageIndex,
  stepIndex,
  strokeAdd,
  tileWidth,
  type PlotGridLabels,
  type PlotState,
} from "../plot-grid-state";
import type { GameItem } from "@/components/ui/game-core";
import { centredFrame } from "../frame";

/** One plot: its state, its crop, when it was planted and when it is ripe, and what it is marked with. */
export type SpatialPlotTile<T = unknown> = {
  id: string;
  state: PlotState;
  crop?: { name: string; icon?: React.ReactNode; stageIcons?: React.ReactNode[] };
  plantedAt?: number;
  endsAt?: number;
  watered?: boolean;
  fertilized?: boolean;
  /** Name on the mirror, e.g. "Plot B2". Default "Plot {n}". */
  label?: string;
  data?: T;
};

export type SpatialPlotGridProps<T = unknown> = {
  /** Stable id for SpatialA11yMirror: automatic when omitted. */
  id?: string;
  /** The plots in reading order, row by row. */
  tiles: SpatialPlotTile<T>[];
  columns?: number;
  tileSize?: number;
  tool?: unknown;
  onTileAction?: (tile: SpatialPlotTile<T>, tool: unknown) => void;
  onTilesAction?: (tiles: SpatialPlotTile<T>[], tool: unknown) => void;
  onDropItem?: (tile: SpatialPlotTile<T>, item: GameItem) => void;
  onTileReady?: (tile: SpatialPlotTile<T>) => void;
  selectedId?: string | null;
  paint?: boolean;
  labels?: Partial<PlotGridLabels>;
  material?: GoozzSpatialMaterial;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  box?: SpatialBox;
};

const DROP_EVENTS = ["gz-item-drag", "gz-item-drop", "gz-item-dragend"] as const;

/** The tile's face and wall, as its state draws them (the rule's words, read through the theme). */
function tileWords(state: PlotState, watered: boolean | undefined): { face: string; wall: string } {
  if (watered && (state === "tilled" || state === "planted" || state === "growing" || state === "ready")) return PLOT_WATERED;
  return PLOT_FACE[state];
}

type TileProps<T> = {
  tile: SpatialPlotTile<T>;
  /** The plot's name on the mirror: its state, crop and growth, as the 2D aria-label names it. */
  label: string;
  state: PlotState;
  now: number;
  x: number;
  y: number;
  size: number;
  labels: PlotGridLabels;
  groupId: string;
  selected: boolean;
  dropOver: boolean;
  material?: GoozzSpatialMaterial;
  onPress: (tile: SpatialPlotTile<T>) => void;
  onEnter: (tile: SpatialPlotTile<T>) => void;
  onDown: (tile: SpatialPlotTile<T>) => void;
  register: (id: string, object: THREE.Group | null) => void;
};

/** One plot: a control on the mirror, a tile whose face is its state's, and what stands in it. */
function PlotTile<T>({ tile, label, state, now, x, y, size, labels, groupId, selected, dropOver, material, onPress, onEnter, onDown, register }: TileProps<T>) {
  const { tokens, px, read } = useGoozzSpatialTheme(material);
  const frame = useSpatialFrame();
  const controlId = \`\${groupId}-plot-\${tile.id}\`;
  const { state: control, pointerHandlers } = useSpatialControl({
    id: controlId,
    label,
    disabled: state === "locked",
    onPress: () => onPress(tile),
  });
  const words = tileWords(state, tile.watered);
  const reads = withVars(read, {});
  const face = cssColorText(words.face, reads);
  const wall = cssColorText(words.wall, reads);
  const progress = state === "growing" ? plotProgress(tile, now) : state === "ready" ? 1 : 0;
  const stages = tile.crop?.stageIcons;
  const stage = stages?.length ? stages[stageIndex(progress, stages.length)] : null;
  const ripe = tile.crop?.icon ?? (stages?.length ? stages[stages.length - 1] : null);
  const crop = state === "ready" ? ripe : state === "growing" || state === "planted" ? stage ?? null : state === "withered" ? (stages?.[0] ?? ripe) : null;
  const ref = React.useRef<THREE.Group>(null);
  React.useEffect(() => {
    register(tile.id, ref.current);
    return () => register(tile.id, null);
  }, [tile.id, register]);
  const each = px(1);
  const inset = size * PLOT.cropInset;
  // The tile's face is painted in its state's colour, with the rule's radius; a drop or a selection lifts it.
  const paint = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      if (!face) return;
      drawRoundedRect(ctx, 0, 0, size * k, size * k, tokens.radius.md * k);
      ctx.save();
      ctx.clip();
      paintBackground(ctx, face, reads, { x: 0, y: 0, w: size * k, h: size * k }, k);
      ctx.restore();
    },
    [face, reads, size, tokens.radius.md],
  );
  if (!frame) return null;
  const lift = state === "locked" ? 0 : control.phase === "pressed" ? PLOT.pressLift : control.phase === "hovered" ? PLOT.hoverLift : 0;
  const scale = dropOver ? PLOT.dropScale : 1;
  const place = frame.place({ x, y, width: size, height: size }, 0);
  return (
    <group ref={ref} position={[place[0], place[1] + (selected ? 0 : 0), place[2]]} scale={scale} name={controlId} userData={{ spatialLabel: label }}>
      <group position={[0, lift * each, 0]}>
        {selected && wall && <SpatialSurface size={[px(size), px(size)]} tone="reward" radius={tokens.radius.md} depth={0} band={0} animate={false} />}
        <SpatialSurface
          size={[px(size), px(size)]}
          tone={state === "locked" ? "sunken" : "surface"}
          material={material}
          state={state === "locked" ? "disabled" : control.phase === "pressed" ? "pressed" : control.phase === "hovered" ? "hover" : "rest"}
          finish="plain"
          relief={state === "locked" ? "flat" : "raised"}
          depth={state === "locked" ? 0 : PLOT.lift}
          wall={wall ?? undefined}
          border={tokens.border.thick}
          radius={tokens.radius.md}
          band={0}
          animate={false}
          focus={control.focused}
          handlers={{ ...pointerHandlers, onPointerDown: (e) => { pointerHandlers.onPointerDown?.(e as never); onDown(tile); }, onPointerOver: () => onEnter(tile) }}
          paint={paint}
        >
          <SpatialSurfaceFrameContext.Provider value={centredFrame(size, size, each)}>
            {crop != null && (
              <group position={[0, 0, 2 * each]}>
                <SpatialIcon icon={crop} size={size - 2 * inset} />
              </group>
            )}
            {state === "growing" && (
              <SpatialText variant="tiny" tone="muted" align="center" box={{ x: 0, y: size - 18, width: size, height: 14 }}>
                {\`\${Math.round(progress * 100)}%\`}
              </SpatialText>
            )}
            {state === "locked" && (
              <SpatialText variant="tiny" tone="muted" align="center" box={{ x: 0, y: size / 2 - 7, width: size, height: 14 }}>
                {labels.locked}
              </SpatialText>
            )}
          </SpatialSurfaceFrameContext.Provider>
        </SpatialSurface>
      </group>
    </group>
  );
}

/**
 * 3D plot grid: the 2D farm plots on a tray. Presses act on a plot, a drag paints the plots it crosses, and an
 * item dropped on a plot is handed to onDropItem.
 */
function SpatialPlotGrid<T = unknown>({
  id,
  tiles,
  columns = PLOT.columns,
  tileSize = PLOT.tile,
  tool,
  onTileAction,
  onTilesAction,
  onDropItem,
  onTileReady,
  selectedId = null,
  paint = true,
  labels: labelsProp,
  material,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  box,
}: SpatialPlotGridProps<T>) {
  const groupId = id ?? \`spatial-plot-grid-\${React.useId()}\`;
  const L: PlotGridLabels = { ...PLOT_GRID_LABELS, ...labelsProp };
  const { tokens, px } = useGoozzSpatialTheme(material);
  const growing = tiles.some((t) => t.state === "growing" && t.endsAt != null);
  const reduced = prefersReducedMotion();
  const now = useSpatialNow(500, growing && !reduced);
  const { camera, gl } = useThree();

  // The group of the mirror: the 2D grid is a group named "Farm plots".
  useSpatialGroup(groupId, L.grid, "group");

  const width = tileWidth(tileSize, columns, box ? box.width : null);
  const size = gridSize(tiles.length, columns, width);
  const each = px(1);
  // The tray: the rule's sunken face, its outline, its padding round the plots.

  // Ready once per plot and end time (the 2D onTileReady), read from the tiles as they are now.
  const readyFired = React.useRef(new Set<string>());
  const onReady = React.useRef(onTileReady);
  onReady.current = onTileReady;
  React.useEffect(() => {
    const keys = new Set<string>();
    for (const t of tiles) {
      if (t.state !== "growing" || t.endsAt == null) continue;
      const key = \`\${t.id}:\${t.endsAt}\`;
      keys.add(key);
      if (t.endsAt <= now && !readyFired.current.has(key)) {
        readyFired.current.add(key);
        onReady.current?.(t);
      }
    }
    for (const k of readyFired.current) if (!keys.has(k)) readyFired.current.delete(k);
  }, [tiles, now]);

  // Latest values for the handlers and the window listeners.
  const live = React.useRef({ tiles, tool, onTileAction, onTilesAction, onDropItem, paint, L });
  live.current = { tiles, tool, onTileAction, onTilesAction, onDropItem, paint, L };
  const drag = React.useRef<{ pointing: boolean; touched: string[]; pressed: string | null }>({ pointing: false, touched: [], pressed: null });
  const [, setStroke] = React.useState<string[]>([]);
  const [dropOver, setDropOver] = React.useState<string | null>(null);
  const tileObjects = React.useRef(new Map<string, THREE.Group>());
  const register = React.useCallback((tileId: string, object: THREE.Group | null) => {
    if (object) tileObjects.current.set(tileId, object);
    else tileObjects.current.delete(tileId);
  }, []);

  const act = (tile: SpatialPlotTile<T>) => {
    const current = live.current;
    current.onTileAction?.(tile, current.tool);
  };
  const onDown = (tile: SpatialPlotTile<T>) => {
    drag.current = { pointing: true, touched: [tile.id], pressed: tile.id };
    setStroke([tile.id]);
  };
  const onEnter = (tile: SpatialPlotTile<T>) => {
    const d = drag.current;
    if (!d.pointing || !live.current.paint) return;
    const current = live.current.tiles.find((t) => t.id === tile.id);
    if (!current) return;
    const next = strokeAdd(d.touched, tile.id, effectiveState(current, now));
    if (next.length !== d.touched.length) {
      d.touched = next;
      setStroke(next);
    }
  };
  const onPress = (tile: SpatialPlotTile<T>) => {
    // A stroke of more than one plot is painting, reported on release; a press on one plot is a click.
    if (drag.current.touched.length > 1) return;
    act(tile);
  };

  // Release anywhere: a stroke of two or more plots paints them once, in the order touched.
  React.useEffect(() => {
    const up = () => {
      const d = drag.current;
      if (!d.pointing) return;
      d.pointing = false;
      const touched = d.touched.map((tid) => live.current.tiles.find((t) => t.id === tid)).filter((t): t is SpatialPlotTile<T> => !!t);
      const moved = touched.length > 1;
      drag.current = { pointing: false, touched: [], pressed: null };
      setStroke([]);
      if (isStroke(touched.map((t) => t.id), moved)) {
        const { onTilesAction: many, onTileAction: one, tool: t } = live.current;
        if (many) many(touched, t);
        else touched.forEach((x) => one?.(x, t));
      }
    };
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, []);

  // Keys: the arrows move between the plots on the mirror, as the 2D grid moves between its tiles.
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const active = document.activeElement as HTMLElement | null;
      const at = active?.dataset.spatialMirror ?? "";
      const prefix = \`\${groupId}-plot-\`;
      if (!at.startsWith(prefix)) return;
      const tileId = at.slice(prefix.length);
      const index = live.current.tiles.findIndex((t) => t.id === tileId);
      if (index < 0) return;
      const next = stepIndex(index, e.key, columns, live.current.tiles.length, e.ctrlKey);
      if (next == null || next === index) return;
      e.preventDefault();
      const target = document.querySelector<HTMLElement>(\`[data-spatial-mirror="\${prefix}\${live.current.tiles[next].id}"]\`);
      target?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [groupId, columns]);

  // An item dropped from a bag (the window events of the 2D grid): the tile under the pointer, by where it projects.
  const tileAt = (x: number, y: number): SpatialPlotTile<T> | null => {
    const rect = gl.domElement.getBoundingClientRect();
    for (const tile of live.current.tiles) {
      const object = tileObjects.current.get(tile.id);
      if (!object || tile.state === "locked") continue;
      const centre = new THREE.Vector3();
      object.getWorldPosition(centre);
      const edge = centre.clone().add(new THREE.Vector3((width * each) / 2, 0, 0));
      const a = centre.clone().project(camera);
      const b = edge.clone().project(camera);
      const cx = rect.left + ((a.x + 1) / 2) * rect.width;
      const cy = rect.top + ((1 - a.y) / 2) * rect.height;
      const half = Math.abs((b.x - a.x) * rect.width / 2) || 1;
      if (Math.abs(x - cx) <= half && Math.abs(y - cy) <= half) return tile;
    }
    return null;
  };
  React.useEffect(() => {
    const handler = (e: Event) => {
      const { item, x, y } = (e as CustomEvent<{ item: GameItem; x: number; y: number }>).detail;
      if (e.type === "gz-item-dragend") {
        setDropOver(null);
        return;
      }
      const tile = tileAt(x, y);
      const ok = !!tile && !!live.current.onDropItem;
      if (e.type === "gz-item-drag") {
        setDropOver(ok && tile ? tile.id : null);
        return;
      }
      setDropOver(null);
      if (ok && tile) live.current.onDropItem?.(tile, item);
    };
    DROP_EVENTS.forEach((n) => window.addEventListener(n, handler));
    return () => DROP_EVENTS.forEach((n) => window.removeEventListener(n, handler));
  });

  const gridFrame = React.useMemo(() => centredFrame(size.width, size.height, each), [size.width, size.height, each]);

  return (
    <group position={position} rotation={rotation} scale={scale} name={groupId} userData={{ spatialLabel: L.grid }}>
      {/* The tray: the rule's sunken face, its outline and its padding round the plots. */}
      <SpatialSurface
        size={[px(size.width), px(size.height)]}
        tone="sunken"
        material={material}
        finish="plain"
        relief="sunken"
        radius={tokens.radius.lg}
        border={tokens.border.thick}
        band={0}
        animate={false}
      />
      <SpatialSurfaceFrameContext.Provider value={gridFrame}>
        {tiles.map((tile, i) => {
          const slot = gridSlot(i, columns);
          return (
            <PlotTile
              key={tile.id}
              tile={tile}
              label={plotAriaLabel({ ...tile, state: effectiveState(tile, now) }, i, now, (ms) => \`\${Math.max(0, Math.round(ms / 1000))} s\`, L)}
              state={effectiveState(tile, now)}
              now={now}
              x={PLOT.padX + slot.column * (width + PLOT.gapX)}
              y={PLOT.padTop + slot.row * (width + PLOT.gapY)}
              size={width}
              labels={L}
              groupId={groupId}
              selected={selectedId === tile.id}
              dropOver={dropOver === tile.id}
              material={material}
              onPress={onPress}
              onEnter={onEnter}
              onDown={onDown}
              register={register}
            />
          );
        })}
      </SpatialSurfaceFrameContext.Provider>
    </group>
  );
}

export { SpatialPlotGrid };
`;export{e as default};