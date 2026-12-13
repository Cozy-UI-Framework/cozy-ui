# Day Clock

In-game time HUD. The game passes the time of day in minutes, the day, season and weather; the dial draws a sky that shifts colour from dawn to night, with the sun and moon crossing an arc, stars, clouds, rain, snow and lightning, over hills tinted by season. A chip variant fits a busy HUD. SeasonCalendar is the matching month grid for festivals and birthdays. Nothing here advances time: your game owns it.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/day-clock/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/day-clock`

### Usage

```tsx
import { DayClock, SeasonCalendar } from "@/components/ui/day-clock"

<DayClock minutes={game.minutes} day={12} weekday="Mon" season="spring" weather="rain" year={2} />
<DayClock variant="chip" minutes={game.minutes} day={12} season="spring" use24h />

<SeasonCalendar
  day={12}
  season="spring"
  year={2}
  events={[{ day: 15, label: "Lantern night", kind: "festival", icon: <Lantern /> }]}
  onSelectDay={(day, events) => game.showDay(day)}
/>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| minutes | `number` | – | Time of day, 0 to 1439 (450 is 7:30). Values outside wrap around. |
| day | `number` | – | Day number in the season. |
| weekday | `string` | – | Day name, e.g. "Mon". Plain text, translate it yourself. |
| season | `"spring" \| "summer" \| "autumn" \| "winter"` | – | Season icon, hill colours and tags. |
| weather | `"sunny" \| "cloudy" \| "rain" \| "storm" \| "snow"` | `"sunny"` | Clouds, rain, snow, lightning and a greyer sky. A sunny night shows the moon. |
| year | `number` | – | Shown as "Year 2". |
| variant | `"dial" \| "chip"` | `"dial"` | A sky with the sun and moon, or one small line. |
| use24h | `boolean` | `false` | 07:30 instead of 7:30 AM. |
| size | `"sm" \| "md" \| "lg"` | `"md"` | Dial width 180, 240 or 320 px; chip text size. |
| labels | `Partial<DayClockLabels>` | `English` | clock, day ("Day {day}"), year, am, pm, the four seasons and the five weather names. |
| SeasonCalendar: day | `number` | – | Today. Earlier days are dimmed. |
| SeasonCalendar: daysInSeason | `number` | `28` | Days in the grid, 7 columns. |
| SeasonCalendar: events | `{ day, label, icon?, kind?, data? }[]` | `[]` | kind "festival" | "birthday" | "market" | "other" picks the colour. Without an icon a coloured dot marks the day. |
| SeasonCalendar: onSelectDay | `(day, events) => void` | – | A click, tap, Enter or Space on a day. |
| SeasonCalendar: selectedDay / defaultSelectedDay | `number \| null` | `today` | Controlled and initial selection. The selected day's events list below the grid. |
| SeasonCalendar: weekdays / startWeekday | `string[] / number` | `Mon to Sun / 0` | Column headings and the column day 1 falls in. |
| SeasonCalendar: season, year, title, showList, labels | `` | – | Heading (season name and year by default), the list under the grid, and text for translation (calendar, day, today, empty, events). |

The sun crosses from 06:00 to 18:00 and the moon from 18:00 to 06:00 along the same arc. Sky colour is blended between key times, then greyed by the weather.

The clock is a labelled group that reads out the whole state ("Game clock: Mon, Day 12, Spring, Year 2, 7:30 AM, Rain"); the sky is decorative. Update `minutes` as often as you like: the sun glides between values.

SeasonCalendar is a grid with roving focus: arrow keys move by day and week, Home and End jump to the first and last day.

Reduced motion stops the drifting clouds, rain, snow, lightning, twinkling stars and the sun glide.

### Example

```tsx
import * as React from "react";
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
```

### Source (components/ui/day-clock.tsx)

