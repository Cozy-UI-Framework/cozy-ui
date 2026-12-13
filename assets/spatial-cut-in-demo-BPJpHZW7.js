var e=`import * as React from "react";
import { SpatialBadge, SpatialClock, SpatialCutIn, SpatialSlider } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

/** The slider counts hundredths of a second: 0 to 2 s. */
const HUNDREDTHS = 200;

export default function SpatialCutInDemo() {
  const [time, setTime] = React.useState(0.5);
  return (
    <SpatialDemoFrame
      status={\`The cut-in at \${time.toFixed(2)} s: it slides in by 0.22 s, holds to 1.05 s, and slides out by 1.30 s.\`}
      camera={{ position: [0.05, 0.3, 1.9], fov: 38 }}
      target={[0, 0.2, 0]}
      orbit={{ minDistance: 0.7, maxDistance: 4.8 }}
    >
      <GoozzConsole />
      <SpatialSlider id="demo-cut-in-time" label="Time" value={Math.round(time * 100)} min={0} max={HUNDREDTHS} step={1} onValueChange={(value) => setTime(value / 100)} width={1} position={[0, 0.62, 0.02]} />
      <SpatialClock time={time}>
        <SpatialCutIn
          title="PETAL BURST!"
          tone="reward"
          side="left"
          badges={<SpatialBadge label="Combo x3" variant="reward" />}
        />
      </SpatialClock>
    </SpatialDemoFrame>
  );
}
`;export{e as default};