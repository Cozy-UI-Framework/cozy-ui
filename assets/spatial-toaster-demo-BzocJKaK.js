var e=`import * as React from "react";
import { SpatialButton, SpatialToaster, toast } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

/** Width of the buttons of the demo, in metres, and the two rows they stand on. */
const WIDTH = 0.42;
const ROWS = [0.12, -0.08];
const COLUMNS = [-0.46, 0, 0.46];

/** One button of the demo: it says its toast, and the toolbar keeps what was said last. */
function SayButton({ id, label, variant, at, say, onSaid }: { id: string; label: string; variant: "primary" | "success" | "secondary" | "destructive" | "outline"; at: [number, number, number]; say: () => string; onSaid: (said: string) => void }) {
  return <SpatialButton id={id} label={label} variant={variant} width={WIDTH} position={at} onPress={() => onSaid(say())} />;
}

export default function SpatialToastDemo() {
  const [status, setStatus] = React.useState("Press a button to say a toast");
  return (
    <SpatialDemoFrame
      status={status}
      camera={{ position: [0.1, 0.15, 2.1], fov: 38 }}
      target={[0, 0.05, 0]}
      orbit={{ minDistance: 0.6, maxDistance: 4.8 }}
    >
      <GoozzConsole />
      {/* The kinds the kit skins: the tint face of each class, with its glyph in the rule's 32px box. */}
      <SayButton
        id="demo-toast-success"
        label="Harvest"
        variant="success"
        at={[COLUMNS[0], ROWS[0], 0.02]}
        say={() => (toast.success("Harvest in", { description: "Twelve sacks of rice, all gold." }), "toast.success: Harvest in")}
        onSaid={setStatus}
      />
      <SayButton
        id="demo-toast-info"
        label="Forecast"
        variant="outline"
        at={[COLUMNS[1], ROWS[0], 0.02]}
        say={() => (toast.info("Fair till dusk", { description: "The fields can take the watering." }), "toast.info: Fair till dusk")}
        onSaid={setStatus}
      />
      <SayButton
        id="demo-toast-warning"
        label="Storm"
        variant="secondary"
        at={[COLUMNS[2], ROWS[0], 0.02]}
        say={() => (toast.warning("Rain by dawn", { description: "Cover the threshing floor tonight." }), "toast.warning: Rain by dawn — the rain glyph, never red")}
        onSaid={setStatus}
      />
      {/* The error board on its danger tint, and the loading one that stays until it is let go. */}
      <SayButton
        id="demo-toast-error"
        label="Fox!"
        variant="destructive"
        at={[COLUMNS[0], ROWS[1], 0.02]}
        say={() => (toast.error("A fox in the coop", { description: "Two hens lost, the gate is open." }), "toast.error: A fox in the coop")}
        onSaid={setStatus}
      />
      <SayButton
        id="demo-toast-loading"
        label="Brew"
        variant="outline"
        at={[COLUMNS[1], ROWS[1], 0.02]}
        say={() => (toast.loading("Brewing tea", { description: "Dismiss me when it is ready." }), "toast.loading: Brewing tea — it never times out")}
        onSaid={setStatus}
      />
      {/* Three at once: the stack closes round the newest, a gap apart, and the rest wait their turn. */}
      <SayButton
        id="demo-toast-stack"
        label="A bad day"
        variant="primary"
        at={[COLUMNS[2], ROWS[1], 0.02]}
        say={() => {
          const first = toast("A hard morning", { description: "The rooster is hoarse." });
          toast.warning("The well is low");
          toast.error("A fox in the coop");
          return \`three at once — the front one is \${first}\`;
        }}
        onSaid={setStatus}
      />
      {/* The toaster: mounted once, it says what toast() is told, at the top centre of the view. The boards stand as
          far from the camera as the console does, so a toast keeps the size it has beside what the scene shows. */}
      <SpatialToaster distance={2.1} />
    </SpatialDemoFrame>
  );
}
`;export{e as default};