```tsx
import * as React from "react";
import { cn } from "@/lib/utils";
import { GameIcon } from "./game-core";

/* In-game time HUD. The game owns time and passes `minutes` (0 to 1439), the
   day, season and weather; DayClock draws a sky dial with the sun and moon
   moving across, or a small chip. SeasonCalendar is the month grid for
   festivals and birthdays. Nothing here advances time by itself. */

export type Season = "spring" | "summer" | "autumn" | "winter";
export type Weather = "sunny" | "cloudy" | "rain" | "storm" | "snow";

/** Every built-in string. `{day}` and `{year}` are replaced. */
export type DayClockLabels = {
  /** Accessible name of the clock. Default "Game clock". */
  clock: string;
  /** Default "Day {day}". */
  day: string;
  /** Default "Year {year}". */
  year: string;
  /** Default "AM". */
  am: string;
  /** Default "PM". */
  pm: string;
  spring: string; summer: string; autumn: string; winter: string;
  sunny: string; cloudy: string; rain: string; storm: string; snow: string;
};

const DEFAULT_LABELS: DayClockLabels = {
  clock: "Game clock", day: "Day {day}", year: "Year {year}", am: "AM", pm: "PM",
  spring: "Spring", summer: "Summer", autumn: "Autumn", winter: "Winter",
  sunny: "Sunny", cloudy: "Cloudy", rain: "Rain", storm: "Storm", snow: "Snow",
};
const fill = (text: string, vars: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));

const O = "var(--gz-outline)";
const common = { strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
type IconProps = React.SVGProps<SVGSVGElement>;

/* ---------- icons, drawn in the kit's art style ---------- */

const CLOUD = "M13 38h22a8.5 8.5 0 0 0 1.2-16.9 11 11 0 0 0-21.3-2A9.4 9.4 0 0 0 13 38Z";

/** Weather glyphs. `night` turns "sunny" into a moon. */
function WeatherIcon({ weather, night = false, ...p }: { weather: Weather; night?: boolean } & IconProps) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden {...p} {...common}>
      {weather === "sunny" && (night ? <Moon /> : <Sun />)}
      {weather === "cloudy" && (<><path d={CLOUD} fill="#F4F7FA" stroke={O} strokeWidth="3" /><path d="M17 23c2-3 5-4.5 8-4.5" fill="none" stroke="#fff" strokeWidth="2.4" /><path d="M14 34h20" stroke="#C9D3DE" strokeWidth="3" /></>)}
      {weather === "rain" && (<><path d={CLOUD} transform="translate(0 -6)" fill="#C3CEDA" stroke={O} strokeWidth="3" /><path d="M16 36l-2 6M25 36l-2 6M34 36l-2 6" stroke={O} strokeWidth="6" /><path d="M16 36l-2 6M25 36l-2 6M34 36l-2 6" stroke="#6FB1E0" strokeWidth="2.6" /></>)}
      {weather === "storm" && (<><path d={CLOUD} transform="translate(0 -6)" fill="#8D99AA" stroke={O} strokeWidth="3" /><path d="M26 28l-8 11h6l-3 8 11-12h-6l3-7Z" fill="#F6C453" stroke={O} strokeWidth="2.8" /></>)}
      {weather === "snow" && (<><path d={CLOUD} transform="translate(0 -6)" fill="#DCE6EF" stroke={O} strokeWidth="3" />{[[15, 38], [25, 41], [35, 38]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="3" fill="#fff" stroke={O} strokeWidth="2.2" />)}</>)}
    </svg>
  );
}
const Sun = () => (
  <>
    {Array.from({ length: 8 }, (_, i) => <path key={i} d="M24 3.500v6" stroke="#E2A93A" strokeWidth="4" transform={`rotate(${i * 45} 24 24)`} />)}
    <circle cx="24" cy="24" r="11" fill="#F6C453" stroke={O} strokeWidth="3" />
    <path d="M18 20c1.5-2.5 4-4 7-4" fill="none" stroke="#FFF3CF" strokeWidth="2.4" />
  </>
);
const Moon = () => (
  <>
    <path d="M28 5a19 19 0 1 0 15 29A15.5 15.5 0 0 1 28 5Z" fill="#F3E7B4" stroke={O} strokeWidth="3" />
    <circle cx="17" cy="27" r="2.6" fill="#E2D08F" /><circle cx="24" cy="36" r="2" fill="#E2D08F" /><circle cx="14" cy="18" r="1.8" fill="#E2D08F" />
  </>
);

/** Season glyphs: blossom, watermelon, maple leaf and snowflake. */
function SeasonIcon({ season, ...p }: { season: Season } & IconProps) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden {...p} {...common}>
      {season === "spring" && (<>
        {Array.from({ length: 5 }, (_, i) => <ellipse key={i} cx="24" cy="12.5" rx="7" ry="9" fill="#F4A9C0" stroke={O} strokeWidth="3" transform={`rotate(${i * 72} 24 24)`} />)}
        <circle cx="24" cy="24" r="5.5" fill="#F6C453" stroke={O} strokeWidth="3" />
      </>)}
      {season === "summer" && (<>
        <path d="M5 18h38a19 19 0 0 1-38 0Z" fill="#5E9B3C" stroke={O} strokeWidth="3" />
        <path d="M9.5 20.500h29a15 15 0 0 1-29 0Z" fill="#EE6B63" />
        <path d="M13 21c1 3 2 5 4 6.5" fill="none" stroke="#FF9D96" strokeWidth="2.4" />
        {[[19, 27], [24, 31], [29, 27]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx="1.4" ry="2.2" fill={O} />)}
      </>)}
      {season === "autumn" && (<>
        <path d="M24 5c3 5 8 6 10 5-1 5 1 8 5 9-2 3-5 4-8 4 2 4 1 8-1 10-3-2-5-2-6 0-1-2-3-2-6 0-2-2-3-6-1-10-3 0-6-1-8-4 4-1 6-4 5-9 2 1 7 0 10-5Z" transform="translate(0 2) scale(1 .96)" fill="#E58A3A" stroke={O} strokeWidth="3" />
        <path d="M24 40V19M24 29l-7-5M24 26l7-5" fill="none" stroke="#B9601F" strokeWidth="2.4" />
      </>)}
      {season === "winter" && (<>
        <g stroke={O} strokeWidth="8">{[0, 60, 120].map((r) => <path key={r} d="M24 5v38" transform={`rotate(${r} 24 24)`} />)}</g>
        <g stroke="#D7ECFA" strokeWidth="3.6">{[0, 60, 120].map((r) => <path key={r} d="M24 5v38M18 9l6 5 6-5M18 39l6-5 6 5" transform={`rotate(${r} 24 24)`} />)}</g>
      </>)}
    </svg>
  );
}

/* ---------- sky ---------- */

const KEYS: [number, string, string][] = [
  [0, "#1B2547", "#2D3A66"], [300, "#25305A", "#3F4A7C"], [360, "#6C7BB0", "#F0A988"], [450, "#7DB4E2", "#F6D9A8"],
  [600, "#6DB6EA", "#BFE5F7"], [780, "#5FAEE6", "#B6E1F6"], [990, "#74B2E3", "#E9E3C6"], [1080, "#8A87B8", "#F4A56B"],
  [1140, "#4A4F86", "#D77C6A"], [1200, "#2A3262", "#4E4A7A"], [1320, "#1F2850", "#323E6C"], [1440, "#1B2547", "#2D3A66"],
];
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a: string, b: string, t: number) => {
  const x = hex(a), y = hex(b);
  return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join(",")})`;
};
const toHex = (rgb: string) => "#" + (rgb.match(/\d+/g) ?? []).map((n) => Number(n).toString(16).padStart(2, "0")).join("");
const WEATHER_TINT: Record<Weather, [string, number]> = { sunny: ["#ffffff", 0], cloudy: ["#8A97A6", 0.35], rain: ["#74818F", 0.5], storm: ["#4F5966", 0.62], snow: ["#C7D2DD", 0.35] };

