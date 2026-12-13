# Spatial Calendar

3D calendar, the `.gz-calendar` of the kit with real depth: a board with a head of two nav buttons and the month, over a grid of six weeks. Every day is a control: hovered it wears the satin dome on a 3px drop, chosen it is the dome over `--gz-reward`, today wears a ring and a marked day a dot of `--gz-success`. A range lays its band of `--gz-reward` between its two ends and previews its second end under the pointer. The weeks are a list in a `SpatialScroller`, from the first row whatever the length.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/spatial-calendar/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/spatial-calendar`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialCalendar } from "@0xtrou/goozz-ui/spatial"

<SpatialProvider>
  <Canvas shadows camera={{ position: [0.12, 1.45, 2.75], fov: 38 }}>
    <SpatialCalendar mode="range" marked={[today]} disabled={(day) => day.getDay() === 0} />
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| mode | `"single" \| "range"` | `"single"` | Single picks one day and picking it again clears it. Range sets the start with the first tap and the end with the second (the start again clears the range, and an end before its start turns the two over). |
| selected | `Date \| { from?: Date; to?: Date }` | `controlled` | The selection. Leave it out and the calendar reports through onSelect while the app owns none — as the 2D component is, the selection is always the app's. |
| onSelect | `(selection) => void` | – | Called with the day (single) or the range (range) a tap chooses. |
| month, defaultMonth, onMonthChange | `Date, Date, (month: Date) => void` | `uncontrolled` | The month shown. The nav buttons and a day chosen outside the month move it; it always stands on the 1st. |
| marked | `Date[]` | – | Dates with a 6px dot of --gz-success under the number, on a ring of the face it sits on (--gz-reward where the day is chosen). |
| disabled | `(day: Date) => boolean` | – | Return true to disable a day: its number is the muted ink dimmed to the rule's 55% share, and it can be neither pressed nor chosen. |
| weekStartsOn | `0 \| 1` | `1` | 0 = Sunday, 1 = Monday, as the 2D component is. |
| locale | `string` | `the browser's` | BCP 47 locale for the month and weekday names. |
| aria-label | `string` | `the month title` | The accessible name of the grid. |
| material | `"plastic" \| "glass"` | `inherits data-material` | Tactile plastic: the board on a thick outline with its top light, days that lift on their walls. Liquid Glass: a clear slab of the surface at --gz-glass-board, navs and chosen days as clear drops with the rule's soft shadows cast under them, the band at 22% (glass.css). |
| position, rotation, scale | `[x, y, z], [x, y, z], number` | `[0, 0, 0]` | Where the board stands, turned and sized. It is as big as the rule lays it out: 312 × 399 design px. |

The weeks are a SpatialList of week rows in a SpatialScroller on the board, from the first row, whatever the length. The grid never scrolls — a month is always six weeks and every one of them is shown — so the window is told not to move, as a window that only cuts what it shows is.

To assistive technology the board is a grid (useSpatialGroup) whose days are its buttons, each read with its weekday, date, month and a `, marked` where it is one. Enter or Space chooses; the arrows step the weeks as a list's rows, Home and End the first and the last. The 2D grid moves the focus a day at a time by every arrow, Home and End inside the week, PageUp and PageDown the month (a year with Shift) and keeps the roving tab stop inside the month; the mirror carries only the row stepping, and every day is a tab stop of its own. The whole map of the 2D grid is `calendarFocusStep` in calendar-state.ts, held there against the 2D component, for whoever wires the rest of it.

The 2D gridcell's `aria-selected` has no place on the mirror's buttons yet: a chosen day is said by its label and its group, not by a state attribute. The title's `aria-live="polite"` is not carried either: a month change rewrites the grid's name, and is not announced by itself. The 2D row of weekday headers is a row of `role="columnheader"` cells named by their long weekday; on the mirror the headers are only the board's text, and the grid is read as its day buttons in order.

A day outside the month is the muted ink dimmed to the rule's 70% share, and a disabled one to its 55%; a disabled day is not struck through (`text-decoration: line-through`), and the tabular figures of `font-variant-numeric` are not carried: canvas text draws with the font's own figures.

The `@media (max-width: 380px)` layout of the rule (36px columns, 34px days) has no counterpart: a 3D board has no viewport to ask. The board is always laid out at the rule's own size.

Under Liquid Glass the board is a clear slab of the surface and casts no outer shadow of its own, as the kit's other 3D glass boards do not; the soft shadows under a nav button and under a chosen day are cast (SpatialCast), read whole from glass.css. A day or a nav held down under glass keeps its clear fill, a day squashes by the rule's own 1.04 by 0.94, and neither takes the plastic well shadows the `:active` rules write.

### Example

