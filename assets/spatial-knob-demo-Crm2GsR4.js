var e=`import * as React from "react";
import { SpatialKnob, useGoozzSpatialTheme } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { lookAtWall } from "@/docs/spatial/stage-fit";
import { MeasuredRow } from "@/docs/spatial/stage-measure";

/** The camera: 1.6 m in front of the wall, where the stage shows the wall and the desk, and no page beyond the wall. */
const STAGE = lookAtWall(1.6);
/** The knobs stand in the middle of the wall the camera shows. */
const ROW: [number, number, number] = [0, (STAGE.floor + STAGE.top) / 2, 0.02];

/** The 2D demo's row (\`items-end justify-center gap-6\`): its dial, and the tones of the kit in the three sizes of the rule. */
function KnobRow({ speed, setSpeed, pending, error, disabled }: { speed: number; setSpeed: (value: number) => void; pending: boolean; error: boolean; disabled: boolean }) {
  const { tokens } = useGoozzSpatialTheme();
  return (
    <MeasuredRow centre={ROW} gap={tokens.space["6"]}>
      {/* The dial of the 2D demo: drag it up and down, hold Shift for a fine one, wheel it, or step it by key. */}
      <SpatialKnob id="demo-knob-speed" label="Pump speed" value={speed} onValueChange={setSpeed} onValueCommit={setSpeed} min={0} max={100} step={5} unit="%" tone="reward" pending={pending} error={error} disabled={disabled} />
      <SpatialKnob id="demo-knob-primary" label="Frequency" defaultValue={30} size="sm" tone="primary" />
      <SpatialKnob id="demo-knob-success" label="Flow" defaultValue={65} tone="success" />
      <SpatialKnob id="demo-knob-info" label="Mix" defaultValue={80} ticks={7} size="lg" tone="info" />
    </MeasuredRow>
  );
}

export default function SpatialKnobDemo() {
  const [speed, setSpeed] = React.useState(45);
  const [pending, setPending] = React.useState(false);
  const [error, setError] = React.useState(false);
  const [disabled, setDisabled] = React.useState(false);

  return (
    <SpatialDemoFrame
      toggles={[
        { id: "pending", label: "Pending", checked: pending, onChange: setPending },
        { id: "error", label: "Error", checked: error, onChange: setError },
        { id: "disabled", label: "Disabled", checked: disabled, onChange: setDisabled },
      ]}
      status={\`Pump speed: \${speed}%\`}
      camera={STAGE.camera}
      target={STAGE.target}
      orbit={{ minDistance: 0.6, maxDistance: 4.8 }}
    >
      <GoozzConsole />
      <KnobRow speed={speed} setSpeed={setSpeed} pending={pending} error={error} disabled={disabled} />
    </SpatialDemoFrame>
  );
}
`;export{e as default};