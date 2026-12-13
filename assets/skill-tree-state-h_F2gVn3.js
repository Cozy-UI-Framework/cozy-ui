var e=`// The arithmetic of the kit's skill tree (.gz-skill in components.css, drawn in 2D by src/components/ui/skill-tree.tsx):
// the lengths its rules write, the declarations its stage, nodes, edges and details are drawn with (held to the stylesheet
// by tests/spatial-skill-tree.test.mjs), the rank rules and the reachability (copied from the 2D file, held to it line for
// line), the layout of the grid, the edges between the nodes, the keys of a node, and the pan and zoom of the stage:
// panBy, zoomAbout (the point under the pointer stays where it is) and clampPan (the tree never leaves the box).
// Dependency-free: pnpm test runs it without node_modules.

/** The kinds of node the 2D tree draws: a round small node, a rounded notable one, a diamond keystone. */
export type SkillNodeKind = "small" | "notable" | "keystone";

/** A branch of the tree: its name and its colour (any CSS colour the app gives), keyed by a node's \`branch\`. */
export type SkillBranch = { label: string; color?: string; icon?: unknown };

/** A node, as the 2D SkillNode carries it: its grid cell, its prerequisites and its rank rules. The look is the component's. */
export type SkillNode<T = unknown> = {
  id: string;
  name?: unknown;
  label?: string;
  icon?: unknown;
  description?: unknown;
  x: number;
  y: number;
  requires?: string[];
  requiresAny?: string[];
  maxRank?: number;
  cost?: number | number[];
  kind?: SkillNodeKind;
  branch?: string;
  rankText?: (rank: number) => unknown;
  requiresLevel?: number;
  data?: T;
};

export type SkillNodeStatus = "locked" | "available" | "learned" | "maxed";
export type SkillBlockReason = "maxed" | "points" | "requires" | "level";
export type CanLearnResult = { ok: boolean; reason?: SkillBlockReason };

/* The numbers of the 2D component (its constants and the stylesheet), in design px. */

export const SKILL_TREE = {
  /** The grid cell at zoom 1: cellSize, 88px by default. */
  cell: 88,
  /** The cell is never smaller than this, whatever the app asks. */
  minCell: 40,
  /** The box is 480px tall by default (height). */
  height: 480,
  /** A root this wide or more puts the details beside the stage; under it they are a sheet or below. */
  wideAt: 720,
  /** The tree is never fitted smaller than this unless it is panned (MIN_FIT). */
  minFit: 0.8,
  /** Zoom limits (MIN_ZOOM, MAX_ZOOM). */
  minZoom: 0.6,
  maxZoom: 2.5,
  /** The tree keeps this much of itself inside the box at each edge (EDGE_PAD). */
  edgePad: 24,
  /** A press moves the tree only past this distance (DRAG_START). */
  dragStart: 6,
  /** The zoom buttons step by 1.25 in and 0.8 out; a wheel step is exp(-dy * 0.002) (Ctrl or Cmd with the wheel). */
  zoomInStep: 1.25,
  zoomOutStep: 0.8,
  wheelRate: 0.002,
  /** .gz-skill { gap: 12px } and .gz-skill__bar { gap: 10px } */
  gap: 12,
  barGap: 10,
  /** .gz-skill__stage { border: 3px solid }, .gz-skill__face { border: 3px solid } */
  border: 3,
  /** .gz-skill__face { box-shadow: 0 3px 0 } */
  ledge: 3,
  /** .gz-skill__node[data-state="available"] .gz-skill__face { box-shadow: ... 0 0 0 4px } */
  ring: 4,
  /** .gz-skill__node[data-kind="notable"] .gz-skill__face { border-radius: 28% } */
  notableRadius: 0.28,
  /** .gz-skill__node[data-kind="keystone"] .gz-skill__face { inset: 14.65%; border-radius: 22%; rotate: 45deg } */
  keystoneInset: 0.1465,
  keystoneRadius: 0.22,
  /** .gz-skill__icon { width: 64%; height: 64% }; keystone icon 78% */
  icon: 0.64,
  keystoneIcon: 0.78,
  /** .gz-skill__badge { min-width: 26px; height: 20px; right: -7px; bottom: -6px; border 2px } */
  badgeMinWidth: 26,
  badgeHeight: 20,
  badgeRight: -7,
  badgeBottom: -6,
  badgeFont: 12,
  /** .gz-skill__lock { width: 20px; height: 20px; right: -5px; top: -5px } */
  lock: 20,
  lockRight: -5,
  lockTop: -5,
  /** .gz-skill__name { font-size: 11.5px; top: calc(100% + 6px); line-height: 1.12; -webkit-line-clamp: 2 } */
  nameFont: 11.5,
  nameTop: 6,
  nameLines: 2,
  nameLineHeight: 1.12,
  /** .gz-skill__zoom { right: 10px; top: 10px; border 2.5px; } .gz-skill__zoom > button { width: 40px; height: 40px } */
  zoomRight: 10,
  zoomTop: 10,
  zoomButton: 40,
  /** .gz-skill__zoom { border: 2.5px solid; border-radius: 14px } */
  zoomBorder: 2.5,
  zoomRadius: 14,
  /** .gz-skill__close { width: 40px; height: 40px; right: 10px; top: 10px; border 2px }, .gz-skill__sheet .gz-skill__close { top: 16px } */
  closeSize: 40,
  closeRight: 10,
  closeTop: 10,
  closeSheetTop: 16,
  /** .gz-skill__panel { padding: 16px; gap: 10px } */
  panelPad: 16,
  panelGap: 10,
  /** .gz-skill[data-layout="wide"] .gz-skill__body: minmax(0, 1fr) minmax(240px, 300px) */
  sideMin: 240,
  sideMax: 300,
  /** .gz-skill__sheet { max-height: min(52%, 270px) } */
  sheetMaxRatio: 0.52,
  sheetMaxPx: 270,
  /** .gz-skill__tile { width: 52px; height: 52px; border 2.5px; radius 14px } */
  tile: 52,
  tileRadius: 14,
  /** .gz-skill__tile { padding: 7px; border 2.5px } */
  tilePad: 7,
  tileBorder: 5,
  /** .gz-skill__pips i { width: 16px; height: 16px; border 2px } */
  pip: 16,
  /** .gz-skill__actions .gz-button { min-height: 44px } */
  actionHeight: 44,
  /** .gz-skill__edge-walls line { stroke-width: 11 }, .gz-skill__edge { stroke-width: 6 }, .gz-skill__edge[data-any] { stroke-width: 7 } */
  wallWidth: 11,
  edgeWidth: 6,
  anyEdgeWidth: 7,
  /** .gz-skill__points { border 2.5px; padding 5px 14px } strong 22px */
  pointsPadY: 5,
  pointsPadX: 14,
  pointsValue: 22,
  pointsBorder: 2.5,
} as const;

/** The zoom keys' glyphs, as skill-tree.tsx draws them (a plus, a minus and the four corners of Fit to view), 24 by 24 viewBox. */
export const SKILL_TREE_ZOOM_GLYPHS = {
  in: "M12 5v14M5 12h14",
  out: "M5 12h14",
  fit: "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5",
} as const;

/** The rule's declarations, whole, as components.css writes them (the test holds each to the sheet). */
export const SKILL_TREE_RULE = {
  root: ["display: grid", "gap: 12px", "color: var(--gz-text)"],
  bar: ["display: flex", "flex-wrap: wrap", "align-items: center", "gap: 10px"],
  points: [
    "padding: 5px 14px",
    "border: 2.5px solid var(--gz-outline)",
    "border-radius: 99px",
    "background: var(--gz-reward)",
    "color: var(--gz-reward-text)",
    "box-shadow: 0 3px 0 var(--gz-outline)",
    "font-size: 14px",
    "font-weight: 700",
  ],
  pointsEmpty: ["background: var(--gz-surface-sunken)", "color: var(--gz-text)"],
  pointsValue: ["font-size: 22px", "line-height: 1"],
  body: ["display: grid", "grid-template-columns: minmax(0, 1fr)", "gap: 12px"],
  bodyWide: ["grid-template-columns: minmax(0, 1fr) minmax(240px, 300px)"],
  stage: [
    "height: var(--sk-h)",
    "overflow: hidden",
    "border: 3px solid var(--gz-outline)",
    "border-radius: var(--gz-radius-lg)",
    "background: var(--gz-surface-sunken)",
    "box-shadow: 0 4px 0 var(--gz-outline), 0 12px 18px -10px var(--gz-contact)",
  ],
  viewportPannable: ["cursor: grab"],
  viewportDragging: ["cursor: grabbing"],
  empty: ["padding: 24px", "color: var(--gz-text-muted)", "text-align: center"],
  edgeWall: ["stroke: color-mix(in srgb, var(--gz-outline) 65%, transparent)", "stroke-width: 11", "stroke-linecap: round"],
  edge: ["stroke: color-mix(in srgb, var(--gz-text-muted) 35%, var(--gz-surface-sunken))", "stroke-width: 6", "stroke-linecap: round"],
  edgeAny: ["stroke-dasharray: 1 12", "stroke-width: 7"],
  edgeOn: ["stroke: var(--sk)", "stroke-dasharray: none", "stroke-width: 6"],
  node: ["position: absolute", "width: var(--sz)", "height: var(--sz)", "translate: -50% -50%", "padding: 0", "border: 0", "background: none", "cursor: pointer"],
  face: [
    "position: absolute",
    "inset: 0",
    "border: 3px solid var(--gz-outline)",
    "border-radius: 50%",
    "background: color-mix(in srgb, var(--gz-text-muted) 16%, var(--gz-surface))",
    "color: var(--gz-text-muted)",
    "box-shadow: 0 3px 0 var(--gz-outline)",
  ],
  faceNotable: ["border-radius: 28%"],
  faceKeystone: ["inset: 14.65%", "border-radius: 22%", "rotate: 45deg"],
  icon: ["width: 64%", "height: 64%"],
  iconKeystone: ["rotate: -45deg", "width: 78%", "height: 78%"],
  lockedIcon: ["opacity: 0.5", "filter: grayscale(1)"],
  available: ["background: var(--gz-surface-top)", "color: var(--gz-text)", "box-shadow: 0 3px 0 var(--gz-outline), 0 0 0 4px color-mix(in srgb, var(--sk) 38%, transparent)"],
  availableLearnable: [
    "box-shadow: 0 3px 0 var(--gz-outline), 0 0 0 4px color-mix(in srgb, var(--sk) 55%, transparent), 0 0 18px 4px color-mix(in srgb, var(--sk) 55%, transparent)",
  ],
  learned: ["background: color-mix(in srgb, var(--sk) 72%, var(--gz-surface-top))", "color: var(--gz-text)"],
  maxed: ["box-shadow: 0 0 0 3px var(--gz-reward), 0 0 0 5.5px var(--gz-outline), 0 3px 0 5.5px var(--gz-outline)"],
  selected: ["outline: 3px dashed var(--gz-text)", "outline-offset: 6px"],
  badge: [
    "right: -7px",
    "bottom: -6px",
    "min-width: 26px",
    "height: 20px",
    "padding: 0 5px",
    "border: 2px solid var(--gz-outline)",
    "border-radius: 99px",
    "font-size: 12px",
    "font-weight: 800",
    "box-shadow: 0 2px 0 var(--gz-outline)",
  ],
  badgeMaxed: ["background: var(--gz-reward)", "color: var(--gz-reward-text)"],
  lock: ["right: -5px", "top: -5px", "width: 20px", "height: 20px", "border: 2px solid var(--gz-outline)", "border-radius: 50%", "color: var(--gz-text-muted)"],
  name: [
    "top: calc(100% + 6px)",
    "padding: 0 calc(4px / var(--s, 1))",
    "border-radius: calc(7px / var(--s, 1))",
    "font-size: calc(11.5px / var(--s, 1))",
    "font-weight: 800",
    "line-height: 1.12",
    "text-align: center",
  ],
  nameLocked: ["color: var(--gz-text-muted)"],
  zoom: ["right: 10px", "top: 10px", "border: 2.5px solid var(--gz-outline)", "border-radius: 14px", "background: var(--gz-surface-top)", "box-shadow: 0 3px 0 var(--gz-outline), 0 6px 12px -6px var(--gz-contact)"],
  zoomButton: ["width: 40px", "height: 40px", "border: 0", "background: none", "color: var(--gz-text)"],
  zoomDisabled: ["opacity: 0.4", "cursor: not-allowed"],
  panel: ["display: flex", "flex-direction: column", "gap: 10px", "overflow: auto", "padding: 16px", "background: var(--gz-surface-top)", "color: var(--gz-text)"],
  side: ["height: var(--sk-h)", "border: 3px solid var(--gz-outline)", "border-radius: var(--gz-radius-lg)", "box-shadow: 0 4px 0 var(--gz-outline), 0 12px 18px -10px var(--gz-contact)"],
  sideEmpty: ["justify-content: center", "background: var(--gz-surface)", "border-style: dashed", "box-shadow: none"],
  sheet: ["position: absolute", "left: 0", "right: 0", "bottom: 0", "max-height: min(52%, 270px)", "padding-top: 6px", "border-top: 3px solid var(--gz-outline)", "border-radius: 20px 20px 0 0"],
  close: [
    "right: 10px",
    "top: 10px",
    "width: 40px",
    "height: 40px",
    "border: 2px solid var(--gz-outline)",
    "border-radius: 50%",
    "background: var(--gz-surface-top)",
    "color: var(--gz-text)",
    "box-shadow: 0 2px 0 var(--gz-outline)",
  ],
  closeSheet: ["top: 16px"],
  tile: ["width: 52px", "height: 52px", "padding: 7px", "border: 2.5px solid var(--gz-outline)", "border-radius: 14px", "background: color-mix(in srgb, var(--sk) 72%, var(--gz-surface-top))", "box-shadow: 0 2.5px 0 var(--gz-outline)"],
  pip: ["width: 16px", "height: 16px", "border: 2px solid var(--gz-outline)", "border-radius: 50%", "background: var(--gz-surface-sunken)"],
  pipOn: ["background: var(--sk)"],
  actions: ["display: flex", "flex-wrap: wrap", "gap: 8px"],
  actionButton: ["min-height: 44px"],
  hint: ["border-left: 4px solid var(--gz-danger)", "background: var(--gz-surface-sunken)", "color: var(--gz-text)", "font-size: 13.5px", "font-weight: 700"],
  desc: ["padding-top: 10px", "border-top: 2px dashed color-mix(in srgb, var(--gz-outline) 25%, transparent)", "font-size: 14.5px", "line-height: 1.45"],
  effect: ["display: grid", "gap: 1px", "padding: 7px 10px", "border-radius: 10px", "background: var(--gz-surface-sunken)"],
  effectNext: ["border: 2px dashed color-mix(in srgb, var(--gz-outline) 40%, transparent)", "background: transparent"],
  req: ["display: flex", "align-items: center", "gap: 8px", "color: var(--gz-text-muted)", "font-size: 14px"],
  reqMet: ["color: var(--gz-text)"],
  reqMark: ["width: 18px", "height: 18px", "border-radius: 50%", "font-size: 12px", "font-weight: 800"],
  reqMarkMet: ["background: var(--gz-success)", "color: var(--gz-success-text)"],
} as const;

/** The glass declarations (glass.css: .gz-skill__stage, the panels and the sheet, and the states of a node). */
export const SKILL_TREE_GLASS = {
  stage: ["border-color: color-mix(in srgb, var(--gz-outline) 30%, transparent)", "box-shadow: var(--gz-glass-rim), 0 18px 36px -16px rgb(0 0 0 / 0.3)"],
} as const;

/* The 2D helpers, copied (tests/spatial-skill-tree.test.mjs holds each one to skill-tree.tsx). */

/** Highest rank of a node (default 1). */
export function maxRankOf(node: Pick<SkillNode, "maxRank">): number {
  return Math.max(1, Math.floor(node.maxRank ?? 1));
}

/** Points the next rank costs when the node is at rank \`from\` (\`from\` 0 gives the cost of rank 1). */
export function rankCost(node: Pick<SkillNode, "cost">, from: number): number {
  const c = node.cost;
  if (c == null) return 1;
  if (Array.isArray(c)) return c.length ? c[Math.min(from, c.length - 1)] : 1;
  return c;
}

/** Whether the prerequisites (\`requires\` and \`requiresAny\`) of a node are met. */
export function prerequisitesMet(node: SkillNode<any>, ranks: Record<string, number>): boolean {
  const all = (node.requires ?? []).every((id) => (ranks[id] ?? 0) >= 1);
  const any = !node.requiresAny?.length || node.requiresAny.some((id) => (ranks[id] ?? 0) >= 1);
  return all && any;
}

/** Can the next rank of \`node\` be learned? \`points\` undefined means unlimited; \`level\` undefined skips the level check. */
export function canLearn(
  node: SkillNode<any>,
  ranks: Record<string, number>,
  _nodes: SkillNode<any>[],
  opts: { points?: number; level?: number } = {},
): CanLearnResult {
  const rank = ranks[node.id] ?? 0;
  if (rank >= maxRankOf(node)) return { ok: false, reason: "maxed" };
  if (!prerequisitesMet(node, ranks)) return { ok: false, reason: "requires" };
  if (node.requiresLevel != null && opts.level != null && opts.level < node.requiresLevel) return { ok: false, reason: "level" };
  if (opts.points != null && opts.points < rankCost(node, rank)) return { ok: false, reason: "points" };
  return { ok: true };
}

/** Can one rank of \`node\` be given back? False when it is the last rank and another learned node depends on it. */
export function canRefund(node: SkillNode<any>, ranks: Record<string, number>, nodes: SkillNode<any>[]): boolean {
  const rank = ranks[node.id] ?? 0;
  if (rank <= 0) return false;
  if (rank > 1) return true;
  return !nodes.some((d) => {
    if (d.id === node.id || (ranks[d.id] ?? 0) < 1) return false;
    if (d.requires?.includes(node.id)) return true;
    if (d.requiresAny?.includes(node.id)) return !d.requiresAny.some((id) => id !== node.id && (ranks[id] ?? 0) >= 1);
    return false;
  });
}

/** Total points spent on the learned ranks. */
export function spentPoints(ranks: Record<string, number>, nodes: SkillNode<any>[]): number {
  let sum = 0;
  for (const n of nodes) {
    const r = Math.min(ranks[n.id] ?? 0, maxRankOf(n));
    for (let i = 0; i < r; i++) sum += rankCost(n, i);
  }
  return sum;
}

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
/** The size factor of a node's face, of its cell (sizeFactor in the 2D file). */
export const sizeFactor = (k?: SkillNodeKind) => (k === "keystone" ? 0.86 : k === "notable" ? 0.68 : 0.58);
/** One axis of the pan: centred when the content fits, else kept inside the box by EDGE_PAD (clampAxis in the 2D file). */
export const clampAxis = (p: number, content: number, view: number) => (content <= view ? (view - content) / 2 : clamp(p, view - content - SKILL_TREE.edgePad, SKILL_TREE.edgePad));

/* The status, the reachability, the layout and the edges (the 2D component's own logic, written as functions). */

/** The status of a node: maxed at its top rank, learned with a rank, available when its prerequisites are met and its level is, else locked. */
export function statusOf(n: SkillNode<any>, ranks: Record<string, number>, level?: number): SkillNodeStatus {
  const max = maxRankOf(n);
  const rank = Math.min(ranks[n.id] ?? 0, max);
  const open = prerequisitesMet(n, ranks) && !(n.requiresLevel != null && level != null && level < n.requiresLevel);
  return rank >= max ? "maxed" : rank > 0 ? "learned" : open ? "available" : "locked";
}

/** Whether a node's lines are lit: a prerequisite has a rank. */
export function edgeLit(fromId: string, ranks: Record<string, number>): boolean {
  return (ranks[fromId] ?? 0) >= 1;
}

/** The grid the nodes stand on, in cells: its first column and row, its size in cells, and its size in design px at a cell size. */
export function layoutBounds(nodes: readonly SkillNode<any>[], cell: number): { minX: number; minY: number; cols: number; rows: number; width: number; height: number } {
  if (!nodes.length) return { minX: 0, minY: 0, cols: 1, rows: 1, width: cell, height: cell };
  const xs = nodes.map((n) => n.x), ys = nodes.map((n) => n.y);
  const minX = Math.min(...xs), minY = Math.min(...ys);
  const cols = Math.max(...xs) - minX + 1, rows = Math.max(...ys) - minY + 1;
  return { minX, minY, cols, rows, width: cols * cell, height: rows * cell };
}

/** The centre of a node, in design px from the tree's top-left corner (centre in the 2D file). */
export function centreOf(n: SkillNode<any>, bounds: { minX: number; minY: number }, cell: number): { x: number; y: number } {
  return { x: (n.x - bounds.minX + 0.5) * cell, y: (n.y - bounds.minY + 0.5) * cell };
}

/** The lines between the nodes: one for each prerequisite, lit when it has a rank, the \`any\` ones dashed; lit ones last. */
export function edgesOf(nodes: readonly SkillNode<any>[], ranks: Record<string, number>): { key: string; from: string; to: string; on: boolean; any: boolean }[] {
  const out: { key: string; from: string; to: string; on: boolean; any: boolean }[] = [];
  const ids = new Set(nodes.map((n) => n.id));
  for (const n of nodes) {
    const add = (pid: string, any: boolean) => {
      if (!ids.has(pid)) return;
      out.push({ key: \`\${pid}>\${n.id}\`, from: pid, to: n.id, on: edgeLit(pid, ranks), any });
    };
    n.requires?.forEach((id) => add(id, false));
    n.requiresAny?.forEach((id) => add(id, true));
  }
  return out.sort((a, b) => Number(a.on) - Number(b.on));
}

/** Which node an arrow key reaches from \`n\`: the nearest one along the arrow, its sideways offset counted twice (the 2D onNodeKey). */
export function nodeInDirection(nodes: readonly SkillNode<any>[], n: SkillNode<any>, key: string): SkillNode<any> | null {
  const dir = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, number[] | undefined>)[key];
  if (!dir) return null;
  let best: SkillNode<any> | null = null, bestScore = Infinity;
  for (const o of nodes) {
    if (o === n) continue;
    const dx = o.x - n.x, dy = o.y - n.y;
    const along = dx * dir[0] + dy * dir[1];
    if (along <= 0) continue;
    const perp = Math.abs(dx * dir[1] + dy * dir[0]);
    const score = along + perp * 2;
    if (score < bestScore) { bestScore = score; best = o; }
  }
  return best;
}

/** The base scale of the tree in its box: fitted to the box's width, never below MIN_FIT, or the whole of it when it is not panned. */
export function baseScale(boxWidth: number, treeWidth: number, pannable: boolean, boxHeight = 0, treeHeight = 0): number {
  if (boxWidth <= 0) return 1;
  if (pannable) return clamp(boxWidth / treeWidth, SKILL_TREE.minFit, 1);
  return Math.min(1, boxWidth / treeWidth, boxHeight > 0 ? boxHeight / treeHeight : 1);
}

/* The pan and the zoom of the stage. A view is { pan, zoom } and the scale of the tree is base * zoom. */

export type SkillView = { x: number; y: number };

/** Moves the view by a distance in design px: the pan follows the pointer. */
export function panBy(pan: SkillView, dx: number, dy: number): SkillView {
  return { x: pan.x + dx, y: pan.y + dy };
}

/**
 * Zooms about a point of the box (in design px from its top-left corner): the zoom is clamped to MIN_ZOOM..MAX_ZOOM, and
 * the pan moves so that the point stays on the same part of the tree. Returns the next zoom and pan, and the scale.
 */
export function zoomAbout(view: { pan: SkillView; zoom: number }, base: number, point: SkillView, factor: number): { zoom: number; pan: SkillView; scale: number } {
  const nz = clamp(view.zoom * factor, SKILL_TREE.minZoom, SKILL_TREE.maxZoom);
  const s = base * view.zoom;
  const ns = base * nz;
  if (nz === view.zoom) return { zoom: view.zoom, pan: view.pan, scale: s };
  // The tree's point under the pointer: where it is on the tree, before the zoom.
  const wx = (point.x - view.pan.x) / s;
  const wy = (point.y - view.pan.y) / s;
  return { zoom: nz, pan: { x: point.x - wx * ns, y: point.y - wy * ns }, scale: ns };
}

/** The zoom a wheel step asks for: exp(-dy * 0.002), with a line of wheel counted as 16px (deltaMode 1). */
export function wheelFactor(deltaY: number, deltaMode: number): number {
  const dy = deltaMode === 1 ? deltaY * 16 : deltaY;
  return Math.exp(-dy * SKILL_TREE.wheelRate);
}

/** Keeps the pan inside the box: each axis centred when the tree fits it, else held EDGE_PAD in from the edges. */
export function clampPan(pan: SkillView, bounds: { treeWidth: number; treeHeight: number; boxWidth: number; boxHeight: number; scale: number }): SkillView {
  const w = bounds.treeWidth * bounds.scale;
  const h = bounds.treeHeight * bounds.scale;
  return { x: clampAxis(pan.x, w, bounds.boxWidth), y: clampAxis(pan.y, h, bounds.boxHeight) };
}

/** Whether a pan can move on each axis: the tree is larger than the box there. */
export function canPanAxes(bounds: { treeWidth: number; treeHeight: number; boxWidth: number; boxHeight: number; scale: number }): { x: boolean; y: boolean } {
  return { x: bounds.treeWidth * bounds.scale > bounds.boxWidth + 0.5, y: bounds.treeHeight * bounds.scale > bounds.boxHeight + 0.5 };
}

/** The label a node's control is named by on the mirror, as the 2D node's aria-label is. */
export function nodeLabel(name: string, rank: number, maxRank: number, _status: SkillNodeStatus, statusWord: string): string {
  return \`\${name}, rank \${rank} of \${maxRank}, \${statusWord.toLowerCase()}\`;
}
`;export{e as default};