```tsx
import * as React from "react";
import { SpatialCalendar } from "@/spatial";
import { GoozzConsole, DemoField, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { fitStage } from "@/docs/spatial/stage-fit";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

/** The console's desk top, and the board the calendar stands on: the rule lays the board out at 399px tall
   (--gz-space-4 of padding, the 39px head, --gz-space-3, the 28px header row, 4px and six 44px weeks with 4px
   between), at 0.00375 m to the design px. */
/** The month's board in design px: 312 wide and 399 tall, its nav row, its week and its six weeks of days. */
const BOARD = { width: 312, height: 399 };

/** A day in the local time the calendar works in. */
const day = (offset: number) => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
};

const short = (d: Date | undefined) => (d ? d.toLocaleDateString(undefined, { day: "numeric", month: "short" }) : "—");

export default function SpatialCalendarDemo() {
  const [mode, setMode] = React.useState<"single" | "range">("single");
  const [marked, setMarked] = React.useState(true);
  const [picked, setPicked] = React.useState<Date | undefined>(day(2));
  const [range, setRange] = React.useState<{ from?: Date; to?: Date }>({ from: day(1), to: day(4) });

  const status =
    mode === "single"
      ? `Picked: ${short(picked)}${picked ? "" : " — pick a day"}`
      : range.from && range.to
        ? `From ${short(range.from)} to ${short(range.to)}`
        : range.from
          ? `From ${short(range.from)} — pick the end`
          : "Pick the start";

  // The board fills the stage, standing on the console's wall.
  const stage = fitStage(BOARD.width, BOARD.height);
  const shared = {
    id: "demo-calendar",
    marked: marked ? [day(2), day(9), day(16)] : undefined,
    disabled: (d: Date) => d.getDay() === 0,
    position: stage.position,
    scale: stage.scale,
  };

  return (
    <SpatialDemoFrame
      toggles={[{ id: "marked", label: "Marked days", checked: marked, onChange: setMarked }]}
      controls={
        <DemoField label="Mode">
          <ToggleGroup type="single" value={mode} onValueChange={(next) => next && setMode(next as "single" | "range")} aria-label="Calendar mode">
            <ToggleGroupItem value="single">Single</ToggleGroupItem>
            <ToggleGroupItem value="range">Range</ToggleGroupItem>
          </ToggleGroup>
        </DemoField>
      }
      status={status}
      camera={stage.camera}
      target={stage.target}
      orbit={stage.orbit}
    >
      <GoozzConsole />
      {/* The board of the month, standing on the console: today, a chosen day, marked days, and Sundays out of
         reach. In range mode the first tap sets the start, the second the end, and the band previews as the
         pointer moves over the days. */}
      {mode === "single" ? (
        <SpatialCalendar {...shared} mode="single" selected={picked} onSelect={setPicked} />
      ) : (
        <SpatialCalendar {...shared} mode="range" selected={range} onSelect={setRange} />
      )}
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-calendar.tsx)

```tsx
// The kit's calendar with real depth (.gz-calendar in components.css, drawn in 2D by
// src/components/ui/calendar.tsx): a board of date tiles — two nav buttons and the month over a grid of six
// weeks, every day a control that lifts on its outline while the pointer is on it, sinks and squashes while it
// is held, and stands on its own wall in --gz-reward while it is chosen, carried by the rule's own jelly. A
// range lays its band under the days between its two ends, rounding the cells where an end stands, and previews
// its second end under the pointer. The weeks are a list (PLAYBOOK section 4): a SpatialList of week rows in a
// SpatialScroller on the board. Every number, colour and animation is the rule's own, kept as words in
// calendar-state.ts and read through the theme; the painters of the parts the finishes do not paint are
// calendar-paint.ts. To assistive technology it is a grid on its SpatialA11yMirror: the days are its buttons,
// Enter or Space chooses, and the arrows step the weeks as a list's rows.
import * as React from "react";
import { colorWithAlpha, type GoozzSpatialMaterial, type SpatialFeedback } from "../material";
import { SpatialGroupContext, useSpatialControl, useSpatialGroup } from "../input";
import { cssColorText, cssInsetShadows, cssOuterShadows, cssPx } from "../css";
import { paintBackground } from "../gradient";
import { paintInsetFrame, paintInsetShadows } from "../paint";
import { SpatialCast } from "../cast";
import { paintInRoundedBox, paintDayOutline, paintMarkedDot, paintRangeBand } from "../calendar-paint";
import {
  CALENDAR,
  CALENDAR_ANIMATION,
  CALENDAR_BOARD,
  CALENDAR_COLUMNS,
  CALENDAR_HEAD_GAP,
  CALENDAR_HEAD_ITEM_GAP,
  CALENDAR_PADDING,
  CALENDAR_WEEKS,
  addCalendarMonths,
  calendarDay0,
  calendarDayFlags,
  calendarKey,
  calendarMonthOf,
  chooseCalendarDay,
  monthWeeks,
  sameCalendarDay,
  type CalendarDateRange,
  type CalendarDayFlags,
  type CalendarSelection,
} from "../calendar-state";
import { DISABLED, useSpatialValue } from "../state";
import { SpatialGlyph } from "../glyph";
import { SPATIAL_PLANE_GAP, SpatialSurface, useSpatialPlacement, type SpatialBox } from "../surface";
import { SpatialText } from "../text";
import { useGoozzSpatialTheme } from "../theme";
import { useKitAnimation, useSpatialPose } from "../use-motion";
import { SpatialList } from "../list";
import { SpatialScroller } from "../scroller";
import { SpatialPaint } from "../paint-plane";

