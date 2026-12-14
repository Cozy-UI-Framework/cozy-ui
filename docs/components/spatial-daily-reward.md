# Spatial Daily Reward

3D daily reward calendar, the .gz-daily of the kit with real depth: a row of days, each a tile showing its reward (a currency as a chip, an item as its icon) and its state: claimed with a check, today raised and ready to claim with a Claim button, missed, or upcoming. The header has the streak; under the calendar, the status or a live countdown to the next reward. The game owns the clock and the claim rules: onClaim is told the day, and you mark it claimed.

Docs: https://www.goozz.io/docs/components/spatial-daily-reward/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/spatial-daily-reward`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
import { SpatialA11yMirror, SpatialDailyReward, SpatialProvider } from "@goozz-ui/ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0, 0.4, 2], fov: 38 }}>
    <SpatialDailyReward
      days={days}
      claimedDays={claimed}
      streak={streak}
      canClaim={canClaim}
      nextClaimAt={nextClaimAt}
      onClaim={(day) => grant(day)}
    />
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| days | `DailyRewardDay<T>[]` | `required` | The calendar, in order: { day, reward, label?, big?, data? }. The reward is a currency or item, an array of them, or a node. |
| claimedDays | `number[]` | `[]` | Day numbers already claimed. |
| currentDay | `number` | `the first unclaimed day` | Today's day. Earlier unclaimed days show as missed. |
| streak | `number` | – | Current login streak, shown in the header. |
| canClaim | `boolean` | `true` | Today's reward can be taken. Claimable only while today is not claimed. |
| nextClaimAt | `number` | – | When the next reward unlocks, epoch ms. A live countdown while canClaim is false. |
| onClaim | `(day) => void` | – | Today's reward was claimed (the Claim button, or the day's tile). Mark the day claimed and grant the reward. |
| onCountdownEnd | `() => void` | – | The countdown reached 0. Update canClaim, currentDay and nextClaimAt. Called once per nextClaimAt. |
| currencies | `Record<string, Currency>` | `{}` | Names and icons of your currencies, for the reward chips. |
| columns | `number` | `4 on narrow boxes, one row on wide ones` | A fixed number of columns. |
| bare | `boolean` | `false` | No heading and no panel, for use inside a dialog. |
| labels | `Partial<DailyRewardLabels>` | `the 2D strings` | Overrides any built-in string, for translation. |
| id | `string` | `auto` | Stable id for SpatialA11yMirror: the calendar is a list named "Reward calendar"; each day a listitem, or a control while it can be claimed. |
| material | `"plastic" \| "glass"` | `inherits data-material` | Tactile plastic, or Liquid Glass. |
| box / lift | `SpatialBox / number` | – | Where the calendar stands in the frame around it, in design px; how far it stands off the face. Default: the whole frame. |
| position / rotation / scale | `[x, y, z] / [x, y, z] / number` | `[0, 0, 0] / [0, 0, 0] / 1` | Where the calendar's centre stands, in metres, how it is turned, and its scale. |

Built from the numbers of the 2D `.gz-daily`: the panel's padding and gap, the grid's gap and the tile's minimum height (108 px, 132 px in a wide calendar, the container query's one row), the day, title, streak, status and pill sizes, all held in `daily-reward-state.ts` and the stylesheet by the test.

The grid places its days as CSS grid auto-placement does: a big day spans two columns, and a span that does not fit the row starts the next one. A wide calendar is one row of every slot; a narrow one is four columns.

The reward of a day is the kit's reward chip (layout "stack"); a node the app gives is drawn as an icon at 36 px, or 52 px on a big day.

Not carried yet: the flame of the streak (the 2D flame is a drawn icon the kit does not yet carry), the dashed border of a missed day, the bounce of today's tile (the kit's animation is not played on the tile), and the day's tint of the glass tile: a day is a flat tone of the kit (reward for today, sunken for claimed and missed, surface for the rest).

Not a `SpatialList`: the calendar is seven to thirty days that never scroll, so it is laid out in one board, with the mirror's list around it.

### Example

