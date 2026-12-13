import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-plot-grid",
  title: "Spatial Plot Grid",
  file: "spatial-plot-grid",
  section: "Game kit",
  order: 60,
  short: "3D Goozz plot grid: a sunken tray of farm plots, each tilled, planted, growing, ready, withered or locked, with items dropped on it and strokes painted across it.",
  card: {
    what: "The farm plots in depth: tiles in their states, crops at their stages, items dropped on a plot and strokes painted across them.",
    props: "tiles, columns, tool, onTileAction, onTilesAction, onDropItem, onTileReady",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "The 2D plot grid on a tray: a tile in its state's face (empty, tilled, watered, planted, growing, ready, withered, or locked), a crop standing in it at its growth stage, and a growing plot's progress. A press is a click on a plot; a drag across plots paints them once on release; an item from a bag, dragged over a plot and released, is dropped on it. On the DOM mirror the plots are a group of buttons named as the 2D grid is, and the arrow keys move between them.",
  examples: [
    {
      id: "spatial-plot-grid-demo",
      description: "Eight plots in every state, and a bag of three items. Press a plot to use the tool, drag an item from the bag onto a plot, or drag across plots to paint them.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialPlotGrid } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0, 0.4, 1.6], fov: 38 }}>
    <SpatialPlotGrid
      tiles={plots}
      columns={4}
      tool={tool}
      onTileAction={(plot, tool) => use(plot, tool)}
      onDropItem={(plot, item) => plant(plot, item)}
    />
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>`,
  props: [
    { name: "tiles", type: "SpatialPlotTile<T>[]", default: "required", description: "The plots in reading order: id, state (locked, empty, tilled, planted, growing, ready, withered), crop (name, icon, stageIcons), plantedAt, endsAt, watered, fertilized, label and your own data." },
    { name: "columns", type: "number", default: "4", description: "Plots per row." },
    { name: "tileSize", type: "number", default: "72", description: "A tile's width in design px. Tiles shrink to fit a narrow box." },
    { name: "tool", type: "unknown", default: "", description: "The active tool. The grid never looks inside it; it hands it back in every callback." },
    { name: "onTileAction", type: "(tile, tool) => void", default: "", description: "A press on a plot, or Enter on it. Also called for each plot of a stroke when onTilesAction is missing." },
    { name: "onTilesAction", type: "(tiles, tool) => void", default: "", description: "A drag across plots paints them: called once on release, with every plot touched, in order (two or more)." },
    { name: "onDropItem", type: "(tile, item) => void", default: "", description: "An item dragged from a bag and released over a plot. The bag announces the drag with the window events gz-item-drag, gz-item-drop and gz-item-dragend, as the 2D inventory does." },
    { name: "onTileReady", type: "(tile) => void", default: "", description: "Called once when a growing plot reaches its end time. Move it to ready in your state." },
    { name: "selectedId", type: "string | null", default: "null", description: "The plot to highlight, e.g. the one whose details are shown." },
    { name: "paint", type: "boolean", default: "true", description: "Whether a drag paints plots." },
    { name: "labels", type: "Partial<PlotGridLabels>", default: "English", description: "Overrides the built-in text: grid, plot, the states, progress, timeLeft, help, harvested." },
    { name: "id", type: "string", default: "auto", description: "Stable id for SpatialA11yMirror." },
    { name: "material", type: '"plastic" | "glass"', default: "inherits data-material", description: "Tactile plastic, or Liquid Glass." },
    { name: "position / rotation / scale", type: "[number, number, number] / number", default: "[0, 0, 0] / 1", description: "3D transform in scene units (meters)." },
    { name: "box", type: "SpatialBox", default: "", description: "Where the grid stands in the frame around it; its width is the box's, and the tiles shrink to it." },
  ],
  notes: [
    "Carried: the tray's sunken face and padding, the tile size and the four-to-a-row layout (shrinking to a narrow box), each state's face and wall from the rule's words, the watered face, a crop at its growth stage (--grow from 45% to full), a growing plot's percentage, the ready state, the selected plot's reward ring, the press, the stroke of a paint drag, the drop of an item (with the drop lift), and the arrow keys between plots on the mirror.",
    "The growth ring (.gz-plot__ring) is not drawn yet: a growing plot shows its percentage as text. The watered drops and the fertiliser spark are not drawn; the watered face is. The bounce of a ready crop and the twinkle of a fertilised plot are not played.",
    "The mirror's group is named as the 2D grid is (Farm plots); its plots are buttons, read with the 2D aria labels, and the arrow keys move the focus between them.",
    "A drop is a window event, as the 2D grid listens for it: any bag that announces gz-item-drag, gz-item-drop and gz-item-dragend with the item and the pointer's position is dropped on the plot under that point.",
    "Not a `SpatialList` in a `SpatialScroller`: the tray is the farm's plots, a fixed grid laid out by the rule (four to a row, fewer in a narrow box) that does not scroll, as the 2D grid does not. A farm's plots are the board's own layout, not a list of rows.",
  ],
};
