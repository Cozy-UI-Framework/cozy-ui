import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-time-series-chart",
  title: "Spatial Time Series Chart",
  file: "spatial-time-series-chart",
  section: "Simulation & controls",
  order: 11,
  short: "3D Goozz telemetry board: the 2D plot's own 560x200 viewBox painted in depth, with legend pills that select, dashed thresholds and a pointer- and keyboard-driven scrubber.",
  card: {
    what: "A card telemetry board with the 2D chart's plot painted in it: grid, thresholds, series lines and areas, scrubber and tooltip.",
    props: "series, thresholds, title, unit, min, max, height, selectedId, onSelectSeries, pending, error, emptyText",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Goozz time-series chart, the `.gz-chart` of the kit with real depth: a card board with the title and legend pills of the 2D head, and the 2D plot's own 560 x 200 viewBox painted in its sunken well — grid, dashed thresholds, series lines, areas and end dots, the scrubber and the axis labels — with the scrub tooltip at the plot's top right. Press a pill to select its series; scrub by hovering or pressing the plot or by the arrow keys of its mirror node. Pending, error and empty states stand in for the plot.",
  examples: [
    {
      id: "spatial-time-series-chart-demo",
      description: "Three valves on a console: hover or press the plot to scrub, step the samples with the arrow keys, press a legend pill to select a series, sample a pressure pulse for live streaming, and switch Pending, Error and Empty.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import type { TimeSeries } from "@0xtrou/goozz-ui"
import { SelectionProvider } from "@0xtrou/goozz-ui"
import { SpatialProvider, SpatialA11yMirror, SpatialTimeSeriesChart, SpatialOrbitControls } from "@0xtrou/goozz-ui/spatial"

const series: TimeSeries[] = [
  { id: "V-101", label: "Valve V-101", unit: "bar", tone: "info", points: [{ t: 0, value: 3.1 }, { t: 5, value: 3.4 }] },
]

<SpatialProvider>
  <SelectionProvider selectedId={valveId} onSelect={setValveId}>
    <Canvas shadows camera={{ position: [0.3, 1.15, 2.9], fov: 38 }}>
      <SpatialTimeSeriesChart
        title="Manifold pressure"
        unit="bar"
        min={0}
        max={10}
        series={series}
        thresholds={[{ value: 8.5, label: "Limit 8.5 bar", tone: "danger" }]}
        width={2.1}
        position={[0, 1.4, 0]}
      />
      <SpatialOrbitControls />
    </Canvas>
    <SpatialA11yMirror />
  </SelectionProvider>
</SpatialProvider>`,
  props: [
    { name: "series", type: "TimeSeries[]", default: "", description: "{ id, label, unit?, tone?, area?, points: { t, value }[] }, the 2D chart's own type. A series with no tone draws with the round-robin the 2D chart falls back to (primary, info, success, reward, danger)." },
    { name: "thresholds", type: "ChartThreshold[]", default: "", description: "Horizontal dashed reference lines ({ value, label?, tone? }), drawn in their tone at 1.8px, dashed 5 4, their 10px label above the line at the right end." },
    { name: "title", type: "string", default: "", description: "The title of the head. The 2D component takes any node; this board sets one line of the kit's type." },
    { name: "unit", type: "string", default: "", description: "Unit suffix after a pill's value and a tooltip row's value, where the series has none of its own." },
    { name: "min / max", type: "number", default: "auto", description: "Fixed y bounds. Left out, the range is the series' and thresholds' values padded 12% each way (never less than 1), floored and ceiled above zero, as the 2D chart computes it." },
    { name: "height", type: "number", default: "220", description: "The height of the plot box, in design px. The 560 x 200 viewBox of the 2D plot is fitted inside it, centred, as the 2D svg's preserveAspectRatio=\"xMidYMid meet\" fits it." },
    { name: "selectedId / onSelectSeries", type: "string | null / (id) => void", default: "from SelectionProvider", description: "Highlights the matching series (a 4px line, a 5px dot) and dims the others to 32%; pressing a pill selects its series. Falls back to the SelectionProvider, as the 2D chart does." },
    { name: "formatTime / formatValue", type: "(t) => string / (v) => string", default: "the 2D chart's own", description: "How a time and a value read: hours of a date past epoch, else whole seconds; values to two decimals." },
    { name: "pending / error / emptyText", type: "boolean / string | boolean / string", default: "false", description: "Honest states inside the frame, as the 2D chart draws them: a spinner by the title (aria-busy on the mirror), a dashed state box (danger when in error) in place of the plot. In error the plot leaves the mirror, as the 2D chart leaves out its role=\"img\"." },
    { name: "material", type: '"plastic" | "glass"', default: "inherits data-material", description: "Surface material: the tactile card board, or Liquid Glass." },
    { name: "position / rotation / scale", type: "[number, number, number] / number", default: "[0, 0, 0] / 1", description: "3D transform in scene units (meters)." },
    { name: "width", type: "number", default: "2.24", description: "Physical width in scene units (meters): the 2D chart's own 560px plot with the padding and border of its board. Not read when `box` places the board." },
    { name: "box / lift", type: "SpatialBox / number", default: "", description: "Where the board stands in the frame around it (useSpatialFrame), in design px, and how far it stands off that face." },
    { name: "id", type: "string", default: "auto", description: "Stable id for SpatialA11yMirror: the plot as role=\"img\" with its arrow keys, and one button per legend pill." },
  ],
  notes: [
    "The plot is the 2D chart's own geometry, at the numbers of its rules: the 560 x 200 viewBox with its 44/16/14/26 padding, five 1px grid lines at 14% of the outline, 3px series lines (4px selected) with their areas at 16%, 4px end dots (5px selected, 5.5px under the scrubber) ringed 2px of the outline, thresholds dashed 5 4 at 1.8px, and 10px axis labels. Every colour is a rule's own word read through the theme; the painter is src/spatial/chart-paint.ts, and the arithmetic of the ranges and the scrubber is src/spatial/chart-state.ts.",
    "The legend pills are the keys their rule draws: hovered they rise 1px (translate: 0 -1px) on the rule's own --gz-motion-fast with ease-bounce, selected they stand 3px on the outline they throw under themselves with the 3px ring round them, and the border paints --gz-outline-soft at rest and --gz-outline while used. The rule gives the pill no filter and no :active look, so the key takes none. They are controls on the mirror (buttons that select their series); the plot is a role=\"img\" node with ArrowLeft, ArrowRight and Escape, added to SpatialMirrorItem as kind: \"chart\". A dimmed series (a selection that matches another) draws at 32% of itself, as .gz-chart__series[data-dimmed] does.",
    "The scrub tooltip is the kit's tag face standing at the plot's top right, its time and rows painted at --gz-font-size-xs; it takes no pointer, as pointer-events: none is.",
    "Not carried yet: the head's role=\"list\"/role=\"listitem\" on the mirror (the pills are plain buttons there); the pill border's own border-color transition (the painted border switches with the repaint, where the 2D one tweens on --gz-motion-fast); the error box's role=\"alert\" (in error the plot is gone from the mirror, as the 2D chart leaves out its role=\"img\", and nothing announces the error text); a title or emptyText that is a React node rather than a string; and the board's own inset highlight bands and blurred contact shadow, which are the card finish's (the rule's differ by a per cent of white where they overlap). glass.css names no .gz-chart rule: under Liquid Glass the board is the kit's glass card and the plot well wears the tray shade, as the sunken trays do.",
  ],
};