```tsx
import * as React from "react";
import { SpatialDailyReward, type SpatialDailyRewardDay } from "@/spatial";
import { GoozzConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { Coin } from "@/docs/art";
import { Gem, Hoe } from "@/docs/art/game";
import { fitStage } from "@/docs/spatial/stage-fit";

/** The calendar as a board, in design px, framed as the rule frames a board. */
const BOARD = { width: 600, height: 380 };
const STAGE = fitStage(BOARD.width, BOARD.height);

const DAY_MS = 86_400_000;

/** The calendar of the 2D demo: seven days, the last one big, a currency or an item each. */
const DAYS: SpatialDailyRewardDay[] = [
  { day: 1, reward: { currency: "coin", amount: 20 } },
  { day: 2, reward: { currency: "coin", amount: 30 } },
  { day: 3, reward: { currency: "coin", amount: 40 } },
  { day: 4, reward: { item: { id: "hoe", name: "Iron hoe", icon: <Hoe /> } } },
  { day: 5, reward: { currency: "gem", amount: 1 } },
  { day: 6, reward: { currency: "coin", amount: 80 } },
  { day: 7, reward: { currency: "gem", amount: 3 } },
];

const CURRENCIES = { coin: { label: "Coins", icon: <Coin /> }, gem: { label: "Gems", icon: <Gem /> } };

export default function SpatialDailyRewardDemo() {
  // Days 1 and 2 are claimed; today is day 3, ready to take.
  const [claimed, setClaimed] = React.useState<number[]>([1, 2]);
  const [canClaim, setCanClaim] = React.useState(true);
  const [nextClaimAt, setNextClaimAt] = React.useState<number | undefined>(undefined);
  const [status, setStatus] = React.useState("Today's reward is ready: claim day 3.");
  const currentDay = DAYS.find((d) => !claimed.includes(d.day))?.day;

  return (
    <SpatialDemoFrame status={status} camera={STAGE.camera} target={STAGE.target} orbit={STAGE.orbit}>
      <GoozzConsole />
      <SpatialDailyReward
        id="demo-daily"
        days={DAYS}
        claimedDays={claimed}
        currentDay={currentDay}
        streak={claimed.length}
        currencies={CURRENCIES}
        canClaim={canClaim}
        nextClaimAt={nextClaimAt}
        onClaim={(day) => {
          setClaimed((list) => [...list, day.day]);
          setCanClaim(false);
          setNextClaimAt(Date.now() + DAY_MS);
          setStatus(`Claimed day ${day.day}. The next reward comes in a day.`);
        }}
        onCountdownEnd={() => {
          setCanClaim(true);
          setNextClaimAt(undefined);
          setStatus("A new reward is ready.");
        }}
        box={{ x: 0, y: 0, width: BOARD.width, height: BOARD.height }}
        position={STAGE.position}
        scale={STAGE.scale}
      />
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-daily-reward.tsx)

```tsx
// The kit's daily reward calendar with real depth (.gz-daily in components.css, its Liquid Glass half in glass.css, drawn in 2D
// by DailyReward in src/components/ui/daily-reward.tsx): N days of rewards as tiles that are claimed, today, missed or upcoming,
// a streak, a countdown to the next reward and the Claim button for today. The game owns the clock and the claim rules: this
// draws the board and reports the tap. The arithmetic and the rule's words are in daily-reward-state.ts.
import * as React from "react";
import type { Currency } from "@/components/ui/economy-core";
import { DailyStreakFlame } from "@/components/ui/daily-reward";
import { SpatialGlyph } from "../glyph";
import { SpatialIcon } from "../icon";
import { SpatialRewardChip, type RewardChipCurrency } from "../reward-chip";
import { isRewardValue, rewardLabel, type Reward } from "../reward-state";
import { useSpatialControl, useSpatialGroup, useSpatialNote, SpatialGroupContext } from "../input";
import { SpatialSurface, SpatialSurfaceFrameContext, useSpatialFrame, type SpatialBox } from "../surface";
import { centredFrame } from "../frame";
import { SpatialText, useSpatialMeasure } from "../text";
import type { SpatialTextStyle } from "../text-style";
import { useGoozzSpatialTheme } from "../theme";
import { useSpatialNow } from "../use-now";
import { SpatialButton } from "./spatial-button";
import type { GoozzSpatialMaterial } from "../material";
import {
  DAILY_RULE,
  DEFAULT_DAILY_LABELS,
  dailyColumns,
  dailyRowTops,
  dailyTileBox,
  dailyTileState,
  fillDailyText,
  isBigDay,
  nextClaimText,
  placeDailyCells,
  type DailyCell,
  type DailyRewardLabels,
  type DailyTileState,
} from "../daily-reward-state";

