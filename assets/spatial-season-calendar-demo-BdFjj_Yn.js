var e=`import * as React from "react";
import { SpatialSeasonCalendar, type SpatialCalendarEvent } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { fitStage } from "@/docs/spatial/stage-fit";
import { MEASURED_STAND, MeasuredBoard } from "@/docs/spatial/stage-measure";
import { Lantern, Teapot } from "../art/game";

/** The camera: 1.5 m in front of the board's centre; the board is fitted by the stage rule for what it draws (MeasuredBoard). */
const FRAME = fitStage(1, 1, { centre: MEASURED_STAND, distance: 1.5 });

const EVENTS: SpatialCalendarEvent[] = [
  { day: 3, label: "Market opens", kind: "market", icon: <Teapot width="100%" height="100%" /> },
  { day: 9, label: "Ada's birthday", kind: "birthday" },
  { day: 12, label: "Lantern festival", kind: "festival", icon: <Lantern width="100%" height="100%" /> },
  { day: 12, label: "Tea with Ren", kind: "other" },
  { day: 20, label: "Harvest fair", kind: "festival" },
];

export default function SpatialSeasonCalendarDemo() {
  const [status, setStatus] = React.useState("Press a day to see what is on it");
  return (
    <SpatialDemoFrame status={status} camera={FRAME.camera} target={FRAME.target} orbit={{ minDistance: 0.6, maxDistance: 4.8 }}>
      <GoozzConsole />
      <MeasuredBoard distance={1.5}>
      <SpatialSeasonCalendar
        id="demo-season-calendar"
        day={12}
        season="spring"
        year={2}
        events={EVENTS}
        onSelectDay={(d, list) => setStatus(list.length ? \`Day \${d}: \${list.map((e) => e.label).join(", ")}\` : \`Day \${d}: nothing planned\`)}
      />
      </MeasuredBoard>
    </SpatialDemoFrame>
  );
}
`;export{e as default};