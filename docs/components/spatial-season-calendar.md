# Spatial Season Calendar

3D season calendar, the kit's month grid for a season: four weeks of days by default, with today highlighted and the earlier days dimmed, the festivals, birthdays and markets marked on their days, the season's glyph and title above, and the events of the selected day in a list under the grid. Press a day to select it; the list follows.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/spatial-season-calendar/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/spatial-season-calendar`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialSeasonCalendar } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0, 0.5, 2.2], fov: 38 }}>
    <SpatialSeasonCalendar day={12} season="spring" year={2} events={events} onSelectDay={(d, list) => show(d, list)} />
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| day | `number` | `required` | Today, 1 to daysInSeason. Earlier days are dimmed. |
| season | `"spring" \| "summer" \| "autumn" \| "winter"` | – | The season: its glyph and, with the year, the default title. |
| year | `number` | – | Shown in the default title, as "Spring, Year 2". |
| daysInSeason | `number` | `28` | Days in the season: four weeks by default. |
| weekdays | `string[]` | `Mon to Sun` | The seven column headings. |
| startWeekday | `number` | `0` | Which column day 1 falls in, 0 to 6. |
| events | `SpatialCalendarEvent[]` | `[]` | { day, label, icon, kind, data }. The icon is a node or an image URL; kind "festival", "birthday" or "market" picks the colour, any other is other. |
| selectedDay | `number \| null` | – | Controlled selected day. |
| defaultSelectedDay | `number \| null` | `today` | The selected day when uncontrolled. |
| onSelectDay | `(day, events) => void` | – | Called when a day is pressed. |
| title | `ReactNode` | `the season and year` | The heading above the grid. |
| showList | `boolean` | `true` | Show the list of the selected day's events under the grid. |
| labels | `Partial<SeasonCalendarLabels>` | `the 2D strings` | calendar, day, today, empty, events. |
| id / material | `string / "plastic" \| "glass"` | `auto / inherits` | Stable id for SpatialA11yMirror; plastic or Liquid Glass. |
| position / rotation / scale / box / lift | `` | – | Placement, as every Spatial piece: in metres, or centred on a box of a board in design px. |

The board is 440 px wide, the rule's max-width; its padding is 12 and its gaps 10 and 4, as .gz-cal writes them. A day is a square-ish cell of its column (the 1 to 1.05 aspect, at least 48 px).

Not carried: the arrow keys between days (the mirror's Tab and Enter move through them), the dashed look of a past day (it is dimmed, not dashed), and the selection ring (a selected day is drawn in the info tone, a flat face).

On the SpatialA11yMirror the grid is a `grid` named "Season calendar" of day buttons, each named as the 2D cell is ("Day 12, Today, Lantern festival"); the list is a `region` named "Events on day 12" of listitems.

### Example

```tsx
import * as React from "react";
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
        onSelectDay={(d, list) => setStatus(list.length ? `Day ${d}: ${list.map((e) => e.label).join(", ")}` : `Day ${d}: nothing planned`)}
      />
      </MeasuredBoard>
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-season-calendar.tsx)