/** One day of the calendar. `reward` is a Reward (a currency or an item), an array of them, or a node the app gives. */
export type SpatialDailyRewardDay<T = unknown> = {
  /** 1-based day number. */
  day: number;
  reward: Reward | Reward[] | React.ReactNode;
  /** Replaces "Day 3" on the tile. */
  label?: string;
  /** A bigger, spanning tile. Default: the last day is big. */
  big?: boolean;
  /** Your own object; passed back in onClaim. */
  data?: T;
};

export type SpatialDailyRewardProps<T = unknown> = {
  id?: string;
  /** The calendar, in order. */
  days: SpatialDailyRewardDay<T>[];
  /** Day numbers already claimed. */
  claimedDays?: number[];
  /** Today's day number. Default: the first day not claimed. */
  currentDay?: number;
  /** Current login streak, shown in the header. */
  streak?: number;
  /** Today's reward can be taken. Default: true while today is not claimed. */
  canClaim?: boolean;
  /** When the next reward unlocks, epoch ms. A live countdown while `canClaim` is false. */
  nextClaimAt?: number;
  /** The player claimed today's reward. */
  onClaim?: (day: SpatialDailyRewardDay<T>) => void;
  /** The countdown reached 0. Called once per `nextClaimAt`. */
  onCountdownEnd?: () => void;
  /** Currencies for reward chips, keyed by currency id. Defaults to none (the chip shows the id). */
  currencies?: Record<string, Currency>;
  /** Fixed number of columns. Default: 4 on narrow boxes, one row on wide ones. */
  columns?: number;
  /** No heading and no panel, for use inside a dialog. Default false. */
  bare?: boolean;
  /** Override built-in text for translation. */
  labels?: Partial<DailyRewardLabels>;
  material?: GoozzSpatialMaterial;
  /** Where the calendar stands in the frame around it, in design px. Default: the whole frame. */
  box?: SpatialBox;
  /** How far it stands off the face it is on, in design px, when `box` places it. */
  lift?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
};

/** A text style of the rule: a size and weight in px, and a line height. */
const style = (size: number, weight: number, lineHeight: number): SpatialTextStyle => ({ size, weight, lineHeight });

/** The reward chips of a day, as the 2D stack layout shows them (a list of chips, or a node the app gives). */
function rewardsOf(reward: unknown): Reward[] | null {
  if (!isRewardValue(reward)) return null;
  return Array.isArray(reward) ? reward : [reward as Reward];
}

/** The face of one day: its tile by state, its day, its reward and its foot (claimed check, claim pill, missed word). The
 * pointer and the focus are the control's when the day is claimable (DayControl), and none otherwise. */
type DayFaceProps<T> = {
  day: SpatialDailyRewardDay<T>;
  state: DailyTileState;
  big: boolean;
  reward: unknown;
  currencies: Record<string, Currency>;
  rightLabels: DailyRewardLabels;
  box: SpatialBox;
  claimable: boolean;
  hovered: boolean;
  pressed: boolean;
  focused: boolean;
  handlers?: ReturnType<typeof useSpatialControl>["pointerHandlers"];
  material?: GoozzSpatialMaterial;
};

