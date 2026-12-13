var e=`import * as React from "react";
import { Button } from "@/components/ui/button";
import { DayClock, type Season, type Weather } from "@/components/ui/day-clock";
import { Slider } from "@/components/ui/slider";

const SEASONS: Season[] = ["spring", "summer", "autumn", "winter"];
const WEATHER: Weather[] = ["sunny", "cloudy", "rain", "storm", "snow"];
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** The game owns time. Here a timer adds 10 game minutes every 250 ms, and rolls the day over at midnight. */
export default function Demo() {
  const [minutes, setMinutes] = React.useState(7 * 60 + 30);
  const [day, setDay] = React.useState(12);
  const [season, setSeason] = React.useState<Season>("spring");
  const [weather, setWeather] = React.useState<Weather>("sunny");
  const [play, setPlay] = React.useState(false);
  const [h24, setH24] = React.useState(false);

  React.useEffect(() => {
    if (!play) return;
    const id = setInterval(() => {
      setMinutes((m) => {
        if (m + 10 >= 1440) { setDay((d) => (d >= 28 ? 1 : d + 1)); return m + 10 - 1440; }
        return m + 10;
      });
    }, 250);
    return () => clearInterval(id);
  }, [play]);

  return (
    <div className="grid w-full max-w-[420px] justify-items-center gap-5">
      <DayClock size="lg" minutes={minutes} day={day} weekday={WEEKDAYS[(day - 1) % 7]} season={season} weather={weather} year={2} use24h={h24} />
      <div className="grid w-full gap-4">
        <label className="grid gap-2 text-sm font-bold text-[var(--gz-text)]">
          Time of day
          <Slider aria-label="Time of day" min={0} max={1439} step={10} value={[minutes]} onValueChange={([v]) => setMinutes(v)} />
        </label>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Season">
          {SEASONS.map((s) => <Button key={s} size="sm" variant={season === s ? "default" : "outline"} aria-pressed={season === s} onClick={() => setSeason(s)}>{cap(s)}</Button>)}
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Weather">
          {WEATHER.map((w) => <Button key={w} size="sm" variant={weather === w ? "default" : "outline"} aria-pressed={weather === w} onClick={() => setWeather(w)}>{cap(w)}</Button>)}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="reward" onClick={() => setPlay((p) => !p)}>{play ? "Pause time" : "Play time"}</Button>
          <Button size="sm" variant="secondary" aria-pressed={h24} onClick={() => setH24((v) => !v)}>{h24 ? "24 hour clock" : "12 hour clock"}</Button>
        </div>
      </div>
    </div>
  );
}
`;export{e as default};