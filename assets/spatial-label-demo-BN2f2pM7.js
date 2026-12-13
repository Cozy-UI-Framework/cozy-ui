var e=`import * as React from "react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { SpatialLabel, useGoozzSpatialColors, type SpatialLabelFacing, type SpatialLabelOcclusion } from "@/spatial";
import { DemoField, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

function LabelScene({
  facing,
  occlusion,
  selected,
  onSelect,
}: {
  facing: SpatialLabelFacing;
  occlusion: SpatialLabelOcclusion;
  selected: string;
  onSelect: (id: string) => void;
}) {
  const colors = useGoozzSpatialColors();
  return (
    <>
      <color attach="background" args={[colors.page]} />
      <ambientLight intensity={0.78} />
      <hemisphereLight args={[colors.surfaceTop, colors.surfaceSunken, 0.55]} />
      <directionalLight position={[3, 4, 3.2]} intensity={1.1} castShadow />

      {/* Central machine housing marked as a spatialOccluder for hide/fade occlusion */}
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow userData={{ spatialOccluder: true }}>
        <boxGeometry args={[0.96, 0.86, 0.62]} />
        <meshStandardMaterial color={colors.surfaceWall} roughness={0.5} />
      </mesh>
      <mesh position={[0, -0.02, 0]} receiveShadow>
        <boxGeometry args={[2.3, 0.08, 1.5]} />
        <meshStandardMaterial color={colors.surfaceSunken} roughness={0.75} />
      </mesh>

      <SpatialLabel
        text="V-101 Intake"
        subtitle="3.4 bar · Open"
        position={[-0.78, 0.72, 0.24]}
        facing={facing}
        occlusion={occlusion}
        tone="info"
        selected={selected === "V-101"}
        onSelect={() => onSelect("V-101")}
      />
      <SpatialLabel
        text="Pump Core"
        subtitle="5.8 bar · Active"
        position={[0, 0.78, 0.46]}
        facing={facing}
        occlusion={occlusion}
        tone="reward"
        selected={selected === "PUMP"}
        onSelect={() => onSelect("PUMP")}
      />
      <SpatialLabel
        text="V-103 Bypass"
        subtitle="Rear manifold"
        position={[0.76, 0.54, -0.34]}
        rotation={[0, Math.PI, 0]}
        facing={facing}
        occlusion={occlusion}
        tone="success"
        selected={selected === "V-103"}
        onSelect={() => onSelect("V-103")}
      />
    </>
  );
}


export default function SpatialLabelDemo() {
  const [facing, setFacing] = React.useState<SpatialLabelFacing>("camera");
  const [occlusion, setOcclusion] = React.useState<SpatialLabelOcclusion>("hide");
  const [selected, setSelected] = React.useState("PUMP");

  return (
    <SpatialDemoFrame
      controls={
        <>
          <DemoField label="Facing">
            <ToggleGroup type="single" value={facing} onValueChange={(v) => v && setFacing(v as SpatialLabelFacing)} aria-label="Label facing">
              <ToggleGroupItem value="camera">Camera</ToggleGroupItem>
              <ToggleGroupItem value="fixed">Fixed</ToggleGroupItem>
            </ToggleGroup>
          </DemoField>
          <DemoField label="Occlusion">
            <ToggleGroup type="single" value={occlusion} onValueChange={(v) => v && setOcclusion(v as SpatialLabelOcclusion)} aria-label="Occlusion mode">
              <ToggleGroupItem value="hide">Hide</ToggleGroupItem>
              <ToggleGroupItem value="fade">Fade</ToggleGroupItem>
              <ToggleGroupItem value="depth">Depth</ToggleGroupItem>
            </ToggleGroup>
          </DemoField>
        </>
      }
      status={\`Selected: \${selected}\`}
      camera={{ position: [0.65, 0.92, 2.55], fov: 40 }}
      target={[0, 0.48, 0]}
      orbit={{ minDistance: 1.6, maxDistance: 5.2 }}
    >
      <LabelScene facing={facing} occlusion={occlusion} selected={selected} onSelect={setSelected} />
    </SpatialDemoFrame>
  );
}
`;export{e as default};