/** Sky colours (top, bottom) for a minute of the day and weather. */
function skyColors(minutes: number, weather: Weather): [string, string] {
  let i = KEYS.findIndex((k) => k[0] > minutes) - 1;
  if (i < 0) i = KEYS.length - 2;
  const [t0, a0, b0] = KEYS[i], [t1, a1, b1] = KEYS[i + 1];
  const t = (minutes - t0) / (t1 - t0);
  const top = toHex(mix(a0, a1, t)), bottom = toHex(mix(b0, b1, t));
  const [tint, amount] = WEATHER_TINT[weather];
  return [mix(top, tint, amount), mix(bottom, tint, amount)];
}
/** 0 at night, 1 in full day, with soft dawn and dusk. */
const daylight = (m: number) => Math.max(0, Math.min(1, Math.sin((Math.PI * (m - 330)) / 780) * 2.4));

const ARC = { cx: 100, cy: 92, rx: 80, ry: 68 };
const arcAt = (t: number) => {
  const c = Math.max(-0.05, Math.min(1.05, t));
  const a = Math.PI * (1 - c);
  return { x: ARC.cx + ARC.rx * Math.cos(a), y: ARC.cy - ARC.ry * Math.sin(a), visible: t >= -0.02 && t <= 1.02 };
};
const STARS: [number, number, number][] = [[28, 26, 1.4], [52, 14, 1.8], [78, 30, 1.2], [104, 12, 1.6], [128, 28, 1.3], [152, 16, 1.8], [174, 34, 1.3], [40, 48, 1.2], [90, 52, 1.1], [140, 50, 1.3], [165, 58, 1.1], [18, 60, 1.2]];
const CLOUDS: Record<Weather, [number, number, number][]> = {
  sunny: [[132, 26, 0.9]],
  cloudy: [[20, 30, 1.3], [92, 18, 1.1], [140, 42, 1.4]],
  rain: [[14, 22, 1.5], [72, 12, 1.4], [128, 26, 1.6], [168, 8, 1.2]],
  storm: [[10, 20, 1.7], [68, 8, 1.6], [122, 22, 1.8], [166, 6, 1.3]],
  snow: [[16, 26, 1.4], [82, 14, 1.3], [138, 34, 1.4]],
};
const CLOUD_COLOR: Record<Weather, string> = { sunny: "#F7FAFC", cloudy: "#F1F5F9", rain: "#AEBAC7", storm: "#7C8899", snow: "#E3EBF2" };
const HILLS: Record<Season, [string, string]> = { spring: ["#8DB84A", "#6F9440"], summer: ["#79AE3C", "#5C8F30"], autumn: ["#D49A4A", "#B5732F"], winter: ["#EEF4F8", "#CFDDE7"] };

