var e=`import * as React from "react";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { SpatialButton, SpatialPanel, useGoozzSpatialColors, type SpatialPanelMetric } from "@/spatial";
import { DemoField, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

function PanelScene({
  open,
  facing,
  testing,
  metrics,
  onRunTest,
  onClose,
  onMarket,
}: {
  open: boolean;
  facing: "fixed" | "camera";
  testing: boolean;
  metrics: SpatialPanelMetric[];
  onRunTest: () => void;
  onClose: () => void;
  onMarket: () => void;
}) {
  const colors = useGoozzSpatialColors();
  return (
    <>
      <color attach="background" args={[colors.page]} />
      <ambientLight intensity={0.78} />
      <hemisphereLight args={[colors.surfaceTop, colors.surfaceSunken, 0.55]} />
      <directionalLight position={[2.6, 4.0, 3.4]} intensity={1.15} castShadow />

      {/* Machine pedestal behind the panel */}
      <mesh position={[-0.78, 0.42, -0.18]} castShadow receiveShadow>
        <cylinderGeometry args={[0.24, 0.28, 0.84, 28]} />
        <meshStandardMaterial color={colors.info} roughness={0.45} />
      </mesh>
      <mesh position={[0, -0.02, 0]} receiveShadow>
        <boxGeometry args={[2.5, 0.08, 1.3]} />
        <meshStandardMaterial color={colors.surfaceSunken} roughness={0.75} />
      </mesh>

      <SpatialPanel
        id="demo-valve-panel"
        title="Valve V-102"
        subtitle="Main manifold · Telemetry"
        metrics={metrics}
        position={[0.12, 0.54, 0.05]}
        size={[1.08, 1.04]}
        anchor="beside"
        facing={facing}
        open={open}
        onClose={onClose}
      >
        <SpatialButton
          id="demo-panel-cta"
          label={testing ? "Testing" : "Run test"}
          variant="reward"
          width={0.42}
          height={0.14}
          position={[0, -0.355, 0.01]}
          pending={testing}
          onPress={onRunTest}
        />
      </SpatialPanel>
      {/* An interactive card: a press on it (or Enter on its node of the mirror) is a button's press; it rises under the pointer. */}
      <SpatialPanel
        id="demo-market-card"
        label="Market card"
        title="Market"
        subtitle="Sell your harvest"
        position={[0.92, 0.2, 0.1]}
        size={[0.5, 0.34]}
        facing={facing}
        interactive
        onPress={onMarket}
      />
    </>
  );
}


export default function SpatialPanelDemo() {
  const [open, setOpen] = React.useState(true);
  const [facing, setFacing] = React.useState<"fixed" | "camera">("fixed");
  const [testing, setTesting] = React.useState(false);
  const [pressure, setPressure] = React.useState(5.6);
  const [market, setMarket] = React.useState(0);

  const runTest = () => {
    if (testing) return;
    setTesting(true);
    setTimeout(() => {
      setPressure((p) => Number((p >= 8 ? 5.4 : p + 1.4).toFixed(1)));
      setTesting(false);
    }, 650);
  };

  const metrics: SpatialPanelMetric[] = [
    { label: "Pressure", value: \`\${pressure.toFixed(1)} bar\`, tone: pressure >= 8 ? "danger" : pressure >= 6.8 ? "warning" : "success" },
    { label: "Flow rate", value: \`\${Math.round(pressure * 24)} L/m\`, tone: "normal" },
    { label: "Seal status", value: testing ? "Checking…" : "Nominal", tone: testing ? "warning" : "success" },
  ];

  return (
    <SpatialDemoFrame
      controls={
        <>
          <DemoField label="Facing">
            <ToggleGroup type="single" value={facing} onValueChange={(v) => v && setFacing(v as "fixed" | "camera")} aria-label="Panel facing">
              <ToggleGroupItem value="fixed">Fixed</ToggleGroupItem>
              <ToggleGroupItem value="camera">Follow camera</ToggleGroupItem>
            </ToggleGroup>
          </DemoField>
          <Button size="sm" variant={open ? "secondary" : "default"} onClick={() => setOpen((o) => !o)}>
            {open ? "Close panel" : "Reopen panel"}
          </Button>
        </>
      }
      status={\`Pressure: \${pressure.toFixed(1)} bar · Panel: \${open ? "open" : "closed"}\${market ? \` · Market card pressed \${market} \${market === 1 ? "time" : "times"}\` : ""}\`}
      camera={{ position: [0.35, 0.72, 2.25], fov: 38 }}
      target={[0, 0.48, 0]}
      orbit={{ minDistance: 1.5, maxDistance: 4.8 }}
    >
      <PanelScene open={open} facing={facing} testing={testing} metrics={metrics} onRunTest={runTest} onClose={() => setOpen(false)} onMarket={() => setMarket((n) => n + 1)} />
    </SpatialDemoFrame>
  );
}
`;export{e as default};