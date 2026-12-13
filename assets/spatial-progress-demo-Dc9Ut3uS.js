var e=`import * as React from "react";
import { PROGRESS, SpatialProgress, SpatialText, useGoozzSpatialTheme, useSpatialMeasure } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { lookAtWall } from "@/docs/spatial/stage-fit";

/** The camera: 1.5 m in front of the wall, where the stage shows the wall and the desk, and no page beyond the wall. */
const STAGE = lookAtWall(1.5);
/** The demo's three rows stand about the middle of the wall the camera shows. */
const ROWS_AT: [number, number, number] = [0, (STAGE.floor + STAGE.top) / 2, 0.02];

/** Where the four short bars of the row of tones have their centres, in design px from the demo's: wide enough for a name over each. */
const COLUMNS = [-160, -53, 53, 160];
/** Length of each bar of the row of tones, in design px. */
const SHORT = 91;
/** Length of the bars of the last row, in design px, and where they have their centres. */
const HALF = 133;
const LAST = [-80, 80];
/** What the tones' row shows: a name over each bar. */
const TONES = [
  { id: "demo-progress-reward", name: "Reward", value: 35, tone: undefined, small: false },
  { id: "demo-progress-success", name: "Success", value: 80, tone: "success", small: false },
  { id: "demo-progress-primary", name: "Primary · sm", value: 12, tone: "primary", small: true },
  { id: "demo-progress-complete", name: "Complete", value: 100, tone: "success", small: false },
] as const;

/**
 * The demo's three rows. The first is the 2D demo's block: how far the bar has got, named on its left a
 * --gz-space-1 above it, over a bar as wide as a max-w-sm block. The others are the tones of the kit, and small,
 * a full bar glints; something in flight, and something that went wrong. A row is a name over its bar; the rows
 * are a --gz-space-3 apart, as the 2D tones are.
 */
function Rows({ value, pending, error }: { value: number; pending: boolean; error: boolean }) {
  const { tokens, px } = useGoozzSpatialTheme();
  const measure = useSpatialMeasure();
  const gap1 = tokens.space["1"];
  const line = measure("Experience · 100%", "small").height;
  const tall = PROGRESS.height;
  const step = tall + tokens.space["3"] + line + gap1;
  // The first row's name at its top and the last row's bar at its foot: the demo stands centred between the two.
  const top = step + tall / 2 + gap1 + line;
  const bottom = -step - tall / 2;
  const mid = (top + bottom) / 2;
  /** A point of the demo, in metres: \`x\` across and \`y\` up, in design px from the last row's bar. */
  const at = (x: number, y: number): [number, number, number] => [x * px(1), (y - mid) * px(1), 0];
  /** A bar's name, a --gz-space-1 above it: centred on the bar, or begun at its left edge as the 2D demo's is. */
  const name = (text: string, x: number, y: number, centre: boolean, tone: "auto" | "muted") => {
    const block = measure(text, "small");
    return (
      <SpatialText variant="small" tone={tone} position={at(x + (centre ? 0 : block.width / 2), y + tall / 2 + gap1 + block.height / 2)}>
        {text}
      </SpatialText>
    );
  };
  const said = \`Experience · \${pending ? "…" : \`\${value}%\`}\`;
  return (
    <group position={ROWS_AT}>
      {name(said, -PROGRESS.width / 2, step, false, "auto")}
      <SpatialProgress id="demo-progress-experience" label="Experience" value={value} pending={pending} error={error} width={PROGRESS.width * px(1)} position={at(0, step)} />
      {TONES.map((bar, i) => (
        <React.Fragment key={bar.id}>
          {name(bar.name, COLUMNS[i], 0, true, "muted")}
          <SpatialProgress id={bar.id} label={bar.name} value={bar.value} tone={bar.tone} size={bar.small ? "sm" : undefined} width={SHORT * px(1)} position={at(COLUMNS[i], 0)} />
        </React.Fragment>
      ))}
      <SpatialProgress id="demo-progress-syncing" label="Syncing" value={72} pending width={HALF * px(1)} position={at(LAST[0], -step)} />
      <SpatialProgress id="demo-progress-failed" label="Upload failed" value={46} error width={HALF * px(1)} position={at(LAST[1], -step)} />
    </group>
  );
}

export default function SpatialProgressDemo() {
  const [value, setValue] = React.useState(18);
  const [pending, setPending] = React.useState(false);
  const [error, setError] = React.useState(false);

  // The bar fills a step at a time, as the 2D demo does, and begins again from the bottom once it is full.
  React.useEffect(() => {
    const id = window.setInterval(() => setValue((v) => (v >= 100 ? 12 : Math.min(100, v + 22))), 1200);
    return () => window.clearInterval(id);
  }, []);

  return (
    <SpatialDemoFrame
      toggles={[
        { id: "pending", label: "Pending", checked: pending, onChange: setPending },
        { id: "error", label: "Error", checked: error, onChange: setError },
      ]}
      status={\`Experience: \${pending ? "in progress" : value + "%"}\`}
      camera={STAGE.camera}
      target={STAGE.target}
      orbit={{ minDistance: 0.6, maxDistance: 4.8 }}
    >
      <GoozzConsole />
      <Rows value={value} pending={pending} error={error} />
    </SpatialDemoFrame>
  );
}
`;export{e as default};