function formatTime(minutes: number, use24h: boolean, L: DayClockLabels) {
  const m = ((Math.floor(minutes) % 1440) + 1440) % 1440;
  const h = Math.floor(m / 60), mm = String(m % 60).padStart(2, "0");
  if (use24h) return `${String(h).padStart(2, "0")}:${mm}`;
  return `${h % 12 === 0 ? 12 : h % 12}:${mm} ${h < 12 ? L.am : L.pm}`;
}

type DayClockProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** Game time of day in minutes, 0 to 1439 (0 = midnight, 450 = 7:30). Values outside wrap around. */
  minutes: number;
  /** Day number in the season, e.g. 12. */
  day: number;
  /** Day name, e.g. "Mon". Plain text, translate it yourself. */
  weekday?: string;
  season: Season;
  weather?: Weather;
  /** Shown as "Year 2" when set. */
  year?: number;
  /** "dial": a sky with the sun or moon crossing it. "chip": one small line. Default "dial". */
  variant?: "dial" | "chip";
  /** 24 hour clock (07:30) instead of 7:30 AM. Default false. */
  use24h?: boolean;
  /** dial width: sm 180px, md 240px, lg 320px. Chip text size. Default "md". */
  size?: "sm" | "md" | "lg";
  /** Override built-in text for translation. */
  labels?: Partial<DayClockLabels>;
};