function DayFace<T>({ day, state, big, reward, currencies, rightLabels, box, claimable, hovered, pressed, focused, handlers, material }: DayFaceProps<T>) {
  const frame = useSpatialFrame();
  const { tokens, px } = useGoozzSpatialTheme(material);
  const measure = useSpatialMeasure();
  if (!frame) return null;
  const pad = DAILY_RULE.tilePadY;
  const dayStyle = style(DAILY_RULE.dayPx, DAILY_RULE.dayWeight, DAILY_RULE.dayLineHeight);
  const dayText = day.label ?? fillDailyText(rightLabels.day, { day: day.day });
  const dayH = measure(dayText, dayStyle, box.width).height;
  const footH = DAILY_RULE.done;
  const footY = box.y + box.height - pad - footH / 2;
  const iconSize = big ? DAILY_RULE.iconBig : DAILY_RULE.icon;
  const areaTop = box.y + pad + dayH + DAILY_RULE.tileGap;
  const areaBottom = box.y + box.height - pad - footH - DAILY_RULE.tileGap;
  const centreY = (areaTop + areaBottom) / 2;
  const cx = box.x + box.width / 2;
  const rewards = rewardsOf(reward);
  const surfaceTone = state === "today" ? "reward" : state === "claimed" || state === "missed" ? "sunken" : "surface";
  const lift = pressed ? DAILY_RULE.press : 0;
  const pillStyle = style(DAILY_RULE.pillPx, DAILY_RULE.pillWeight, tokens.font.lineHeight);
  const pillText = measure(rightLabels.claim, pillStyle, box.width);
  const pillW = pillText.width + 2 * DAILY_RULE.pillPadX;
  const pillH = pillText.height + 2 * DAILY_RULE.pillPadY;
  return (
    <>
      <group position={frame.place({ ...box, y: box.y + lift }, 0)}>
        <SpatialSurface
          size={[box.width * px(1), box.height * px(1)]}
          tone={surfaceTone}
          state={pressed ? "pressed" : hovered && claimable ? "hover" : "rest"}
          relief="flat"
          finish="plain"
          depth={0}
          border={tokens.border.thin}
          radius={tokens.radius.lg}
          band={0}
          animate={false}
          material={material}
          handlers={handlers}
          focus={focused}
        />
      </group>
      <SpatialText variant={dayStyle} tone="muted" align="center" box={{ x: cx, y: box.y + pad + dayH / 2 + lift }} lift={1} material={material}>
        {dayText}
      </SpatialText>
      {rewards ? (
        rewards.map((r, i) => (
          <SpatialRewardChip
            key={i}
            reward={r}
            currencies={currencies as Record<string, RewardChipCurrency>}
            layout="stack"
            at={{ x: cx - (rewards.length * 40) / 2 + i * 40, y: centreY + lift }}
            lift={1}
            material={material}
          />
        ))
      ) : (
        <SpatialIcon icon={reward as React.ReactNode} size={iconSize} at={{ x: cx, y: centreY + lift }} lift={1} material={material} />
      )}
      {state === "claimed" && (
        <>
          <SpatialSurface size={[DAILY_RULE.done * px(1), DAILY_RULE.done * px(1)]} tone="success" shape="circle" relief="flat" finish="plain" depth={0} border={tokens.border.thin} band={0} animate={false} material={material} position={frame.place({ x: cx - DAILY_RULE.done / 2, y: footY - DAILY_RULE.done / 2, width: DAILY_RULE.done, height: DAILY_RULE.done }, 1)} />
          <group position={frame.place({ x: cx - DAILY_RULE.doneCheck / 2, y: footY - DAILY_RULE.doneCheck / 2, width: DAILY_RULE.doneCheck, height: DAILY_RULE.doneCheck }, 2)}>
            <SpatialGlyph glyph="check" size={DAILY_RULE.doneCheck} tone="auto" material={material} />
          </group>
        </>
      )}
      {claimable && (
        <>
          <SpatialSurface size={[pillW * px(1), pillH * px(1)]} tone="reward" relief="flat" finish="plain" depth={0} border={tokens.border.thin} radius={tokens.radius.full} band={0} animate={false} material={material} position={frame.place({ x: cx - pillW / 2, y: footY - pillH / 2, width: pillW, height: pillH }, 1)} />
          <SpatialText variant={pillStyle} tone="auto" align="center" box={{ x: cx, y: footY }} lift={2} material={material}>
            {rightLabels.claim}
          </SpatialText>
        </>
      )}
      {state === "missed" && (
        <SpatialText variant={style(DAILY_RULE.missPx, DAILY_RULE.missWeight, tokens.font.lineHeight)} tone="muted" align="center" box={{ x: cx, y: footY }} lift={1} material={material}>
          {rightLabels.missed}
        </SpatialText>
      )}
    </>
  );
}