```tsx
// The kit's season calendar with real depth (.gz-cal in components.css, glass.css, drawn in 2D by SeasonCalendar in
// src/components/ui/day-clock.tsx): a board of a month grid, four weeks of days by default, with today and the days
// past dimmed, the festivals, birthdays and markets marked on their days, the season's glyph and its title above, and
// the events of the selected day in a list under the grid. A day is a control: press it to select it, and the list
// changes. The board is the grid on the mirror: a grid of day buttons, and the list a region of its items.
// Not carried: the arrow keys between days (the mirror's own Tab and Enter move through them), the dashed look of a
// past day (it is dimmed, not dashed), and the selection ring (a selected day is drawn in the info tone).
import * as React from "react";
import { SeasonIcon } from "@/components/ui/day-clock";
import {
  SEASON_CALENDAR_BOARD, SEASON_CALENDAR_DAY, SEASON_CALENDAR_GRID, SEASON_CALENDAR_HEAD, SEASON_CALENDAR_KIND_TONE, SEASON_CALENDAR_LABELS, SEASON_CALENDAR_LIST, SEASON_CALENDAR_MARK,
  SEASON_CALENDAR_NUM, SEASON_CALENDAR_WEEKDAYS, calendarCellSize, calendarDayName, calendarKindOf, calendarListHead, calendarRows, fill, type SeasonCalendarSpatialLabels, type SeasonCalendarSpatialKind,
} from "../season-calendar-state";
import { REM } from "../day-clock-state";
import { SpatialGroupContext, useSpatialControl, useSpatialGroup, useSpatialNote } from "../input";
import { SpatialIcon } from "../icon";
import { SpatialImage } from "../image";
import type { GoozzSpatialMaterial, SpatialTone } from "../material";
import { SpatialList } from "../list";
import { SpatialScroller } from "../scroller";
import { SpatialSurface, useSpatialFrame, useSpatialPlacement, type SpatialBox } from "../surface";
import { SpatialText, useSpatialMeasure } from "../text";
import { useGoozzSpatialTheme } from "../theme";

/** One event of a day: a label, an icon (a node, or an image URL), a kind that picks its colour, and your own data. */
export type SpatialCalendarEvent<T = unknown> = {
  /** Day of the season, 1 to `daysInSeason`. */
  day: number;
  /** Shown in the day's list, e.g. "Lantern festival". */
  label: string;
  /** A React node or an image URL. Without one a coloured dot marks the day. */
  icon?: React.ReactNode | string;
  /** "festival", "birthday", "market" or "other" pick a colour; any other string uses "other". Default "other". */
  kind?: "festival" | "birthday" | "market" | "other" | (string & {});
  /** Your own object; passed back in `onSelectDay` through the event. */
  data?: T;
};

export type SpatialSeasonCalendarProps<T = unknown> = {
  /** Stable id for SpatialA11yMirror: automatic when omitted. */
  id?: string;
  /** Today, 1 to `daysInSeason`. Earlier days are dimmed. */
  day: number;
  season?: "spring" | "summer" | "autumn" | "winter";
  year?: number;
  /** Days in the season. Default 28 (four weeks). */
  daysInSeason?: number;
  /** The 7 column headings. Default Mon to Sun. */
  weekdays?: string[];
  /** Which column day 1 falls in, 0 to 6. Default 0. */
  startWeekday?: number;
  events?: SpatialCalendarEvent<T>[];
  /** Controlled selected day. */
  selectedDay?: number | null;
  /** Initial selected day when uncontrolled. Default: today. */
  defaultSelectedDay?: number | null;
  /** Called when a day is pressed, with the events of that day. */
  onSelectDay?: (day: number, events: SpatialCalendarEvent<T>[]) => void;
  /** Heading above the grid, e.g. "Spring, Year 2". Default: the season name and year when `season` is set. */
  title?: React.ReactNode;
  /** Show the list of the selected day's events under the grid. Default true. */
  showList?: boolean;
  /** Override built-in text for translation. */
  labels?: Partial<SeasonCalendarSpatialLabels>;
  /** Season and year words for the default title. */
  clockLabels?: { spring?: string; summer?: string; autumn?: string; winter?: string; year?: string };
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /** Where the board stands in the frame around it, in design px: its centre. `position` is then not read. */
  box?: SpatialBox;
  /** How far the board stands off the face it is on, in design px, when `box` places it. */
  lift?: number;
};

const SEASON_WORDS = { spring: "Spring", summer: "Summer", autumn: "Autumn", winter: "Winter", year: "Year {year}" };
const KIND_LABEL_TONE: Record<SeasonCalendarSpatialKind, SpatialTone> = SEASON_CALENDAR_KIND_TONE;

/** One event of the list: the row's own face, its kind's bar on the left, its icon or dot, and its label. */
function EventItem<T>({ id, event, box }: { id: string; event: SpatialCalendarEvent<T>; box: SpatialBox }) {
  const frame = useSpatialFrame();
  useSpatialNote(id, "listitem", event.label);
  if (!frame) return null;
  return (
    <group position={frame.place(box)}>
      <SpatialSurface size={[box.width * frame.px, box.height * frame.px]} finish="tag" relief="flat" radius={SEASON_CALENDAR_LIST.itemGapList * 2} border={0} band={0}>
        <EventRow event={event} width={box.width} height={box.height} />
      </SpatialSurface>
    </group>
  );
}

/** The content of a row, in the row's frame: the bar, the icon (or the dot), the label. */
function EventRow<T>({ event, width, height }: { event: SpatialCalendarEvent<T>; width: number; height: number }) {
  const frame = useSpatialFrame();
  if (!frame) return null;
  const kind = calendarKindOf(event.kind);
  const side = SEASON_CALENDAR_LIST.itemIcon;
  const bar = SEASON_CALENDAR_LIST.itemBorderLeft;
  const iconX = bar + SEASON_CALENDAR_LIST.itemPadX;
  const textLeft = iconX + side + SEASON_CALENDAR_LIST.itemGap;
  const icon = event.icon;
  const dot = side / 2;
  return (
    <>
      <group position={frame.place({ x: 0, y: 0, width: bar, height })}>
        <SpatialSurface size={[bar * frame.px, height * frame.px]} finish="plain" relief="flat" radius={0} border={0} band={0} tone={KIND_LABEL_TONE[kind]} />
      </group>
      {icon == null ? (
        <group position={frame.place({ x: iconX + (side - dot) / 2, y: (height - dot) / 2, width: dot, height: dot })}>
          <SpatialSurface size={[dot * frame.px, dot * frame.px]} finish="plain" shape="circle" relief="flat" radius={dot / 2} border={SEASON_CALENDAR_MARK.border} band={0} tone={KIND_LABEL_TONE[kind]} />
        </group>
      ) : typeof icon === "string" ? (
        <group position={frame.place({ x: iconX, y: (height - side) / 2, width: side, height: side })}>
          <SpatialImage src={icon} fit="contain" size={{ width: side, height: side }} />
        </group>
      ) : (
        <SpatialIcon icon={icon} size={side} at={{ x: iconX + side / 2, y: height / 2 }} />
      )}
      <SpatialText variant="small" box={{ x: textLeft, y: 0, width: width - textLeft - SEASON_CALENDAR_LIST.itemPadX, height }}>{event.label}</SpatialText>
    </>
  );
}

/** A piece placed at a box of the frame it is in (the board's, when it is a child of the board). */
function Placed({ box, children }: { box: SpatialBox; children: React.ReactNode }) {
  const frame = useSpatialFrame();
  if (!frame) return null;
  return <group position={frame.place(box)}>{children}</group>;
}

/** The marks of a day, laid in its own frame at the foot of the cell: up to two discs of the kind's colour, then "+n". */
function DayMarks<T>({ marks, width, height }: { marks: SpatialCalendarEvent<T>[]; width: number; height: number }) {
  const frame = useSpatialFrame();
  if (!frame) return null;
  const shown = marks.slice(0, SEASON_CALENDAR_MARK.shown);
  const side = SEASON_CALENDAR_MARK.side;
  const gap = 2;
  const left = width / 2 - (shown.length * side + Math.max(0, shown.length - 1) * gap) / 2;
  const top = height - SEASON_CALENDAR_DAY.padBottom - side;
  const extra = marks.length - shown.length;
  return (
    <>
      {shown.map((e, i) => (
        <group key={i} position={frame.place({ x: left + i * (side + gap), y: top, width: side, height: side })}>
          <SpatialSurface size={[side * frame.px, side * frame.px]} finish="plain" shape="circle" relief="flat" radius={side / 2} border={SEASON_CALENDAR_MARK.border} band={0} tone={KIND_LABEL_TONE[calendarKindOf(e.kind)]} />
        </group>
      ))}
      {extra > 0 && <SpatialText variant="tiny" align="center" box={{ x: left + shown.length * (side + gap), y: top, width: 24, height: side }}>{`+${extra}`}</SpatialText>}
    </>
  );
}

/** One day of the grid: a control, its number, and its marks. Named as the 2D cell is. */
function DayCell<T>({
  id, label, d, box, isToday, isPast, selected, marks, onPress, radius,
}: {
  id: string;
  label: string;
  d: number;
  box: SpatialBox;
  isToday: boolean;
  isPast: boolean;
  selected: boolean;
  marks: SpatialCalendarEvent<T>[];
  onPress: () => void;
  radius: number;
}) {
  const frame = useSpatialFrame();
  const { state, pointerHandlers } = useSpatialControl({ id, label, onPress });
  if (!frame) return null;
  const pressed = state.phase === "pressed";
  const numSize = SEASON_CALENDAR_NUM.fontRem * REM;
  const tone: SpatialTone = selected ? "info" : isToday ? "reward" : "surface";
  // A past day is dimmed (no face); today and the selected day stand up in their tone; the others lie flat on the board.
  const finish = isPast && !selected ? "none" : "tag";
  const relief = isToday || selected ? "raised" : "flat";
  return (
    <group position={frame.place(box)}>
      <SpatialSurface
        size={[box.width * frame.px, box.height * frame.px]}
        finish={finish}
        relief={relief}
        tone={tone}
        radius={radius}
        border={isToday || selected ? 2 : 1}
        band={0}
        state={pressed ? "pressed" : undefined}
        handlers={pointerHandlers}
        focus={state.focused}
        name={id}
        userData={{ spatialLabel: label }}
      >
        <SpatialText variant={{ size: numSize, weight: SEASON_CALENDAR_NUM.weight, lineHeight: SEASON_CALENDAR_NUM.lineHeight }} tone={isPast && !selected ? "muted" : "auto"} align="center" box={{ x: 0, y: SEASON_CALENDAR_DAY.padTop, width: box.width, height: numSize * SEASON_CALENDAR_NUM.lineHeight }}>{String(d)}</SpatialText>
        <DayMarks marks={marks} width={box.width} height={box.height} />
      </SpatialSurface>
    </group>
  );
}

/**
 * 3D season calendar: a month grid of the season with today and the past days, the marks of the festivals,
 * birthdays and markets, and the events of the selected day in a list.
 */
function SpatialSeasonCalendar<T = unknown>({
  id,
  day,
  season,
  year,
  daysInSeason = SEASON_CALENDAR_GRID.days,
  weekdays = SEASON_CALENDAR_WEEKDAYS,
  startWeekday = 0,
  events = [],
  selectedDay: selectedProp,
  defaultSelectedDay,
  onSelectDay,
  title,
  showList = true,
  labels: labelsProp,
  clockLabels,
  material,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  box,
  lift = 0,
}: SpatialSeasonCalendarProps<T>) {
  const { px, tokens } = useGoozzSpatialTheme(material);
  const measure = useSpatialMeasure();
  const L: SeasonCalendarSpatialLabels = { ...SEASON_CALENDAR_LABELS, ...labelsProp };
  const CL = { ...SEASON_WORDS, ...clockLabels };
  const generated = React.useId();
  const calendarId = id ?? `spatial-season-calendar-${generated}`;
  const [inner, setInner] = React.useState<number | null>(defaultSelectedDay !== undefined ? defaultSelectedDay : day);
  const selected = selectedProp !== undefined ? selectedProp : inner;
  const placed = useSpatialPlacement(box, lift, position, px(1));

  const byDay = React.useMemo(() => {
    const map = new Map<number, SpatialCalendarEvent<T>[]>();
    for (const e of events) map.set(e.day, [...(map.get(e.day) ?? []), e]);
    return map;
  }, [events]);
  const rows = calendarRows(daysInSeason, startWeekday);
  const choose = (d: number) => {
    if (selectedProp === undefined) setInner(d);
    onSelectDay?.(d, byDay.get(d) ?? []);
  };

  const heading = title !== undefined ? title : season ? `${CL[season]}${year != null ? `, ${fill(CL.year ?? SEASON_WORDS.year, { year })}` : ""}` : null;
  const headText = typeof heading === "string" ? heading : null;
  const picked = selected != null ? byDay.get(selected) ?? [] : [];
  const grid = useSpatialGroup(`${calendarId}-grid`, L.calendar, "grid");
  const listGroup = useSpatialGroup(`${calendarId}-list`, fill(L.events, { day: selected ?? day }), "region");

  // The layout, in design px, from the rule's own numbers and the measured text.
  const cell = calendarCellSize(SEASON_CALENDAR_BOARD.maxWidth);
  const W = SEASON_CALENDAR_BOARD.maxWidth;
  const pad = SEASON_CALENDAR_BOARD.pad;
  const headH = heading != null ? Math.max(SEASON_CALENDAR_HEAD.season, headText != null ? measure(headText, "title").height : SEASON_CALENDAR_HEAD.season) : 0;
  const weekdaySpec = { size: 0.72 * REM, weight: 800, lineHeight: 1.4 };
  const weekdayH = measure("MON", weekdaySpec).height + 2 * SEASON_CALENDAR_BOARD.weekday.padY;
  const rowsH = rows.length * cell.height + (rows.length - 1) * SEASON_CALENDAR_GRID.gap;
  const itemH = Math.max(22, measure("Ag", "small").height) + 2 * SEASON_CALENDAR_LIST.itemPadY;
  const listHeadH = measure(calendarListHead(selected ?? day, day, L), "small").height;
  const listBodyH = picked.length === 0 ? measure(L.empty, "small").height : picked.length * itemH + (picked.length - 1) * SEASON_CALENDAR_LIST.itemGapList;
  const listInnerH = listHeadH + SEASON_CALENDAR_LIST.gap + listBodyH;
  const listH = showList && selected != null ? 2 * SEASON_CALENDAR_LIST.padY + listInnerH : 0;
  const yHead = pad;
  const yWeekday = yHead + headH + (headH ? SEASON_CALENDAR_BOARD.gap : 0);
  const yRows = yWeekday + weekdayH + SEASON_CALENDAR_GRID.gap;
  const yList = yRows + rowsH + (listH ? SEASON_CALENDAR_BOARD.gap : 0);
  const boardH = listH ? yList + listH + pad : yRows + rowsH + pad;

  return (
    <group position={placed.at} rotation={rotation} scale={scale}>
      <SpatialSurface size={[W * px(1), boardH * px(1)]} finish="card" relief="raised" radius={tokens.radius.lg} border={tokens.border.thick} band={0} name={calendarId} userData={{ spatialLabel: L.calendar }}>
        {heading != null && (
          <>
            {season && <SpatialIcon icon={<SeasonIcon season={season} />} size={SEASON_CALENDAR_HEAD.season} at={{ x: pad + SEASON_CALENDAR_HEAD.season / 2, y: yHead + headH / 2 }} />}
            <SpatialText variant="title" box={{ x: pad + SEASON_CALENDAR_HEAD.season + SEASON_CALENDAR_HEAD.gap, y: yHead, width: W - 2 * pad - SEASON_CALENDAR_HEAD.season - SEASON_CALENDAR_HEAD.gap, height: headH }}>{headText ?? ""}</SpatialText>
          </>
        )}
        <SpatialGroupContext.Provider value={grid}>
          {weekdays.slice(0, 7).map((w, c) => (
            <SpatialText key={c} variant={weekdaySpec} tone="muted" align="center" box={{ x: pad + c * (cell.width + SEASON_CALENDAR_GRID.gap), y: yWeekday, width: cell.width, height: weekdayH }}>{w.toUpperCase()}</SpatialText>
          ))}
          {rows.map((row, r) =>
            row.map((d, c) => {
              if (d == null) return null;
              const list = byDay.get(d) ?? [];
              const name = calendarDayName(d, day, list.map((e) => e.label), L);
              return (
                <DayCell
                  key={`${r}-${c}`}
                  id={`${calendarId}-day-${d}`}
                  label={name}
                  d={d}
                  box={{ x: pad + c * (cell.width + SEASON_CALENDAR_GRID.gap), y: yRows + r * (cell.height + SEASON_CALENDAR_GRID.gap), width: cell.width, height: cell.height }}
                  isToday={d === day}
                  isPast={d < day}
                  selected={selected === d}
                  marks={list}
                  onPress={() => choose(d)}
                  radius={tokens.radius.md}
                />
              );
            }),
          )}
        </SpatialGroupContext.Provider>
        {listH > 0 && (
          <group>
            <Placed box={{ x: pad, y: yList, width: W - 2 * pad, height: listH }}>
              <SpatialSurface size={[(W - 2 * pad) * px(1), listH * px(1)]} finish="well" relief="sunken" radius={tokens.radius.md} border={0} band={0} />
            </Placed>
            <SpatialGroupContext.Provider value={listGroup}>
              <SpatialText variant="small" lift={1} box={{ x: pad + SEASON_CALENDAR_LIST.padX, y: yList + SEASON_CALENDAR_LIST.padY, width: W - 2 * pad - 2 * SEASON_CALENDAR_LIST.padX, height: listHeadH }}>{calendarListHead(selected ?? day, day, L)}</SpatialText>
              <SpatialScroller box={{ x: pad + SEASON_CALENDAR_LIST.padX, y: yList + SEASON_CALENDAR_LIST.padY + listHeadH + SEASON_CALENDAR_LIST.gap, width: W - 2 * pad - 2 * SEASON_CALENDAR_LIST.padX, height: listBodyH }} scrollable={false}>
                {picked.length === 0 ? (
                  <SpatialText variant="small" tone="muted" box={{ x: 0, y: 0, width: W - 2 * pad - 2 * SEASON_CALENDAR_LIST.padX, height: listBodyH }}>{L.empty}</SpatialText>
                ) : (
                  <SpatialList items={picked} itemSize={itemH + SEASON_CALENDAR_LIST.itemGapList} itemAcross={W - 2 * pad - 2 * SEASON_CALENDAR_LIST.padX} keyOf={(e, i) => `${i}-${e.label}`}>
                    {(event, index, rowBox) => <EventItem key={index} id={`${calendarId}-item-${index}`} event={event} box={rowBox} />}
                  </SpatialList>
                )}
              </SpatialScroller>
            </SpatialGroupContext.Provider>
          </group>
        )}
      </SpatialSurface>
    </group>
  );
}

export { SpatialSeasonCalendar };
```

npm: `import { SpatialSeasonCalendar } from "@0xtrou/goozz-ui/spatial"` (after `npm install @0xtrou/goozz-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).

Types: `import type { SpatialCalendarEvent } from "@0xtrou/goozz-ui/spatial"`