/** In-game time HUD: a dial with the sun and moon, sky colour by time, season and weather. */
function DayClock({
  minutes, day, weekday, season, weather = "sunny", year, variant = "dial", use24h = false, size = "md", labels: labelsProp, className, ...props
}: DayClockProps) {
  const L = { ...DEFAULT_LABELS, ...labelsProp };
  const m = ((minutes % 1440) + 1440) % 1440;
  const light = daylight(m);
  const night = light < 0.25;
  const time = formatTime(m, use24h, L);
  const dayText = fill(L.day, { day });
  const yearText = year != null ? fill(L.year, { year }) : null;
  const seasonName = L[season], weatherName = L[weather];
  const spoken = [weekday, dayText, seasonName, yearText, time, weatherName].filter(Boolean).join(", ");

  if (variant === "chip") {
    return (
      <div role="group" aria-label={`${L.clock}: ${spoken}`} data-slot="day-clock" data-variant="chip" data-size={size} data-night={night || undefined} data-weather={weather} data-season={season} className={cn("gz-clock", className)} {...props}>
        <SeasonIcon season={season} className="gz-clock__icon" />
        <span className="gz-clock__chiptext" aria-hidden>
          <span className="gz-clock__day">{weekday ? `${weekday} ` : ""}{dayText}</span>
          <span className="gz-clock__time">{time}</span>
        </span>
        <WeatherIcon weather={weather} night={night} className="gz-clock__icon" />
      </div>
    );
  }

  const [top, bottom] = skyColors(m, weather);
  const sun = arcAt((m - 360) / 720);
  const moon = arcAt((((m - 1080 + 1440) % 1440)) / 720);
  const stars = Math.max(0, 1 - light * 1.8) * (weather === "sunny" ? 1 : weather === "cloudy" ? 0.5 : 0.15);
  const [hillA, hillB] = HILLS[season];
  const dim = (1 - light) * 0.4;
  return (
    <div role="group" aria-label={`${L.clock}: ${spoken}`} data-slot="day-clock" data-variant="dial" data-size={size} data-night={night || undefined} data-weather={weather} data-season={season} className={cn("gz-clock", className)} {...props}>
      <div className="gz-clock__sky" style={{ background: `linear-gradient(180deg, ${top}, ${bottom})` }} aria-hidden>
        <svg viewBox="0 0 200 120" preserveAspectRatio="xMidYMid slice">
          <g opacity={stars}>
            {STARS.map(([x, y, r], i) => <circle key={i} className="gz-clock__star" cx={x} cy={y} r={r} fill="#FFF6D6" style={{ animationDelay: `${i * 0.37}s` }} />)}
          </g>
          <path d={`M${ARC.cx - ARC.rx} ${ARC.cy}A${ARC.rx} ${ARC.ry} 0 0 1 ${ARC.cx + ARC.rx} ${ARC.cy}`} fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="1.5" strokeDasharray="1 5" strokeLinecap="round" />
          <g className="gz-clock__body" style={{ translate: `${sun.x}px ${sun.y}px`, opacity: sun.visible ? 1 : 0 }}>
            <circle r="19" fill="#FFE9A0" opacity=".35" /><circle r="14.5" fill="#FFE9A0" opacity=".5" />
            <circle r="10.5" fill="#F6C453" stroke={O} strokeWidth="2.6" /><path d="M-5-4c1.5-2.5 4-3.5 6.5-3.5" fill="none" stroke="#FFF3CF" strokeWidth="2" strokeLinecap="round" />
          </g>
          <g className="gz-clock__body" style={{ translate: `${moon.x}px ${moon.y}px`, opacity: moon.visible ? 1 : 0 }}>
            <circle r="16" fill="#DCE7FF" opacity=".22" />
            <path d="M3-10a10.5 10.5 0 1 0 8 14A8.5 8.5 0 0 1 3-10Z" transform="translate(-2 1)" fill="#F3E7B4" stroke={O} strokeWidth="2.4" strokeLinejoin="round" />
          </g>
          <g className="gz-clock__clouds" style={{ filter: `brightness(${1 - (1 - light) * 0.45})` }}>
            {CLOUDS[weather].map(([x, y, s], i) => (
              <g key={`${weather}${i}`} style={{ translate: `${x}px ${y}px` }}>
                <g className="gz-clock__cloud" style={{ animationDuration: `${26 + i * 7}s`, animationDelay: `${-i * 6}s` }}>
                  <path d={CLOUD} transform={`scale(${s * 0.55}) translate(-24 -26)`} fill={CLOUD_COLOR[weather]} stroke={O} strokeWidth={1.6 / (s * 0.55)} strokeOpacity=".85" strokeLinejoin="round" />
                </g>
              </g>
            ))}
          </g>
          {(weather === "rain" || weather === "storm") && (
            <g className="gz-clock__rain">{Array.from({ length: 16 }, (_, i) => <path key={i} d="M0 0l-2 7" transform={`translate(${6 + i * 12.2} ${(i * 37) % 60})`} stroke="#DDEBFA" strokeWidth="1.6" strokeLinecap="round" opacity=".85" />)}</g>
          )}
          {weather === "snow" && (
            <g className="gz-clock__snow">{Array.from({ length: 18 }, (_, i) => <circle key={i} cx={4 + i * 11} cy={(i * 29) % 70} r={i % 3 ? 1.4 : 2} fill="#fff" />)}</g>
          )}
          <path d="M-5 120V98C26 80 56 90 82 96s56-14 80-8c14 3 28 8 43 8v24Z" fill={hillA} stroke={O} strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M-5 120v-10c30-10 62-14 100-8s72 4 110-4v22Z" fill={hillB} stroke={O} strokeWidth="2.6" strokeLinejoin="round" />
          <rect x="-5" y="70" width="210" height="52" fill="#0B1030" opacity={dim} />
          {weather === "storm" && <rect className="gz-clock__flash" x="-5" y="-5" width="210" height="130" fill="#fff" />}
        </svg>
      </div>
      <div className="gz-clock__readout" aria-hidden>
        <span className="gz-clock__time">{time}</span>
        <span className="gz-clock__line">
          <span className="gz-clock__day">{weekday ? `${weekday} · ` : ""}{dayText}</span>
          {yearText && <span className="gz-clock__year">{yearText}</span>}
        </span>
        <span className="gz-clock__tags">
          <span className="gz-clock__tag" data-kind="season"><SeasonIcon season={season} />{seasonName}</span>
          <span className="gz-clock__tag" data-kind="weather"><WeatherIcon weather={weather} night={night} />{weatherName}</span>
        </span>
      </div>
    </div>
  );
}