export type SpatialCalendarMode = "single" | "range";

type Common = {
  /** Stable id for SpatialA11yMirror; automatic when omitted. */
  id?: string;
  /** Month shown (controlled). */
  month?: Date;
  defaultMonth?: Date;
  onMonthChange?: (month: Date) => void;
  /** Return true to disable a day. */
  disabled?: (day: Date) => boolean;
  /** Dates with a small marker under the number, e.g. harvest days. */
  marked?: Date[];
  /** 0 = Sunday, 1 = Monday. Default 1, as the 2D component is. */
  weekStartsOn?: 0 | 1;
  /** BCP 47 locale for month and weekday names. Default: the browser's. */
  locale?: string;
  /** The accessible name of the grid. Default: the month and year the board shows. */
  "aria-label"?: string;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: GoozzSpatialMaterial;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
};
type SingleProps = Common & { mode?: "single"; selected?: Date; onSelect?: (day: Date | undefined) => void };
type RangeProps = Common & { mode: "range"; selected?: CalendarDateRange; onSelect?: (range: CalendarDateRange) => void };
export type SpatialCalendarProps = SingleProps | RangeProps;

/** text-transform: capitalize, as the 2D rules give the title and the weekday headers. */
function capitalized(text: string): string {
  return text
    .split(/(\s+)/)
    .map((word) => (word.trim() ? word.charAt(0).toUpperCase() + word.slice(1) : word))
    .join("");
}

/** Neither the hover nor the active rule of a nav button or a day writes a filter: no brightness, no saturation. */
const NO_FILTER: SpatialFeedback = { brightness: 1, saturate: 1, scaleX: 1, scaleY: 1, lift: null };

/**
 * One nav button of the head (.gz-calendar__nav): a --gz-size-control-sm square with a 16px chevron, standing
 * 3px on its outline in plastic — 4px and a rise of one while hovered, flush in its well while held. Under
 * Liquid Glass a clear pill of the hover fill on the rule's own soft shadow; neither state writes a filter,
 * so the button neither brightens nor swells.
 */
function CalendarNav({ id, label, back, box, material, onPress }: { id: string; label: string; back?: boolean; box: SpatialBox; material: GoozzSpatialMaterial | undefined; onPress: () => void }) {
  const { tokens, px, colors, read } = useGoozzSpatialTheme(material);
  const size = cssPx(CALENDAR.navSize, read);
  if (size === null) throw new Error(`Goozz Spatial: "${CALENDAR.navSize}" cannot be read as the size of a calendar nav button`);
  const placed = useSpatialPlacement(box, 0, [0, 0, 0], px(1));
  const { state, pointerHandlers } = useSpatialControl({ id, label, onPress });
  const pressed = state.phase === "pressed";
  const hovered = state.phase === "hovered" && !pressed;
  const glass = colors.isGlass;

  // The drops of the rule, read whole: the button stands 3px on its outline, 4px and a rise of one while hovered.
  const restDrop = cssOuterShadows(CALENDAR.navDrop, read)?.[0];
  const hoverDrop = cssOuterShadows(CALENDAR.navHoverDrop, read)?.[0];
  if (!restDrop || !hoverDrop) throw new Error(`Goozz Spatial: "${CALENDAR.navDrop}" cannot be read as the drop of a calendar nav button`);

  return (
    <>
    {glass && (
      // glass.css, .gz-calendar__nav: box-shadow var(--gz-glass-rim), 0 3px 8px -3px rgb(0 0 0 / 0.25) — the rim
      // is the surface's own; the soft drop falls behind the clear capsule, as the chosen day's does.
      <SpatialCast size={[px(size), px(size)]} radius={tokens.radius.full} shadow={CALENDAR.navGlassShadow} position={[placed.at[0], placed.at[1], placed.at[2] - SPATIAL_PLANE_GAP / 2]} />
    )}
    <SpatialSurface
      size={[px(size), px(size)]}
      tone="surface"
      state={pressed ? "pressed" : hovered ? "hover" : "rest"}
      material={material}
      // .gz-calendar__nav: background var(--gz-shadow-plastic), var(--gz-surface) — the satin dome over the
      // face. Held, the dome wears the well shadows and stands flush (.gz-calendar__nav:active, translate 0 3px).
      finish={glass ? "plain" : pressed ? "well" : "plastic"}
      relief={glass ? "raised" : pressed ? "flat" : "raised"}
      depth={glass || pressed ? undefined : hovered ? hoverDrop.y + CALENDAR.navHoverRise : restDrop.y}
      wall={colors.outline}
      band={0}
      border={glass ? 0 : tokens.border.thin}
      radius={glass ? tokens.radius.full : tokens.radius.sm}
      // Under Liquid Glass the button always wears the clear hover fill (glass.css, .gz-calendar__nav).
      veil={glass ? "hover" : undefined}
      feedback={pressed || hovered ? NO_FILTER : undefined}
      focus={state.focused}
      handlers={pointerHandlers}
      position={placed.at}
      name={id}
    >
      <SpatialGlyph glyph="chevron" size={cssPx(CALENDAR.navGlyph, read) ?? 16} rotation={back ? 180 : 0} />
    </SpatialSurface>
    </>
  );
}

