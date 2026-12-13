var e=`import * as React from "react";
import { SpatialClock, SpatialComboCounter, SpatialSlider } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

/** A new hit every 0.8 s; the slider counts hundredths of a second, 0 to 4 s. */
const HIT_EVERY = 0.8;
const HUNDREDTHS = 400;

export default function SpatialComboCounterDemo() {
  const [time, setTime] = React.useState(2.0);
  const count = Math.floor(time / HIT_EVERY);
  return (
    <SpatialDemoFrame
      status={\`The combo at \${time.toFixed(2)} s: \${count} hits, the last one at \${(count * HIT_EVERY).toFixed(2)} s, and the badge pops as it rises.\`}
      camera={{ position: [0.05, 0.3, 1.9], fov: 38 }}
      target={[0, 0.2, 0]}
      orbit={{ minDistance: 0.7, maxDistance: 4.8 }}
    >
      <GoozzConsole />
      <SpatialSlider id="demo-combo-time" label="Time" value={Math.round(time * 100)} min={0} max={HUNDREDTHS} step={1} onValueChange={(value) => setTime(value / 100)} width={1} position={[0, 0.62, 0.02]} />
      <SpatialClock time={time}>
        <SpatialComboCounter count={count} changedAt={count * HIT_EVERY} position={[0, 0.2, 0.02]} />
      </SpatialClock>
    </SpatialDemoFrame>
  );
}
`;export{e as default};