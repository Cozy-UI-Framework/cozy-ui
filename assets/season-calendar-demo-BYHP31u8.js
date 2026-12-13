var e=`import * as React from "react";
import { SeasonCalendar, type CalendarEvent } from "@/components/ui/day-clock";
import { Fish, Grain, Pumpkin, Sprout } from "@/docs/art";
import { Lantern, Teapot } from "@/docs/art/game";

const EVENTS: CalendarEvent[] = [
  { day: 3, label: "Mai's birthday", kind: "birthday", icon: <Teapot /> },
  { day: 8, label: "Market day", kind: "market", icon: <Pumpkin /> },
  { day: 11, label: "Seed sowing festival", kind: "festival", icon: <Sprout /> },
  { day: 11, label: "Old Bo's birthday", kind: "birthday", icon: <Teapot /> },
  { day: 15, label: "Lantern night", kind: "festival", icon: <Lantern /> },
  { day: 19, label: "Carp fishing contest", kind: "festival", icon: <Fish /> },
  { day: 22, label: "Market day", kind: "market", icon: <Pumpkin /> },
  { day: 25, label: "Rice blessing", kind: "festival", icon: <Grain /> },
  { day: 26, label: "Dusty's birthday" },
];

export default function Demo() {
  const [picked, setPicked] = React.useState("");
  return (
    <div className="grid w-full max-w-[440px] gap-3">
      <SeasonCalendar
        season="spring"
        year={2}
        day={12}
        startWeekday={0}
        events={EVENTS}
        onSelectDay={(d, list) => setPicked(\`Day \${d}: \${list.length ? list.map((e) => e.label).join(", ") : "nothing planned"}\`)}
      />
      <p className="m-0 text-sm text-[var(--gz-text-muted)]">{picked || "Click a day, or use the arrow keys."}</p>
    </div>
  );
}
`;export{e as default};