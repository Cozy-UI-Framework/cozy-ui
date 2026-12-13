var e=`import * as React from "react";
import { SpatialButton, SpatialInput, SpatialPopover, SpatialText, useGoozzSpatialTheme, useSpatialMeasure } from "@/spatial";
import { useSpatialFrame } from "@/spatial/surface";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

/** Where the trigger stands on the console, in metres. */
const TRIGGER = { x: 0, y: 0.56, z: 0.02 };

/**
 * The rows the demo puts on the board, in the room its rule keeps for them (useSpatialFrame): the title and
 * the line under it, then the two fields of the 2D demo, each a caption of 80px (5rem) and a field on one row.
 */
function PlotRows() {
  const frame = useSpatialFrame();
  const { tokens } = useGoozzSpatialTheme();
  const measure = useSpatialMeasure();
  if (!frame) return null;
  const width = frame.width;
  const title = measure("Plot size", "body");
  const line = measure("Bigger plots take longer to till.", "small", width);
  // The 2D demo's grid: a --gz-space-1 between the title and its line, a --gz-space-3 between the blocks.
  const gridY = title.height + tokens.space["1"] + line.height + tokens.space["3"];
  // grid-cols-[5rem_1fr]: the caption 80px, the field the width left to it, on rows a grid gap apart.
  const caption = 80;
  const field = { width: width - caption - tokens.space["3"], height: tokens.size.controlMd };
  const depthY = gridY + field.height + tokens.space["3"];
  // items-center: a caption stands centred on its field's line.
  const widthCaption = measure("Width", "small").height;
  const depthCaption = measure("Depth", "small").height;
  return (
    <>
      <SpatialText variant="body" box={{ x: 0, y: 0, width, height: title.height }} maxWidth={width}>
        Plot size
      </SpatialText>
      <SpatialText variant="small" tone="muted" box={{ x: 0, y: title.height + tokens.space["1"], width, height: line.height }} maxWidth={width}>
        Bigger plots take longer to till.
      </SpatialText>
      <SpatialText variant="small" box={{ x: 0, y: gridY + (field.height - widthCaption) / 2, width: caption, height: widthCaption }}>
        Width
      </SpatialText>
      <SpatialInput id="demo-popover-width" label="Width" defaultValue="3 tiles" box={{ x: caption + tokens.space["3"], y: gridY, ...field }} />
      <SpatialText variant="small" box={{ x: 0, y: depthY + (field.height - depthCaption) / 2, width: caption, height: depthCaption }}>
        Depth
      </SpatialText>
      <SpatialInput id="demo-popover-depth" label="Depth" defaultValue="2 tiles" box={{ x: caption + tokens.space["3"], y: depthY, ...field }} />
    </>
  );
}

export default function SpatialPopoverDemo() {
  // The board is open from the start, so the page shows it before anyone presses the trigger.
  const [open, setOpen] = React.useState(true);
  return (
    <SpatialDemoFrame
      status={open ? "Popover open — close it with Escape or a press outside" : "Closed — press Plot size"}
      camera={{ position: [0, 0.14, 2.6], fov: 38 }}
      target={[0, 0.14, 0]}
      orbit={{ minDistance: 0.6, maxDistance: 4.8 }}
    >
      <GoozzConsole />
      {/* The 2D demo's board, on the 2D demo's trigger (an outline button) that opens and closes it: under it, centred, with its arrow. */}
      <SpatialPopover
        trigger={<SpatialButton id="demo-popover-trigger" label="Plot size" variant="outline" width={0.42} position={[TRIGGER.x, TRIGGER.y, TRIGGER.z]} />}
        label="Plot size"
        open={open}
        onOpenChange={setOpen}
      >
        <PlotRows />
      </SpatialPopover>
    </SpatialDemoFrame>
  );
}
`;export{e as default};