/**
 * One day tile (.gz-calendar__day): a 36px square on the rule's 10px radius, its number set at size-sm in
 * tabular figures. At rest it is the board it sits on; hovered it is the satin dome over --gz-surface-top on a
 * 3px drop, risen 2px; held it wears the well and squashes 1.04 by 0.94; chosen it is the dome over
 * --gz-reward on its own wall, lifted 2px, carried by the rule's jelly. Today draws a ring of --gz-surface-top
 * just inside its outline; a marked day a 6px dot of --gz-success under the number. Under Liquid Glass a day is
 * nothing at rest, a clear pill while hovered, and a clear drop of reward while chosen.
 */
function CalendarDay({
  id,
  label,
  text,
  day,
  month,
  today,
  selection,
  preview,
  marked,
  disabled,
  box,
  material,
  onPress,
  onHover,
}: {
  id: string;
  /** The day as assistive technology reads it: its weekday, date and month, marked where it is one. */
  label: string;
  /** The number on the tile. */
  text: string;
  day: Date;
  month: Date;
  today: Date;
  selection: CalendarSelection;
  preview: Date | undefined;
  marked: boolean;
  disabled: boolean;
  box: SpatialBox;
  material: GoozzSpatialMaterial | undefined;
  onPress: () => void;
  onHover: (day: Date | undefined) => void;
}) {
  const { tokens, px, colors, read } = useGoozzSpatialTheme(material);
  const placed = useSpatialPlacement(box, 0, [0, 0, 0], px(1));
  const { state, pointerHandlers } = useSpatialControl({ id, label, disabled, onPress });
  const flags = calendarDayFlags(day, month, selection, preview);
  const isToday = sameCalendarDay(day, today);
  const pressed = state.phase === "pressed" && !disabled;
  const hovered = state.phase === "hovered" && !pressed && !flags.selected;
  const glass = colors.isGlass && !disabled;

  // The chosen day is carried by the rule's own jelly (.gz-calendar__day[data-selected]).
  const jelly = useSpatialPose(useKitAnimation(CALENDAR_ANIMATION.select), flags.selected, flags.selected);

  // The tile, its drop and its states, read once through the theme.
  const size = cssPx(CALENDAR.daySize, read);
  const radius = cssPx(CALENDAR.dayRadius, read);
  const border = tokens.border.thin;
  if (size === null || radius === null) throw new Error(`Goozz Spatial: "${CALENDAR.daySize}" cannot be read as the size of a calendar day`);
  // .gz-calendar__day:hover:not(:disabled): the drop the block stands on, and how far it rises over it.
  const drop = cssOuterShadows(CALENDAR.dayDrop, read)?.[0];
  if (!drop) throw new Error(`Goozz Spatial: "${CALENDAR.dayDrop}" cannot be read as the drop of a calendar day`);
  const lifted = drop.y + CALENDAR.dayHoverRise;
  // .gz-calendar__day:active:not(:disabled): the tile sinks a press and squashes, and no filter.
  const pressFeedback: SpatialFeedback = { brightness: 1, saturate: 1, scaleX: CALENDAR.dayPressScale.x, scaleY: CALENDAR.dayPressScale.y, lift: tokens.depth.press };

  // The face of the tile where a finish paints none of it: the dome over --gz-surface-top (hovered, and kept
  // while held), the rim or the well inside it, and the outline of its border.
  const paintHoverFace = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      const box = { x: border * k, y: border * k, w: size * k - 2 * border * k, h: size * k - 2 * border * k };
      paintInRoundedBox(ctx, box, (radius - border) * k, () => {
        paintBackground(ctx, CALENDAR.dayHoverBackground, read, box);
        const rim = cssInsetShadows(CALENDAR.dayRim, read);
        if (!rim) throw new Error(`Goozz Spatial: "${CALENDAR.dayRim}" cannot be read as the rim of a calendar day`);
        paintInsetShadows(ctx, rim, box, k, (radius - border) * k);
      });
      paintDayOutline(ctx, k, size, radius, border, colors.outline);
    },
    [radius, border, size, read, colors.outline],
  );
  const paintPressedFace = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      const box = { x: border * k, y: border * k, w: size * k - 2 * border * k, h: size * k - 2 * border * k };
      paintInRoundedBox(ctx, box, (radius - border) * k, () => {
        // :active keeps the hovered background and takes the well for its shadows.
        paintBackground(ctx, CALENDAR.dayHoverBackground, read, box);
        const well = cssInsetShadows(CALENDAR.dayWell, read);
        if (!well) throw new Error(`Goozz Spatial: "${CALENDAR.dayWell}" cannot be read as the well of a calendar day`);
        paintInsetShadows(ctx, well, box, k, (radius - border) * k);
      });
      paintDayOutline(ctx, k, size, radius, border, colors.outline);
    },
    [radius, border, size, read, colors.outline],
  );
  const paintTodayFace = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      // .gz-calendar__day[data-today]: its transparent border takes --gz-outline, and a ring of
      // --gz-surface-top runs just inside it (inset 0 0 0 2px).
      paintDayOutline(ctx, k, size, radius, border, colors.outline);
      const ring = cssInsetShadows(CALENDAR.dayTodayRing, read)?.[0];
      if (!ring) throw new Error(`Goozz Spatial: "${CALENDAR.dayTodayRing}" cannot be read as the ring of today`);
      paintInsetFrame(ctx, { x: border * k, y: border * k, w: size * k - 2 * border * k, h: size * k - 2 * border * k }, (radius - border) * k, { x: ring.x, y: ring.y, spread: ring.spread, color: ring.color, alpha: ring.alpha }, k);
    },
    [radius, border, size, read, colors.outline],
  );
  const paintGlassTodayFace = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      // glass.css, .gz-calendar__day[data-today]: a border half washed out, and no ring.
      const colour = cssColorText(CALENDAR.dayGlassTodayBorder, read);
      if (!colour) throw new Error(`Goozz Spatial: "${CALENDAR.dayGlassTodayBorder}" cannot be read as the border of today`);
      paintDayOutline(ctx, k, size, tokens.radius.full, border, colour);
    },
    [size, read],
  );
  // The dot of a marked day, on the ring of the face it sits on — --gz-reward where the day is chosen.
  const paintMark = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      const dot = cssPx(CALENDAR.markDot, read);
      const bottom = cssPx(CALENDAR.markBottom, read);
      const ring = cssPx(CALENDAR.markRing, read);
      const colour = cssColorText(CALENDAR.markColour, read);
      const ringColour = cssColorText(flags.selected ? CALENDAR.markSelectedRingColour : CALENDAR.markRingColour, read);
      if (dot === null || bottom === null || ring === null || !colour || !ringColour) throw new Error(`Goozz Spatial: "${CALENDAR.markDot}" cannot be read as the dot of a marked day`);
      paintMarkedDot(ctx, k, size, dot, bottom, ring, colour, ringColour);
    },
    [flags.selected, size, read],
  );

  // One look for every state the rules write, in the order they cascade: a disabled day keeps rest, chosen over
  // held over hovered over today over rest.
  const look = disabled
    ? { state: "rest" as const, finish: "none" as const, relief: "flat" as const, depth: undefined as number | undefined, paint: undefined }
    : flags.selected
      ? { state: "rest" as const, finish: glass ? ("plain" as const) : ("button" as const), relief: "raised" as const, depth: glass ? undefined : lifted, paint: undefined }
        : pressed
          ? { state: "pressed" as const, finish: glass ? ("plain" as const) : ("none" as const), relief: "raised" as const, depth: undefined, paint: glass ? undefined : paintPressedFace }
        : hovered
          ? { state: "hover" as const, finish: "none" as const, relief: glass ? ("flat" as const) : ("raised" as const), depth: glass ? undefined : lifted, paint: glass ? undefined : paintHoverFace }
          : isToday
            ? { state: "rest" as const, finish: "none" as const, relief: "flat" as const, depth: undefined, paint: glass ? paintGlassTodayFace : paintTodayFace }
            : { state: "rest" as const, finish: "none" as const, relief: "flat" as const, depth: undefined, paint: undefined };
  const paint = React.useMemo(() => {
    if (!look.paint && !marked) return undefined;
    return (ctx: CanvasRenderingContext2D, k: number) => {
      look.paint?.(ctx, k);
      if (marked) paintMark(ctx, k);
    };
  }, [look.paint, marked, paintMark]);

  // Under Liquid Glass the chosen day is a clear drop of reward, on the rule's own soft shadow: read whole, and
  // cast just behind the tile.
  const glassCast = React.useMemo(() => {
    const shadow = cssOuterShadows(CALENDAR.dayGlassSelectedShadow, read)?.[0];
    return shadow ? `${shadow.x}px ${shadow.y}px ${shadow.blur}px ${shadow.spread}px ${colorWithAlpha(shadow.color, shadow.alpha)}` : null;
  }, [read]);

  return (
    <>
      {glass && flags.selected && glassCast && (
        <group position={placed.at}>
          <SpatialCast size={[px(size), px(size)]} radius={tokens.radius.full} shadow={glassCast} position={[0, 0, -SPATIAL_PLANE_GAP / 2]} />
        </group>
      )}
      <SpatialSurface
        size={[px(size), px(size)]}
        tone={flags.selected ? "reward" : "surface"}
        state={look.state}
        material={material}
        finish={look.finish}
        relief={look.relief}
        depth={look.depth}
        wall={flags.selected ? undefined : colors.outline}
        band={flags.selected && !glass ? tokens.border.thin : 0}
        border={glass ? 0 : border}
        radius={glass ? tokens.radius.full : radius}
        veil={glass && !flags.selected && (hovered || pressed) ? "hover" : undefined}
        fillAlpha={glass && flags.selected ? CALENDAR.dayGlassSelectedAlpha : undefined}
        feedback={pressed ? pressFeedback : hovered ? NO_FILTER : undefined}
        pose={jelly}
        paint={paint}
        focus={state.focused}
        // data-outside is the muted ink at the rule's 70% share, data-disabled at its 55%; the tile is its
        // text alone, so the whole of it dims by the share.
        opacity={disabled ? DISABLED.control : flags.outside ? CALENDAR.outsideAlpha : undefined}
        hitPadding={0}
        handlers={{
          ...pointerHandlers,
          onPointerOver: (event) => {
            pointerHandlers.onPointerOver(event);
            if (!disabled) onHover(day);
          },
          onPointerOut: (event) => {
            pointerHandlers.onPointerOut(event);
            onHover(undefined);
          },
        }}
        position={placed.at}
        name={id}
      >
        <SpatialText variant="small" tone={disabled || flags.outside ? "muted" : "auto"} align="center" box={{ x: 0, y: 0, width: size, height: size }}>
          {text}
        </SpatialText>
      </SpatialSurface>
    </>
  );
}

