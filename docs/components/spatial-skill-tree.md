# Spatial Skill Tree

The 2D skill tree on the kit's surfaces: nodes on a grid (small, notable and keystone), lines between them lit when the prerequisite has a rank, a bar with the points, the branches and Reset all, and a details panel for the chosen node with its rank button, Refund, what it does and what it needs. Drag the stage to pan it and wheel over it to zoom about the pointer, or use the zoom buttons. Enter learns the focused node; the arrows walk the nodes.

Docs: https://www.goozz.io/docs/components/spatial-skill-tree/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/spatial-skill-tree`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialSkillTree } from "@goozz-ui/ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0, 0.4, 2], fov: 38 }}>
    <SpatialSkillTree
      nodes={nodes}
      branches={{ fire: { label: "Fire", color: "primary" } }}
      ranks={ranks}
      onRanksChange={(next) => setRanks(next)}
      points={points}
      allowRefund
    />
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| nodes | `SpatialSkillNode[]` | `required` | The skills: id, name, x, y (grid cells), requires, requiresAny, maxRank, cost (a number or one per rank), kind ('small' | 'notable' | 'keystone'), branch, icon, description, rankText, requiresLevel, data. |
| branches | `Record<string, SpatialSkillBranch>` | – | Branch names and colours (a kit tone: primary, success, info, secondary, accent), keyed by a node's branch. Fills the legend. |
| legend | `boolean` | `true with branches` | Shows the branch legend in the bar. |
| ranks / defaultRanks | `Record<string, number>` | `{}` | Ranks per node id. ranks is controlled; apply onRanksChange to it. |
| onRanksChange | `(next, change) => void` | – | Called after a rank went up or down, with the whole next map and what changed. |
| points | `number` | `undefined` | Points to spend: a learn that costs more is refused, and the bar shows them. Derive it as total minus spentPoints(ranks, nodes). |
| level | `number` | `undefined` | The player's level, for requiresLevel. |
| allowRefund | `boolean` | `false` | Shows Refund in the details, blocked while another learned node needs the node. |
| onReset | `() => void \| boolean` | – | Shows Reset all (disabled with nothing learned). Returning false keeps the ranks. |
| selected / defaultSelected | `string \| null` | `null` | The chosen node. selected is controlled. |
| onSelect | `(node \| null) => void` | – | Called when the chosen node changes; null when the details close. |
| cellSize | `number` | `88` | Design px between grid cells at zoom 1. |
| height | `number` | `480` | Height of the stage, in design px. |
| width | `number` | `560` | Width of the tree, in design px. From 720 the details stand beside the stage; under it they stand below. |
| pannable | `boolean` | `true` | Drag to pan and wheel to zoom when the tree is larger than the stage; false scales it to fit. |
| onViewChange | `(view: { pan, zoom }) => void` | – | Called with the pan and the zoom after they change. A 3D tree's own: the 2D component has no such callback. |
| renderNode | `(node, state) => ReactNode` | – | Accepted for parity with the 2D prop; not drawn yet. A node shows its own icon, or a plus. |
| renderDetails | `(node, state) => ReactNode` | – | Accepted for parity with the 2D prop; not drawn yet. The details panel is the kit's own. |
| labels | `SpatialSkillTreeLabels` | `English` | Overrides the built-in text. |
| label | `string` | `"Skill tree"` | Accessible name of the tree on the mirror. |
| id | `string` | `auto` | Stable id for SpatialA11yMirror. |
| material | `"plastic" \| "glass"` | `inherits data-material` | Tactile plastic, or Liquid Glass. |
| position / rotation / scale | `[number, number, number] / number` | `[0, 0, 0] / 1` | 3D transform in scene units (meters). |

