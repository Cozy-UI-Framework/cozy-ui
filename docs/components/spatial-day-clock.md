# Spatial Day Clock

3D day clock, the in-game time HUD of the kit: a sky dial, 5 by 3, with the sun and the moon crossing it as the game's minutes pass, the sky coloured by the hour and the weather, the time in large figures, the day and the year, and tags for the season and the weather. The chip variant is one row for a corner of the screen. The game owns the time: pass `minutes` and the clock draws it; nothing here advances it.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/spatial-day-clock/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/spatial-day-clock`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialDayClock } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0, 0.5, 2.2], fov: 38 }}>
    <SpatialDayClock minutes={minutes} day={12} weekday="Mon" season="spring" weather="sunny" />
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| minutes | `number` | `required` | Game time of day in minutes, 0 to 1439 (450 is 7:30). Values outside wrap around. |
| day | `number` | `required` | Day number in the season, e.g. 12. |
| weekday | `string` | – | Day name, e.g. "Mon". Plain text, translate it yourself. |
| season | `"spring" \| "summer" \| "autumn" \| "winter"` | `required` | The season: its name and its glyph. |
| weather | `"sunny" \| "cloudy" \| "rain" \| "storm" \| "snow"` | `"sunny"` | The weather: the sky's tint, its glyph, the clouds of the sky. |
| year | `number` | – | Shown as "Year 2" when set. |
| variant | `"dial" \| "chip"` | `"dial"` | A sky dial, or one row. |
| use24h | `boolean` | `false` | 24 hour time (07:30) instead of 7:30 AM. |
| size | `"sm" \| "md" \| "lg"` | `"md"` | Dial width 180, 240 or 320 px; the time text 1.5, 1.9 or 2.4rem. |
| labels | `Partial<DayClockLabels>` | `the 2D strings` | Overrides any built-in string: clock, day, year, am, pm, the season and weather names. |
| id / material | `string / "plastic" \| "glass"` | `auto / inherits` | Stable id for SpatialA11yMirror; plastic or Liquid Glass. |
| position / rotation / scale / box / lift | `` | – | Placement, as every Spatial piece: in metres, or centred on a box of a board in design px. |

The sky is the 2D component's own `<svg viewBox="0 0 200 120">`, drawn through SpatialIcon with its height (the 5 by 3 box of the rule): the sun and moon, the clouds, the hills and the dimming are the 2D drawing, as it is for the icon of any other svg.

