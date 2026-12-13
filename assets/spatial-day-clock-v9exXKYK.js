var e=`// The kit's day clock with real depth (.gz-clock in components.css, glass.css, drawn in 2D by src/components/ui/day-clock.tsx):
// a sky dial, 5 by 3, with the sun and the moon crossing it, drawn by the 2D component's own svg through SpatialIcon with
// its height; under it the time in big figures, the day, and the season and weather tags (the 2D season and weather
// glyphs). The chip variant is one row: the season glyph, the day and the time, and the weather glyph. It is a statement,
// not a control: on the mirror it is one group named for the whole clock, as the 2D group is. The sky is still: it is
// redrawn when \`minutes\` changes; its twinkle, drift, rain, snow and lightning are not carried.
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
   * clock keeps its own size and is centred on the box. \`position\` is then not read.
   */
  box?: SpatialBox;
  /** How far the clock stands off the face it is on, in design px, when \`box\` places it. */
  lift?: number;
};

/** The one text line of the readout: the weekday, the day and the year, as the 2D line reads them. */
function readoutLine(weekday: string | undefined, dayText: string, yearText: string | null): string {
  const head = weekday ? \`\${weekday} · \${dayText}\` : dayText;
  return yearText ? \`\${head}  \${yearText}\` : head;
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
  const clockId = id ?? \`spatial-day-clock-\${generated}\`;
  const m = wrapMinutes(minutes);
  const night = isNight(m);
  const time = formatTime(m, use24h, L);
  const dayText = fill(L.day, { day });
  const yearText = year != null ? fill(L.year, { year }) : null;
  const spoken = daySpoken({ weekday, day, season, year, minutes: m, weather, use24h }, L);
  const group = useSpatialGroup(clockId, \`\${L.clock}: \${spoken}\`, "group");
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
    const dayLine = weekday ? \`\${weekday} \${dayText}\` : dayText;
    const timeSize = (size === "lg" ? DAY_CLOCK_CHIP.timeRemLg : DAY_CLOCK_CHIP.timeRem) * REM;
    const daySize = DAY_CLOCK_CHIP.dayRem * REM;
    const dayWidth = Math.max(measure(dayLine, { size: daySize, weight: DAY_CLOCK_WEIGHT, lineHeight: 1.1 }).width, measure(time, { size: timeSize, weight: DAY_CLOCK_WEIGHT, lineHeight: 1.1 }).width);
    const width = DAY_CLOCK_CHIP.padLeft + icon + DAY_CLOCK_CHIP.gap + dayWidth + DAY_CLOCK_CHIP.gap + icon + DAY_CLOCK_CHIP.padRight;
    const height = DAY_CLOCK_CHIP.minHeight;
    const textLeft = DAY_CLOCK_CHIP.padLeft + icon + DAY_CLOCK_CHIP.gap;
    return (
      <group position={placed.at} rotation={rotation} scale={scale}>
        <SpatialGroupContext.Provider value={group}>
          <SpatialSurface size={[width * px(1), height * px(1)]} finish="tag" relief="raised" radius={height / 2} border={0} band={0} name={clockId} userData={{ spatialLabel: \`\${L.clock}: \${spoken}\` }}>
            <ClockSky id={\`\${clockId}-sky\`} label={\`\${time}, \${weatherName}\`} />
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
        <SpatialSurface size={[W * px(1), H * px(1)]} finish="none" relief="flat" border={0} band={0} name={clockId} userData={{ spatialLabel: \`\${L.clock}: \${spoken}\` }}>
          <ClockSky id={\`\${clockId}-sky\`} label={\`\${time}, \${weatherName}\`} />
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
`;export{e as default};