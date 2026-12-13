var e=`import * as React from "react";
import { SpatialButton, SpatialDialog, SpatialInput, SpatialText, useGoozzSpatialTheme, useSpatialDialogFlow, useSpatialMeasure } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

/** Where the trigger stands on the console, in metres, and how wide it is. */
const TRIGGER = { x: -0.42, y: 0.36, width: 0.42 };

/**
 * The rows the demo puts on the board, on the row the board gives them (useSpatialDialogFlow): a named field
 * and the footer of two buttons, as the 2D dialog demo lays them out — the label a .gz-label over the field,
 * the buttons to the right, a grid gap under the row.
 */
function RenameRows({ onDone }: { onDone: () => void }) {
  const flow = useSpatialDialogFlow();
  const { tokens } = useGoozzSpatialTheme();
  const measure = useSpatialMeasure();
  if (!flow) return null;
  const name = measure("Name", "small");
  const label = { x: 0, y: flow.at, width: flow.width, height: name.height };
  const field = { x: 0, y: label.y + label.height + tokens.space["2"], width: flow.width, height: tokens.size.controlMd };
  // DialogFooter: the buttons to the right, var(--gz-space-3) apart, a grid gap under the row.
  const buttonW = 96;
  const footerY = field.y + field.height + tokens.space["4"];
  const save = { x: flow.width - buttonW, y: footerY, width: buttonW, height: tokens.size.controlMd };
  const cancel = { x: save.x - tokens.space["3"] - buttonW, y: footerY, width: buttonW, height: tokens.size.controlMd };
  return (
    <>
      {/* .gz-label: size-sm in the text colour, over the field. */}
      <SpatialText variant="small" box={label}>
        Name
      </SpatialText>
      <SpatialInput id="demo-dialog-name" label="Name" defaultValue="Cloudvale" box={field} />
      <SpatialButton id="demo-dialog-save" label="Save" variant="primary" box={save} onPress={onDone} />
      <SpatialButton id="demo-dialog-cancel" label="Cancel" variant="secondary" box={cancel} onPress={onDone} />
    </>
  );
}

export default function SpatialDialogDemo() {
  // The dialog is the app's to open and close: it starts open, so the page shows the board before anyone
  // presses the trigger.
  const [open, setOpen] = React.useState(true);
  return (
    <SpatialDemoFrame
      status={open ? "Dialog open — close it with the control in the corner, Escape, or a press outside" : "Closed — press Rename village"}
      camera={{ position: [0.1, 0.5, 1.55], fov: 38 }}
      target={[0, 0.3, 0]}
      orbit={{ minDistance: 0.6, maxDistance: 4.8 }}
    >
      <GoozzConsole />
      <SpatialDialog
        trigger={<SpatialButton id="demo-dialog-trigger" label="Rename village" width={TRIGGER.width} position={[TRIGGER.x, TRIGGER.y, 0.02]} />}
        title="Rename your village"
        description="Friends will see the new name the next time they visit."
        open={open}
        onOpenChange={setOpen}
        // The board stands farther from the camera than a tag would, so the whole of it is in view on the page.
        distance={2.2}
      >
        <RenameRows onDone={() => setOpen(false)} />
      </SpatialDialog>
    </SpatialDemoFrame>
  );
}
`;export{e as default};