Not carried: the animations of the sky (the stars' twinkle, the clouds' drift, the rain, the snow and the storm's lightning). The sky is a still picture, redrawn when `minutes` or the weather changes. Under `prefers-reduced-motion` the 2D sky does not move either.

The readout is the rule's: the time at 1.9rem (1.5 and 2.4 on sm and lg) at weight 800, the line at --gz-font-size-sm, and the tags as pills 30px high with a 22px glyph. The year is on the same line as the day, not in its muted colour.

On the SpatialA11yMirror the clock is one `group` named "Game clock: Mon, Day 12, Spring, 7:30 AM, Sunny" (the 2D group's name). It is not a control and takes no keyboard focus.

### Example

```tsx
import * as React from "react";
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
  const clock = `${hh}:${String(minutes % 60).padStart(2, "0")}`;
  return (
    <SpatialDemoFrame status={status} camera={STAGE.camera} target={STAGE.target} orbit={{ minDistance: 0.6, maxDistance: 4.8 }}>
      <GoozzConsole />
      <SpatialDayClock id="demo-day-clock" size="sm" minutes={minutes} day={12} weekday="Mon" season={SEASONS[season]} weather={WEATHERS[weather]} year={2} position={CLOCK_AT} />
      <SpatialDayClock id="demo-day-chip" variant="chip" size="sm" minutes={minutes} day={12} weekday="Mon" season={SEASONS[season]} weather={WEATHERS[weather]} position={CHIP_AT} />
      <SpatialButton id="demo-day-later" label="Two hours on" variant="success" size="sm" width={0.42} position={[COLUMN_X, ROW_Y(0), 0.02]} onPress={() => (setMinutes((t) => (t + 120) % 1440), setStatus(`Time moved on to ${clock}`))} />
      <SpatialButton id="demo-day-weather" label="Next weather" variant="outline" size="sm" width={0.42} position={[COLUMN_X, ROW_Y(1), 0.02]} onPress={() => (setWeather((w) => (w + 1) % WEATHERS.length), setStatus(`Weather: ${WEATHERS[(weather + 1) % WEATHERS.length]}`))} />
      <SpatialButton id="demo-day-season" label="Next season" variant="outline" size="sm" width={0.42} position={[COLUMN_X, ROW_Y(2), 0.02]} onPress={() => (setSeason((s) => (s + 1) % SEASONS.length), setStatus(`Season: ${SEASONS[(season + 1) % SEASONS.length]}`))} />
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-day-clock.tsx)

```tsx
// The kit's day clock with real depth (.gz-clock in components.css, glass.css, drawn in 2D by src/components/ui/day-clock.tsx):
// a sky dial, 5 by 3, with the sun and the moon crossing it, drawn by the 2D component's own svg through SpatialIcon with
// its height; under it the time in big figures, the day, and the season and weather tags (the 2D season and weather
// glyphs). The chip variant is one row: the season glyph, the day and the time, and the weather glyph. It is a statement,
// not a control: on the mirror it is one group named for the whole clock, as the 2D group is. The sky is still: it is
// redrawn when `minutes` changes; its twinkle, drift, rain, snow and lightning are not carried.
import * as React from "react";
import { DayClock, SeasonIcon, WeatherIcon } from "@/components/ui/day-clock";
import {
  DAY_CLOCK_CHIP, DAY_CLOCK_GAP, DAY_CLOCK_LABELS, DAY_CLOCK_TAG, DAY_CLOCK_WEIGHT, REM, daySpoken, skyColors, dayClockChipIcon, dayClockSkyHeight, dayClockTimePx, dayClockWidth, fill, formatTime, isNight, wrapMinutes,
  type DayClockSpatialLabels, type DayClockSpatialSeason, type DayClockSpatialSize, type DayClockSpatialWeather,
} from "../day-clock-state";
import { SpatialGroupContext, useSpatialGroup, useSpatialNote } from "../input";
import { SpatialIcon } from "../icon";
import type { GoozzSpatialMaterial } from "../material";
import { SpatialSurface, useSpatialFrame, useSpatialPlacement, type SpatialBox } from "../surface";
import { SpatialText, useSpatialMeasure } from "../text";
import { useGoozzSpatialTheme } from "../theme";

export type SpatialDayClockProps = {
  /** Stable id for SpatialA11yMirror: automatic when omitted. */
  id?: string;
  /** Game time of day in minutes, 0 to 1439 (0 = midnight, 450 = 7:30). Values outside wrap around. */
  minutes: number;
  /** Day number in the season, e.g. 12. */
  day: number;
  /** Day name, e.g. "Mon". Plain text, translate it yourself. */
  weekday?: string;
  season: DayClockSpatialSeason;
  weather?: DayClockSpatialWeather;
  /** Shown as "Year 2" when set. */
  year?: number;
  /** "dial": a sky with the sun or moon crossing it. "chip": one small line. Default "dial". */
  variant?: "dial" | "chip";
  /** 24 hour clock (07:30) instead of 7:30 AM. Default false. */
  use24h?: boolean;
  /** dial width: sm 180px, md 240px, lg 320px. Chip text size. Default "md". */
  size?: DayClockSpatialSize;
  /** Override built-in text for translation. */
  labels?: Partial<DayClockSpatialLabels>;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /**
   * Where the clock stands in the frame around it (useSpatialFrame: a board, a window that scrolls), in design px: the
   * clock keeps its own size and is centred on the box. `position` is then not read.
   */
  box?: SpatialBox;
  /** How far the clock stands off the face it is on, in design px, when `box` places it. */
  lift?: number;
};

/** The one text line of the readout: the weekday, the day and the year, as the 2D line reads them. */
function readoutLine(weekday: string | undefined, dayText: string, yearText: string | null): string {
  const head = weekday ? `${weekday} · ${dayText}` : dayText;
  return yearText ? `${head}  ${yearText}` : head;
}

/** The sky as a picture on the mirror, inside the clock's group: its name reads the time and the weather it shows. */
function ClockSky({ id, label }: { id: string; label: string }) {
  useSpatialNote(id, "img", label);
  return null;
}

/** A tag: the kit's pill with a glyph on its left and its label, as .gz-clock__tag is. Placed in the readout's face. */
function DayTag({ glyph, label, box }: { glyph: React.ReactNode; label: string; box: SpatialBox }) {
  const frame = useSpatialFrame();
  if (!frame) return null;
  const textLeft = DAY_CLOCK_TAG.padLeft + DAY_CLOCK_TAG.icon + DAY_CLOCK_TAG.gap;
  return (
    <group position={frame.place(box)}>
      <SpatialSurface size={[box.width * frame.px, box.height * frame.px]} finish="tag" relief="raised" radius={box.height / 2} border={0} band={0}>
        <SpatialIcon icon={glyph} size={DAY_CLOCK_TAG.icon} at={{ x: DAY_CLOCK_TAG.padLeft + DAY_CLOCK_TAG.icon / 2, y: box.height / 2 }} />
        <SpatialText variant="small" box={{ x: textLeft, y: 0, width: box.width - textLeft - DAY_CLOCK_TAG.padRight, height: box.height }}>{label}</SpatialText>
      </SpatialSurface>
    </group>
  );
}

/**
 * 3D day clock, the HUD of the game's time: the sky dial (the 2D component's own sky, drawn through SpatialIcon),
 * the time, the day and the season and weather tags; or the chip, one row.
 */
function SpatialDayClock({
  id,
  minutes,
  day,
  weekday,
  season,
  weather = "sunny",
  year,
  variant = "dial",
  use24h = false,
  size = "md",
  labels: labelsProp,
  material,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  box,
  lift = 0,
}: SpatialDayClockProps) {
  const { px } = useGoozzSpatialTheme(material);
  const measure = useSpatialMeasure();
  const L = React.useMemo<DayClockSpatialLabels>(() => ({ ...DAY_CLOCK_LABELS, ...labelsProp }), [labelsProp]);
  const generated = React.useId();
  const clockId = id ?? `spatial-day-clock-${generated}`;
  const m = wrapMinutes(minutes);
  const night = isNight(m);
  const time = formatTime(m, use24h, L);
  const dayText = fill(L.day, { day });
  const yearText = year != null ? fill(L.year, { year }) : null;
  const spoken = daySpoken({ weekday, day, season, year, minutes: m, weather, use24h }, L);
  const group = useSpatialGroup(clockId, `${L.clock}: ${spoken}`, "group");
  const placed = useSpatialPlacement(box, lift, position, px(1));
  const seasonName = L[season];
  const weatherName = L[weather];
  const sky = React.useMemo(
    () => <DayClock minutes={m} day={day} weekday={weekday} season={season} weather={weather} year={year} use24h={use24h} size={size} labels={L} />,
    [m, day, weekday, season, weather, year, use24h, size, L],
  );
  // The sky's colour is a rule of the 2D component's div (its background), not of its svg: the same gradient is drawn
  // here, under the svg, from the state's skyColors.
  const [skyTop, skyBottom] = skyColors(m, weather);
  const backdrop = React.useMemo(
    () => (
      <svg viewBox="0 0 200 120" preserveAspectRatio="none">
        <defs>
          <linearGradient id="gz-day-clock-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={skyTop} />
            <stop offset="1" stopColor={skyBottom} />
          </linearGradient>
        </defs>
        <rect width="200" height="120" fill="url(#gz-day-clock-sky)" />
      </svg>
    ),
    [skyTop, skyBottom],
  );

  if (variant === "chip") {
    const icon = dayClockChipIcon(size);
    const dayLine = weekday ? `${weekday} ${dayText}` : dayText;
    const timeSize = (size === "lg" ? DAY_CLOCK_CHIP.timeRemLg : DAY_CLOCK_CHIP.timeRem) * REM;
    const daySize = DAY_CLOCK_CHIP.dayRem * REM;
    const dayWidth = Math.max(measure(dayLine, { size: daySize, weight: DAY_CLOCK_WEIGHT, lineHeight: 1.1 }).width, measure(time, { size: timeSize, weight: DAY_CLOCK_WEIGHT, lineHeight: 1.1 }).width);
    const width = DAY_CLOCK_CHIP.padLeft + icon + DAY_CLOCK_CHIP.gap + dayWidth + DAY_CLOCK_CHIP.gap + icon + DAY_CLOCK_CHIP.padRight;
    const height = DAY_CLOCK_CHIP.minHeight;
    const textLeft = DAY_CLOCK_CHIP.padLeft + icon + DAY_CLOCK_CHIP.gap;
    return (
      <group position={placed.at} rotation={rotation} scale={scale}>
        <SpatialGroupContext.Provider value={group}>
          <SpatialSurface size={[width * px(1), height * px(1)]} finish="tag" relief="raised" radius={height / 2} border={0} band={0} name={clockId} userData={{ spatialLabel: `${L.clock}: ${spoken}` }}>
            <ClockSky id={`${clockId}-sky`} label={`${time}, ${weatherName}`} />
            <SpatialIcon icon={<SeasonIcon season={season} />} size={icon} at={{ x: DAY_CLOCK_CHIP.padLeft + icon / 2, y: height / 2 }} />
            <SpatialText variant={{ size: daySize, weight: DAY_CLOCK_WEIGHT, lineHeight: 1.1 }} tone="muted" box={{ x: textLeft, y: 0, width: dayWidth, height: height / 2 }}>{dayLine}</SpatialText>
            <SpatialText variant={{ size: timeSize, weight: DAY_CLOCK_WEIGHT, lineHeight: 1.1 }} box={{ x: textLeft, y: height / 2, width: dayWidth, height: height / 2 }}>{time}</SpatialText>
            <SpatialIcon icon={<WeatherIcon weather={weather} night={night} />} size={icon} at={{ x: width - DAY_CLOCK_CHIP.padRight - icon / 2, y: height / 2 }} />
          </SpatialSurface>
        </SpatialGroupContext.Provider>
      </group>
    );
  }

  // The dial: the sky is the 2D component's own svg, 200 by 120 in the dial's width, drawn through SpatialIcon.
  const W = dayClockWidth(size);
  const skyH = dayClockSkyHeight(size);
  const timeSize = dayClockTimePx(size, REM);
  const lineH = measure(readoutLine(weekday, dayText, yearText), "small").height;
  const tagWidth = (label: string) => DAY_CLOCK_TAG.padLeft + DAY_CLOCK_TAG.icon + DAY_CLOCK_TAG.gap + measure(label, "small").width + DAY_CLOCK_TAG.padRight;
  const seasonTagW = tagWidth(seasonName);
  const weatherTagW = tagWidth(weatherName);
  const tagsW = seasonTagW + DAY_CLOCK_GAP.tags + weatherTagW;
  const yTime = skyH + DAY_CLOCK_GAP.grid;
  const yLine = yTime + timeSize + DAY_CLOCK_GAP.readout;
  const yTags = yLine + lineH + DAY_CLOCK_GAP.readout;
  const H = yTags + DAY_CLOCK_TAG.minHeight;

  return (
    <group position={placed.at} rotation={rotation} scale={scale}>
      <SpatialGroupContext.Provider value={group}>
        <SpatialSurface size={[W * px(1), H * px(1)]} finish="none" relief="flat" border={0} band={0} name={clockId} userData={{ spatialLabel: `${L.clock}: ${spoken}` }}>
          <ClockSky id={`${clockId}-sky`} label={`${time}, ${weatherName}`} />
          <SpatialIcon icon={backdrop} size={W} height={skyH} at={{ x: W / 2, y: skyH / 2 }} />
          <SpatialIcon icon={sky} size={W} height={skyH} at={{ x: W / 2, y: skyH / 2 }} lift={1} />
          <SpatialText variant={{ size: timeSize, weight: DAY_CLOCK_WEIGHT, lineHeight: 1 }} align="center" box={{ x: 0, y: yTime, width: W, height: timeSize }}>{time}</SpatialText>
          <SpatialText variant="small" align="center" box={{ x: 0, y: yLine, width: W, height: lineH }}>{readoutLine(weekday, dayText, yearText)}</SpatialText>
          <DayTag glyph={<SeasonIcon season={season} />} label={seasonName} box={{ x: (W - tagsW) / 2, y: yTags, width: seasonTagW, height: DAY_CLOCK_TAG.minHeight }} />
          <DayTag glyph={<WeatherIcon weather={weather} night={night} />} label={weatherName} box={{ x: (W - tagsW) / 2 + seasonTagW + DAY_CLOCK_GAP.tags, y: yTags, width: weatherTagW, height: DAY_CLOCK_TAG.minHeight }} />
        </SpatialSurface>
      </SpatialGroupContext.Provider>
    </group>
  );
}

export { SpatialDayClock };
```

npm: `import { SpatialDayClock } from "@0xtrou/goozz-ui/spatial"` (after `npm install @0xtrou/goozz-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).
