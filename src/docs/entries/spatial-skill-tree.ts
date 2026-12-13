import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-skill-tree",
  title: "Spatial Skill Tree",
  file: "spatial-skill-tree",
  section: "Game kit",
  order: 32,
  short: "3D Goozz skill tree: nodes on a grid with their lines, a bar of points, a stage you pan and zoom, and a details panel for the chosen node.",
  card: {
    what: "A talent tree in depth: learn ranks of nodes that need others, pan and zoom the stage, and read what each node does.",
    props: "nodes, branches, ranks, onRanksChange, points, level, allowRefund, onSelect",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "The 2D skill tree on the kit's surfaces: nodes on a grid (small, notable and keystone), lines between them lit when the prerequisite has a rank, a bar with the points, the branches and Reset all, and a details panel for the chosen node with its rank button, Refund, what it does and what it needs. Drag the stage to pan it and wheel over it to zoom about the pointer, or use the zoom buttons. Enter learns the focused node; the arrows walk the nodes.",
  examples: [
    {
      id: "spatial-skill-tree-demo",
      description: "Seven by five nodes in three branches. Press a node to see it, learn it, drag the stage to pan it, wheel over it to zoom.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialSkillTree } from "@0xtrou/goozz-ui/spatial"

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
</SpatialProvider>`,
  props: [
    { name: "nodes", type: "SpatialSkillNode[]", default: "required", description: "The skills: id, name, x, y (grid cells), requires, requiresAny, maxRank, cost (a number or one per rank), kind ('small' | 'notable' | 'keystone'), branch, icon, description, rankText, requiresLevel, data." },
    { name: "branches", type: "Record<string, SpatialSkillBranch>", default: "", description: "Branch names and colours (a kit tone: primary, success, info, secondary, accent), keyed by a node's branch. Fills the legend." },
    { name: "legend", type: "boolean", default: "true with branches", description: "Shows the branch legend in the bar." },
    { name: "ranks / defaultRanks", type: "Record<string, number>", default: "{}", description: "Ranks per node id. ranks is controlled; apply onRanksChange to it." },
    { name: "onRanksChange", type: "(next, change) => void", default: "", description: "Called after a rank went up or down, with the whole next map and what changed." },
    { name: "points", type: "number", default: "undefined", description: "Points to spend: a learn that costs more is refused, and the bar shows them. Derive it as total minus spentPoints(ranks, nodes)." },
    { name: "level", type: "number", default: "undefined", description: "The player's level, for requiresLevel." },
    { name: "allowRefund", type: "boolean", default: "false", description: "Shows Refund in the details, blocked while another learned node needs the node." },
    { name: "onReset", type: "() => void | boolean", default: "", description: "Shows Reset all (disabled with nothing learned). Returning false keeps the ranks." },
    { name: "selected / defaultSelected", type: "string | null", default: "null", description: "The chosen node. selected is controlled." },
    { name: "onSelect", type: "(node | null) => void", default: "", description: "Called when the chosen node changes; null when the details close." },
    { name: "cellSize", type: "number", default: "88", description: "Design px between grid cells at zoom 1." },
    { name: "height", type: "number", default: "480", description: "Height of the stage, in design px." },
    { name: "width", type: "number", default: "560", description: "Width of the tree, in design px. From 720 the details stand beside the stage; under it they stand below." },
    { name: "pannable", type: "boolean", default: "true", description: "Drag to pan and wheel to zoom when the tree is larger than the stage; false scales it to fit." },
    { name: "onViewChange", type: "(view: { pan, zoom }) => void", default: "", description: "Called with the pan and the zoom after they change. A 3D tree's own: the 2D component has no such callback." },
    { name: "renderNode", type: "(node, state) => ReactNode", default: "", description: "Accepted for parity with the 2D prop; not drawn yet. A node shows its own icon, or a plus." },
    { name: "renderDetails", type: "(node, state) => ReactNode", default: "", description: "Accepted for parity with the 2D prop; not drawn yet. The details panel is the kit's own." },
    { name: "labels", type: "SpatialSkillTreeLabels", default: "English", description: "Overrides the built-in text." },
    { name: "label", type: "string", default: '"Skill tree"', description: "Accessible name of the tree on the mirror." },
    { name: "id", type: "string", default: "auto", description: "Stable id for SpatialA11yMirror." },
    { name: "material", type: '"plastic" | "glass"', default: "inherits data-material", description: "Tactile plastic, or Liquid Glass." },
    { name: "position / rotation / scale", type: "[number, number, number] / number", default: "[0, 0, 0] / 1", description: "3D transform in scene units (meters)." },
  ],
  notes: [
    "Carried: the grid and the node kinds (round, rounded and diamond faces, drawn with the rule's proportions), the lines lit by their prerequisite (a dashed line for requiresAny is not drawn dashed yet), the rank badge, the learnable and maxed rings, the rank rules and reachability of skill-tree-state.ts (the 2D functions, word for word), Learn and Rank up with their cost, Refund, Reset all, the points, the branches, the details (name, meta, rank, what it does, now and next, cost, what it needs), and the keys of the nodes: the arrows walk, Enter learns, Escape drops the choice.",
    "Pan and zoom: a drag over the stage moves it, with navigation held so the camera does not orbit meanwhile; the wheel zooms about the pointer, without Ctrl or Cmd (the 3D camera has no page to scroll); the zoom buttons zoom about the middle. The pan stays within the stage, as the 2D one clamps it.",
    "Not carried yet: the sheet of the narrow layout (a details panel under the stage, 260px tall, replaces it); the pulsing of a learnable node (its ring is the static one); the lock glyph of a locked node (it is drawn faded); the reveal of a selected node by the pan (a node chosen off the stage is not brought into view); renderNode and renderDetails (accepted, not drawn: a node shows its own icon or a plus, and the details panel is the kit's); a node's name as a two-line clamp (the name is set in one measured block).",
    "The chosen node is named on the mirror as the 2D node is ('Name, rank r of m, status'); the details' buttons are controls of their own, and the live announcement of a change is a status note on the mirror.",
  ],
};