/** The band of one week: the cells a range covers, each rounded where the rule rounds it. */
function WeekBand({ week, month, selection, preview, top, column, cellHeight, radius, glass }: { week: Date[]; month: Date; selection: CalendarSelection; preview: Date | undefined; top: number; column: number; cellHeight: number; radius: number; glass: boolean }) {
  const { px } = useGoozzSpatialTheme();
  const cells = React.useMemo(
    () =>
      week.flatMap((d, c) => {
        const flags: CalendarDayFlags = calendarDayFlags(d, month, selection, preview);
        if (!(flags.inRange || flags.rangeStart || flags.rangeEnd)) return [];
        // data-range-end rounds after data-range-start, as the cascade does, when both land on one cell.
        const corners: [number, number, number, number] = flags.rangeEnd ? [0, 1, 1, 0] : flags.rangeStart ? [1, 0, 0, 1] : [0, 0, 0, 0];
        return [{ x: c * column, corners }];
      }),
    [week, month, selection, preview, column],
  );
  const colour = glass ? CALENDAR.cellGlassInRange : CALENDAR.cellInRange;
  const paint = React.useCallback((ctx: CanvasRenderingContext2D, k: number) => paintRangeBand(ctx, k, column, cellHeight, radius, cells, colour), [column, cellHeight, radius, cells, colour]);
  const placed = useSpatialPlacement({ x: 0, y: top, width: CALENDAR_COLUMNS * column, height: cellHeight }, 0, [0, 0, 0], px(1));
  if (!cells.length) return null;
  return (
    <group position={placed.at}>
      {/* The band lies on the plane the days stand on, a plane's gap above the board face: a day's transparent
         face blends over it and the band shows through, as the 2D cell shows through its transparent button. */}
      <SpatialPaint size={{ width: CALENDAR_COLUMNS * column, height: cellHeight }} paint={paint} z={0} />
    </group>
  );
}

