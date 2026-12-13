var e=`import * as React from "react";
import { SpatialSwitch, SpatialText } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

function SwitchRow({ value, settling, disabled, onChange }: { value: { power: boolean; eco: boolean }; /** Eco mode is being applied: its switch breathes. */ settling: boolean; disabled: boolean; onChange: (name: "power" | "eco", on: boolean) => void }) {
  // One row across the console: a switch, and its name under it. Eco mode is invalid while the power is off.
  return (
    <>
      <SpatialSwitch id="demo-switch-power" label="Power" checked={value.power} disabled={disabled} onCheckedChange={(on) => onChange("power", on)} position={[-0.24, 0.5, 0.02]} />
      <SpatialText variant="small" tone="muted" align="center" position={[-0.24, 0.39, 0.02]}>
        Power
      </SpatialText>
      <SpatialSwitch
        id="demo-switch-eco"
        label="Eco mode"
        checked={value.eco}
        pending={settling}
        error={!value.power}
        disabled={disabled}
        onCheckedChange={(on) => onChange("eco", on)}
        position={[0.24, 0.5, 0.02]}
      />
      <SpatialText variant="small" tone="muted" align="center" position={[0.24, 0.39, 0.02]}>
        Eco mode
      </SpatialText>
    </>
  );
}


export default function SpatialSwitchDemo() {
  const [disabled, setDisabled] = React.useState(false);
  const [value, setValue] = React.useState({ power: true, eco: false });
  const [settling, setSettling] = React.useState(false);

  // Turning Eco mode on takes a moment: the switch breathes until the mode has settled.
  React.useEffect(() => {
    if (!value.eco) {
      setSettling(false);
      return;
    }
    setSettling(true);
    const timer = window.setTimeout(() => setSettling(false), 1600);
    return () => window.clearTimeout(timer);
  }, [value.eco]);

  return (
    <SpatialDemoFrame
      toggles={[{ id: "disabled", label: "Disabled", checked: disabled, onChange: setDisabled }]}
      status={\`Power: \${value.power ? "on" : "off"} · Eco mode: \${!value.power ? "invalid without power" : settling ? "being applied" : value.eco ? "on" : "off"}\`}
      camera={{ position: [0.21, 0.57, 1.38], fov: 38 }}
      target={[0, 0.5, 0]}
      orbit={{ minDistance: 0.6, maxDistance: 4.8 }}
    >
      <GoozzConsole />
      <SwitchRow value={value} settling={settling} disabled={disabled} onChange={(name, on) => setValue((before) => ({ ...before, [name]: on }))} />
    </SpatialDemoFrame>
  );
}
`;export{e as default};