/** A claimable day: a control on the mirror, named "<day>, Claim day N", pressed to claim it (DAILY_RULE.press travels it). */
function DayControl<T>(props: Omit<DayFaceProps<T>, "hovered" | "pressed" | "focused" | "handlers"> & { id: string; label: string; onClaim: () => void }) {
  const { id, label, onClaim, ...face } = props;
  const control = useSpatialControl({ id, label, onPress: onClaim });
  return <DayFace {...face} hovered={control.state.phase === "hovered"} pressed={control.state.phase === "pressed"} focused={control.state.focused} handlers={control.pointerHandlers} />;
}

/** Any other day: a listitem of the calendar on the mirror, named by its label. */
function DayItem<T>(props: Omit<DayFaceProps<T>, "hovered" | "pressed" | "focused" | "handlers"> & { id: string; label: string }) {
  const { id, label, ...face } = props;
  useSpatialNote(id, "listitem", label);
  return <DayFace {...face} hovered={false} pressed={false} focused={false} />;
}

/** The calendar, its header, its tiles and its bar, on the board the box gives (or the whole frame). */
function SpatialDailyReward<T = unknown>({
  id, days, claimedDays = [], currentDay: currentProp, streak, canClaim: canClaimProp, nextClaimAt, onClaim, onCountdownEnd,
  currencies = {}, columns, bare = false, labels: labelsProp, material, box, lift = 0, position = [0, 0, 0], rotation = [0, 0, 0], scale = 1,
}: SpatialDailyRewardProps<T>) {
  const parent = useSpatialFrame();
  const { tokens, px } = useGoozzSpatialTheme(material);
  const measure = useSpatialMeasure();
  const L: DailyRewardLabels = { ...DEFAULT_DAILY_LABELS, ...labelsProp };
  const groupId = id ?? `spatial-daily-reward-${React.useId()}`;
  const claimed = React.useMemo(() => new Set(claimedDays), [claimedDays]);
  const currentDay = currentProp ?? days.find((d) => !claimed.has(d.day))?.day ?? null;
  const todayOpen = currentDay != null && !claimed.has(currentDay);
  const canClaim = (canClaimProp ?? true) && todayOpen;
  const today = days.find((d) => d.day === currentDay);
  const counting = !canClaim && nextClaimAt != null;
  const now = useSpatialNow(1000, counting);
  const left = counting && nextClaimAt != null ? nextClaimAt - now : 0;
  const onClaimRef = React.useRef(onClaim);
  onClaimRef.current = onClaim;
  const endRef = React.useRef(onCountdownEnd);
  endRef.current = onCountdownEnd;
  const firedFor = React.useRef<number | null>(null);
  React.useEffect(() => {
    if (counting && nextClaimAt != null && nextClaimAt <= now && firedFor.current !== nextClaimAt) {
      firedFor.current = nextClaimAt;
      endRef.current?.();
    }
  }, [counting, nextClaimAt, now]);
  const group = useSpatialGroup(groupId, L.calendar, "list");

  const board: SpatialBox = box ?? { x: 0, y: 0, width: parent?.width ?? 0, height: parent?.height ?? 0 };
  const own = React.useMemo(() => centredFrame(board.width, board.height, px(1)), [board.width, board.height, px]);
  if (board.width <= 0 || board.height <= 0 || days.length === 0) return null;
  const at: [number, number, number] = parent && box ? parent.place(board, lift) : [0, 0, px(lift)];

  const pad = bare ? 0 : DAILY_RULE.padding;
  const innerW = board.width - 2 * pad;
  const wide = innerW >= DAILY_RULE.oneRowWidth;
  const cols = dailyColumns(days.reduce((n, d, i) => n + (isBigDay(i, days.length, d.big) ? 2 : 1), 0), innerW, columns);
  const spans = days.map((d, i) => (isBigDay(i, days.length, d.big) ? Math.min(2, cols) : 1));
  const cells: DailyCell[] = placeDailyCells(spans, cols);
  const tileMin = wide ? DAILY_RULE.tileMinHeightWide : DAILY_RULE.tileMinHeight;
  const rowCount = cells.length ? Math.max(...cells.map((c) => c.row)) + 1 : 0;
  const rowHeights = Array.from({ length: rowCount }, () => tileMin);
  const rowTops = dailyRowTops(rowHeights, DAILY_RULE.gridGap);
  const gridH = rowCount ? rowTops[rowCount - 1] + rowHeights[rowCount - 1] : 0;

  // The header: the title on the left, the streak on the right; then the grid; then the bar.
  const titleStyle = style(DAILY_RULE.titlePx, DAILY_RULE.titleWeight, DAILY_RULE.titleLineHeight);
  const streakStyle = style(DAILY_RULE.streakPx, tokens.font.weightStrong, tokens.font.lineHeight);
  const streakText = streak != null && streak > 0 ? fillDailyText(L.streak, { count: streak }) : null;
  const streakW = streakText ? measure(streakText, streakStyle, innerW).width + DAILY_RULE.streakPadLeft + DAILY_RULE.streakPadRight + DAILY_RULE.streakFlame + DAILY_RULE.streakGap : 0;
  const streakH = streakText ? measure(streakText, streakStyle, innerW).height + 2 * DAILY_RULE.streakPadY : 0;
  const titleH = !bare ? measure(L.title, titleStyle, innerW).height : 0;
  const headH = Math.max(titleH, streakH);
  const gridY = pad + (headH > 0 ? headH + DAILY_RULE.gap : 0);

  const statusStyle = style(DAILY_RULE.statusPx, DAILY_RULE.statusWeight, tokens.font.lineHeight);
  const counterText = counting ? nextClaimText(L, left) : null;
  const statusText = canClaim && today ? L.ready : counterText ?? (!todayOpen ? L.allClaimed : null);
  const barH = canClaim && today ? DAILY_RULE.barButton : statusText ? measure(statusText, statusStyle, innerW).height : 0;
  const barY = gridY + gridH + (barH > 0 ? DAILY_RULE.gap : 0);
  const panelH = barY + barH + pad;

  return (
    <SpatialGroupContext.Provider value={group}>
      <group position={position} rotation={rotation} scale={scale}>
        <group position={at}>
          <SpatialSurfaceFrameContext.Provider value={own}>
            {!bare && (
              <SpatialSurface
                size={[board.width * px(1), panelH * px(1)]}
                tone="surface"
                relief="flat"
                finish="plain"
                depth={0}
                border={tokens.border.thick}
                radius={tokens.radius.xl}
                band={0}
                animate={false}
                material={material}
                position={own.place({ x: 0, y: 0, width: board.width, height: panelH }, 0)}
              />
            )}
            {!bare && (
              <SpatialText variant={titleStyle} box={{ x: pad, y: pad + titleH / 2 }} lift={1} material={material}>
                {L.title}
              </SpatialText>
            )}
            {streakText && (
              <>
                <SpatialSurface size={[streakW * px(1), streakH * px(1)]} tone="reward" relief="flat" finish="plain" depth={0} border={tokens.border.thin} radius={tokens.radius.full} band={0} animate={false} material={material} position={own.place({ x: board.width - pad - streakW, y: pad + (headH - streakH) / 2, width: streakW, height: streakH }, 1)} />
                {/* The streak's flame, the 2D component's own: the Flame icon, an outline line over its fire colours. */}
                <SpatialIcon icon={<DailyStreakFlame />} size={DAILY_RULE.streakFlame} at={{ x: board.width - pad - streakW + DAILY_RULE.streakPadLeft + DAILY_RULE.streakFlame / 2, y: pad + headH / 2 }} lift={2} material={material} />
                <SpatialText variant={streakStyle} box={{ x: board.width - pad - streakW + DAILY_RULE.streakPadLeft + DAILY_RULE.streakFlame + DAILY_RULE.streakGap, y: pad + headH / 2 }} lift={2} material={material}>
                  {streakText}
                </SpatialText>
              </>
            )}
            <SpatialDailyGrid
              groupId={groupId}
              days={days}
              cells={cells}
              rowTops={rowTops}
              rowHeights={rowHeights}
              cols={cols}
              innerW={innerW}
              top={gridY}
              pad={pad}
              claimed={claimed}
              currentDay={currentDay}
              canClaim={canClaim}
              currencies={currencies}
              labels={L}
              material={material}
              onClaim={(d) => onClaimRef.current?.(d)}
            />
            {barH > 0 && (
              <BarLine
                id={groupId}
                y={barY}
                height={barH}
                width={innerW}
                pad={pad}
                claimable={canClaim && !!today}
                claimLabel={today ? fillDailyText(L.claimDay, { day: today.day }) : ""}
                onClaim={() => today && onClaimRef.current?.(today)}
                statusText={statusText ?? ""}
                timer={counting}
                material={material}
              />
            )}
          </SpatialSurfaceFrameContext.Provider>
        </group>
      </group>
    </SpatialGroupContext.Provider>
  );
}

