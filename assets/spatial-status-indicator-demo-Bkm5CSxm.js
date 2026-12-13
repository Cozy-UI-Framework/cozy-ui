var e=`import * as React from "react";
import { SpatialStatusIndicator } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { lookAtWall } from "@/docs/spatial/stage-fit";
import type { StatusKind } from "@/components/ui/status-indicator";

/** The camera: 1.45 m in front of the wall, a hand's width aside, where the stage shows the wall and the desk, and no page beyond the wall. */
const STAGE = lookAtWall(1.45, 0.1);
/** Where each row of the grid has its centre, in metres up from the middle of the wall the camera shows. */
const ROWS = [0.3, 0.15, -0.01, -0.16, -0.3];
/** Where a column of the grid has its centre, in metres: three lamps of the kit to a row. */
const COLUMNS = [-0.6, 0, 0.6];
const KINDS: StatusKind[] = ["online", "idle", "pending", "warning", "error", "offline"];

/** Where a piece of the grid stands: \`x\` metres across from the console's centre, on row \`row\`. */
const at = (x: number, row: number): [number, number, number] => [x, (STAGE.floor + STAGE.top) / 2 + ROWS[row], 0.02];

export default function SpatialStatusIndicatorDemo() {
  const [steady, setSteady] = React.useState(false);
  const [selected, setSelected] = React.useState(false);

  return (
    <SpatialDemoFrame
      toggles={[
        { id: "steady", label: "Steady", checked: steady, onChange: setSteady },
        { id: "selected", label: "Selected", checked: selected, onChange: setSelected },
      ]}
      status={\`6 kinds · \${steady ? "no pulse" : "active kinds pulse"}\`}
      camera={STAGE.camera}
      target={STAGE.target}
      orbit={{ minDistance: 0.6, maxDistance: 4.8 }}
    >
      <GoozzConsole />
      {/* The six kinds, each in its own pill: a circle, a circle, a spinner over a circle, a diamond, a square, a flat disc. */}
      {KINDS.slice(0, 3).map((kind, i) => (
        <SpatialStatusIndicator key={\`pill-\${kind}\`} id={\`demo-status-\${kind}\`} status={kind} pulse={steady ? false : undefined} selected={selected} position={at(COLUMNS[i], 0)} />
      ))}
      {KINDS.slice(3).map((kind, i) => (
        <SpatialStatusIndicator key={\`pill-\${kind}\`} id={\`demo-status-\${kind}\`} status={kind} pulse={steady ? false : undefined} selected={selected} position={at(COLUMNS[i], 1)} />
      ))}
      {/* Labels of their own, as the 2D demo names its pumps and valves. */}
      <SpatialStatusIndicator id="demo-status-pump" status="online" label="Pump A running" pulse={steady ? false : undefined} selected={selected} position={at(-0.5, 2)} />
      <SpatialStatusIndicator id="demo-status-seal" status="error" label="Seal fault" pulse={steady ? false : undefined} selected={selected} position={at(0.42, 2)} />
      {/* Bare inline rows, and the lamp alone. */}
      <SpatialStatusIndicator id="demo-inline-online" status="online" variant="inline" pulse={steady ? false : undefined} position={at(-0.55, 3)} />
      <SpatialStatusIndicator id="demo-inline-pending" status="pending" variant="inline" pulse={steady ? false : undefined} position={at(0, 3)} />
      <SpatialStatusIndicator id="demo-inline-offline" status="offline" variant="inline" pulse={steady ? false : undefined} position={at(0.55, 3)} />
      {KINDS.map((kind, i) => (
        <SpatialStatusIndicator key={\`dot-\${kind}\`} id={\`demo-dot-\${kind}\`} status={kind} variant="dot" pulse={steady ? false : undefined} selected={selected} position={at(-0.3 + i * 0.12, 4)} />
      ))}
    </SpatialDemoFrame>
  );
}
`;export{e as default};