Carried: the grid and the node kinds (round, rounded and diamond faces, drawn with the rule's proportions), the lines lit by their prerequisite (a dashed line for requiresAny is not drawn dashed yet), the rank badge, the learnable and maxed rings, the rank rules and reachability of skill-tree-state.ts (the 2D functions, word for word), Learn and Rank up with their cost, Refund, Reset all, the points, the branches, the details (name, meta, rank, what it does, now and next, cost, what it needs), and the keys of the nodes: the arrows walk, Enter learns, Escape drops the choice.

Pan and zoom: a drag over the stage moves it, with navigation held so the camera does not orbit meanwhile; the wheel zooms about the pointer, without Ctrl or Cmd (the 3D camera has no page to scroll); the zoom buttons zoom about the middle. The pan stays within the stage, as the 2D one clamps it.

Not carried yet: the sheet of the narrow layout (a details panel under the stage, 260px tall, replaces it); the pulsing of a learnable node (its ring is the static one); the lock glyph of a locked node (it is drawn faded); the reveal of a selected node by the pan (a node chosen off the stage is not brought into view); renderNode and renderDetails (accepted, not drawn: a node shows its own icon or a plus, and the details panel is the kit's); a node's name as a two-line clamp (the name is set in one measured block).

The chosen node is named on the mirror as the 2D node is ('Name, rank r of m, status'); the details' buttons are controls of their own, and the live announcement of a change is a status note on the mirror.

### Example

```tsx
import * as React from "react";
import { SpatialSkillTree, type SpatialSkillBranch, type SpatialSkillNode } from "@/spatial";
import { spentPoints } from "@/spatial/skill-tree-state";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { fitStage } from "@/docs/spatial/stage-fit";
import { Fish, Grain, Pumpkin, Sprout, Sun, Tools, Tree } from "@/docs/art";
import { Gem, Lantern, StrawHat, WateringCan } from "@/docs/art/game";

/** Nine columns and five rows: wider than the stage at its smallest fit, so the tree can be panned and zoomed. */
const NODES: SpatialSkillNode[] = [
  { id: "ember", icon: <Lantern />, name: "Ember", x: 2, y: 0, maxRank: 3, cost: 1, branch: "fire", description: "Your fires burn a little longer.", rankText: (r) => `+${r * 5}% fire duration` },
  { id: "spark", icon: <Gem />, name: "Spark", x: 1, y: 1, requires: ["ember"], maxRank: 2, cost: [1, 2], branch: "fire", kind: "notable", description: "Sparks jump to the next tinder.", rankText: (r) => `${r} extra spark${r === 1 ? "" : "s"}` },
  { id: "flint", icon: <Tools />, name: "Flint", x: 3, y: 1, requires: ["ember"], branch: "fire", description: "A stone that always strikes." },
  { id: "moss", icon: <Grain />, name: "Moss", x: 0, y: 2, requires: ["spark"], branch: "earth", requiresLevel: 3, description: "Soft ground keeps the seeds." },
  { id: "root", icon: <Pumpkin />, name: "Root", x: 2, y: 2, requiresAny: ["spark", "flint"], branch: "earth", kind: "keystone", description: "The keystone of the field: plants grow faster." },
  { id: "oak", icon: <Tree />, name: "Oak", x: 4, y: 2, requires: ["flint"], branch: "earth", requiresLevel: 2, description: "A slow, sure tree." },
  { id: "wind", icon: <Sun />, name: "Wind", x: 6, y: 2, requiresAny: ["oak"], branch: "air", description: "The breeze carries your seeds." },
  { id: "gust", icon: <StrawHat />, name: "Gust", x: 5, y: 3, requires: ["wind"], branch: "air", maxRank: 2, cost: 2, description: "A sudden push." },
  { id: "mist", icon: <Fish />, name: "Mist", x: 1, y: 4, requires: ["moss"], branch: "air", description: "Cool air over the fields." },
  { id: "dew", icon: <WateringCan />, name: "Dew", x: 3, y: 4, requires: ["root"], branch: "earth", maxRank: 2, rankText: (r) => `+${r} dew` },
  { id: "bloom", icon: <Sprout />, name: "Bloom", x: 8, y: 3, requires: ["gust"], branch: "air", description: "The last flower of the season." },
];

const BRANCHES: Record<string, SpatialSkillBranch> = {
  fire: { label: "Fire", color: "primary" },
  earth: { label: "Earth", color: "success" },
  air: { label: "Air", color: "info" },
};

/** The stage is 380 design px tall and the details stand beside it: the board is 800 wide, 380 + the bar and its gap. */
const FRAME = fitStage(800, 440);

export default function SpatialSkillTreeDemo() {
  const [ranks, setRanks] = React.useState<Record<string, number>>({});
  const [selected, setSelected] = React.useState<string | null>(null);
  const [status, setStatus] = React.useState("Pick a skill to see what it does.");
  const points = 6 - spentPoints(ranks, NODES);

  return (
    <SpatialDemoFrame status={status} camera={FRAME.camera} target={FRAME.target} orbit={FRAME.orbit}>
      <GoozzConsole />
      <group position={FRAME.position} scale={FRAME.scale}>
        <SpatialSkillTree
          id="demo-skill-tree"
          nodes={NODES}
          branches={BRANCHES}
          ranks={ranks}
          onRanksChange={(next, change) => {
            setRanks(next);
            setStatus(change.to > change.from ? `Learned ${change.node.name}, rank ${change.to} of ${change.node.maxRank ?? 1}.` : `Refunded ${change.node.name}, rank ${change.to} of ${change.node.maxRank ?? 1}.`);
          }}
          points={points}
          level={2}
          allowRefund
          onReset={() => {
            setRanks({});
            setStatus("Reset all skills.");
          }}
          selected={selected}
          onSelect={(node) => {
            setSelected(node?.id ?? null);
            if (node) setStatus(`Selected: ${node.name}.`);
          }}
          onViewChange={(view) => setStatus(`View: zoom ${view.zoom.toFixed(2)}, pan ${Math.round(view.pan.x)}, ${Math.round(view.pan.y)}.`)}
          width={800}
          height={380}
        />
      </group>
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-skill-tree.tsx)

```tsx
// The kit's skill tree with real depth (.gz-skill in components.css, drawn in 2D by src/components/ui/skill-tree.tsx): a bar
// of points, the branches and Reset all; a stage of nodes on a grid with the lines between them (lit when the prerequisite
// has a rank); and a details panel for the chosen node (its rank button, Refund, what it does, what it needs), beside the
// stage on a wide tree and under it on a narrow one. The stage is panned by a drag, with navigation held so the camera does
// not orbit meanwhile, and zoomed about the pointer by the wheel or the zoom buttons. The arithmetic (the layout, the ranks,
// the reachability, the pan and the zoom) is skill-tree-state.ts's. Every node is a control on the mirror, named as the 2D
// node is; Enter learns the node the focus is on, and the arrows walk the nodes.
import * as React from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { GoozzSpatialMaterial, SpatialTone } from "../material";
import { SpatialGroupContext, useOptionalSpatialContext, useSpatialControl, useSpatialGroup, useSpatialNote } from "../input";
import { SpatialSurface, useSpatialFrame, type SpatialBox } from "../surface";
import { SpatialWindow } from "../window";
import { SpatialText, useSpatialMeasure } from "../text";
import { SpatialIcon } from "../icon";
import { SpatialGlyph } from "../glyph";
import { useGoozzSpatialTheme } from "../theme";
import {
  SKILL_TREE,
  SKILL_TREE_ZOOM_GLYPHS,
  baseScale,
  canLearn,
  canPanAxes,
  canRefund,
  centreOf,
  clampPan,
  edgesOf,
  layoutBounds,
  maxRankOf,
  nodeInDirection,
  nodeLabel,
  panBy,
  rankCost,
  sizeFactor,
  spentPoints,
  statusOf,
  wheelFactor,
  zoomAbout,
  type SkillBlockReason,
  type SkillBranch,
  type SkillNode,
  type SkillNodeStatus,
} from "../skill-tree-state";
import { SpatialButton } from "./spatial-button";
import { Minus, Plus, Scan } from "@goozz-ui/icons";

/** The Goozz Icons the zoom keys draw, by the names SKILL_TREE_ZOOM_GLYPHS gives them. */
const ZOOM_ICONS = { plus: Plus, minus: Minus, scan: Scan } as const;

/** A node, as the 2D SkillNode carries it: its name, icon, description and rank text are what the details and the face show. */
export type SpatialSkillNode<T = unknown> = Omit<SkillNode<T>, "name" | "icon" | "description" | "rankText"> & { name: string; icon?: React.ReactNode; description?: string; rankText?: (rank: number) => string };

/** What a press tells the tree about the node it changed: its rank before and after (SkillTreeChange). */
export type SpatialSkillTreeChange<T = unknown> = { id: string; from: number; to: number; node: SpatialSkillNode<T> };

/** A branch: a name, and a colour as one of the kit's tones ("primary", "success", "info", "secondary" or "accent"). */
export type SpatialSkillBranch = Omit<SkillBranch, "color" | "icon"> & { color?: SpatialTone; icon?: React.ReactNode };

/** The labels this tree shows (SkillTreeLabels of the 2D component, the ones the 3D tree draws). */
export type SpatialSkillTreeLabels = Partial<typeof LABELS>;

const LABELS = {
  points: "Points", pointOne: "point", pointMany: "points",
  learn: "Learn", rankUp: "Rank up", maxed: "Maxed", refund: "Refund", resetAll: "Reset all",
  statusLocked: "Locked", statusAvailable: "Available", statusLearned: "Learned", statusMaxed: "Maxed",
  now: "Now", nextRank: "Next rank", cost: "Cost", requires: "Requires", level: "Level {n}",
  reqMet: "done", reqMissing: "missing", kindNotable: "Notable", kindKeystone: "Keystone",
  reasonMaxed: "Already at the highest rank.", reasonPoints: "Not enough points.", reasonRequires: "Learn the requirements first.", reasonLevel: "Needs level {n}.",
  selectHint: "Select a skill to see what it does.", close: "Close", zoomIn: "Zoom in", zoomOut: "Zoom out", fit: "Fit to view",
  legend: "Branches", empty: "No skills yet.",
};

type Labels = typeof LABELS;
type Point = { x: number; y: number };

/** The tones a branch's colour can be, as the kit names them, in the 2D default order. */
const BRANCH_TONES: SpatialTone[] = ["primary", "success", "info", "secondary"];
/** The gap between the bar, the stage and the details, in design px (.gz-skill { gap: 12px }). */
const GAP = SKILL_TREE.gap;
/** The bar of points, the legend and Reset all, in design px. */
const BAR = 36;
/** The details under the stage on a narrow tree, in design px. */
const NARROW_DETAILS = 260;
/** The details beside the stage on a wide tree: 35% of the width, held between the rule's 240 and 300. */
const sideWidthOf = (width: number) => Math.min(SKILL_TREE.sideMax, Math.max(SKILL_TREE.sideMin, Math.round(width * 0.35)));

/** The tone a node is drawn in: its branch's (the first branch when it names none). */
function toneOf(node: SpatialSkillNode<unknown>, branches: Record<string, SpatialSkillBranch> | undefined, keys: string[]): SpatialTone {
  if (!node.branch) return BRANCH_TONES[0];
  const named = branches?.[node.branch]?.color;
  if (named) return named;
  const i = keys.indexOf(node.branch);
  return BRANCH_TONES[(i < 0 ? 0 : i) % BRANCH_TONES.length];
}

/** What a node says when it cannot be learned (reasonText in the 2D file). */
function reasonText(L: Labels, reason: SkillBlockReason | undefined, level?: number): string {
  if (reason === "maxed") return L.reasonMaxed;
  if (reason === "points") return L.reasonPoints;
  if (reason === "level") return L.reasonLevel.replace("{n}", String(level ?? ""));
  if (reason === "requires") return L.reasonRequires;
  return "";
}

/** The mirror's name of a status, as the 2D one speaks it. */
function statusWordOf(L: Labels, status: SkillNodeStatus): string {
  return { locked: L.statusLocked, available: L.statusAvailable, learned: L.statusLearned, maxed: L.statusMaxed }[status];
}

/** The pointer a stage event came from: the surface's own id, or the DOM event's when the surface gives none. */
function pointerIdOf(e: { pointerId?: number; nativeEvent?: unknown }): number {
  if (e.pointerId !== undefined) return e.pointerId;
  const native = e.nativeEvent as { pointerId?: number } | undefined;
  return native?.pointerId ?? 0;
}

/** The view of the stage: its pan and zoom, the clamped pan, and the scale the tree is drawn at. */
function viewOf(bounds: ReturnType<typeof layoutBounds>, base: number, view: { pan: Point; zoom: number }, stageW: number, stageH: number) {
  const scale = base * view.zoom;
  const box = { treeWidth: bounds.width, treeHeight: bounds.height, boxWidth: stageW, boxHeight: stageH, scale };
  return { scale, pos: clampPan(view.pan, box), box, can: canPanAxes(box) };
}

type View = { pan: Point; zoom: number };

/** The stage: a surface that clips and receives the pan and the wheel, holding the lines, the nodes and the zoom buttons. */
function SkillStage({
  nodes, bounds, ranks, view, base, stageW, stageH, pannable, selectedId, groupId, branches, branchKeys, level, material, labels, onView, onPick, onLearn, group,
}: {
  nodes: SpatialSkillNode<unknown>[];
  bounds: ReturnType<typeof layoutBounds>;
  ranks: Record<string, number>;
  view: View;
  base: number;
  stageW: number;
  stageH: number;
  pannable: boolean;
  selectedId: string | null;
  groupId: string;
  branches?: Record<string, SpatialSkillBranch>;
  branchKeys: string[];
  level?: number;
  material?: GoozzSpatialMaterial;
  labels: Labels;
  onView: (next: View) => void;
  onPick: (n: SpatialSkillNode<unknown>) => void;
  onLearn: (n: SpatialSkillNode<unknown>) => void;
  group: { id: string };
}) {
  const { px, tokens } = useGoozzSpatialTheme(material);
  const gl = useThree((state) => state.gl);
  const spatial = useOptionalSpatialContext();
  const groupRef = React.useRef<THREE.Group>(null);
  const unit = px(1);
  const v = viewOf(bounds, base, view, stageW, stageH);
  const live = React.useRef({ view, v, stageW, stageH });
  live.current = { view, v, stageW, stageH };
  const drag = React.useRef<{ id: number; start: Point; pan0: Point; active: boolean } | null>(null);
  /** A point of the world as the stage's design px from its top-left corner (the stage's centre is its origin). */
  const toStage = (point: { x: number; y: number; z: number } | undefined): Point | null => {
    const g = groupRef.current;
    if (!point || !g) return null;
    const local = g.worldToLocal(new THREE.Vector3(point.x, point.y, point.z));
    return { x: local.x / unit + live.current.stageW / 2, y: live.current.stageH / 2 - local.y / unit };
  };
  const onDown = (e: { point?: { x: number; y: number; z: number }; pointerId?: number; nativeEvent?: unknown }) => {
    if (!pannable || drag.current) return;
    const p = toStage(e.point);
    if (!p) return;
    // A press on the stage is not the camera's to orbit, from the press on: a drag that moves the tree must not turn the view.
    const id = pointerIdOf(e);
    spatial?.holdNavigation?.(id);
    drag.current = { id, start: p, pan0: live.current.v.pos, active: false };
  };
  const onMove = (e: { point?: { x: number; y: number; z: number }; pointerId?: number; nativeEvent?: unknown }) => {
    const d = drag.current;
    if (!d || d.id !== pointerIdOf(e)) return;
    const p = toStage(e.point);
    if (!p) return;
    const dx = p.x - d.start.x, dy = p.y - d.start.y;
    if (!d.active) {
      if (Math.hypot(dx, dy) < SKILL_TREE.dragStart) return;
      d.active = true;
      try {
        gl.domElement.setPointerCapture(d.id);
      } catch {
        /* a pointer that is already up cannot be held: the drag ends on its own */
      }
    }
    const next = clampPan(panBy(d.pan0, dx, dy), live.current.v.box);
    onView({ pan: next, zoom: live.current.view.zoom });
  };
  const onUp = (e: { pointerId?: number; nativeEvent?: unknown }) => {
    const d = drag.current;
    if (!d || d.id !== pointerIdOf(e)) return;
    spatial?.releaseNavigation?.(d.id);
    drag.current = null;
  };
  const onWheel = (e: { point?: { x: number; y: number; z: number }; deltaY: number; deltaMode: number }) => {
    if (!pannable) return;
    const p = toStage(e.point);
    if (!p) return;
    const next = zoomAbout({ pan: live.current.v.pos, zoom: live.current.view.zoom }, base, p, wheelFactor(e.deltaY, e.deltaMode));
    onView({ pan: next.pan, zoom: next.zoom });
  };
  /** Zoom about the middle of the stage, from the zoom buttons. */
  const zoomBy = (factor: number) => {
    const next = zoomAbout({ pan: live.current.v.pos, zoom: live.current.view.zoom }, base, { x: stageW / 2, y: stageH / 2 }, factor);
    onView({ pan: next.pan, zoom: next.zoom });
  };

  const centre = (n: SpatialSkillNode<unknown>): Point => {
    const c = centreOf(n, bounds, SKILL_TREE.cell);
    return { x: v.pos.x + c.x * v.scale, y: v.pos.y + c.y * v.scale };
  };
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const edges = edgesOf(nodes, ranks);
  const atFit = view.zoom === 1 && view.pan.x === 0 && view.pan.y === 0;

  return (
    <SpatialSurface
      ref={groupRef}
      size={[stageW * unit, stageH * unit]}
      tone="sunken"
      finish="well"
      relief="sunken"
      radius={tokens.radius.lg}
      animate={false}
      hitPadding={0}
      handlers={{ onPointerDown: onDown, onPointerMove: onMove, onPointerUp: onUp, onPointerCancel: onUp, onWheel }}
      name={`${groupId}-stage`}
    >
      <StageContent
        nodes={nodes}
        byId={byId}
        edges={edges}
        centre={centre}
        scale={v.scale}
        ranks={ranks}
        selectedId={selectedId}
        groupId={groupId}
        branches={branches}
        branchKeys={branchKeys}
        level={level}
        labels={labels}
        onPick={onPick}
        onLearn={onLearn}
        group={group}
        stageW={stageW}
        stageH={stageH}
        pannable={pannable}
        canZoomIn={view.zoom < SKILL_TREE.maxZoom}
        canZoomOut={view.zoom > SKILL_TREE.minZoom}
        atFit={atFit}
        onZoom={zoomBy}
        onFit={() => onView({ pan: { x: 0, y: 0 }, zoom: 1 })}
      />
    </SpatialSurface>
  );
}

/** The contents of the stage, placed by the stage's own frame: the clipped world of lines and nodes, then the zoom buttons. */
function StageContent({
  nodes, byId, edges, centre, scale, ranks, selectedId, groupId, branches, branchKeys, level, labels, onPick, onLearn, group, stageW, stageH, pannable, canZoomIn, canZoomOut, atFit, onZoom, onFit,
}: {
  nodes: SpatialSkillNode<unknown>[];
  byId: Map<string, SpatialSkillNode<unknown>>;
  edges: ReturnType<typeof edgesOf>;
  centre: (n: SpatialSkillNode<unknown>) => Point;
  scale: number;
  ranks: Record<string, number>;
  selectedId: string | null;
  groupId: string;
  branches?: Record<string, SpatialSkillBranch>;
  branchKeys: string[];
  level?: number;
  labels: Labels;
  onPick: (n: SpatialSkillNode<unknown>) => void;
  onLearn: (n: SpatialSkillNode<unknown>) => void;
  group: { id: string };
  stageW: number;
  stageH: number;
  pannable: boolean;
  canZoomIn: boolean;
  canZoomOut: boolean;
  atFit: boolean;
  onZoom: (factor: number) => void;
  onFit: () => void;
}) {
  const frame = useSpatialFrame();
  const { px } = useGoozzSpatialTheme();
  const measure = useSpatialMeasure();
  if (!frame) return null;
  const unit = px(1);
  return (
    <>
      {nodes.length === 0 ? (
        <SpatialText variant="small" tone="muted" align="center" box={{ x: 0, y: stageH / 2 - 10, width: stageW, height: 20 }} maxWidth={stageW}>
          {labels.empty}
        </SpatialText>
      ) : (
        <SpatialWindow size={{ width: stageW, height: stageH }} unit={unit}>
          {edges.map((e) => {
            const a = byId.get(e.from), b = byId.get(e.to);
            if (!a || !b) return null;
            const p = centre(a), q = centre(b);
            const dx = q.x - p.x, dy = q.y - p.y;
            const len = Math.hypot(dx, dy);
            if (len < 1) return null;
            const mid = { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 };
            const tone = e.on ? toneOf(a, branches, branchKeys) : "sunken";
            const wall = SKILL_TREE.wallWidth;
            const width = SKILL_TREE.edgeWidth;
            // A line is a flat rule laid along the two cells' centres, turned about the middle of the line.
            const turn = Math.atan2(-dy, dx);
            const at = (thickness: number) => frame.place({ x: mid.x - len / 2, y: mid.y - thickness / 2, width: len, height: thickness }, 0);
            return (
              <React.Fragment key={e.key}>
                <group position={at(wall)} rotation={[0, 0, turn]}>
                  <SpatialSurface size={[len * unit, wall * unit]} tone="sunken" finish="plain" relief="flat" depth={0} band={0} animate={false} hitPadding={0} />
                </group>
                <group position={[at(width)[0], at(width)[1], at(width)[2] + unit * 0.2]} rotation={[0, 0, turn]}>
                  <SpatialSurface size={[len * unit, width * unit]} tone={tone} finish="plain" relief="flat" depth={0} band={0} animate={false} hitPadding={0} />
                </group>
              </React.Fragment>
            );
          })}
          {nodes.map((n) => (
            <SkillNodeFace
              key={n.id}
              node={n}
              label={n.name}
              at={centre(n)}
              scale={scale}
              ranks={ranks}
              level={level}
              selected={selectedId === n.id}
              tone={toneOf(n, branches, branchKeys)}
              groupId={groupId}
              labels={labels}
              onPick={onPick}
              onLearn={onLearn}
              group={group}
              measure={measure}
            />
          ))}
        </SpatialWindow>
      )}
      {pannable && nodes.length > 0 && (
        <>
          <ZoomControls
            stageW={stageW}
            keys={[
              { id: `${groupId}-zoom-in`, key: "in", label: labels.zoomIn, disabled: !canZoomIn, size: 18, onPress: () => onZoom(SKILL_TREE.zoomInStep) },
              { id: `${groupId}-zoom-out`, key: "out", label: labels.zoomOut, disabled: !canZoomOut, size: 18, onPress: () => onZoom(SKILL_TREE.zoomOutStep) },
              { id: `${groupId}-fit`, key: "fit", label: labels.fit, disabled: atFit, size: 16, onPress: onFit },
            ]}
          />
        </>
      )}
    </>
  );
}

/** One zoom key: a control of the mirror named as the 2D key is; the key is its hit area, the glyph is drawn on the column. */
function ZoomKey({ id, label, disabled, box, onPress }: { id: string; label: string; disabled: boolean; box: SpatialBox; onPress: () => void }) {
  const frame = useSpatialFrame();
  const { px } = useGoozzSpatialTheme();
  const { state, pointerHandlers } = useSpatialControl({ id, label, disabled, onPress });
  if (!frame) return null;
  const unit = px(1);
  return (
    <SpatialSurface
      size={[box.width * unit, box.height * unit]}
      tone="surface"
      state={disabled ? "disabled" : state.phase === "pressed" ? "pressed" : "rest"}
      finish="plain"
      relief="flat"
      depth={0}
      band={0}
      border={0}
      opacity={0}
      animate={false}
      focus={state.focused && !disabled}
      handlers={pointerHandlers}
      hitPadding={0}
      position={frame.place(box, 2)}
      name={id}
    />
  );
}

/** How far a node's name stands off the stage, in design px: over the lines that run through its label, which lie 0.2 px up. */
const NAME_LIFT = 6;

/** The zoom keys of the stage (.gz-skill__zoom): a column of three 40px keys in a raised block at the top right, each a glyph of the 2D tree. */
function ZoomControls({ stageW, keys }: { stageW: number; keys: { id: string; key: keyof typeof SKILL_TREE_ZOOM_GLYPHS; label: string; disabled: boolean; size: number; onPress: () => void }[] }) {
  const frame = useSpatialFrame();
  const { px, colors } = useGoozzSpatialTheme();
  if (!frame) return null;
  const unit = px(1);
  const key = SKILL_TREE.zoomButton;
  const border = SKILL_TREE.zoomBorder;
  const width = key + 2 * border;
  const height = keys.length * key + 2 * border;
  const box = { x: stageW - SKILL_TREE.zoomRight - width, y: SKILL_TREE.zoomTop, width, height };
  return (
    <>
      <SpatialSurface size={[width * unit, height * unit]} tone="surface" finish="button" relief="raised" radius={SKILL_TREE.zoomRadius} border={border} animate={false} hitPadding={0} position={frame.place(box, 1)}>
        {keys.map((k, i) => (
          <SpatialIcon
            key={k.id}
            icon={
              (() => {
                const Icon = ZOOM_ICONS[SKILL_TREE_ZOOM_GLYPHS[k.key]];
                return <Icon size={k.size} strokeWidth={3} tint={false} />;
              })()
            }
            size={k.size}
            at={{ x: border + key / 2, y: border + key / 2 + i * key }}
            color={k.disabled ? colors.textMuted : "auto"}
          />
        ))}
      </SpatialSurface>
      {keys.map((k, i) => (
        <ZoomKey key={k.id} id={k.id} label={k.label} disabled={k.disabled} box={{ x: box.x + border, y: box.y + border + i * key, width: key, height: key }} onPress={k.onPress} />
      ))}
    </>
  );
}

/** One node: its face (a circle, a rounded rectangle or a diamond), its ring, its rank badge and its name; a control of the mirror. */
function SkillNodeFace({
  node, label, at, scale, ranks, level, selected, tone, groupId, labels, onPick, onLearn, group, measure,
}: {
  node: SpatialSkillNode<unknown>;
  /** The node's name: what a pointer finds it by, and what its name reads. */
  label: string;
  at: Point;
  scale: number;
  ranks: Record<string, number>;
  level?: number;
  selected: boolean;
  tone: SpatialTone;
  groupId: string;
  labels: Labels;
  onPick: (n: SpatialSkillNode<unknown>) => void;
  onLearn: (n: SpatialSkillNode<unknown>) => void;
  group: { id: string };
  measure: ReturnType<typeof useSpatialMeasure>;
}) {
  const frame = useSpatialFrame();
  const { px } = useGoozzSpatialTheme();
  const status = statusOf(node, ranks, level);
  const max = maxRankOf(node);
  const rank = Math.min(ranks[node.id] ?? 0, max);
  const name = label;
  const id = `${groupId}-node-${node.id}`;
  const { state, pointerHandlers } = useSpatialControl({ id, label: nodeLabel(name, rank, max, status, statusWordOf(labels, status)), role: "button", checked: selected, onPress: () => onPick(node) });
  void group;
  if (!frame) return null;
  const unit = px(1);
  const size = Math.round(SKILL_TREE.cell * sizeFactor(node.kind) * scale);
  const box: SpatialBox = { x: at.x - size / 2, y: at.y - size / 2, width: size, height: size };
  const keystone = node.kind === "keystone";
  const notable = node.kind === "notable";
  const inner = keystone ? size * (1 - 2 * SKILL_TREE.keystoneInset) : size;
  const shape = notable ? "rect" : "circle";
  const radius = notable ? inner * SKILL_TREE.notableRadius : keystone ? inner * SKILL_TREE.keystoneRadius : undefined;
  const face: SpatialTone = status === "locked" ? "sunken" : status === "available" ? "surface" : tone;
  const iconSize = inner * (keystone ? SKILL_TREE.keystoneIcon : SKILL_TREE.icon);
  const ring: SpatialTone | null = status === "maxed" ? "reward" : status === "available" || status === "learned" ? tone : null;
  const labelW = Math.max(40, size * 1.6);
  const nameH = measure(name, "label-sm", labelW).height;
  const badgeW = SKILL_TREE.badgeMinWidth;
  const placedFace = frame.place(box, 1);
  // The art of the face sits in its middle: `at` is measured from the face's top-left corner.
  const centreOfFace = { x: inner / 2, y: inner / 2 };
  const placedRing = frame.place({ x: at.x - (inner + 2 * SKILL_TREE.ring) / 2, y: at.y - (inner + 2 * SKILL_TREE.ring) / 2, width: inner + 2 * SKILL_TREE.ring, height: inner + 2 * SKILL_TREE.ring }, 0.5);
  return (
    <>
      {ring && (
        <SpatialSurface size={[(inner + 2 * SKILL_TREE.ring) * unit, (inner + 2 * SKILL_TREE.ring) * unit]} tone={ring} finish="none" relief="flat" depth={0} band={0} animate={false} hitPadding={0} shape={shape} radius={radius !== undefined ? radius + SKILL_TREE.ring * unit : undefined} position={placedRing} />
      )}
      <SpatialSurface
        size={[inner * unit, inner * unit]}
        tone={face}
        finish="button"
        relief={status === "locked" ? "flat" : "raised"}
        shape={shape}
        radius={radius}
        state={state.phase === "pressed" ? "pressed" : state.phase === "hovered" ? "hover" : "rest"}
        animate={false}
        focus={state.focused || selected}
        handlers={{ ...pointerHandlers, onDoubleClick: () => { onPick(node); onLearn(node); } }}
        hitPadding={SKILL_TREE.ring}
        position={placedFace}
        name={id}
      >
        {node.icon != null ? <SpatialIcon icon={node.icon} size={iconSize} at={centreOfFace} /> : <SpatialGlyph glyph="plus" size={iconSize} at={centreOfFace} />}
      </SpatialSurface>
      {max > 1 && status !== "locked" && (
        <SpatialSurface size={[badgeW * unit, SKILL_TREE.badgeHeight * unit]} tone={status === "maxed" ? "reward" : "surface"} finish="tag" relief="flat" animate={false} hitPadding={0} radius={SKILL_TREE.badgeHeight / 2} position={frame.place({ x: at.x + size / 2 + SKILL_TREE.badgeRight - badgeW, y: at.y + size / 2 + SKILL_TREE.badgeBottom - SKILL_TREE.badgeHeight, width: badgeW, height: SKILL_TREE.badgeHeight }, 1.5)}>
          <SpatialText variant="label-sm" align="center" box={{ x: 0, y: SKILL_TREE.badgeHeight / 2 - 8, width: badgeW, height: 16 }} maxWidth={badgeW}>
            {`${rank}/${max}`}
          </SpatialText>
        </SpatialSurface>
      )}
      <SpatialText variant="label-sm" tone={status === "locked" ? "muted" : "auto"} align="center" lift={NAME_LIFT} box={{ x: at.x - labelW / 2, y: at.y + size / 2 + SKILL_TREE.nameTop, width: labelW, height: nameH }} maxWidth={labelW}>
        {name}
      </SpatialText>
    </>
  );
}

/** The bar along the top of the tree: the points, the branches and Reset all. */
function SkillBar({
  width, points, legend, branches, branchKeys, reset, resetDisabled, labels, material,
}: {
  width: number;
  points?: number;
  legend: boolean;
  branches?: Record<string, SpatialSkillBranch>;
  branchKeys: string[];
  reset?: () => void;
  resetDisabled: boolean;
  labels: Labels;
  material?: GoozzSpatialMaterial;
}) {
  const frame = useSpatialFrame();
  const { px } = useGoozzSpatialTheme(material);
  const measure = useSpatialMeasure();
  if (!frame) return null;
  const unit = px(1);
  const pointsText = points != null ? `${labels.points} ${points}` : "";
  const pointsW = points != null ? measure(pointsText, "label-sm").width + 28 : 0;
  const resetW = reset ? 110 : 0;
  const items: React.ReactNode[] = [];
  let x = 0;
  if (points != null) {
    items.push(
      <SpatialSurface key="points" size={[pointsW * unit, BAR * unit]} tone={points <= 0 ? "sunken" : "reward"} finish="tag" relief="flat" animate={false} radius={BAR / 2} hitPadding={0} position={frame.place({ x, y: 0, width: pointsW, height: BAR }, 1)}>
        <SpatialText variant="label-sm" align="center" box={{ x: 0, y: BAR / 2 - 8, width: pointsW, height: 16 }} maxWidth={pointsW}>
          {pointsText}
        </SpatialText>
      </SpatialSurface>,
    );
    x += pointsW + GAP;
  }
  if (legend) {
    branchKeys.forEach((k, i) => {
      const text = branches?.[k]?.label ?? k;
      const w = measure(text, "label-sm").width + 36;
      if (x + w > width - resetW) return;
      const tone = branches?.[k]?.color ?? BRANCH_TONES[i % BRANCH_TONES.length];
      items.push(
        <React.Fragment key={k}>
          <SpatialSurface size={[18 * unit, 18 * unit]} tone={tone} finish="plain" relief="flat" shape="circle" animate={false} hitPadding={0} position={frame.place({ x, y: BAR / 2 - 9, width: 18, height: 18 }, 1)}>
            {branches?.[k]?.icon != null && <SpatialIcon icon={branches?.[k]?.icon} size={14} at={{ x: 9, y: 9 }} lift={1} />}
          </SpatialSurface>
          <SpatialText variant="label-sm" box={{ x: x + 24, y: BAR / 2 - 8, width: w - 24, height: 16 }} maxWidth={w - 24}>
            {text}
          </SpatialText>
        </React.Fragment>,
      );
      x += w + 8;
    });
  }
  return (
    <>
      {items}
      {reset && <SpatialButton id="skill-reset" label={labels.resetAll} variant="outline" size="sm" disabled={resetDisabled} box={{ x: width - resetW, y: 0, width: resetW, height: BAR }} onPress={reset} />}
    </>
  );
}

/** The details panel: the chosen node (its tile, rank, rank button and Refund, why it cannot be learned, what it does, what it needs), or the hint to choose one. */
function SkillPanel({
  x, y, width, height, node, ranks, nodes, level, points, allowRefund, tone, learn, refund, close, labels, requires, material,
}: {
  x: number;
  y: number;
  width: number;
  height: number;
  node: SpatialSkillNode<unknown> | null;
  ranks: Record<string, number>;
  nodes: SpatialSkillNode<unknown>[];
  level?: number;
  points?: number;
  allowRefund: boolean;
  tone: SpatialTone;
  learn: () => void;
  refund: () => void;
  close: () => void;
  labels: Labels;
  requires: { id: string; name: string; met: boolean }[];
  material?: GoozzSpatialMaterial;
}) {
  const frame = useSpatialFrame();
  const { px, tokens } = useGoozzSpatialTheme(material);
  if (!frame) return null;
  const at = frame.place({ x, y, width, height }, 0);
  return (
    <SpatialSurface size={[width * px(1), height * px(1)]} tone={node ? "surface" : "sunken"} finish={node ? "plastic" : "well"} relief={node ? "raised" : "sunken"} radius={tokens.radius.lg} animate={false} hitPadding={0} position={at}>
      {node ? (
        <SkillDetails node={node} ranks={ranks} nodes={nodes} level={level} points={points} allowRefund={allowRefund} tone={tone} width={width} labels={labels} learn={learn} refund={refund} close={close} requires={requires} material={material} />
      ) : (
        <SpatialText variant="small" tone="muted" align="center" box={{ x: 0, y: height / 2 - 10, width, height: 20 }} maxWidth={width}>
          {labels.selectHint ?? ""}
        </SpatialText>
      )}
    </SpatialSurface>
  );
}

/** The rows of the details, from the top of the panel: each a measured text or a control, one under the other. */
function SkillDetails({
  node, ranks, nodes, level, points, allowRefund, tone, width, labels, learn, refund, close, requires, material,
}: {
  node: SpatialSkillNode<unknown>;
  ranks: Record<string, number>;
  nodes: SpatialSkillNode<unknown>[];
  level?: number;
  points?: number;
  allowRefund: boolean;
  tone: SpatialTone;
  width: number;
  labels: Labels;
  learn: () => void;
  refund: () => void;
  close: () => void;
  requires: { id: string; name: string; met: boolean }[];
  material?: GoozzSpatialMaterial;
}) {
  const frame = useSpatialFrame();
  const { px } = useGoozzSpatialTheme(material);
  const measure = useSpatialMeasure();
  if (!frame) return null;
  const unit = px(1);
  const pad = SKILL_TREE.panelPad;
  const inner = width - 2 * pad;
  const status = statusOf(node, ranks, level);
  const max = maxRankOf(node);
  const rank = Math.min(ranks[node.id] ?? 0, max);
  const maxed = status === "maxed";
  const cost = !maxed ? rankCost(node, rank) : undefined;
  const can = canLearn(node, ranks, nodes, { points, level });
  const refundable = allowRefund && canRefund(node, ranks, nodes);
  const kind = node.kind === "keystone" ? labels.kindKeystone : node.kind === "notable" ? labels.kindNotable : "";
  const meta = [kind, node.branch ?? "", statusWordOf(labels, status)].filter(Boolean).join(" · ");
  const titleW = inner - SKILL_TREE.tile - 12 - SKILL_TREE.closeSize;
  const titleH = measure(node.name, "heading", titleW).height;
  const metaH = measure(meta, "label-sm", titleW).height;
  const hint = !can.ok && !maxed ? reasonText(labels, can.reason, node.requiresLevel) : "";
  const desc = typeof node.description === "string" ? node.description : "";
  const descH = desc ? measure(desc, "small", inner).height : 0;
  const nowText = rank > 0 && node.rankText ? node.rankText(rank) : "";
  const nextText = !maxed && node.rankText ? node.rankText(rank + 1) : "";
  const learnLabel = maxed ? labels.maxed : rank > 0 ? labels.rankUp : labels.learn;
  const learnText = cost != null ? `${learnLabel} ${cost}` : learnLabel;
  const btnW = allowRefund ? Math.floor((inner - GAP) * 0.6) : inner;
  const rows: React.ReactNode[] = [];
  let y = pad;
  rows.push(
    <SpatialSurface key="tile" size={[SKILL_TREE.tile * unit, SKILL_TREE.tile * unit]} tone={tone} finish="plain" relief="flat" radius={SKILL_TREE.tileRadius} animate={false} hitPadding={0} position={frame.place({ x: pad, y, width: SKILL_TREE.tile, height: SKILL_TREE.tile }, 1)}>
      {node.icon != null ? (
        <SpatialIcon icon={node.icon} size={SKILL_TREE.tile - 2 * SKILL_TREE.tilePad - SKILL_TREE.tileBorder} at={{ x: SKILL_TREE.tile / 2, y: SKILL_TREE.tile / 2 }} />
      ) : (
        <SpatialGlyph glyph="plus" size={SKILL_TREE.tile - 14} at={{ x: SKILL_TREE.tile / 2, y: SKILL_TREE.tile / 2 }} />
      )}
    </SpatialSurface>,
  );
  rows.push(<SpatialText key="title" variant="heading" box={{ x: pad + SKILL_TREE.tile + 12, y, width: titleW, height: titleH }} maxWidth={titleW}>{node.name}</SpatialText>);
  rows.push(<SpatialText key="meta" variant="label-sm" tone="muted" box={{ x: pad + SKILL_TREE.tile + 12, y: y + titleH, width: titleW, height: metaH }} maxWidth={titleW}>{meta}</SpatialText>);
  y += Math.max(SKILL_TREE.tile, titleH + metaH) + GAP;
  if (max > 1) {
    rows.push(<SpatialText key="rank" variant="label-sm" box={{ x: pad, y, width: inner, height: 18 }} maxWidth={inner}>{`${rank} / ${max}`}</SpatialText>);
    y += 22;
  }
  rows.push(<SpatialButton key="learn" id={`skill-learn-${node.id}`} label={learnText} variant={maxed ? "secondary" : "success"} size="sm" disabled={!can.ok} box={{ x: pad, y, width: btnW, height: SKILL_TREE.actionHeight }} onPress={learn} />);
  if (allowRefund) {
    rows.push(<SpatialButton key="refund" id={`skill-refund-${node.id}`} label={labels.refund} variant="outline" size="sm" disabled={!refundable} box={{ x: pad + btnW + GAP, y, width: inner - btnW - GAP, height: SKILL_TREE.actionHeight }} onPress={refund} />);
  }
  y += SKILL_TREE.actionHeight + GAP;
  if (hint) {
    const h = measure(hint, "label-sm", inner).height;
    rows.push(<SpatialText key="hint" variant="label-sm" tone="danger" box={{ x: pad, y, width: inner, height: h }} maxWidth={inner}>{hint}</SpatialText>);
    y += h + GAP;
  }
  if (desc) {
    rows.push(<SpatialText key="desc" variant="small" box={{ x: pad, y, width: inner, height: descH }} maxWidth={inner}>{desc}</SpatialText>);
    y += descH + GAP;
  }
  for (const [key, text, label] of [["now", nowText, labels.now], ["next", nextText, labels.nextRank]] as const) {
    if (!text) continue;
    const h = measure(text, "small", inner).height;
    rows.push(<SpatialText key={`${key}-k`} variant="label-sm" tone="muted" box={{ x: pad, y, width: inner, height: 16 }} maxWidth={inner}>{label}</SpatialText>);
    rows.push(<SpatialText key={`${key}-v`} variant="small" box={{ x: pad, y: y + 18, width: inner, height: h }} maxWidth={inner}>{text}</SpatialText>);
    y += 22 + h;
  }
  if (cost != null) {
    rows.push(<SpatialText key="cost" variant="small" box={{ x: pad, y, width: inner, height: 18 }} maxWidth={inner}>{`${labels.cost}: ${cost} ${cost === 1 ? labels.pointOne : labels.pointMany}`}</SpatialText>);
    y += 22;
  }
  if (requires.length) {
    rows.push(<SpatialText key="reqs" variant="label-sm" tone="muted" box={{ x: pad, y, width: inner, height: 16 }} maxWidth={inner}>{labels.requires}</SpatialText>);
    y += 20;
    for (const r of requires) {
      rows.push(<SpatialText key={`req-${r.id}`} variant="small" tone={r.met ? "auto" : "muted"} box={{ x: pad, y, width: inner, height: 20 }} maxWidth={inner}>{`${r.met ? "+" : "-"} ${r.name} (${r.met ? labels.reqMet : labels.reqMissing})`}</SpatialText>);
      y += 22;
    }
  }
  rows.push(<SpatialButton key="close" id={`skill-close-${node.id}`} label={labels.close} variant="outline" size="sm" box={{ x: width - SKILL_TREE.closeSize - SKILL_TREE.closeRight, y: SKILL_TREE.closeTop, width: SKILL_TREE.closeSize, height: SKILL_TREE.closeSize }} onPress={close} />);
  return <>{rows}</>;
}

export type SpatialSkillTreeProps<T = unknown> = {
  /** Stable id for SpatialA11yMirror: automatic when omitted. */
  id?: string;
  /** The skills. Positions are grid cells; the tree is sized to the cells in use. */
  nodes: SpatialSkillNode<T>[];
  /** Branch names and colours, keyed by `node.branch`. Also fills the legend. */
  branches?: Record<string, SpatialSkillBranch>;
  /** Show the branch legend above the tree. Default true when `branches` is given. */
  legend?: boolean;
  /** Ranks per node id (controlled). Missing ids are rank 0. */
  ranks?: Record<string, number>;
  /** Initial ranks when uncontrolled. Default none. */
  defaultRanks?: Record<string, number>;
  /** Called after a rank went up or down, with the whole next map. In controlled mode apply it to `ranks`. */
  onRanksChange?: (next: Record<string, number>, change: SpatialSkillTreeChange<T>) => void;
  /** Points available to spend. Default undefined: unlimited, and no counter is shown. */
  points?: number;
  /** Player level for `requiresLevel`. Default undefined: the level check is skipped. */
  level?: number;
  /** Show a Refund button in the details (blocked while another learned node needs the node). Default false. */
  allowRefund?: boolean;
  /** Shows a "Reset all" button (disabled with nothing learned). In uncontrolled mode the ranks are cleared too, unless this returns false. */
  onReset?: () => void | boolean;
  /** Selected node id (controlled); null for none. */
  selected?: string | null;
  /** Initially selected id when uncontrolled. Default none. */
  defaultSelected?: string | null;
  /** Called when the selection changes; null when the details close. */
  onSelect?: (node: SpatialSkillNode<T> | null) => void;
  /** Design px between grid cells at zoom 1. Default 88. */
  cellSize?: number;
  /** Height of the stage, in design px. Default 480. */
  height?: number;
  /** Width of the whole tree, in design px: from 720 the details stand beside the stage. Default 560. */
  width?: number;
  /** Drag to pan and wheel to zoom when the tree is larger than the stage. When false the tree is scaled down to fit. Default true. */
  pannable?: boolean;
  /** Called with the pan and the zoom after they change. A 3D tree's own: the 2D component has no such callback. */
  onViewChange?: (view: { pan: Point; zoom: number }) => void;
  /** Replace the inside of a node (its icon area). Accepted for the 2D prop's name; not drawn yet: a node shows its own icon or a plus. */
  renderNode?: (node: SpatialSkillNode<T>, state: { status: SkillNodeStatus; rank: number; maxRank: number }) => React.ReactNode;
  /** Replace the whole details panel. Accepted for the 2D prop's name; not drawn yet: the panel is the kit's own. */
  renderDetails?: (node: SpatialSkillNode<T>, state: { status: SkillNodeStatus; rank: number; maxRank: number }) => React.ReactNode;
  /** Replace built-in texts, for localisation. */
  labels?: SpatialSkillTreeLabels;
  /** Accessible name of the tree. Default "Skill tree". */
  label?: string;
  material?: GoozzSpatialMaterial;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
};

/**
 * 3D skill tree: a bar of points, the branches and Reset all; a stage of nodes and their lines, panned by a drag and
 * zoomed about the pointer; and the details of the chosen node, beside the stage on a wide tree and under it on a narrow one.
 */
function SpatialSkillTree<T = unknown>({
  id,
  nodes,
  branches,
  legend,
  ranks: ranksProp,
  defaultRanks,
  onRanksChange,
  points,
  level,
  allowRefund = false,
  onReset,
  selected: selectedProp,
  defaultSelected = null,
  onSelect,
  cellSize = SKILL_TREE.cell,
  height = SKILL_TREE.height,
  width = 560,
  pannable = true,
  onViewChange,
  labels: labelsProp,
  label = "Skill tree",
  material,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
}: SpatialSkillTreeProps<T>) {
  const L: Labels = { ...LABELS, ...labelsProp };
  const groupId = id ?? `spatial-skill-tree-${React.useId()}`;
  const { px } = useGoozzSpatialTheme(material);
  const [innerRanks, setInnerRanks] = React.useState<Record<string, number>>(defaultRanks ?? {});
  const ranksControlled = ranksProp !== undefined;
  const ranks = ranksProp ?? innerRanks;
  const [innerSel, setInnerSel] = React.useState<string | null>(defaultSelected);
  const selectedControlled = selectedProp !== undefined;
  const selId = selectedProp !== undefined ? selectedProp : innerSel;
  const [view, setView] = React.useState<View>({ pan: { x: 0, y: 0 }, zoom: 1 });
  const [live, setLive] = React.useState("");
  const liveFlip = React.useRef(false);
  const cell = Math.max(SKILL_TREE.minCell, cellSize);
  const bounds = React.useMemo(() => layoutBounds(nodes, cell), [nodes, cell]);
  const byId = React.useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);
  const branchKeys = React.useMemo(() => Object.keys(branches ?? {}), [branches]);
  const showLegend = (legend ?? true) && branchKeys.length > 0;

  const wide = width >= SKILL_TREE.wideAt;
  const sideW = wide ? sideWidthOf(width) : 0;
  const stageW = wide ? width - GAP - sideW : width;
  const stageH = height;
  const base = baseScale(stageW, bounds.width, pannable, stageH, bounds.height);
  const selNode = selId ? byId.get(selId) ?? null : null;
  const spent = spentPoints(ranks, nodes);
  const group = useSpatialGroup(groupId, label, "group");
  const spatial = useOptionalSpatialContext();
  const focusMirror = spatial?.focusMirror;

  const announce = (text: string) => {
    liveFlip.current = !liveFlip.current;
    setLive(text + (liveFlip.current ? "" : " "));
  };
  useSpatialNote(`${groupId}-live`, "status", `${label} status`, live);
  const setRank = (n: SpatialSkillNode<T>, from: number, to: number) => {
    const next = { ...ranks, [n.id]: to };
    if (to <= 0) delete next[n.id];
    if (!ranksControlled) setInnerRanks(next);
    onRanksChange?.(next, { id: n.id, from, to, node: n });
  };
  const learn = (n: SpatialSkillNode<T>) => {
    const res = canLearn(n, ranks, nodes, { points, level });
    if (!res.ok) {
      announce(`${n.name}: ${reasonText(L, res.reason, n.requiresLevel)}`);
      return;
    }
    const from = Math.min(ranks[n.id] ?? 0, maxRankOf(n));
    setRank(n, from, from + 1);
    announce(`Learned ${n.name}, rank ${from + 1} of ${maxRankOf(n)}`);
  };
  const refund = (n: SpatialSkillNode<T>) => {
    if (!allowRefund || !canRefund(n, ranks, nodes)) return;
    const from = ranks[n.id] ?? 0;
    setRank(n, from, from - 1);
    announce(`Refunded ${n.name}, rank ${from - 1} of ${maxRankOf(n)}`);
  };
  const select = (n: SpatialSkillNode<T> | null) => {
    if ((n?.id ?? null) === (selNode?.id ?? null)) return;
    if (!selectedControlled) setInnerSel(n?.id ?? null);
    onSelect?.(n);
  };
  const setViewTo = (next: View) => {
    setView(next);
    onViewChange?.(next);
  };

  // The keys, on the nodes' controls: an arrow walks to the nearest node along it; Enter learns the node; Escape drops the choice.
  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const prefix = `${groupId}-node-`;
    const onKey = (e: KeyboardEvent) => {
      const mine = (document.activeElement as HTMLElement | null)?.dataset?.spatialMirror;
      if (!mine || !mine.startsWith(prefix)) return;
      const n = byId.get(mine.slice(prefix.length));
      if (!n) return;
      if (e.key === "Enter") {
        e.preventDefault();
        e.stopPropagation();
        select(n as SpatialSkillNode<T>);
        learn(n as SpatialSkillNode<T>);
        return;
      }
      if (e.key === "Escape") {
        if (selNode) {
          e.preventDefault();
          e.stopPropagation();
          select(null);
        }
        return;
      }
      const next = nodeInDirection(nodes, n, e.key);
      if (next) {
        e.preventDefault();
        e.stopPropagation();
        focusMirror?.(`${groupId}-node-${next.id}`);
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
    // The handler reads the tree as it is now: it is registered again when what it reads changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [groupId, nodes, byId, focusMirror, ranks, points, level, selNode]);

  const requiresOf = (n: SpatialSkillNode<unknown>) =>
    [...(n.requires ?? []), ...(n.requiresAny ?? [])].map((rid) => ({ id: rid, name: byId.get(rid)?.name ?? rid, met: (ranks[rid] ?? 0) >= 1 }));

  const bodyTop = BAR + GAP;
  const detailsBelow = !wide && !!selNode;
  const totalHeight = bodyTop + stageH + (detailsBelow ? GAP + NARROW_DETAILS : 0);

  return (
    <group position={position} rotation={rotation} scale={scale} name={groupId} userData={{ spatialLabel: label }}>
      <SpatialSurface size={[width * px(1), totalHeight * px(1)]} finish="none" relief="flat" depth={0} band={0} animate={false} hitPadding={0} material={material} name={`${groupId}-board`}>
        <SpatialGroupContext.Provider value={group}>
          <SkillBar
            width={width}
            points={points}
            legend={showLegend}
            branches={branches}
            branchKeys={branchKeys}
            reset={onReset ? () => {
              if (onReset() === false) return;
              if (!ranksControlled) setInnerRanks({});
              announce("Reset all skills.");
            } : undefined}
            resetDisabled={spent <= 0}
            labels={L}
            material={material}
          />
          <StageFrame y={bodyTop} width={stageW} height={stageH}>
            <SkillStage
              nodes={nodes}
              bounds={bounds}
              ranks={ranks}
              view={view}
              base={base}
              stageW={stageW}
              stageH={stageH}
              pannable={pannable}
              selectedId={selId}
              groupId={groupId}
              branches={branches}
              branchKeys={branchKeys}
              level={level}
              material={material}
              labels={L}
              onView={setViewTo}
              onPick={(n) => select(n as SpatialSkillNode<T>)}
              onLearn={(n) => learn(n as SpatialSkillNode<T>)}
              group={group}
            />
          </StageFrame>
          {wide && (
            <SkillPanel
              x={stageW + GAP}
              y={bodyTop}
              width={sideW}
              height={stageH}
              node={selNode as SpatialSkillNode<unknown> | null}
              ranks={ranks}
              nodes={nodes as SpatialSkillNode<unknown>[]}
              level={level}
              points={points}
              allowRefund={allowRefund}
              tone={selNode ? toneOf(selNode as SpatialSkillNode<unknown>, branches, branchKeys) : BRANCH_TONES[0]}
              learn={() => selNode && learn(selNode as SpatialSkillNode<T>)}
              refund={() => selNode && refund(selNode as SpatialSkillNode<T>)}
              close={() => select(null)}
              labels={L}
              requires={selNode ? requiresOf(selNode as SpatialSkillNode<unknown>) : []}
              material={material}
            />
          )}
          {detailsBelow && selNode && (
            <SkillPanel
              x={0}
              y={bodyTop + stageH + GAP}
              width={stageW}
              height={NARROW_DETAILS}
              node={selNode as SpatialSkillNode<unknown>}
              ranks={ranks}
              nodes={nodes as SpatialSkillNode<unknown>[]}
              level={level}
              points={points}
              allowRefund={allowRefund}
              tone={toneOf(selNode as SpatialSkillNode<unknown>, branches, branchKeys)}
              learn={() => learn(selNode as SpatialSkillNode<T>)}
              refund={() => refund(selNode as SpatialSkillNode<T>)}
              close={() => select(null)}
              labels={L}
              requires={requiresOf(selNode as SpatialSkillNode<unknown>)}
              material={material}
            />
          )}
        </SpatialGroupContext.Provider>
      </SpatialSurface>
    </group>
  );
}

/** The stage's own place on the tree: its box from the tree's top-left corner, under the bar. */
function StageFrame({ y, width, height, children }: { y: number; width: number; height: number; children: React.ReactNode }) {
  const frame = useSpatialFrame();
  if (!frame) return null;
  return <group position={frame.place({ x: 0, y, width, height }, 0)}>{children}</group>;
}

export { SpatialSkillTree };
```

npm: `import { SpatialSkillTree } from "@goozz-ui/ui/spatial"` (after `npm install @goozz-ui/ui three @react-three/fiber @react-three/xr`, `import "@goozz-ui/ui/fonts.css"` and `import "@goozz-ui/ui/styles.css"`, or `"@goozz-ui/ui/goozz.css"` on Tailwind CSS v4).

Types: `import type { SpatialSkillNode, SpatialSkillTreeChange, SpatialSkillBranch } from "@goozz-ui/ui/spatial"`
