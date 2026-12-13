var e=`import * as React from "react";
import {
  SpatialButton,
  SpatialCheckbox,
  SpatialSheet,
  SpatialText,
  useGoozzSpatialTheme,
  useSpatialDialogFlow,
  type SpatialSheetSide,
} from "@/spatial";
import { useSpatialFrame } from "@/spatial/surface";
import { GoozzConsole, DemoField, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

/** The edges the sheet slides from, as the 2D one is given them. */
const SIDES: SpatialSheetSide[] = ["top", "right", "bottom", "left"];
/** Where the trigger stands on the console, in metres, and how wide it is. */
const TRIGGER = { x: 0.18, y: 0.36, width: 0.42 };
/** .gz-checkbox: 28px square. */
const CHECK_SIDE = 28;

/**
 * One .gz-label row of the build sheet: a checkbox with its name beside it, var(--gz-space-2) apart, on the
 * row's top edge. The checkbox stands where the frame puts its box, at the size the rule gives it.
 */
function OptionRow({ id, text, at, checked, onChange }: { id: string; text: string; at: number; checked: boolean; onChange: (on: boolean) => void }) {
  const frame = useSpatialFrame();
  const { tokens } = useGoozzSpatialTheme();
  if (!frame) return null;
  return (
    <>
      <SpatialCheckbox id={id} label={text} checked={checked} onCheckedChange={onChange} size={CHECK_SIDE * frame.px} position={frame.place({ x: 0, y: at, width: CHECK_SIDE, height: CHECK_SIDE })} />
      <SpatialText variant="small" box={{ x: CHECK_SIDE + tokens.space["2"], y: at + CHECK_SIDE / 2 }}>
        {text}
      </SpatialText>
    </>
  );
}

/** The rows the demo puts on the board: three options and the footer button, on the row the board gives them. */
function BuildRows({ rows, onDone }: { rows: { text: string; id: string; checked: boolean; onChange: (on: boolean) => void }[]; onDone: () => void }) {
  const flow = useSpatialDialogFlow();
  const { tokens } = useGoozzSpatialTheme();
  if (!flow) return null;
  // The rows var(--gz-space-3) apart, the footer button a grid gap under the last one, to the right.
  const rowGap = tokens.space["3"];
  const button = { x: flow.width - 96, y: flow.at + rows.length * (CHECK_SIDE + rowGap) - rowGap + tokens.space["4"], width: 96, height: tokens.size.controlMd };
  return (
    <>
      {rows.map((row, i) => (
        <OptionRow key={row.id} id={\`demo-sheet-\${row.id}\`} text={row.text} at={flow.at + i * (CHECK_SIDE + rowGap)} checked={row.checked} onChange={row.onChange} />
      ))}
      <SpatialButton id="demo-sheet-done" label="Done" variant="primary" box={button} onPress={onDone} />
    </>
  );
}

export default function SpatialSheetDemo() {
  const [side, setSide] = React.useState<SpatialSheetSide>("right");
  const [fields, setFields] = React.useState(true);
  const [trees, setTrees] = React.useState(false);
  const [barn, setBarn] = React.useState(false);
  // The sheet is the app's to open and close: it starts open, so the page shows the board before anyone
  // presses the trigger.
  const [open, setOpen] = React.useState(true);
  return (
    <SpatialDemoFrame
      status={open ? \`Sheet from the \${side} — close it with the control in the corner, Escape, or a press outside\` : "Closed — press Build"}
      camera={{ position: [0.1, 0.5, 1.55], fov: 38 }}
      target={[0, 0.3, 0]}
      orbit={{ minDistance: 0.6, maxDistance: 4.8 }}
      controls={
        <DemoField label="Side">
          <ToggleGroup type="single" value={side} onValueChange={(next) => next && setSide(next as SpatialSheetSide)} aria-label="Which edge the sheet slides from">
            {SIDES.map((one) => (
              <ToggleGroupItem key={one} value={one}>
                {one}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </DemoField>
      }
    >
      <GoozzConsole />
      <SpatialSheet
        trigger={<SpatialButton id="demo-sheet-trigger" label="Build" variant="reward" width={TRIGGER.width} position={[TRIGGER.x, TRIGGER.y, 0.02]} />}
        title="Build"
        description="Choose what the plot grows this season."
        side={side}
        open={open}
        onOpenChange={setOpen}
        // The board stands farther from the camera than a tag would, so the whole of it is in view on the page.
        distance={2.2}
      >
        <BuildRows
          rows={[
            { id: "fields", text: "Fields", checked: fields, onChange: setFields },
            { id: "trees", text: "Trees", checked: trees, onChange: setTrees },
            { id: "barn", text: "Barn", checked: barn, onChange: setBarn },
          ]}
          onDone={() => setOpen(false)}
        />
      </SpatialSheet>
    </SpatialDemoFrame>
  );
}
`;export{e as default};