/**
 * 3D calendar, the .gz-calendar of the kit with real depth: a board in the kit's surface gradient with a
 * head of two nav buttons and the month, over a grid of six weeks whose days are controls — chosen in single
 * or range mode, marked, disabled, today, outside the month. Pick a day with the pointer, a touch, a
 * controller ray, or Enter and Space on its SpatialA11yMirror button; the arrows step the weeks.
 */
function SpatialCalendar(props: SpatialCalendarProps) {
  const { id, month, defaultMonth, onMonthChange, disabled: disabledProp, marked, weekStartsOn = 1, locale, material, position = [0, 0, 0], rotation = [0, 0, 0], scale = 1 } = props;
  const groupId = id ?? `spatial-calendar-${React.useId()}`;
  const mode = props.mode ?? "single";
  const { tokens, px, colors, read } = useGoozzSpatialTheme(material);
  const glass = colors.isGlass;
  const today = React.useMemo(() => calendarDay0(new Date()), []);

  // ---- the month shown, and what is chosen

  const selection: CalendarSelection = props.selected;
  const initialSelected = mode === "range" ? (selection && !(selection instanceof Date) ? selection.from : undefined) : selection instanceof Date ? selection : undefined;
  const initial = month ?? defaultMonth ?? initialSelected ?? today;
  const [monthState, setMonthState] = useSpatialValue<Date>(month ? calendarMonthOf(month) : undefined, calendarMonthOf(initial), onMonthChange);
  const shown = month ? calendarMonthOf(month) : monthState;
  const setMonth = (m: Date) => setMonthState(calendarMonthOf(m));

  // The end a running range previews: the day the pointer rests on.
  const [hover, setHover] = React.useState<Date | undefined>(undefined);
  const preview = mode === "range" && selection && !(selection instanceof Date) && selection.from && selection.to === undefined ? hover : undefined;

  const choose = (day: Date) => {
    if (disabledProp?.(day)) return;
    const next = chooseCalendarDay(mode, selection, day, false);
    if (props.mode === "range") props.onSelect?.(next as CalendarDateRange);
    else props.onSelect?.(next as Date | undefined);
    if (day.getMonth() !== shown.getMonth() || day.getFullYear() !== shown.getFullYear()) setMonth(day);
  };

  // ---- the words of the board, read through the theme

  /** A length of the rule, in design px. What cannot be read is an error that names it, never a guess. */
  const length = (text: string) => {
    const value = cssPx(text, read);
    if (value === null) throw new Error(`Goozz Spatial: "${text}" cannot be read as a length of the calendar`);
    return value;
  };
  const padding = length(CALENDAR_PADDING);
  const headGap = length(CALENDAR_HEAD_GAP);
  const headItemGap = length(CALENDAR_HEAD_ITEM_GAP);
  const gridGap = length(CALENDAR.gridGap);
  const column = length(CALENDAR.column);
  const weekdayHeight = length(CALENDAR.weekdayHeight);
  const cellHeight = length(CALENDAR.cellHeight);
  const navSize = length(CALENDAR.navSize);
  // .gz-calendar__nav keeps 3px below it for the drop it stands on; glass.css stands it flush.
  const navMargin = glass ? 0 : length(CALENDAR.navMargin);
  const daySize = length(CALENDAR.daySize);
  const cellRadius = length(CALENDAR.cellRadius);

  const gridWidth = CALENDAR_COLUMNS * column;
  const headHeight = navSize + navMargin;
  const weekdayTop = padding + headHeight + headGap;
  const gridTop = weekdayTop + weekdayHeight + gridGap;
  const gridHeight = CALENDAR_WEEKS * cellHeight + (CALENDAR_WEEKS - 1) * gridGap;
  const boardWidth = gridWidth + 2 * padding;
  const boardHeight = gridTop + gridHeight + padding;

  // ---- the names

  const fmtMonth = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" });
  const fmtDay = new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const fmtWeekday = new Intl.DateTimeFormat(locale, { weekday: "short" });
  const fmtWeekdayLong = new Intl.DateTimeFormat(locale, { weekday: "long" });
  const title = capitalized(fmtMonth.format(shown));
  const markedKeys = React.useMemo(() => new Set((marked ?? []).map((d) => calendarKey(d))), [marked]);

  // The board is the grid's name for a screen reader, as the 2D one labels it with its title or the prop.
  const gridLabel = props["aria-label"] ?? title;
  const grid = useSpatialGroup(groupId, gridLabel, "grid");

  // ---- the face of the board, painted from the rule's own words

  const paintBoardFace = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      const inset = tokens.border.thick * k;
      const box = { x: inset, y: inset, w: boardWidth * k - 2 * inset, h: boardHeight * k - 2 * inset };
      paintInRoundedBox(ctx, box, (tokens.radius.lg - tokens.border.thick) * k, () => {
        paintBackground(ctx, CALENDAR_BOARD.background, read, box);
        const light = cssInsetShadows(CALENDAR_BOARD.topLight, read);
        if (!light) throw new Error(`Goozz Spatial: "${CALENDAR_BOARD.topLight}" cannot be read as the top light of the calendar`);
        paintInsetShadows(ctx, light, box, k, (tokens.radius.lg - tokens.border.thick) * k);
      });
    },
    [boardWidth, boardHeight, read, tokens],
  );

  // ---- the weeks, as a list in a window on the board

  const weeks = React.useMemo(() => monthWeeks(shown, weekStartsOn), [shown, weekStartsOn]);

  return (
    <group position={position} rotation={rotation} scale={scale} name={groupId}>
      <SpatialSurface
        size={[px(boardWidth), px(boardHeight)]}
        tone="surface"
        material={material}
        finish="plain"
        relief="raised"
        depth={tokens.depth.lift}
        band={glass ? 0 : tokens.border.thick}
        border={glass ? 0 : tokens.border.thick}
        radius={tokens.radius.lg}
        animate={false}
        fillAlpha={glass ? tokens.glass.board : undefined}
        paint={glass ? undefined : paintBoardFace}
      >
        {/* The head: the month before and the month after, the title between them. */}
        <CalendarNav id={`${groupId}-previous`} label="Previous month" back box={{ x: 0, y: padding, width: navSize, height: navSize }} material={material} onPress={() => setMonth(addCalendarMonths(shown, -1))} />
        <CalendarNav id={`${groupId}-next`} label="Next month" box={{ x: gridWidth - navSize, y: padding, width: navSize, height: navSize }} material={material} onPress={() => setMonth(addCalendarMonths(shown, 1))} />
        <SpatialText variant="label" align="center" box={{ x: navSize + headItemGap, y: padding, width: gridWidth - 2 * (navSize + headItemGap), height: headHeight }}>
          {title}
        </SpatialText>
        {/* The row of weekday headers, muted at size-sm, over the six weeks. */}
        {weeks[0].map((d, c) => (
          <SpatialText key={fmtWeekdayLong.format(d)} variant="small" tone="muted" align="center" box={{ x: c * column, y: weekdayTop, width: column, height: weekdayHeight }}>
            {capitalized(fmtWeekday.format(d).slice(0, 2))}
          </SpatialText>
        ))}
        {/* The six weeks: a list of week rows in a window on the board, from the first row. The grid never
           scrolls — every row it holds is shown, as the 2D grid is. */}
        <SpatialScroller box={{ x: 0, y: gridTop, width: gridWidth, height: gridHeight }} scrollable={false}>
        {/* The grid stands round its days on the mirror: the month before and the month after are not of it, as the 2D nav is outside the grid. */}
        <SpatialGroupContext.Provider value={grid}>
            <SpatialList items={weeks} itemSize={cellHeight + gridGap} itemAcross={gridWidth} keyOf={(week) => calendarKey(week[0])}>
              {(week, _index, rowBox) => (
                <>
                  {/* The band a range lays under the days of this week, rounded where an end stands. */}
                  <WeekBand week={week} month={shown} selection={selection} preview={preview} top={rowBox.y} column={column} cellHeight={cellHeight} radius={cellRadius} glass={glass} />
                  {week.map((d, c) => (
                    <CalendarDay
                      key={calendarKey(d)}
                      id={`${groupId}-day-${calendarKey(d)}`}
                      label={fmtDay.format(d) + (markedKeys.has(calendarKey(d)) ? ", marked" : "")}
                      text={String(d.getDate())}
                      day={d}
                      month={shown}
                      today={today}
                      selection={selection}
                      preview={preview}
                      marked={markedKeys.has(calendarKey(d))}
                      disabled={disabledProp?.(d) ?? false}
                      material={material}
                      onPress={() => choose(d)}
                      onHover={setHover}
                      box={{ x: c * column + (column - daySize) / 2, y: rowBox.y + (cellHeight - daySize) / 2, width: daySize, height: daySize }}
                    />
                  ))}
                </>
              )}
            </SpatialList>
        </SpatialGroupContext.Provider>
        </SpatialScroller>
      </SpatialSurface>
    </group>
  );
}

export { SpatialCalendar };
```

npm: `import { SpatialCalendar } from "@0xtrou/goozz-ui/spatial"` (after `npm install @0xtrou/goozz-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).

Types: `import type { SpatialCalendarMode } from "@0xtrou/goozz-ui/spatial"`
