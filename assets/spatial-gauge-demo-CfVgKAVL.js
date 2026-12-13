var e=`import * as React from "react";
import type { GaugeZone } from "@/components/ui/gauge";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { SpatialGauge, useGoozzSpatialColors } from "@/spatial";
import { DemoField, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

const ZONES: GaugeZone[] = [
  { from: 0, to: 6, tone: "success" },
  { from: 6, to: 8.5, tone: "warning" },
  { from: 8.5, to: 10, tone: "danger" },
];

function GaugeScene({ value }: { value: number }) {
  const colors = useGoozzSpatialColors();
  return (
    <>
      <color attach="background" args={[colors.page]} />
      <ambientLight intensity={0.8} />
      <hemisphereLight args={[colors.surfaceTop, colors.surfaceSunken, 0.55]} />
      <directionalLight position={[2.6, 4.0, 3.4]} intensity={1.15} castShadow />

      {/* Machine faceplate holding the 3D gauge */}
      <mesh position={[0, 0.45, -0.1]} castShadow receiveShadow>
        <boxGeometry args={[1.25, 1.05, 0.16]} />
        <meshStandardMaterial color={colors.surfaceWall} roughness={0.5} />
      </mesh>
      <mesh position={[0, -0.1, 0]} receiveShadow>
        <boxGeometry args={[1.8, 0.08, 0.9]} />
        <meshStandardMaterial color={colors.surfaceSunken} roughness={0.75} />
      </mesh>

      <SpatialGauge id="demo-pressure-gauge" label="PRESSURE" value={value} min={0} max={10} unit="bar" zones={ZONES} position={[0, 0.46, 0.02]} radius={0.34} />
    </>
  );
}


export default function SpatialGaugeDemo() {
  const [pressure, setPressure] = React.useState(5.4);
  const zone = pressure >= 8.5 ? "danger" : pressure >= 6 ? "warning" : "in range";

  return (
    <SpatialDemoFrame
      controls={
        <DemoField label="Pressure">
          <div className="w-44">
            <Slider value={[pressure]} min={0} max={10} step={0.1} aria-label="Pressure in bar" onValueChange={([v]) => setPressure(v)} />
          </div>
          <Button size="sm" variant="secondary" onClick={() => setPressure(2.4)}>
            2.4 bar
          </Button>
          <Button size="sm" variant="reward" onClick={() => setPressure(7.2)}>
            7.2 bar
          </Button>
          <Button size="sm" variant="destructive" onClick={() => setPressure(9.3)}>
            9.3 bar
          </Button>
        </DemoField>
      }
      status={\`Pressure: \${pressure.toFixed(1)} bar · \${zone}\`}
      camera={{ position: [0.42, 0.62, 1.85], fov: 38 }}
      target={[0, 0.45, 0]}
      orbit={{ minDistance: 1.35, maxDistance: 4.4 }}
    >
      <GaugeScene value={pressure} />
    </SpatialDemoFrame>
  );
}
`;export{e as default};