var e=`// The arithmetic of the kit's plot grid (.gz-plot in components.css, its Liquid Glass half in glass.css, drawn in 2D
// by src/components/ui/plot-grid.tsx): the lengths its rule writes, the faces of its tiles per state (the rule's own
// words, read through the theme by the component), a growing plot's progress and what it looks like now, the grid's
// layout, the keys that move between plots, the name a plot is given on the mirror and the stroke a paint drag
// makes. Dependency-free: pnpm test.

/** Every built-in string of the grid (PlotGridLabels in the 2D file). \`{n}\`, \`{percent}\`, \`{name}\` and \`{time}\` are filled. */
export type PlotGridLabels = {
  grid: string;
  plot: string;
  locked: string;
  empty: string;
  tilled: string;
  planted: string;
  growing: string;
  ready: string;
  withered: string;
  watered: string;
  fertilized: string;
  progress: string;
  timeLeft: string;
  help: string;
  harvested: string;
};

export const PLOT_GRID_LABELS: PlotGridLabels = {
  grid: "Farm plots",
  plot: "Plot {n}",
  locked: "Locked",
  empty: "Empty",
  tilled: "Tilled",
  planted: "Planted",
  growing: "Growing",
  ready: "Ready",
  withered: "Withered",
  watered: "Watered",
  fertilized: "Fertilised",
  progress: "{percent}%",
  timeLeft: "{time} left",
  help: "Arrow keys move between plots. Enter or Space uses the tool.",
  harvested: "Harvested {name}",
};

export type PlotState = "locked" | "empty" | "tilled" | "planted" | "growing" | "ready" | "withered";

/** The fill the 2D \`fill\` helper writes: \`{name}\` and the rest replaced, a name it does not hold left as it is. */
export function fill(text: string, vars: Record<string, string | number>): string {
  return text.replace(/\\{(\\w+)\\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
}

/**
 * The numbers .gz-plot writes, in design px (a rem is 16px). A tile is 72px unless the grid says otherwise (--tile),
 * four to a row (--cols), 8px apart across and 12px down; the grid is padded 12px across the top and sides and 16px below.
 */
export const PLOT = {
  tile: 72,
  columns: 4,
  gapX: 8,
  gapY: 12,
  padTop: 12,
  padX: 12,
  padBottom: 16,
  /** .gz-plot__tile: a 3px-of-the-rule border and a 4px lift of the tile's wall (--lift). */
  lift: 4,
  /** .gz-plot__tile:hover (not locked): 2px up; :active and [data-painting]: 3px down. */
  hoverLift: 2,
  pressLift: 3,
  /** .gz-plot__tile[data-drop]: scale 1.08. */
  dropScale: 1.08,
  /** .gz-plot__ring: 26px round, 9px out from the tile's corner, a 2px outline. */
  ring: 26,
  ringOut: 9,
  /** gz-plot-bounce (1.7 s), gz-plot-twinkle (2.4 s), gz-plot-pop (700 ms). */
  bounceMs: 1700,
  twinkleMs: 2400,
  popMs: 700,
  /** The crop of a growing plot is scaled by --grow: 0.45 at planting, 1 when ripe. */
  growStart: 0.45,
  growSpan: 0.55,
  /** .gz-plot__crop: inset 12% of the tile. */
  cropInset: 0.12,
} as const;

/** The declarations of .gz-plot and its tiles, as the stylesheet writes them (plastic). */
export const PLOT_RULE = {
  grid: [
    "grid-template-columns: repeat(var(--cols), minmax(0, var(--tile)))",
    "gap: 12px 8px",
    "padding: 12px 12px 16px",
    "border: var(--gz-border-thick) solid var(--gz-outline)",
    "border-radius: var(--gz-radius-lg)",
    "background: color-mix(in srgb, var(--gz-success) 30%, var(--gz-surface-sunken))",
    "box-shadow: var(--gz-shadow-well)",
  ],
  tile: [
    "--face: color-mix(in srgb, var(--gz-success) 62%, var(--gz-surface-top))",
    "--wall: color-mix(in srgb, var(--gz-success) 55%, var(--gz-outline))",
    "--lift: 4px",
    "border: var(--gz-border-thick) solid var(--gz-outline)",
    "border-radius: var(--gz-radius-md)",
    "background: var(--gz-shadow-plastic), var(--face)",
  ],
  tilled: ["--face: #94623F"],
  tilledWatered: ["--face: #5E3B27", "--wall: #35210F"],
  worn: ["--face: #8C7A66", "--wall: #5A4D3F"],
  locked: ["--face: var(--gz-surface-sunken)", "--wall: transparent", "--lift: 0px", "border-style: dashed", "box-shadow: var(--gz-shadow-well)"],
  hover: "translate: 0 -2px",
  pressed: "translate: 0 3px",
  selected: "box-shadow: var(--gz-shadow-rim), var(--gz-shadow-bevel), 0 var(--lift) 0 var(--wall), 0 calc(var(--lift) - 1px) 0 var(--gz-border-thick) var(--gz-outline), 0 0 0 4px var(--gz-reward)",
  drop: ["scale: 1.08", "outline: 3px dashed var(--gz-reward)", "outline-offset: 3px"],
  ring: ["top: -9px", "right: -9px", "width: 26px", "height: 26px"],
  ringArc: ["stroke: var(--gz-success)", "stroke-linecap: round"],
  grow: "--grow",
} as const;

/** The face and the wall a tile of a state is drawn with, as the rule's own words (read through the theme by the component). */
export const PLOT_FACE: Record<PlotState, { face: string; wall: string }> = {
  locked: { face: "var(--gz-surface-sunken)", wall: "transparent" },
  empty: { face: "color-mix(in srgb, var(--gz-success) 62%, var(--gz-surface-top))", wall: "color-mix(in srgb, var(--gz-success) 55%, var(--gz-outline))" },
  tilled: { face: "#94623F", wall: "#4F3322" },
  planted: { face: "#8A5B3C", wall: "#4F3322" },
  growing: { face: "#8A5B3C", wall: "#4F3322" },
  ready: { face: "#8A5B3C", wall: "#4F3322" },
  withered: { face: "#8C7A66", wall: "#5A4D3F" },
};

/** The face of a watered plot (the rule's [data-watered] under the furrowed states). */
export const PLOT_WATERED = { face: "#5E3B27", wall: "#35210F" };

/**
 * The state a plot is drawn in now: a growing plot whose end time has come is ready. Any other state is what it is.
 */
export function effectiveState(tile: { state: PlotState; endsAt?: number }, now: number): PlotState {
  return tile.state === "growing" && tile.endsAt != null && tile.endsAt <= now ? "ready" : tile.state;
}

/** Elapsed share of a growing plot, 0 to 1 (the 2D plotProgress). */
export function plotProgress(tile: { plantedAt?: number; endsAt?: number }, now: number): number {
  if (tile.plantedAt == null || tile.endsAt == null) return 0;
  return Math.max(0, Math.min(1, (now - tile.plantedAt) / Math.max(1, tile.endsAt - tile.plantedAt)));
}

/** Which of a crop's growth stages shows at a share of its growth: the last one when it is ripe, the first when there is none. */
export function stageIndex(progress: number, stages: number): number {
  if (stages <= 0) return -1;
  return Math.min(stages - 1, Math.floor(progress * stages));
}

/** The scale of a growing crop: --grow, from 0.45 at planting to 1 when ripe. */
export function growScale(progress: number): number {
  return PLOT.growStart + progress * PLOT.growSpan;
}

/** The width of one tile of the grid: the tile size, or what the columns leave of the width when that is less (minmax(0, --tile)). */
export function tileWidth(tileSize: number, columns: number, width: number | null): number {
  if (width == null) return tileSize;
  const gaps = PLOT.gapX * Math.max(0, columns - 1) + 2 * PLOT.padX;
  return Math.max(0, Math.min(tileSize, (width - gaps) / Math.max(1, columns)));
}

/** The place of tile \`index\` in the grid (row, column), reading order, \`columns\` to a row. */
export function gridSlot(index: number, columns: number): { row: number; column: number } {
  const c = Math.max(1, columns);
  return { row: Math.floor(index / c), column: index % c };
}

/** The grid's size in design px for \`count\` tiles of \`tile\` width. */
export function gridSize(count: number, columns: number, tile: number): { width: number; height: number; rows: number } {
  const c = Math.max(1, columns);
  const rows = Math.ceil(count / c);
  const width = c * tile + PLOT.gapX * (c - 1) + 2 * PLOT.padX;
  const height = rows * tile + PLOT.gapY * Math.max(0, rows - 1) + PLOT.padTop + PLOT.padBottom;
  return { width, height, rows };
}

/**
 * The index the arrow and Home and End keys move to, as the 2D grid moves it: arrows step one plot (up and down a
 * row of \`columns\`), Home and End go to the row's ends, and Ctrl with Home and End to the first and the last plot.
 */
export function stepIndex(index: number, key: string, columns: number, count: number, ctrl = false): number | null {
  const c = Math.max(1, columns);
  const last = count - 1;
  const clamp = (i: number) => Math.max(0, Math.min(last, i));
  switch (key) {
    case "ArrowRight": return clamp(index + 1);
    case "ArrowLeft": return clamp(index - 1);
    case "ArrowDown": return clamp(index + c);
    case "ArrowUp": return clamp(index - c);
    case "Home": return ctrl ? 0 : clamp(index - (index % c));
    case "End": return ctrl ? clamp(last) : clamp(index - (index % c) + c - 1);
    default: return null;
  }
}

/** The name of a plot: its own label, or "Plot n" from its place. */
export function plotName(tile: { label?: string }, index: number, labels: Pick<PlotGridLabels, "plot"> = PLOT_GRID_LABELS): string {
  return tile.label ?? fill(labels.plot, { n: index + 1 });
}

/**
 * The name a plot has on the mirror, as the 2D aria-label joins it: the name, the crop and its state, the progress and
 * the time left of a growing plot, and the watered and fertilised words of its marks.
 */
export function plotAriaLabel(
  tile: { label?: string; state: PlotState; crop?: { name: string }; plantedAt?: number; endsAt?: number; watered?: boolean; fertilized?: boolean },
  index: number,
  now: number,
  timeText: (ms: number) => string,
  labels: PlotGridLabels = PLOT_GRID_LABELS,
): string {
  const state = effectiveState(tile, now);
  const progress = state === "growing" ? plotProgress(tile, now) : state === "ready" ? 1 : 0;
  const status = labels[state];
  const bits = [
    plotName(tile, index, labels),
    tile.crop && state !== "empty" && state !== "tilled" && state !== "locked" ? \`\${tile.crop.name}, \${status}\` : status,
    state === "growing" ? fill(labels.progress, { percent: Math.round(progress * 100) }) : null,
    state === "growing" && tile.endsAt != null ? fill(labels.timeLeft, { time: timeText(tile.endsAt - now) }) : null,
    tile.watered ? labels.watered : null,
    tile.fertilized ? labels.fertilized : null,
  ];
  return bits.filter((b): b is string => !!b).join(", ");
}

/** A plot can take an item or paint: anything but locked (the 2D drop and paint rule). */
export function canUse(state: PlotState): boolean {
  return state !== "locked";
}

/**
 * The plots a paint stroke has touched, in order: each plot once, never a locked one. A stroke of one plot is a click,
 * not a stroke (the 2D calls onTilesAction only for two or more).
 */
export function strokeAdd(touched: readonly string[], id: string, state: PlotState): string[] {
  if (state === "locked" || touched.includes(id)) return [...touched];
  return [...touched, id];
}

/** Whether a stroke is a paint (two or more plots, with the pointer moved) rather than a press. */
export function isStroke(touched: readonly string[], moved: boolean): boolean {
  return moved && touched.length > 1;
}
`;export{e as default};