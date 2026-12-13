var e=`import * as React from "react";
import { SpatialTextarea, SpatialText, useSpatialMeasure } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

/** Size of the field, in metres: 384px wide (max-w-sm), and 192px tall: four lines of the kit's 96px least. */
const SIZE = { width: 1.44, height: 0.72 };

const NOTES = "The mill turns twice before noon.\\nBring four sacks of flour and one of sugar, and tell the baker the bread is for the festival.\\n\\nSigned, the miller";

function FieldRows({ notes, invalid, disabled, onNotes }: { notes: string; invalid: boolean; disabled: boolean; onNotes: (value: string) => void }) {
  // A field with its name above it, lifted clear of the console's shelf (its top is at y -0.21). Free text is centred
  // on the position it is given, so the name is set half its width in from the left end of the field.
  const measure = useSpatialMeasure();
  const left = (text: string) => -SIZE.width / 2 + (measure(text, "small").width * 0.00375) / 2;
  return (
    <>
      <SpatialText variant="small" tone="muted" position={[left("Mill notes"), 0.578, 0.02]}>
        Mill notes
      </SpatialText>
      <SpatialTextarea id="demo-textarea-notes" label="Mill notes" placeholder="Write something…" value={notes} onValueChange={onNotes} invalid={invalid} disabled={disabled} width={SIZE.width} height={SIZE.height} position={[0, 0.19, 0.02]} />
    </>
  );
}

export default function SpatialTextareaDemo() {
  const [invalid, setInvalid] = React.useState(false);
  const [disabled, setDisabled] = React.useState(false);
  const [notes, setNotes] = React.useState(NOTES);

  return (
    <SpatialDemoFrame
      toggles={[
        { id: "invalid", label: "Invalid", checked: invalid, onChange: setInvalid },
        { id: "disabled", label: "Disabled", checked: disabled, onChange: setDisabled },
      ]}
      status={\`Mill notes: \${notes.length} characters, \${notes.split("\\n").length} lines\`}
      camera={{ position: [0.16, 0.34, 1.5], fov: 38 }}
      target={[0, 0.19, 0]}
      orbit={{ minDistance: 0.7, maxDistance: 4.8 }}
    >
      <GoozzConsole />
      <FieldRows notes={notes} invalid={invalid} disabled={disabled} onNotes={setNotes} />
    </SpatialDemoFrame>
  );
}
`;export{e as default};