/* ---------- SeasonCalendar ---------- */

/** A day with something on it. */
export type CalendarEvent<T = unknown> = {
  /** Day of the season, 1 to `daysInSeason`. */
  day: number;
  /** Shown in the day's list, e.g. "Lantern festival". */
  label: string;
  /** A React node or an image URL. Without one a coloured dot marks the day. */
  icon?: React.ReactNode;
  /** "festival", "birthday", "market" or "other" pick a colour; any other string uses "other". Default "other". */
  kind?: "festival" | "birthday" | "market" | "other" | (string & {});
  /** Your own object; passed back in `onSelectDay` through the event. */
  data?: T;
};

export type SeasonCalendarLabels = {
  /** Accessible name of the grid. Default "Season calendar". */
  calendar: string;
  /** Default "Day {day}". */
  day: string;
  /** Marks today for screen readers and in the list. Default "Today". */
  today: string;
  /** Default "Nothing planned." */
  empty: string;
  /** Accessible name of the list under the grid. Default "Events on day {day}". */
  events: string;
};
const CAL_LABELS: SeasonCalendarLabels = { calendar: "Season calendar", day: "Day {day}", today: "Today", empty: "Nothing planned.", events: "Events on day {day}" };
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

type SeasonCalendarProps<T = unknown> = Omit<React.ComponentProps<"div">, "onSelect" | "children"> & {
  /** Today, 1 to `daysInSeason`. Earlier days are dimmed. */
  day: number;
  season?: Season;
  year?: number;
  /** Days in the season. Default 28 (four weeks). */
  daysInSeason?: number;
  /** The 7 column headings. Default Mon to Sun. */
  weekdays?: string[];
  /** Which column day 1 falls in, 0 to 6. Default 0. */
  startWeekday?: number;
  events?: CalendarEvent<T>[];
  /** Controlled selected day. */
  selectedDay?: number | null;
  /** Initial selected day when uncontrolled. Default: today. */
  defaultSelectedDay?: number | null;
  /** Called when a day is clicked, tapped or activated with Enter or Space. */
  onSelectDay?: (day: number, events: CalendarEvent<T>[]) => void;
  /** Heading above the grid, e.g. "Spring, Year 2". Default: the season name and year when `season` is set. */
  title?: React.ReactNode;
  /** Show the list of the selected day's events under the grid. Default true. */
  showList?: boolean;
  /** Override built-in text for translation. */
  labels?: Partial<SeasonCalendarLabels>;
  /** Season and year words for the default title. */
  clockLabels?: Partial<DayClockLabels>;
};

