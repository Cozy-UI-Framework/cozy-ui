var e=`import * as React from "react";
import { SpatialClock, SpatialScoreboard, SpatialSlider } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

/** The slider counts hundredths of a second: 0 to 4 s. The home side scores at 1 s, the away side at 2.4 s. */
const HUNDREDTHS = 400;

export default function SpatialScoreboardDemo() {
  const [time, setTime] = React.useState(2.6);
  return (
    <SpatialDemoFrame
      status={\`The scoreboard at \${time.toFixed(2)} s: the home side scored at 1.00 s, the away side at 2.40 s, and each score bumps as it changes.\`}
      camera={{ position: [0.05, 0.3, 1.9], fov: 38 }}
      target={[0, 0.2, 0]}
      orbit={{ minDistance: 0.7, maxDistance: 4.8 }}
    >
      <GoozzConsole />
      <SpatialSlider id="demo-scoreboard-time" label="Time" value={Math.round(time * 100)} min={0} max={HUNDREDTHS} step={1} onValueChange={(value) => setTime(value / 100)} width={1} position={[0, 0.62, 0.02]} />
      <SpatialClock time={time}>
        <SpatialScoreboard
          home={{ name: "Rabbits", score: time >= 1 ? 1 : 0, changedAt: 1 }}
          away={{ name: "Foxes", score: time >= 2.4 ? 1 : 0, changedAt: 2.4 }}
          position={[0, 0.2, 0.02]}
        />
      </SpatialClock>
    </SpatialDemoFrame>
  );
}
`;export{e as default};