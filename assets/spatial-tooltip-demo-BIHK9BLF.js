var e=`import * as React from "react";
import { SpatialButton, SpatialCheckbox, SpatialText, SpatialTooltip, useGoozzSpatialTheme, useSpatialMeasure } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

/** Width of the buttons of the demo, in metres, and the row they stand on. */
const WIDTH = 0.4;
const ROW = 0.36;
/** The row stands left of the middle: the tag to the right of the middle button is as wide as the stage leaves past it, and would be slid back over its own trigger from the middle (the layer keeps a board inside the view). */
const COLUMNS = [-0.6, -0.14, 0.32];
/** Where the checkbox of the last row stands, in metres. */
const CHECK = { x: -0.3, y: 0.04, z: 0.02 };
/** .gz-checkbox: 28px square. */
const CHECK_SIDE = 28;
const WATER = "Water at dawn";

/** A checkbox and its name on one line: .gz-label sets them var(--gz-space-2) apart, centred on the line. */
function WaterRow({ water, onChange }: { water: boolean; onChange: (on: boolean) => void }) {
  const { tokens, px } = useGoozzSpatialTheme();
  const measure = useSpatialMeasure();
  // The name begins a gap past the checkbox's right edge; a text given only a position is centred on it.
  const caption = measure(WATER, "small");
  const left = CHECK.x + (CHECK_SIDE / 2 + tokens.space["2"]) * px(1);
  return (
    <>
      <SpatialTooltip content="Water the crops before the sun is high: a field that is watered in the morning grows a day sooner." side="bottom">
        <SpatialCheckbox id="demo-tooltip-water" label={WATER} checked={water} onCheckedChange={onChange} position={[CHECK.x, CHECK.y, CHECK.z]} />
      </SpatialTooltip>
      <SpatialText variant="small" tone="muted" position={[left + (caption.width / 2) * px(1), CHECK.y, CHECK.z]}>
        {WATER}
      </SpatialText>
    </>
  );
}

export default function SpatialTooltipDemo() {
  const [water, setWater] = React.useState(true);
  // One tag is open from the start, so the page shows the tag before anyone rests a pointer on it.
  const [shown, setShown] = React.useState(false);
  React.useEffect(() => {
    const timer = window.setTimeout(() => setShown(true), 600);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <SpatialDemoFrame
      status={shown ? "Tooltip: Save the village" : "Rest the pointer on a control"}
      camera={{ position: [0.1, 0.5, 1.55], fov: 38 }}
      target={[0, 0.3, 0]}
      orbit={{ minDistance: 0.6, maxDistance: 4.8 }}
    >
      <GoozzConsole />
      {/* Above the control (the 2D default), open from the start: the tag and its arrow, standing off the console. */}
      <SpatialTooltip content="Save the village" defaultOpen>
        <SpatialButton id="demo-tooltip-save" label="Save" variant="primary" width={WIDTH} position={[COLUMNS[0], ROW, 0.02]} />
      </SpatialTooltip>
      {/* To the right of the control, and below it. */}
      <SpatialTooltip content="Plant rice in the plot you chose" side="right">
        <SpatialButton id="demo-tooltip-plant" label="Plant" variant="success" width={WIDTH} position={[COLUMNS[1], ROW, 0.02]} />
      </SpatialTooltip>
      <SpatialTooltip content="Nothing to undo yet" side="bottom">
        <SpatialButton id="demo-tooltip-undo" label="Undo" width={WIDTH} position={[COLUMNS[2], ROW, 0.02]} />
      </SpatialTooltip>
      {/* A line too long for one row wraps inside a tag 260px wide. */}
      <WaterRow water={water} onChange={setWater} />
    </SpatialDemoFrame>
  );
}
`;export{e as default};