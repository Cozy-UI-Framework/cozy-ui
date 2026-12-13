var e=`import * as React from "react";
import { cn } from "@/lib/utils";
import { GameIcon, useNow, formatDuration, type GameItem } from "./game-core";

/* A field of tiles for farming and building games: locked, empty, tilled,
   planted, growing, ready and withered plots. The game owns every tile and
   the active tool; PlotGrid draws them and tells the game what the player
   did: a click or tap calls \`onTileAction(tile, tool)\`, dragging across tiles
   paints and calls \`onTilesAction(tiles, tool)\` once on release, and an item
   dropped from an Inventory calls \`onDropItem(tile, item)\`. */

export type PlotState = "locked" | "empty" | "tilled" | "planted" | "growing" | "ready" | "withered";

/** What grows on a plot. */
export type PlotCrop = {
  /** Display name, e.g. "Rice". */
  name: string;
  /** A React node or an image URL. Shown on a ready plot and in the stage fallback. */
  icon?: React.ReactNode;
  /** One icon per growth stage, first (seedling) to last (nearly ripe). The current one shows while growing. */
  stageIcons?: React.ReactNode[];
};

export type PlotTile<T = unknown> = {
  /** Stable id. */
  id: string;
  state: PlotState;
  crop?: PlotCrop;
  /** When it was planted, epoch ms (Date.now() scale). */
  plantedAt?: number;
  /** When it is ripe, epoch ms. A growing plot past this time looks ready. */
  endsAt?: number;
  /** Wet soil: drawn darker with droplets. */
  watered?: boolean;
  /** Fertilised: a green sparkle badge. */
  fertilized?: boolean;
  /** Name for screen readers, e.g. "Plot B2". Default "Plot {n}". */
  label?: string;
  /** Your own object; passed back in every callback. */
  data?: T;
};

/** Every built-in string. \`{n}\`, \`{percent}\`, \`{name}\` and \`{time}\` are replaced. */
export type PlotGridLabels = {
  /** Accessible name of the grid. Default "Farm plots". */
  grid: string;
  /** Default "Plot {n}". */
  plot: string;
  locked: string; empty: string; tilled: string; planted: string; growing: string; ready: string; withered: string;
  watered: string;
  fertilized: string;
  /** Default "{percent}%". */
  progress: string;
  /** Default "{time} left". */
  timeLeft: string;
  /** Default "Arrow keys move between plots. Enter or Space uses the tool." */
  help: string;
  /** Default "Harvested {name}". Announced (aria-live) when a ready plot is picked. */
  harvested: string;
};

const DEFAULT_LABELS: PlotGridLabels = {
  grid: "Farm plots", plot: "Plot {n}",
  locked: "Locked", empty: "Empty", tilled: "Tilled", planted: "Planted", growing: "Growing", ready: "Ready", withered: "Withered",
  watered: "Watered", fertilized: "Fertilised", progress: "{percent}%", timeLeft: "{time} left",
  help: "Arrow keys move between plots. Enter or Space uses the tool.", harvested: "Harvested {name}",
};
const fill = (text: string, vars: Record<string, string | number>) => text.replace(/\\{(\\w+)\\}/g, (m, k) => (k in vars ? String(vars[k]) : m));

type PlotGridProps<T = unknown> = Omit<React.ComponentProps<"div">, "children" | "onSelect"> & {
  /** The plots in reading order, row by row. */
  tiles: PlotTile<T>[];
  /** Plots per row. Default 4. */
  columns?: number;
  /** Tile width in px. Tiles shrink to fit a narrow screen. Default 72. */
  tileSize?: number;
  /** The active tool: any string or object. PlotGrid never looks inside it, it only hands it back. */
  tool?: unknown;
  /** A click, tap, or Enter and Space on a plot. Also called for each plot of a paint stroke when \`onTilesAction\` is missing. */
  onTileAction?: (tile: PlotTile<T>, tool: unknown) => void;
  /** Dragging across plots paints. Called once on release with every plot touched, in order (2 or more). */
  onTilesAction?: (tiles: PlotTile<T>[], tool: unknown) => void;
  /** An item dragged here from an Inventory (or any \`GameItem\` source) and dropped on a plot. */
  onDropItem?: (tile: PlotTile<T>, item: GameItem) => void;
  /** Called once when a growing plot reaches \`endsAt\`. Move it to "ready" in your state. */
  onTileReady?: (tile: PlotTile<T>) => void;
  /** Id of the plot to highlight, e.g. the one you show details for. */
  selectedId?: string | null;
  /** Painting by dragging. It stops the page from scrolling when you drag on the grid with a touch screen. Default true. */
  paint?: boolean;
  /** Override built-in text for translation. */
  labels?: Partial<PlotGridLabels>;
};

const DROP_EVENTS = ["gz-item-drag", "gz-item-drop", "gz-item-dragend"] as const;

/** Elapsed share of a growing plot, 0 to 1. */
export function plotProgress(tile: Pick<PlotTile, "plantedAt" | "endsAt">, now: number): number {
  if (tile.plantedAt == null || tile.endsAt == null) return 0;
  return Math.max(0, Math.min(1, (now - tile.plantedAt) / Math.max(1, tile.endsAt - tile.plantedAt)));
}

const Lock = () => (
  <svg className="gz-plot__lock" viewBox="0 0 24 24" aria-hidden><rect x="5" y="10.5" width="14" height="10" rx="3" fill="currentColor" /><path d="M8 10.500V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" /></svg>
);
const Seed = () => (
  <svg className="gz-plot__seed" viewBox="0 0 24 24" aria-hidden><path d="M3 19c2-5 6-7 9-7s7 2 9 7Z" fill="#7A5236" stroke="var(--gz-outline)" strokeWidth="2.2" strokeLinejoin="round" /><circle cx="12" cy="14.5" r="1.3" fill="#E2A93A" /></svg>
);
const Drops = () => (
  <svg className="gz-plot__drops" viewBox="0 0 24 24" aria-hidden>
    {[[5, 6], [15, 4], [19, 13], [8, 15]].map(([x, y], i) => <path key={i} d={\`M\${x} \${y}c1.6 2 2.4 3.2 2.4 4.200a2.4 2.4 0 0 1-4.8 0c0-1 .8-2.2 2.4-4.200Z\`} fill="#8CC8EE" stroke="var(--gz-outline)" strokeWidth="1.2" />)}
  </svg>
);
const Spark = () => (
  <svg className="gz-plot__spark" viewBox="0 0 24 24" aria-hidden><path d="M12 2c1 5 3 7 8 8-5 1-7 3-8 8-1-5-3-7-8-8 5-1 7-3 8-8Z" fill="#9BD25C" stroke="var(--gz-outline)" strokeWidth="1.8" strokeLinejoin="round" /></svg>
);

function ProgressRing({ value }: { value: number }) {
  return (
    <svg className="gz-plot__ring" viewBox="0 0 24 24" aria-hidden>
      <circle cx="12" cy="12" r="9.5" className="gz-plot__ring-bg" />
      <circle cx="12" cy="12" r="9.5" className="gz-plot__ring-fg" pathLength="100" strokeDasharray="100" strokeDashoffset={100 - value * 100} />
    </svg>
  );
}

type TileViewProps<T> = {
  tile: PlotTile<T>;
  index: number;
  now: number;
  state: PlotState;
  L: PlotGridLabels;
  focus: boolean;
  selected: boolean;
  painting: boolean;
  dropOver: boolean;
  refCb: (el: HTMLButtonElement | null) => void;
  onPointerDown: (e: React.PointerEvent, tile: PlotTile<T>) => void;
  onClick: (e: React.MouseEvent, tile: PlotTile<T>) => void;
  onKeyDown: (e: React.KeyboardEvent, tile: PlotTile<T>, index: number) => void;
  onFocus: (index: number) => void;
  onHtmlDrop: (e: React.DragEvent, tile: PlotTile<T>) => void;
};

function TileView<T>({ tile, index, now, state, L, focus, selected, painting, dropOver, refCb, onPointerDown, onClick, onKeyDown, onFocus, onHtmlDrop }: TileViewProps<T>) {
  const crop = tile.crop;
  const progress = state === "growing" ? plotProgress(tile, now) : state === "ready" ? 1 : 0;
  const stages = crop?.stageIcons;
  const stage = stages?.length ? stages[Math.min(stages.length - 1, Math.floor(progress * stages.length))] : null;
  const ripeIcon = crop?.icon ?? (stages?.length ? stages[stages.length - 1] : null);

  // A little pop of the crop when a ready plot is harvested.
  const prev = React.useRef<{ state: PlotState; icon: React.ReactNode }>({ state, icon: ripeIcon });
  const [pop, setPop] = React.useState<{ n: number; icon: React.ReactNode } | null>(null);
  React.useEffect(() => {
    if (prev.current.state === "ready" && state !== "ready" && state !== "withered" && prev.current.icon != null) setPop((p) => ({ n: (p?.n ?? 0) + 1, icon: prev.current.icon }));
    prev.current = { state, icon: ripeIcon };
  }, [state, ripeIcon]);

  const name = tile.label ?? fill(L.plot, { n: index + 1 });
  const status = L[state];
  const bits = [
    name, crop && state !== "empty" && state !== "tilled" && state !== "locked" ? \`\${crop.name}, \${status}\` : status,
    state === "growing" ? fill(L.progress, { percent: Math.round(progress * 100) }) : null,
    state === "growing" && tile.endsAt != null ? fill(L.timeLeft, { time: formatDuration(tile.endsAt - now, "short") }) : null,
    tile.watered ? L.watered : null, tile.fertilized ? L.fertilized : null,
  ].filter(Boolean);

  return (
    <button
      ref={refCb}
      type="button"
      data-slot="plot"
      data-state={state}
      data-watered={tile.watered || undefined}
      data-fertilized={tile.fertilized || undefined}
      data-selected={selected || undefined}
      data-painting={painting || undefined}
      data-drop={dropOver || undefined}
      data-plot-id={tile.id}
      tabIndex={focus ? 0 : -1}
      aria-label={bits.join(", ")}
      aria-disabled={state === "locked" || undefined}
      aria-current={selected || undefined}
      className="gz-plot__tile"
      onPointerDown={(e) => onPointerDown(e, tile)}
      onClick={(e) => onClick(e, tile)}
      onKeyDown={(e) => onKeyDown(e, tile, index)}
      onFocus={() => onFocus(index)}
      onDragOver={(e) => { if (state !== "locked" && e.dataTransfer?.types.includes("application/json")) e.preventDefault(); }}
      onDrop={(e) => onHtmlDrop(e, tile)}
    >
      {state === "locked" && <Lock />}
      {state === "tilled" && <span className="gz-plot__furrows" aria-hidden />}
      {state === "planted" && (stages?.length ? <span className="gz-plot__crop" data-stage={0}><GameIcon icon={stages[0]} alt="" /></span> : <Seed />)}
      {state === "growing" && (
        <>
          <span className="gz-plot__crop" data-stage={stages?.length ? Math.min(stages.length - 1, Math.floor(progress * stages.length)) : undefined} style={stages?.length ? undefined : ({ "--grow": 0.45 + progress * 0.55 } as React.CSSProperties)}>
            <GameIcon icon={stage ?? ripeIcon} alt="" />
          </span>
          <ProgressRing value={progress} />
        </>
      )}
      {state === "ready" && <span className="gz-plot__crop gz-plot__crop--ready"><GameIcon icon={ripeIcon} alt="" /></span>}
      {state === "withered" && <span className="gz-plot__crop gz-plot__crop--withered"><GameIcon icon={stages?.[0] ?? ripeIcon} alt="" /></span>}
      {tile.watered && state !== "locked" && <Drops />}
      {tile.fertilized && state !== "locked" && <Spark />}
      {pop && <span key={pop.n} className="gz-plot__pop" aria-hidden><GameIcon icon={pop.icon} alt="" /></span>}
    </button>
  );
}

/** A field of plots: tools, painting, growth stages and drag and drop from an inventory. */
function PlotGrid<T = unknown>({
  tiles, columns = 4, tileSize = 72, tool, onTileAction, onTilesAction, onDropItem, onTileReady, selectedId, paint = true, labels: labelsProp, className, style, ...props
}: PlotGridProps<T>) {
  const L = { ...DEFAULT_LABELS, ...labelsProp };
  const growing = tiles.some((t) => t.state === "growing" && t.endsAt != null);
  const now = useNow(500, growing);
  const gridRef = React.useRef<HTMLDivElement>(null);
  const refs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const [focus, setFocus] = React.useState(0);
  const [stroke, setStroke] = React.useState<string[]>([]);
  const [over, setOver] = React.useState<string | null>(null);
  const [announce, setAnnounce] = React.useState("");
  const baseId = React.useId();

  // Latest values for the window listeners below.
  const live = React.useRef({ tiles, tool, onTileAction, onTilesAction, onDropItem, paint, L });
  live.current = { tiles, tool, onTileAction, onTilesAction, onDropItem, paint, L };

  const effective = (t: PlotTile<T>): PlotState => (t.state === "growing" && t.endsAt != null && t.endsAt <= now ? "ready" : t.state);

  // onTileReady once per plot and end time.
  const readyFired = React.useRef(new Set<string>());
  const onReadyRef = React.useRef(onTileReady);
  onReadyRef.current = onTileReady;
  React.useEffect(() => {
    const keys = new Set<string>();
    for (const t of tiles) {
      if (t.state !== "growing" || t.endsAt == null) continue;
      const key = \`\${t.id}:\${t.endsAt}\`;
      keys.add(key);
      if (t.endsAt <= now && !readyFired.current.has(key)) { readyFired.current.add(key); onReadyRef.current?.(t); }
    }
    for (const k of readyFired.current) if (!keys.has(k)) readyFired.current.delete(k);
  }, [tiles, now]);

  const byId = (id: string) => live.current.tiles.find((t) => t.id === id);
  const tileAtPoint = (x: number, y: number) => {
    const el = document.elementFromPoint(x, y)?.closest<HTMLElement>("[data-plot-id]");
    if (!el || !gridRef.current?.contains(el)) return null;
    return byId(el.dataset.plotId ?? "") ?? null;
  };

  // Pointer: click, or paint across tiles and report once on release.
  const down = React.useRef<{ id: string; pointer: number; touched: string[]; moved: boolean } | null>(null);
  const handledPointer = React.useRef(false);
  const act = (tile: PlotTile<T>) => {
    if (tile.state === "ready" || (tile.state === "growing" && tile.endsAt != null && tile.endsAt <= now)) {
      if (tile.crop) setAnnounce(fill(L.harvested, { name: tile.crop.name }));
    }
    live.current.onTileAction?.(tile, live.current.tool);
  };
  const onPointerDown = (e: React.PointerEvent, tile: PlotTile<T>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    down.current = { id: tile.id, pointer: e.pointerId, touched: [tile.id], moved: false };
    handledPointer.current = false;
  };
  React.useEffect(() => {
    const move = (e: PointerEvent) => {
      const d = down.current;
      if (!d || e.pointerId !== d.pointer || !live.current.paint) return;
      const tile = tileAtPoint(e.clientX, e.clientY);
      if (!tile || tile.state === "locked" || d.touched.includes(tile.id)) return;
      d.touched.push(tile.id);
      d.moved = true;
      setStroke(d.touched.slice());
    };
    const up = (e: PointerEvent) => {
      const d = down.current;
      if (!d || e.pointerId !== d.pointer) return;
      down.current = null;
      setStroke([]);
      handledPointer.current = true;
      const touched = d.touched.map((id) => byId(id)).filter((t): t is PlotTile<T> => !!t);
      if (d.moved && touched.length > 1) {
        const { onTilesAction: many, onTileAction: one, tool: t } = live.current;
        if (many) many(touched, t);
        else touched.forEach((x) => one?.(x, t));
        return;
      }
      const tile = tileAtPoint(e.clientX, e.clientY) ?? byId(d.id);
      if (tile) act(tile);
    };
    const cancel = () => { down.current = null; setStroke([]); };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", cancel);
    return () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", cancel); };
  });
  // A click without a pointer sequence (a screen reader or voice control) still acts.
  const onClick = (e: React.MouseEvent, tile: PlotTile<T>) => {
    if (handledPointer.current) { handledPointer.current = false; return; }
    if (e.detail === 0) act(tile);
  };

  // Keyboard: roving focus, Enter or Space uses the tool.
  const focusTile = (i: number) => {
    const next = Math.max(0, Math.min(tiles.length - 1, i));
    setFocus(next);
    refs.current[next]?.focus();
  };
  const onKeyDown = (e: React.KeyboardEvent, tile: PlotTile<T>, index: number) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : e.key === "ArrowDown" ? columns : e.key === "ArrowUp" ? -columns : 0;
    if (step) { e.preventDefault(); focusTile(index + step); }
    else if (e.key === "Home") { e.preventDefault(); focusTile(e.ctrlKey ? 0 : index - (index % columns)); }
    else if (e.key === "End") { e.preventDefault(); focusTile(e.ctrlKey ? tiles.length - 1 : index - (index % columns) + columns - 1); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); act(tile); }
  };

  // Items dropped from an Inventory (pointer based) or any HTML drag with an application/json GameItem.
  React.useEffect(() => {
    const handler = (e: Event) => {
      const { item, x, y } = (e as CustomEvent<{ item: GameItem; x: number; y: number }>).detail;
      if (e.type === "gz-item-dragend") { setOver(null); return; }
      const tile = tileAtPoint(x, y);
      const ok = tile && tile.state !== "locked" && !!live.current.onDropItem;
      if (e.type === "gz-item-drag") { setOver(ok ? tile.id : null); return; }
      setOver(null);
      if (ok) live.current.onDropItem?.(tile, item);
    };
    DROP_EVENTS.forEach((n) => window.addEventListener(n, handler));
    return () => DROP_EVENTS.forEach((n) => window.removeEventListener(n, handler));
  });
  const onHtmlDrop = (e: React.DragEvent, tile: PlotTile<T>) => {
    if (tile.state === "locked" || !onDropItem) return;
    try {
      const item = JSON.parse(e.dataTransfer.getData("application/json")) as GameItem;
      e.preventDefault();
      onDropItem(tile, item);
    } catch { /* not an item */ }
  };

  return (
    <div
      ref={gridRef}
      data-slot="plot-grid"
      data-painting={stroke.length > 1 || undefined}
      data-paint={paint || undefined}
      className={cn("gz-plot", className)}
      style={{ "--tile": \`\${tileSize}px\`, "--cols": columns, ...style } as React.CSSProperties}
      {...props}
    >
      <div role="group" aria-label={L.grid} aria-describedby={\`\${baseId}-help\`} className="gz-plot__grid">
        {tiles.map((tile, i) => (
          <TileView
            key={tile.id}
            tile={tile}
            index={i}
            now={now}
            state={effective(tile)}
            L={L}
            focus={focus === i}
            selected={selectedId === tile.id}
            painting={stroke.includes(tile.id)}
            dropOver={over === tile.id}
            refCb={(el) => { refs.current[i] = el; }}
            onPointerDown={onPointerDown}
            onClick={onClick}
            onKeyDown={onKeyDown}
            onFocus={setFocus}
            onHtmlDrop={onHtmlDrop}
          />
        ))}
      </div>
      <span id={\`\${baseId}-help\`} className="gz-sr-only">{L.help}</span>
      <span className="gz-sr-only" role="status" aria-live="polite">{announce}</span>
    </div>
  );
}

export { PlotGrid };
export type { PlotGridProps };
`;export{e as default};