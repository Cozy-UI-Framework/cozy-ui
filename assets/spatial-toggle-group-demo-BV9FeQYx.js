var e=`import * as React from "react";
import { SpatialToggleGroup, SpatialToggleGroupItem } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

function ToggleRows({ range, layers, disabled, onRange, onLayers }: { range: string; layers: string[]; disabled: boolean; onRange: (value: string) => void; onLayers: (value: string[]) => void }) {
  // Two trays, one under the other: one choice, then several
  return (
    <>
      <SpatialToggleGroup id="demo-toggle-range" label="Range" value={range} onValueChange={(value) => onRange(String(value))} disabled={disabled} position={[0, 0.56, 0.02]}>
        <SpatialToggleGroupItem value="day" label="Day" />
        <SpatialToggleGroupItem value="week" label="Week" />
        <SpatialToggleGroupItem value="month" label="Month" />
      </SpatialToggleGroup>
      <SpatialToggleGroup
        id="demo-toggle-layers"
        label="Layers"
        type="multiple"
        value={layers}
        onValueChange={(value) => onLayers(Array.isArray(value) ? value : [value])}
        disabled={disabled}
        position={[0, 0.28, 0.02]}
      >
        <SpatialToggleGroupItem value="ground" label="Ground" />
        <SpatialToggleGroupItem value="pipes" label="Pipes" />
        <SpatialToggleGroupItem value="valves" label="Valves" />
      </SpatialToggleGroup>
    </>
  );
}


export default function SpatialToggleGroupDemo() {
  const [disabled, setDisabled] = React.useState(false);
  const [range, setRange] = React.useState("week");
  const [layers, setLayers] = React.useState<string[]>(["pipes", "valves"]);

  return (
    <SpatialDemoFrame
      toggles={[{ id: "disabled", label: "Disabled", checked: disabled, onChange: setDisabled }]}
      status={\`Range: \${range || "none"} · Layers: \${layers.join(", ") || "none"}\`}
      camera={{ position: [0.21, 0.49, 1.38], fov: 38 }}
      target={[0, 0.42, 0]}
      orbit={{ minDistance: 0.6, maxDistance: 4.8 }}
    >
      <GoozzConsole />
      <ToggleRows range={range} layers={layers} disabled={disabled} onRange={setRange} onLayers={setLayers} />
    </SpatialDemoFrame>
  );
}
`;export{e as default};