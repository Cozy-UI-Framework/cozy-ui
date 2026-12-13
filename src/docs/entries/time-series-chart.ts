import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "time-series-chart",
  title: "Time Series Chart",
  file: "time-series-chart",
  extraFiles: ["selection-core"],
  dependencies: [],
  description:
    "Zero-dependency native SVG time-series chart in a Goozz telemetry frame: multiple series, threshold lines, live streaming updates, pointer/keyboard scrubber tooltip and shared selectedId highlight.",
  examples: [
    { id: "time-series-chart-demo", description: "Click any valve badge or legend pill to sync selectedId across the schematic, gauge and chart. Press Sample spike to append live telemetry." },
  ],
  usage: `import { TimeSeriesChart, type TimeSeries } from "@/components/ui/time-series-chart"
import { SelectionProvider } from "@/components/ui/selection-core"

<SelectionProvider selectedId={valveId} onSelect={setValveId}>
  <TimeSeriesChart
    title="Manifold pressure"
    unit="bar"
    series={series}
    thresholds={[{ value: 8.5, label: "Max 8.5 bar", tone: "danger" }]}
  />
</SelectionProvider>`,
  props: [
    { name: "series", type: "TimeSeries[]", default: "", description: "{ id, label, unit?, tone?, area?, points: { t, value }[] }." },
    { name: "thresholds", type: "ChartThreshold[]", default: "", description: "Horizontal dashed reference lines ({ value, label?, tone? })." },
    { name: "selectedId / onSelectSeries", type: "string | null / (id) => void", default: "from SelectionProvider", description: "Highlights the matching series and gently dims others." },
    { name: "min / max / height", type: "number", default: "auto / 220", description: "Optional fixed Y bounds and plot height in px." },
    { name: "pending / error / emptyText", type: "boolean / string | boolean / ReactNode", default: "false", description: "Honest loading, error and empty states inside the frame." },
  ],
};
