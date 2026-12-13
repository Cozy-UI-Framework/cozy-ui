var e=`import * as React from "react";
import { SpatialCheckbox, SpatialText } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

const ALERTS = ["Mail", "Push", "Sync"] as const;
type Alert = (typeof ALERTS)[number];

function CheckboxRow({ value, disabled, onChange }: { value: Record<Alert, boolean>; disabled: boolean; onChange: (name: Alert, on: boolean) => void }) {
  // One row across the console: a checkbox, and its name under it
  return (
    <>
      {ALERTS.map((name, i) => (
        <React.Fragment key={name}>
          <SpatialCheckbox
            id={\`demo-check-\${name}\`}
            label={name}
            checked={value[name]}
            disabled={disabled}
            onCheckedChange={(on) => onChange(name, on)}
            position={[(i - 1) * 0.34, 0.52, 0.02]}
          />
          <SpatialText variant="small" tone="muted" align="center" position={[(i - 1) * 0.34, 0.41, 0.02]}>
            {name}
          </SpatialText>
        </React.Fragment>
      ))}
    </>
  );
}

export default function SpatialCheckboxDemo() {
  const [disabled, setDisabled] = React.useState(false);
  const [value, setValue] = React.useState<Record<Alert, boolean>>({ Mail: true, Push: false, Sync: true });
  const names = ALERTS.filter((name) => value[name]);

  return (
    <SpatialDemoFrame
      toggles={[{ id: "disabled", label: "Disabled", checked: disabled, onChange: setDisabled }]}
      status={\`On: \${names.length} of \${ALERTS.length}\${names.length ? \` (\${names.join(", ")})\` : ""}\`}
      camera={{ position: [0.21, 0.57, 1.38], fov: 38 }}
      target={[0, 0.5, 0]}
      orbit={{ minDistance: 0.6, maxDistance: 4.8 }}
    >
      <GoozzConsole />
      <CheckboxRow value={value} disabled={disabled} onChange={(name, on) => setValue((before) => ({ ...before, [name]: on }))} />
    </SpatialDemoFrame>
  );
}
`;export{e as default};