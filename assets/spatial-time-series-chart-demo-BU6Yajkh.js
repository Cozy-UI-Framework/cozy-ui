var e=`import * as React from "react";
import { Button } from "@/components/ui/button";
import type { TimeSeries } from "@/components/ui/time-series-chart";
import { SpatialTimeSeriesChart } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { fitStage } from "@/docs/spatial/stage-fit";

/** The three valves of the 2D chart demo, area-filled where the 2D one fills them. */
const INITIAL: TimeSeries[] = [
  {
    id: "V-101",
    label: "V-101 Intake",
    unit: "bar",
    tone: "info",
    area: true,
    points: [
      { t: 0, value: 3.1 }, { t: 5, value: 3.4 }, { t: 10, value: 3.3 },
      { t: 15, value: 3.8 }, { t: 20, value: 3.6 }, { t: 25, value: 3.9 },
    ],
  },
  {
    id: "V-102",
    label: "V-102 Main",
    unit: "bar",
    tone: "primary",
    area: true,
    points: [
      { t: 0, value: 5.2 }, { t: 5, value: 5.5 }, { t: 10, value: 6.1 },
      { t: 15, value: 5.9 }, { t: 20, value: 6.4 }, { t: 25, value: 6.2 },
    ],
  },
  {
    id: "V-103",
    label: "V-103 Bypass",
    unit: "bar",
    tone: "success",
    points: [
      { t: 0, value: 1.8 }, { t: 5, value: 2.0 }, { t: 10, value: 2.2 },
      { t: 15, value: 2.1 }, { t: 20, value: 2.4 }, { t: 25, value: 2.3 },
    ],
  },
];

/** Where the board stands: standing on the console top, which is 0.71 m up and 2.15 m wide. The board is as deep as its own heights are: the head of wrapped pills, the 220px plot, the padding and borders, all 2D px at 3.75 mm. */
/** The board is 2.1 m wide: 560 design px, and 368 tall as the component lays its plot and its axes out. */
const BOARD_WIDTH = 2.1;
const BOARD = { width: 560, height: 368 };

export default function SpatialTimeSeriesChartDemo() {
  // The board fills the stage, standing on the console's wall.
  const stage = fitStage(BOARD.width, BOARD.height);
  const [series, setSeries] = React.useState<TimeSeries[]>(INITIAL);
  const [selectedId, setSelectedId] = React.useState<string | null>("V-102");
  const [pending, setPending] = React.useState(false);
  const [error, setError] = React.useState(false);
  const [empty, setEmpty] = React.useState(false);

  const samplePulse = () => {
    setPending(true);
    window.setTimeout(() => {
      setSeries((prev) =>
        prev.map((s) => {
          const last = s.points[s.points.length - 1];
          const boost = s.id === selectedId ? 1.4 : 0.25;
          const next = Math.min(9.6, Math.max(1.2, Number((last.value + boost - 0.35).toFixed(2))));
          return { ...s, points: [...s.points.slice(-11), { t: last.t + 5, value: next }] };
        }),
      );
      setPending(false);
    }, 550);
  };

  const active = series.find((s) => s.id === selectedId) ?? series[1];
  const latest = active.points[active.points.length - 1]?.value ?? 0;

  return (
    <SpatialDemoFrame
      toggles={[
        { id: "pending", label: "Pending", checked: pending, onChange: setPending },
        { id: "error", label: "Error", checked: error, onChange: setError },
        { id: "empty", label: "Empty", checked: empty, onChange: setEmpty },
      ]}
      controls={
        <Button size="sm" variant="reward" pending={pending} onClick={samplePulse}>
          {pending ? "Sampling…" : "Sample pressure pulse"}
        </Button>
      }
      status={\`\${active.id}: \${latest.toFixed(1)} bar · hover or press the plot to scrub, arrow keys step the samples\`}
      camera={stage.camera}
      target={stage.target}
      orbit={stage.orbit}
    >
      <GoozzConsole />
      {/* The telemetry board, standing on the console top. */}
      <SpatialTimeSeriesChart
        id="demo-chart-manifold"
        title="Manifold pressure"
        unit="bar"
        min={0}
        max={10}
        width={BOARD_WIDTH}
        position={stage.position}
        series={empty ? [] : series}
        selectedId={selectedId}
        onSelectSeries={setSelectedId}
        pending={pending}
        error={error}
        thresholds={error ? [] : [{ value: 8.5, label: "Limit 8.5 bar", tone: "danger" }]}
      />
    </SpatialDemoFrame>
  );
}
`;export{e as default};