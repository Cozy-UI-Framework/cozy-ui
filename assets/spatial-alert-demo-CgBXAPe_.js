var e=`import { SpatialAlert, useGoozzSpatialTheme, useSpatialMeasure } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { fitStage } from "@/docs/spatial/stage-fit";
import { ALERT, alertHeight } from "@/spatial/alert-state";

/** How wide an alert is (.gz-alert: 448px). */
const WIDTH = 448;

/** The four alerts of the 2D demo, each with its own glyph. */
const ALERTS: { variant: "default" | "success" | "info" | "destructive"; glyph: "info" | "rice" | "rain" | "close"; title: string; description?: string }[] = [
  { variant: "default", glyph: "info", title: "Market day tomorrow", description: "Prices for bananas go up by 10%." },
  { variant: "success", glyph: "rice", title: "Good harvest", description: "Your paddies produced 20% more grain this season." },
  { variant: "info", glyph: "rain", title: "Rain this afternoon", description: "Bring the drying rice inside before 3 pm." },
  { variant: "destructive", glyph: "close", title: "Couldn't save", description: "You're offline. We'll try again when you're back." },
];

/** How far the camera stands from the stack, and where it stands: where the rule stands a stack of these four alerts. */
const CAMERA = { distance: 1.5, height: 0.55 };
const STAND: [number, number, number] = [0, CAMERA.height, 0.01];
/** The camera, its target and its orbit, for a stack of four alerts as the rule makes them (about 80px each). */
const FRAME = fitStage(WIDTH, 320, { centre: STAND, distance: CAMERA.distance });

/**
 * The stack, laid out the way the 2D demo's grid lays it out: each board as tall as its words and the rule's
 * padding (alertHeight, the state module's own arithmetic), space-3 apart plus the 4px every alert keeps below
 * itself. It is as tall as its words measure, which is known only here, where it stands: it takes the rule's place
 * and scale (stage-fit.ts) at the distance the camera already stands, so its foot is seen on the desk and never
 * under it.
 */
function AlertStack() {
  const { tokens, px } = useGoozzSpatialTheme();
  const measure = useSpatialMeasure();
  const rows = ALERTS.map((alert) => ({
    ...alert,
    height: alertHeight(measure(alert.title, "alert"), alert.description ? measure(alert.description, "small") : null, tokens.space["3"], tokens.border.thick),
  }));
  const gap = tokens.space["3"] + ALERT.marginBottom;
  const total = rows.reduce((sum, row) => sum + row.height, 0) + gap * (rows.length - 1);
  const stage = fitStage(WIDTH, total, { centre: STAND, distance: CAMERA.distance });
  let top = total / 2;
  const at = rows.map((row) => {
    const y = top - row.height / 2;
    top -= row.height + gap;
    return y;
  });
  return (
    <group position={stage.position} scale={stage.scale}>
      {rows.map((row, index) => (
        <SpatialAlert key={row.variant} variant={row.variant} glyph={row.glyph} title={row.title} description={row.description} position={[0, at[index] * px(1), 0]} />
      ))}
    </group>
  );
}

export default function SpatialAlertDemo() {
  return (
    <SpatialDemoFrame
      status="The notice board of the kit: its four variants, each with its glyph."
      camera={FRAME.camera}
      target={FRAME.target}
      orbit={FRAME.orbit}
    >
      <GoozzConsole />
      <AlertStack />
    </SpatialDemoFrame>
  );
}
`;export{e as default};