import * as React from "react";
import { SpatialCozyFrame, SpatialCutIn, SpatialSlider } from "@/spatial";
import { CozyConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

/** The slider counts hundredths of a second: 0 to 2 s. */
const HUNDREDTHS = 200;

export default function SpatialCozyFrameDemo() {
  const [time, setTime] = React.useState(0.5);
  return (
    <SpatialDemoFrame
      status={`The frame at ${time.toFixed(2)} s: the cut-in is drawn at that time, and the same time draws the same picture.`}
      camera={{ position: [0.05, 0.3, 1.9], fov: 38 }}
      target={[0, 0.2, 0]}
      orbit={{ minDistance: 0.7, maxDistance: 4.8 }}
    >
      <CozyConsole />
      <SpatialSlider id="demo-cozy-frame-time" label="Time" value={Math.round(time * 100)} min={0} max={HUNDREDTHS} step={1} onValueChange={(value) => setTime(value / 100)} width={1} position={[0, 0.62, 0.02]} />
      <SpatialCozyFrame time={time}>
        <SpatialCutIn title="PETAL BURST!" tone="reward" />
      </SpatialCozyFrame>
    </SpatialDemoFrame>
  );
}
