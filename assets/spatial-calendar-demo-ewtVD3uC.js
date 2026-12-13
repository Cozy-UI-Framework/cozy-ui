var e=`import * as React from "react";
import { SpatialCalendar } from "@/spatial";
import { GoozzConsole, DemoField, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { fitStage } from "@/docs/spatial/stage-fit";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

/** The console's desk top, and the board the calendar stands on: the rule lays the board out at 399px tall
   (--gz-space-4 of padding, the 39px head, --gz-space-3, the 28px header row, 4px and six 44px weeks with 4px
   between), at 0.00375 m to the design px. */
/** The month's board in design px: 312 wide and 399 tall, its nav row, its week and its six weeks of days. */
const BOARD = { width: 312, height: 399 };

/** A day in the local time the calendar works in. */
const day = (offset: number) => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
};

const short = (d: Date | undefined) => (d ? d.toLocaleDateString(undefined, { day: "numeric", month: "short" }) : "—");

export default function SpatialCalendarDemo() {
  const [mode, setMode] = React.useState<"single" | "range">("single");
  const [marked, setMarked] = React.useState(true);
  const [picked, setPicked] = React.useState<Date | undefined>(day(2));
  const [range, setRange] = React.useState<{ from?: Date; to?: Date }>({ from: day(1), to: day(4) });

  const status =
    mode === "single"
      ? \`Picked: \${short(picked)}\${picked ? "" : " — pick a day"}\`
      : range.from && range.to
        ? \`From \${short(range.from)} to \${short(range.to)}\`
        : range.from
          ? \`From \${short(range.from)} — pick the end\`
          : "Pick the start";

  // The board fills the stage, standing on the console's wall.
  const stage = fitStage(BOARD.width, BOARD.height);
  const shared = {
    id: "demo-calendar",
    marked: marked ? [day(2), day(9), day(16)] : undefined,
    disabled: (d: Date) => d.getDay() === 0,
    position: stage.position,
    scale: stage.scale,
  };

  return (
    <SpatialDemoFrame
      toggles={[{ id: "marked", label: "Marked days", checked: marked, onChange: setMarked }]}
      controls={
        <DemoField label="Mode">
          <ToggleGroup type="single" value={mode} onValueChange={(next) => next && setMode(next as "single" | "range")} aria-label="Calendar mode">
            <ToggleGroupItem value="single">Single</ToggleGroupItem>
            <ToggleGroupItem value="range">Range</ToggleGroupItem>
          </ToggleGroup>
        </DemoField>
      }
      status={status}
      camera={stage.camera}
      target={stage.target}
      orbit={stage.orbit}
    >
      <GoozzConsole />
      {/* The board of the month, standing on the console: today, a chosen day, marked days, and Sundays out of
         reach. In range mode the first tap sets the start, the second the end, and the band previews as the
         pointer moves over the days. */}
      {mode === "single" ? (
        <SpatialCalendar {...shared} mode="single" selected={picked} onSelect={setPicked} />
      ) : (
        <SpatialCalendar {...shared} mode="range" selected={range} onSelect={setRange} />
      )}
    </SpatialDemoFrame>
  );
}
`;export{e as default};