var e=`import * as React from "react";
import { SpatialBadge, SpatialClock, SpatialSlider, SpatialVictoryBanner } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

/** The slider counts hundredths of a second: 0 to 4 s. */
const HUNDREDTHS = 400;

export default function SpatialVictoryBannerDemo() {
  const [time, setTime] = React.useState(0.5);
  return (
    <SpatialDemoFrame
      status={\`The victory banner at \${time.toFixed(2)} s: the letters rise and pop one by one, and the confetti flies up from the bottom corners.\`}
      camera={{ position: [0.05, 0.3, 1.9], fov: 38 }}
      target={[0, 0.2, 0]}
      orbit={{ minDistance: 0.7, maxDistance: 4.8 }}
    >
      <GoozzConsole />
      <SpatialSlider id="demo-victory-time" label="Time" value={Math.round(time * 100)} min={0} max={HUNDREDTHS} step={1} onValueChange={(value) => setTime(value / 100)} width={1} position={[0, 0.62, 0.02]} />
      <SpatialClock time={time}>
        <SpatialVictoryBanner text="LEVEL UP!" scale={0.55}>
          <SpatialBadge label="+120 XP" variant="reward" />
        </SpatialVictoryBanner>
      </SpatialClock>
    </SpatialDemoFrame>
  );
}
`;export{e as default};