/** The grid of tiles: each day's cell, its box in the grid, and its tile. */
function SpatialDailyGrid<T>({
  groupId, days, cells, rowTops, rowHeights, cols, innerW, top, pad, claimed, currentDay, canClaim, currencies, labels, material, onClaim,
}: {
  groupId: string;
  days: SpatialDailyRewardDay<T>[];
  cells: DailyCell[];
  rowTops: number[];
  rowHeights: number[];
  cols: number;
  innerW: number;
  top: number;
  pad: number;
  claimed: Set<number>;
  currentDay: number | null;
  canClaim: boolean;
  currencies: Record<string, Currency>;
  labels: DailyRewardLabels;
  material?: GoozzSpatialMaterial;
  onClaim: (day: SpatialDailyRewardDay<T>) => void;
}) {
  return (
    <>
      {days.map((d, i) => {
        const cell = cells[i];
        const state = dailyTileState(d.day, claimed, currentDay);
        const big = isBigDay(i, days.length, d.big);
        const claimable = state === "today" && canClaim;
        const name = d.label ?? fillDailyText(labels.day, { day: d.day });
        const stateLabel = state === "claimed" ? labels.claimed : state === "today" ? labels.today : state === "missed" ? labels.missed : labels.upcoming;
        const rewardText = (rewardsOf(d.reward) ?? []).map((r) => rewardLabel(r, currencies as Record<string, { label: string }>)).join(", ");
        const label = [name, rewardText, stateLabel].filter(Boolean).join(", ");
        const box = dailyTileBox(cell, cols, innerW, DAILY_RULE.gridGap, rowTops.map((t) => t + top), rowHeights);
        const shared = { day: d, state, big, reward: d.reward, currencies, rightLabels: labels, box: { ...box, x: box.x + pad }, claimable, material };
        return claimable ? (
          <DayControl key={d.day} {...shared} id={`${groupId}-day-${d.day}`} label={`${label}, ${fillDailyText(labels.claimDay, { day: d.day })}`} onClaim={() => onClaim(d)} />
        ) : (
          <DayItem key={d.day} {...shared} id={`${groupId}-day-${d.day}`} label={label} />
        );
      })}
    </>
  );
}

