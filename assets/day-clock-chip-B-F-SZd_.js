var e=`import { DayClock, SeasonIcon, WeatherIcon, type Season, type Weather } from "@/components/ui/day-clock";

const SEASONS: Season[] = ["spring", "summer", "autumn", "winter"];
const WEATHER: Weather[] = ["sunny", "cloudy", "rain", "storm", "snow"];

/** The chip variant for a busy HUD, the dial at three times of day, and the icons on their own. */
export default function Chips() {
  return (
    <div className="grid w-full gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <DayClock variant="chip" size="sm" minutes={8 * 60 + 5} day={3} weekday="Wed" season="spring" weather="sunny" />
        <DayClock variant="chip" minutes={14 * 60 + 45} day={15} weekday="Sat" season="summer" weather="rain" />
        <DayClock variant="chip" size="lg" minutes={22 * 60 + 10} day={27} weekday="Mon" season="autumn" weather="sunny" use24h />
        <DayClock variant="chip" minutes={12 * 60} day={9} season="winter" weather="snow" />
      </div>
      <div className="flex flex-wrap items-start gap-4">
        <DayClock size="sm" minutes={6 * 60 + 20} day={1} season="summer" weather="sunny" />
        <DayClock size="sm" minutes={12 * 60} day={1} season="autumn" weather="cloudy" />
        <DayClock size="sm" minutes={18 * 60 + 10} day={1} season="winter" weather="snow" />
        <DayClock size="sm" minutes={23 * 60} day={1} season="spring" weather="storm" />
      </div>
      <div className="flex flex-wrap items-center gap-3 text-[var(--gz-text)]">
        {SEASONS.map((s) => <SeasonIcon key={s} season={s} width={36} height={36} aria-label={s} role="img" />)}
        <span aria-hidden>·</span>
        {WEATHER.map((w) => <WeatherIcon key={w} weather={w} width={36} height={36} aria-label={w} role="img" />)}
        <WeatherIcon weather="sunny" night width={36} height={36} aria-label="clear night" role="img" />
      </div>
    </div>
  );
}
`;export{e as default};