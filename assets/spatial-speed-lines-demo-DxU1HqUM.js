var e=`import * as React from "react";
import { SpatialSpeedLines } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

export default function SpatialSpeedLinesDemo() {
  const [streak, setStreak] = React.useState(false);
  return (
    <SpatialDemoFrame
      status={streak ? "Streaks: the lines run across the view from right to left." : "Radial: the lines fan out from the centre of the view."}
      camera={{ position: [0.05, 0.3, 1.9], fov: 38 }}
      target={[0, 0.2, 0]}
      orbit={{ minDistance: 0.7, maxDistance: 4.8 }}
      toggles={[{ id: "streak", label: "Streaks", checked: streak, onChange: setStreak }]}
    >
      <GoozzConsole />
      <SpatialSpeedLines kind={streak ? "streak" : "radial"} />
    </SpatialDemoFrame>
  );
}
`;export{e as default};