/** The bar under the grid: the status (or the countdown), and today's Claim button. */
function BarLine({ id, y, height, width, pad, claimable, claimLabel, onClaim, statusText, timer, material }: {
  id: string;
  y: number;
  height: number;
  width: number;
  pad: number;
  claimable: boolean;
  claimLabel: string;
  onClaim: () => void;
  statusText: string;
  timer: boolean;
  material?: GoozzSpatialMaterial;
}) {
  const { tokens } = useGoozzSpatialTheme(material);
  useSpatialNote(`${id}-bar`, timer ? "timer" : "status", statusText);
  const statusStyle = style(DAILY_RULE.statusPx, DAILY_RULE.statusWeight, tokens.font.lineHeight);
  return (
    <>
      <SpatialText variant={statusStyle} tone="auto" box={{ x: pad, y: y + height / 2 }} lift={1} material={material}>
        {statusText}
      </SpatialText>
      {claimable && (
        <SpatialButton id={`${id}-claim`} label={claimLabel} variant="reward" box={{ x: pad + width - 170, y: y, width: 170, height: DAILY_RULE.barButton }} material={material} onPress={onClaim} />
      )}
    </>
  );
}

export { SpatialDailyReward };
```

npm: `import { SpatialDailyReward } from "@goozz-ui/ui/spatial"` (after `npm install @goozz-ui/ui three @react-three/fiber @react-three/xr`, `import "@goozz-ui/ui/fonts.css"` and `import "@goozz-ui/ui/styles.css"`, or `"@goozz-ui/ui/goozz.css"` on Tailwind CSS v4).

Types: `import type { SpatialDailyRewardDay } from "@goozz-ui/ui/spatial"`