/** A season as a month grid with today highlighted and festivals and birthdays marked. */
function SeasonCalendar<T = unknown>({
  day, season, year, daysInSeason = 28, weekdays = WEEKDAYS, startWeekday = 0, events = [], selectedDay: selectedProp, defaultSelectedDay,
  onSelectDay, title, showList = true, labels: labelsProp, clockLabels, className, ...props
}: SeasonCalendarProps<T>) {
  const L = { ...CAL_LABELS, ...labelsProp };
  const CL = { ...DEFAULT_LABELS, ...clockLabels };
  const [inner, setInner] = React.useState<number | null>(defaultSelectedDay !== undefined ? defaultSelectedDay : day);
  const selected = selectedProp !== undefined ? selectedProp : inner;
  const [focus, setFocus] = React.useState(() => Math.min(Math.max(1, selected ?? day), daysInSeason));
  const refs = React.useRef(new Map<number, HTMLButtonElement>());
  const byDay = React.useMemo(() => {
    const map = new Map<number, CalendarEvent<T>[]>();
    for (const e of events) map.set(e.day, [...(map.get(e.day) ?? []), e]);
    return map;
  }, [events]);

  const offset = ((startWeekday % 7) + 7) % 7;
  const cells: (number | null)[] = [...Array<null>(offset).fill(null), ...Array.from({ length: daysInSeason }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);
  const rows = Array.from({ length: cells.length / 7 }, (_, r) => cells.slice(r * 7, r * 7 + 7));

  const choose = (d: number) => {
    if (selectedProp === undefined) setInner(d);
    setFocus(d);
    onSelectDay?.(d, byDay.get(d) ?? []);
  };
  const move = (d: number) => {
    const next = Math.max(1, Math.min(daysInSeason, d));
    setFocus(next);
    refs.current.get(next)?.focus();
  };
  const onKeyDown = (e: React.KeyboardEvent, d: number) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : e.key === "ArrowDown" ? 7 : e.key === "ArrowUp" ? -7 : 0;
    if (step) { e.preventDefault(); move(d + step); }
    else if (e.key === "Home") { e.preventDefault(); move(1); }
    else if (e.key === "End") { e.preventDefault(); move(daysInSeason); }
  };

  const heading = title !== undefined ? title : season ? `${CL[season]}${year != null ? `, ${fill(CL.year, { year })}` : ""}` : null;
  const picked = selected != null ? byDay.get(selected) ?? [] : [];
  const baseId = React.useId();

  return (
    <div data-slot="season-calendar" data-season={season} className={cn("gz-cal", className)} {...props}>
      {(heading != null || season) && (
        <div className="gz-cal__head">
          {season && <SeasonIcon season={season} className="gz-cal__season" />}
          {heading != null && <strong className="gz-cal__title">{heading}</strong>}
        </div>
      )}
      <div role="grid" aria-label={L.calendar} className="gz-cal__grid">
        <div role="row" className="gz-cal__row gz-cal__weekdays">
          {weekdays.slice(0, 7).map((w, i) => <span key={i} role="columnheader" className="gz-cal__weekday">{w}</span>)}
        </div>
        {rows.map((row, r) => (
          <div role="row" key={r} className="gz-cal__row">
            {row.map((d, c) => {
              if (d == null) return <span key={c} role="gridcell" className="gz-cal__blank" aria-hidden />;
              const list = byDay.get(d) ?? [];
              const isToday = d === day;
              const name = [fill(L.day, { day: d }), isToday ? L.today : null, ...list.map((e) => e.label)].filter(Boolean).join(", ");
              return (
                <span key={c} role="gridcell" aria-selected={selected === d} className="gz-cal__cell">
                  <button
                    type="button"
                    ref={(el) => { if (el) refs.current.set(d, el); else refs.current.delete(d); }}
                    tabIndex={focus === d ? 0 : -1}
                    aria-label={name}
                    aria-current={isToday ? "date" : undefined}
                    data-today={isToday || undefined}
                    data-past={d < day || undefined}
                    data-selected={selected === d || undefined}
                    data-events={list.length || undefined}
                    className="gz-cal__day"
                    onClick={() => choose(d)}
                    onFocus={() => setFocus(d)}
                    onKeyDown={(e) => onKeyDown(e, d)}
                  >
                    <span className="gz-cal__num" aria-hidden>{d}</span>
                    {list.length > 0 && (
                      <span className="gz-cal__marks" aria-hidden>
                        {list.slice(0, 2).map((e, i) => (
                          <span key={i} className="gz-cal__mark" data-kind={["festival", "birthday", "market"].includes(e.kind ?? "") ? e.kind : "other"}>
                            {e.icon != null ? <GameIcon icon={e.icon} alt="" /> : null}
                          </span>
                        ))}
                        {list.length > 2 && <span className="gz-cal__more">+{list.length - 2}</span>}
                      </span>
                    )}
                  </button>
                </span>
              );
            })}
          </div>
        ))}
      </div>
      {showList && selected != null && (
        <div className="gz-cal__list" role="region" aria-label={fill(L.events, { day: selected })} aria-live="polite" id={`${baseId}-list`}>
          <strong className="gz-cal__listhead">{fill(L.day, { day: selected })}{selected === day ? ` · ${L.today}` : ""}</strong>
          {picked.length === 0 ? <span className="gz-cal__empty">{L.empty}</span> : (
            <ul className="gz-cal__items">
              {picked.map((e, i) => (
                <li key={i} className="gz-cal__item" data-kind={["festival", "birthday", "market"].includes(e.kind ?? "") ? e.kind : "other"}>
                  <span className="gz-cal__itemicon" aria-hidden>{e.icon != null ? <GameIcon icon={e.icon} alt="" /> : null}</span>
                  {e.label}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

export { DayClock, SeasonCalendar, SeasonIcon, WeatherIcon };
export type { DayClockProps, SeasonCalendarProps };
```

npm: `import { DayClock, SeasonCalendar, SeasonIcon, WeatherIcon } from "@0xtrou/goozz-ui"` (after `npm install @0xtrou/goozz-ui`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).

Types: `import type { Season, Weather, CalendarEvent } from "@0xtrou/goozz-ui"`
