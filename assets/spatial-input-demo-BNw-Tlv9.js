var e=`import * as React from "react";
import { SpatialInput, SpatialText, useSpatialMeasure } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

/** Width of a field, in metres: the 384px (max-w-sm) the kit's own field demo is given. */
const WIDTH = 1.44;

function FieldRows({ name, code, invalid, disabled, onName, onCode }: { name: string; code: string; invalid: boolean; disabled: boolean; onName: (value: string) => void; onCode: (value: string) => void }) {
  // Two fields in a column, each with its name above it. Free text is centred on the position it is given, so
  // the name is set half its width in from the left end of the field.
  const measure = useSpatialMeasure();
  const left = (text: string) => -WIDTH / 2 + (measure(text, "small").width * 0.00375) / 2;
  return (
    <>
      <SpatialText variant="small" tone="muted" position={[left("Village name"), 0.508, 0.02]}>
        Village name
      </SpatialText>
      <SpatialInput id="demo-input-name" label="Village name" placeholder="Name your village…" value={name} onValueChange={onName} invalid={invalid} disabled={disabled} width={WIDTH} position={[0, 0.35, 0.02]} />
      <SpatialText variant="small" tone="muted" position={[left("Invite code"), 0.208, 0.02]}>
        Invite code
      </SpatialText>
      <SpatialInput id="demo-input-code" label="Invite code" placeholder="Code" masked value={code} onValueChange={onCode} invalid={invalid} disabled={disabled} width={WIDTH} position={[0, 0.05, 0.02]} />
    </>
  );
}

export default function SpatialInputDemo() {
  const [invalid, setInvalid] = React.useState(false);
  const [disabled, setDisabled] = React.useState(false);
  const [name, setName] = React.useState("");
  const [code, setCode] = React.useState("");

  return (
    <SpatialDemoFrame
      toggles={[
        { id: "invalid", label: "Invalid", checked: invalid, onChange: setInvalid },
        { id: "disabled", label: "Disabled", checked: disabled, onChange: setDisabled },
      ]}
      status={\`Village name: "\${name}" · Invite code: \${code.length} characters\`}
      camera={{ position: [0.16, 0.36, 1.38], fov: 38 }}
      target={[0, 0.24, 0]}
      orbit={{ minDistance: 0.7, maxDistance: 4.8 }}
    >
      <GoozzConsole />
      <FieldRows name={name} code={code} invalid={invalid} disabled={disabled} onName={setName} onCode={setCode} />
    </SpatialDemoFrame>
  );
}
`;export{e as default};