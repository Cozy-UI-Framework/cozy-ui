var e=`import * as React from "react";
import { SpatialButton, SpatialDayClock, type SpatialDayClockProps } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { lookAtWall } from "@/docs/spatial/stage-fit";

/** The camera: 1.5 m in front of the wall, where the stage shows the wall and the desk, and no page beyond the wall. */
const STAGE = lookAtWall(1.5);
const CLOCK_AT: [number, number, number] = [-0.36, STAGE.floor + (STAGE.top - STAGE.floor) * 0.5, 0.02];
// The chip stands above the column of buttons; a sm button draws about 0.17 m tall, so the buttons stand 0.2 m apart.
const CHIP_AT: [number, number, number] = [0.36, 0.6, 0.02];
const COLUMN_X = 0.36;
const ROW_Y = (k: number) => 0.36 - k * 0.2;
const WEATHERS: NonNullable<SpatialDayClockProps["weather"]>[] = ["sunny", "cloudy", "rain", "storm", "snow"];
const SEASONS: SpatialDayClockProps["season"][] = ["spring", "summer", "autumn", "winter"];

export default function SpatialDayClockDemo() {
  const [minutes, setMinutes] = React.useState(450);
  const [weather, setWeather] = React.useState(0);
  const [season, setSeason] = React.useState(0);
  const [status, setStatus] = React.useState("Dawn, 7:30 AM. Move the time on or change the weather");
  const hh = Math.floor(minutes / 60) % 24;
  const clock = \`\${hh}:\${String(minutes % 60).padStart(2, "0")}\`;
  return (
    <SpatialDemoFrame status={status} camera={STAGE.camera} target={STAGE.target} orbit={{ minDistance: 0.6, maxDistance: 4.8 }}>
      <GoozzConsole />
      <SpatialDayClock id="demo-day-clock" size="sm" minutes={minutes} day={12} weekday="Mon" season={SEASONS[season]} weather={WEATHERS[weather]} year={2} position={CLOCK_AT} />
      <SpatialDayClock id="demo-day-chip" variant="chip" size="sm" minutes={minutes} day={12} weekday="Mon" season={SEASONS[season]} weather={WEATHERS[weather]} position={CHIP_AT} />
      <SpatialButton id="demo-day-later" label="Two hours on" variant="success" size="sm" width={0.42} position={[COLUMN_X, ROW_Y(0), 0.02]} onPress={() => (setMinutes((t) => (t + 120) % 1440), setStatus(\`Time moved on to \${clock}\`))} />
      <SpatialButton id="demo-day-weather" label="Next weather" variant="outline" size="sm" width={0.42} position={[COLUMN_X, ROW_Y(1), 0.02]} onPress={() => (setWeather((w) => (w + 1) % WEATHERS.length), setStatus(\`Weather: \${WEATHERS[(weather + 1) % WEATHERS.length]}\`))} />
      <SpatialButton id="demo-day-season" label="Next season" variant="outline" size="sm" width={0.42} position={[COLUMN_X, ROW_Y(2), 0.02]} onPress={() => (setSeason((s) => (s + 1) % SEASONS.length), setStatus(\`Season: \${SEASONS[(season + 1) % SEASONS.length]}\`))} />
    </SpatialDemoFrame>
  );
}
`;export{e as default};