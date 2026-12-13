import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "gauge",
  title: "Gauge",
  file: "gauge",
  extraFiles: ["selection-core"],
  dependencies: [],
  description:
    "Native SVG Goozz meter (270° arc, 180° semi-circle or linear bar) with scale ticks, threshold colour zones, spring needle, numeric readout and SelectionProvider highlight.",
  examples: [
    { id: "gauge-demo", description: "Adjust pressure with the knob or trigger a simulated test pulse to watch all three gauge styles react." },
  ],
  usage: `import { Gauge, type GaugeZone } from "@/components/ui/gauge"

const zones: GaugeZone[] = [
  { from: 0, to: 6, tone: "success" },
  { from: 6, to: 8.5, tone: "warning" },
  { from: 8.5, to: 10, tone: "danger" },
]

<Gauge value={pressure} min={0} max={10} unit="bar" label="Line pressure" zones={zones} />`,
  props: [
    { name: "value / min / max", type: "number", default: "0 / 100", description: "Current reading and meter range." },
    { name: "variant", type: '"arc" | "semi" | "linear"', default: '"arc"', description: "270° dial, 180° semi-circle or linear bar." },
    { name: "zones", type: "GaugeZone[]", default: "", description: "{ from, to, tone } threshold bands rendered along the scale." },
    { name: "ticks", type: "number", default: "5", description: "Number of major scale ticks with labels." },
    { name: "unit / label", type: "string / ReactNode", default: "", description: "Unit and caption shown under the readout." },
    { name: "entityId / selected", type: "string / boolean", default: "", description: "Highlights the gauge when matching SelectionProvider's selectedId." },
    { name: "pending / error", type: "boolean / boolean | string", default: "false", description: "Shows a busy spinner or danger error border." },
  ],
};
