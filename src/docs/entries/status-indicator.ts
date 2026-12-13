import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "status-indicator",
  title: "Status Indicator",
  file: "status-indicator",
  extraFiles: ["selection-core"],
  dependencies: [],
  description:
    "Glowing jewel status lamp and pill for live telemetry, valves, servers and simulation nodes. Uses distinct shapes alongside colour so states never rely on hue alone.",
  examples: [
    { id: "status-indicator-demo", description: "Every status state in pill, inline and dot variants, plus standardized Button, Switch, Slider and Progress pending/error/disabled states." },
  ],
  usage: `import { StatusIndicator } from "@/components/ui/status-indicator"

<StatusIndicator status="online" label="Pump A running" />
<StatusIndicator status="pending" label="Testing valve" />
<StatusIndicator status="warning" label="High pressure" />
<StatusIndicator status="error" label="Seal fault" />`,
  props: [
    { name: "status", type: '"online" | "idle" | "pending" | "warning" | "error" | "offline"', default: "", description: "State hue, lamp geometry (circle, diamond, square, spinner) and default label." },
    { name: "label", type: "ReactNode", default: "status label", description: "Custom text next to the lamp." },
    { name: "variant", type: '"pill" | "inline" | "dot"', default: '"pill"', description: "Framed Goozz pill, bare inline row or compact status lamp." },
    { name: "pulse", type: "boolean", default: "auto", description: "Subtle ambient ring pulse on active states (stops under prefers-reduced-motion)." },
    { name: "entityId / selected", type: "string / boolean", default: "", description: "Highlights when matching SelectionProvider's selectedId." },
  ],
};
