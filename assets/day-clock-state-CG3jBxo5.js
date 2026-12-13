var e=`// The arithmetic of the kit's day clock (.gz-clock in components.css, glass.css; drawn in 2D by src/components/ui/day-clock.tsx):
// the width of the dial (--w, by its size), the sky's shape (5 by 3, the 200 by 120 svg the 2D component draws), the
// spacing of the readout and its tags, and the pure functions of the 2D file (the time text, the daylight, the sky
// colours), copied line for line and held to the 2D source by tests/spatial-day-clock.test.mjs.
// The sky itself is the 2D component's own <svg>: the spatial component draws it through SpatialIcon with a height.

export type DayClockSpatialSize = "sm" | "md" | "lg";
export type DayClockSpatialSeason = "spring" | "summer" | "autumn" | "winter";
export type DayClockSpatialWeather = "sunny" | "cloudy" | "rain" | "storm" | "snow";

/** Every built-in string. \`{day}\` and \`{year}\` are replaced. The same keys as the 2D DayClockLabels. */
export type DayClockSpatialLabels = {
  clock: string;
  day: string;
  year: string;
  am: string;
  pm: string;
  spring: string; summer: string; autumn: string; winter: string;
  sunny: string; cloudy: string; rain: string; storm: string; snow: string;
};

/** The built-in English strings, as the 2D file gives them. */
export const DAY_CLOCK_LABELS: DayClockSpatialLabels = {
  clock: "Game clock", day: "Day {day}", year: "Year {year}", am: "AM", pm: "PM",
  spring: "Spring", summer: "Summer", autumn: "Autumn", winter: "Winter",
  sunny: "Sunny", cloudy: "Cloudy", rain: "Rain", storm: "Storm", snow: "Snow",
};

/** \`.gz-clock { --w: 240px }\`, \`[data-size="sm"] { --w: 180px }\`, \`[data-size="lg"] { --w: 320px }\`, in design px. */
export const DAY_CLOCK_WIDTH: Record<DayClockSpatialSize, number> = { sm: 180, md: 240, lg: 320 };
/** \`.gz-clock__time\` font-size in rem (1.9rem; 1.5rem on sm, 2.4rem on lg), and the chip's 1.05rem. */
export const DAY_CLOCK_TIME_REM: Record<DayClockSpatialSize, number> = { sm: 1.5, md: 1.9, lg: 2.4 };
/** \`aspect-ratio: 5 / 3\` of the sky, and the 200 by 120 viewBox of the svg the 2D component draws in it. */
export const DAY_CLOCK_SKY = { aspectW: 5, aspectH: 3, viewW: 200, viewH: 120 } as const;
/** The grid's \`gap: 10px\` between the sky and the readout; the readout's \`gap: 4px\`; the tags' \`gap: 6px\`. */
export const DAY_CLOCK_GAP = { grid: 10, readout: 4, tags: 6, tagLine: 10 } as const;
/** \`.gz-clock__tag\`: min-height 30px, padding 2px 10px 2px 5px, a 22px icon, the 0.85rem label. */
export const DAY_CLOCK_TAG = { minHeight: 30, padTop: 2, padRight: 10, padBottom: 2, padLeft: 5, icon: 22, gap: 5, fontRem: 0.85 } as const;
/** \`.gz-clock__line\` font-size is --gz-font-size-sm; its gap 2px 10px. */
export const DAY_CLOCK_LINE = { gapRow: 2, gapCol: 10 } as const;
/** \`.gz-clock__chiptext .gz-clock__day\`: 0.75rem. \`.gz-clock[data-variant="chip"]\` 44px tall, padding 4px 14px 4px 8px, gap 10px. */
export const DAY_CLOCK_CHIP = { minHeight: 44, padTop: 4, padRight: 14, padBottom: 4, padLeft: 8, gap: 10, icon: 30, iconSm: 24, iconLg: 38, dayRem: 0.75, timeRem: 1.05, timeRemLg: 1.3 } as const;

/** The 2D \`formatTime\`, copied: wraps the minutes, and shows 24 hour or 12 hour text with AM and PM. */
export function formatTime(minutes: number, use24h: boolean, L: Pick<DayClockSpatialLabels, "am" | "pm">): string {
  const m = ((Math.floor(minutes) % 1440) + 1440) % 1440;
  const h = Math.floor(m / 60), mm = String(m % 60).padStart(2, "0");
  if (use24h) return \`\${String(h).padStart(2, "0")}:\${mm}\`;
  return \`\${h % 12 === 0 ? 12 : h % 12}:\${mm} \${h < 12 ? L.am : L.pm}\`;
}

/** The 2D \`fill\`, copied: replaces \`{name}\` by the value given for it. */
export const fill = (text: string, vars: Record<string, string | number>): string =>
  text.replace(/\\{(\\w+)\\}/g, (m, k) => (k in vars ? String(vars[k]) : m));

/** 0 at night, 1 in full day, with soft dawn and dusk (the 2D \`daylight\`, copied). */
export const daylight = (m: number): number => Math.max(0, Math.min(1, Math.sin((Math.PI * (m - 330)) / 780) * 2.4));

/** The 2D sky keys: minute of the day, top colour, bottom colour. */
export const SKY_KEYS: [number, string, string][] = [
  [0, "#1B2547", "#2D3A66"], [300, "#25305A", "#3F4A7C"], [360, "#6C7BB0", "#F0A988"], [450, "#7DB4E2", "#F6D9A8"],
  [600, "#6DB6EA", "#BFE5F7"], [780, "#5FAEE6", "#B6E1F6"], [990, "#74B2E3", "#E9E3C6"], [1080, "#8A87B8", "#F4A56B"],
  [1140, "#4A4F86", "#D77C6A"], [1200, "#2A3262", "#4E4A7A"], [1320, "#1F2850", "#323E6C"], [1440, "#1B2547", "#2D3A66"],
];

/** The weather's tint and how much of it, over the sky (the 2D \`WEATHER_TINT\`, copied). */
export const WEATHER_TINT: Record<DayClockSpatialWeather, [string, number]> = {
  sunny: ["#ffffff", 0], cloudy: ["#8A97A6", 0.35], rain: ["#74818F", 0.5], storm: ["#4F5966", 0.62], snow: ["#C7D2DD", 0.35],
};

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a: string, b: string, t: number) => {
  const x = hex(a), y = hex(b);
  return \`rgb(\${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join(",")})\`;
};
const toHex = (rgb: string) => "#" + (rgb.match(/\\d+/g) ?? []).map((n) => Number(n).toString(16).padStart(2, "0")).join("");

/** Sky colours (top, bottom) for a minute of the day and weather (the 2D \`skyColors\`, copied). */
export function skyColors(minutes: number, weather: DayClockSpatialWeather): [string, string] {
  let i = SKY_KEYS.findIndex((k) => k[0] > minutes) - 1;
  if (i < 0) i = SKY_KEYS.length - 2;
  const [t0, a0, b0] = SKY_KEYS[i], [t1, a1, b1] = SKY_KEYS[i + 1];
  const t = (minutes - t0) / (t1 - t0);
  const top = toHex(mix(a0, a1, t)), bottom = toHex(mix(b0, b1, t));
  const [tint, amount] = WEATHER_TINT[weather];
  return [mix(top, tint, amount), mix(bottom, tint, amount)];
}

/** The minutes of the day, wrapped to 0 to 1439 as the 2D component wraps them. */
export const wrapMinutes = (minutes: number): number => ((minutes % 1440) + 1440) % 1440;

/** Whether the dial is in its night (the 2D \`night\`: daylight under a quarter). */
export const isNight = (minutes: number): boolean => daylight(wrapMinutes(minutes)) < 0.25;

/** The spoken name of the clock, as the 2D group's aria-label builds it: "Game clock: Mon, Day 12, Spring, 7:30 AM, Sunny". */
export function daySpoken(
  p: { weekday?: string; day: number; season: DayClockSpatialSeason; year?: number; minutes: number; weather: DayClockSpatialWeather; use24h: boolean },
  L: DayClockSpatialLabels,
): string {
  const parts = [p.weekday, fill(L.day, { day: p.day }), L[p.season], p.year != null ? fill(L.year, { year: p.year }) : null, formatTime(wrapMinutes(p.minutes), p.use24h, L), L[p.weather]];
  return parts.filter(Boolean).join(", ");
}

/** The root's font size in design px: the rem of every rule above. */
export const REM = 16;
/** \`.gz-clock__time\` and \`.gz-clock__chiptext\` font-weight. */
export const DAY_CLOCK_WEIGHT = 800;

/** The readout's time text size in design px at the 16px root. */
export const dayClockTimePx = (size: DayClockSpatialSize, rem = REM): number => DAY_CLOCK_TIME_REM[size] * rem;

/** The dial's width in design px. */
export const dayClockWidth = (size: DayClockSpatialSize): number => DAY_CLOCK_WIDTH[size];

/** The sky's height in design px: the width by its 3 of 5 aspect. */
export const dayClockSkyHeight = (size: DayClockSpatialSize): number => (DAY_CLOCK_WIDTH[size] * DAY_CLOCK_SKY.aspectH) / DAY_CLOCK_SKY.aspectW;

/** The chip's icon side in design px. */
export const dayClockChipIcon = (size: DayClockSpatialSize): number => (size === "sm" ? DAY_CLOCK_CHIP.iconSm : size === "lg" ? DAY_CLOCK_CHIP.iconLg : DAY_CLOCK_CHIP.icon);
`;export{e as default};