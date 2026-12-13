var e=`import * as React from "react";
import { SpatialClock, SpatialSkillCharge, SpatialSlider } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

/** The slider counts hundredths of a second: 0 to 3 s. */
const HUNDREDTHS = 300;

export default function SpatialSkillChargeDemo() {
  const [time, setTime] = React.useState(0.5);
  return (
    <SpatialDemoFrame
      status={\`The skill charge at \${time.toFixed(2)} s: the power bar fills from 0.25 s to 2 s, and the iris closes from 2.6 s.\`}
      camera={{ position: [0.05, 0.3, 1.9], fov: 38 }}
      target={[0, 0.2, 0]}
      orbit={{ minDistance: 0.7, maxDistance: 4.8 }}
    >
      <GoozzConsole />
      <SpatialSlider id="demo-skill-charge-time" label="Time" value={Math.round(time * 100)} min={0} max={HUNDREDTHS} step={1} onValueChange={(value) => setTime(value / 100)} width={1} position={[0, 0.62, 0.02]} />
      <SpatialClock time={time}>
        <SpatialSkillCharge name={["Petal Storm", "Ultimate"]} to={2} until={2.6} />
      </SpatialClock>
    </SpatialDemoFrame>
  );
}
`;export{e as default};