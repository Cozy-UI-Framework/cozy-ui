# Daily Reward

A login calendar of N days (7 by default in the examples). Each tile is claimed, today (claimable, gently bouncing), missed or upcoming, and the last day is a bigger tile. A streak chip and a live countdown to the next reward. Use it as an inline board or inside a Dialog. The game owns the clock and the rules; the component reports the claim.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/daily-reward/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/daily-reward`

### Usage

```tsx
import { DailyReward, type DailyRewardDay } from "@/components/ui/daily-reward"

const days: DailyRewardDay[] = [
  { day: 1, reward: { currency: "coin", amount: 50 } },
  { day: 2, reward: { item: rice } },
  // ...
  { day: 7, label: "Festival chest", reward: [{ currency: "gem", amount: 5 }, { item: teapot }] },
]

<DailyReward
  days={days}
  claimedDays={[1, 2, 3]}
  currentDay={4}
  streak={3}
  canClaim={canClaim}
  nextClaimAt={nextClaimAt}
  onClaim={(d) => game.claimDaily(d.day)}
  onCountdownEnd={() => game.refreshDaily()}
/>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| days | `DailyRewardDay<T>[]` | – | { day, reward, label?, big?, data? }. `reward` is a currency or item reward, an array of them, or any ReactNode. The last day is big unless you set `big: false`. |
| claimedDays | `number[]` | `[]` | Day numbers already claimed. |
| currentDay | `number` | `first unclaimed` | Today's day. Earlier unclaimed days show as missed. |
| streak | `number` | – | Shown as a chip when above 0. |
| canClaim | `boolean` | `today not claimed` | Whether today's tile and button are active. |
| nextClaimAt | `number` | – | Epoch ms of the next unlock. Shown as a live countdown while `canClaim` is false. |
| onClaim | `(day) => void` | – | The player tapped today's tile or the button. Add the day to `claimedDays`, set `canClaim` false and pay out. |
| onCountdownEnd | `() => void` | – | The countdown reached 0, once per `nextClaimAt`. Move `currentDay` on and allow claiming. |
| currencies | `Record<string, Currency>` | `coin, gem` | Names and icons for currency rewards. |
| columns | `number` | `4, one row when wide` | Fix the number of columns. |
| bare | `boolean` | `false` | No panel and no title, for use inside a Dialog. |
| labels | `Partial<DailyRewardLabels>` | `English` | title, day ("Day {day}"), claim, claimDay ("Claim day {day}"), claimed, missed, today, upcoming, streak ("{count} day streak"), next ("Next reward in {time}"), ready, allClaimed, calendar. |

Only today's tile is a button, and only while `canClaim` is true. The state of each tile is also in its accessible name.

The countdown is a `role="timer"` that is not announced every second; "Your reward is ready!" is.

Reduced motion stops the bounce on today's tile.

### Example

```tsx
import * as React from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DailyReward } from "@/components/ui/daily-reward";
import { rewardLabel, isRewardValue } from "@/components/ui/reward-core";
import { WEEK } from "./daily-reward-data";

// The game owns the clock. Here "tomorrow" is 8 seconds away so you can watch the countdown.
export default function DailyRewardDemo() {
  const [claimed, setClaimed] = React.useState([1, 2, 3]);
  const [day, setDay] = React.useState(4);
  const [streak, setStreak] = React.useState(3);
  const [nextAt, setNextAt] = React.useState<number | undefined>();
  const canClaim = nextAt == null;
  const reset = () => { setClaimed([1, 2, 3]); setDay(4); setStreak(3); setNextAt(undefined); };

  return (
    <div className="grid w-full gap-3">
      <DailyReward
        days={WEEK}
        claimedDays={claimed}
        currentDay={day}
        streak={streak}
        canClaim={canClaim}
        nextClaimAt={nextAt}
        onClaim={(d) => {
          setClaimed((c) => [...c, d.day]);
          setStreak((s) => s + 1);
          setNextAt(Date.now() + 8000);
          if (isRewardValue(d.reward)) toast.success(`Day ${d.day} claimed`, { description: (Array.isArray(d.reward) ? d.reward : [d.reward]).map((r) => rewardLabel(r)).join(", ") });
        }}
        onCountdownEnd={() => { setNextAt(undefined); setDay((n) => Math.min(WEEK.length, n + 1)); }}
      />
      <div><Button size="sm" variant="outline" onClick={reset}>Reset</Button></div>
    </div>
  );
}
```

### Source (components/ui/daily-reward.tsx)

```tsx
import * as React from "react";
import { cn } from "@/lib/utils";
import { formatDuration, useNow } from "./game-core";
import { DEFAULT_CURRENCIES, type Currency } from "./economy-core";
import { RewardChip, isRewardValue, rewardLabel, type Reward } from "./reward-core";
import { Button } from "./button";
import { CheckGlyph } from "./glyphs";

/* A login calendar: N days of rewards with claimed, today, missed and
   upcoming states, a streak, and a countdown to the next claim. The game owns
   the clock and the claim rules; this draws the board and reports the tap. */

/** One day of the calendar. */
export type DailyRewardDay<T = unknown> = {
  /** 1-based day number. */
  day: number;
  /** What the day gives: a Reward (currency or item), an array of them, or any node such as an icon. */
  reward: Reward | Reward[] | React.ReactNode;
  /** Replaces "Day 3" on the tile. */
  label?: React.ReactNode;
  /** A bigger, spanning tile, e.g. the final day. Default: the last day is big. */
  big?: boolean;
  /** Your own object; passed back in `onClaim`. */
  data?: T;
};

/** Every built-in string. `{day}`, `{count}` and `{time}` are replaced. */
export type DailyRewardLabels = {
  /** Heading. Default "Daily rewards". */
  title: string;
  /** Tile label. Default "Day {day}". */
  day: string;
  /** Pill on today's tile. Default "Claim". */
  claim: string;
  /** Button. Default "Claim day {day}". */
  claimDay: string;
  claimed: string;
  missed: string;
  today: string;
  upcoming: string;
  /** Streak chip. Default "{count} day streak". */
  streak: string;
  /** Default "Next reward in {time}". */
  next: string;
  /** Default "Your reward is ready!" */
  ready: string;
  /** Default "All rewards claimed". */
  allClaimed: string;
  /** Accessible name of the calendar. Default "Reward calendar". */
  calendar: string;
};

const DEFAULT_LABELS: DailyRewardLabels = {
  title: "Daily rewards", day: "Day {day}", claim: "Claim", claimDay: "Claim day {day}", claimed: "Claimed", missed: "Missed", today: "Today", upcoming: "Upcoming",
  streak: "{count} day streak", next: "Next reward in {time}", ready: "Your reward is ready!", allClaimed: "All rewards claimed", calendar: "Reward calendar",
};
const fill = (text: string, vars: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));

type DailyRewardProps<T = unknown> = Omit<React.ComponentProps<"div">, "children"> & {
  /** The calendar, in order. */
  days: DailyRewardDay<T>[];
  /** Day numbers already claimed. */
  claimedDays?: number[];
  /** Today's day number. Default: the first day that is not claimed. Earlier unclaimed days show as missed. */
  currentDay?: number;
  /** Current login streak, shown in the header. */
  streak?: number;
  /** Today's reward can be taken. Default: true while today is not claimed. */
  canClaim?: boolean;
  /** When the next reward unlocks, epoch ms. Shown as a live countdown while `canClaim` is false. */
  nextClaimAt?: number;
  /** The player claimed today's reward. Add the day to `claimedDays`, set `canClaim` false and grant the reward. */
  onClaim?: (day: DailyRewardDay<T>) => void;
  /** The countdown reached 0. Update `canClaim`, `currentDay` and `nextClaimAt`. Called once per `nextClaimAt`. */
  onCountdownEnd?: () => void;
  /** Currencies for reward icons, keyed by currency id. Defaults to coin and gem. */
  currencies?: Record<string, Currency>;
  /** Fixed number of columns. Default: 4 on narrow boxes, one row on wide ones. */
  columns?: number;
  /** No heading and no panel, for use inside a Dialog. Default false. */
  bare?: boolean;
  /** Override built-in text for translation. */
  labels?: Partial<DailyRewardLabels>;
};

function Flame(props: React.ComponentProps<"svg">) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden {...props}>
      <path d="M12 2.5c1 3.5 5.5 5.5 5.5 11a5.5 5.5 0 0 1-11 0c0-2 1-3.3 2-4.3.2 1.5.8 2.3 1.6 2.6C10 8 10.5 5 12 2.5Z" fill="#F2A33A" stroke="var(--gz-outline)" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M12 12.5c1.6 1.3 2.4 2.4 2.4 3.6a2.4 2.4 0 0 1-4.8 0c0-1 .8-2.2 2.4-3.6Z" fill="#FFE08A" />
    </svg>
  );
}

/** Login calendar with claimed, today, missed and upcoming days, a streak and a countdown to the next reward. */
function DailyReward<T = unknown>({
  days, claimedDays = [], currentDay: currentProp, streak, canClaim: canClaimProp, nextClaimAt, onClaim, onCountdownEnd, currencies = DEFAULT_CURRENCIES,
  columns, bare, labels: labelsProp, className, style, ...props
}: DailyRewardProps<T>) {
  const L = { ...DEFAULT_LABELS, ...labelsProp };
  const claimed = new Set(claimedDays);
  const currentDay = currentProp ?? days.find((d) => !claimed.has(d.day))?.day;
  const todayOpen = currentDay != null && !claimed.has(currentDay);
  const canClaim = (canClaimProp ?? true) && todayOpen;
  const today = days.find((d) => d.day === currentDay);

  const counting = !canClaim && nextClaimAt != null;
  const now = useNow(1000, counting);
  const left = counting ? nextClaimAt - now : 0;
  const endRef = React.useRef(onCountdownEnd);
  endRef.current = onCountdownEnd;
  const firedFor = React.useRef<number | null>(null);
  React.useEffect(() => {
    if (counting && nextClaimAt != null && nextClaimAt <= now && firedFor.current !== nextClaimAt) { firedFor.current = nextClaimAt; endRef.current?.(); }
  }, [counting, nextClaimAt, now]);

  const slots = days.reduce((n, d, i) => n + (d.big ?? i === days.length - 1 ? 2 : 1), 0);

  const rewardNode = (d: DailyRewardDay<T>) => {
    if (isRewardValue(d.reward)) {
      const list = Array.isArray(d.reward) ? d.reward : [d.reward];
      return <span className="gz-daily__rewards">{list.map((r, i) => <RewardChip key={i} reward={r} currencies={currencies} layout="stack" />)}</span>;
    }
    return <span className="gz-daily__icon">{d.reward}</span>;
  };
  const rewardText = (d: DailyRewardDay<T>) => (isRewardValue(d.reward) ? (Array.isArray(d.reward) ? d.reward : [d.reward]).map((r) => rewardLabel(r, currencies)).join(", ") : "");

  return (
    <div
      data-slot="daily-reward"
      data-bare={bare || undefined}
      data-columns={columns != null || undefined}
      className={cn("gz-daily", className)}
      style={{ "--dr-slots": slots, ...(columns != null ? { "--dr-cols": columns } : null), ...style } as React.CSSProperties}
      {...props}
    >
      {(!bare || streak != null) && (
        <div className="gz-daily__head">
          {!bare && <h3 className="gz-daily__title">{L.title}</h3>}
          {streak != null && streak > 0 && (
            <span className="gz-daily__streak"><Flame />{fill(L.streak, { count: streak })}</span>
          )}
        </div>
      )}
      <ol className="gz-daily__grid" aria-label={L.calendar}>
        {days.map((d, i) => {
          const isClaimed = claimed.has(d.day);
          const isToday = d.day === currentDay && !isClaimed;
          const missed = !isClaimed && currentDay != null && d.day < currentDay;
          const state = isClaimed ? "claimed" : isToday ? "today" : missed ? "missed" : "upcoming";
          const big = d.big ?? i === days.length - 1;
          const claimable = isToday && canClaim;
          const name = d.label != null && typeof d.label === "string" ? d.label : fill(L.day, { day: d.day });
          const stateLabel = isClaimed ? L.claimed : isToday ? L.today : missed ? L.missed : L.upcoming;
          const inner = (
            <>
              <span className="gz-daily__day">{d.label ?? fill(L.day, { day: d.day })}</span>
              {rewardNode(d)}
              <span className="gz-daily__foot" aria-hidden>
                {isClaimed ? <span className="gz-daily__done"><CheckGlyph /></span> : claimable ? <span className="gz-daily__pill">{L.claim}</span> : missed ? <span className="gz-daily__miss">{L.missed}</span> : null}
              </span>
            </>
          );
          const label = [name, rewardText(d), stateLabel].filter(Boolean).join(", ");
          return (
            <li key={d.day} className="gz-daily__cell" data-big={big || undefined}>
              {claimable ? (
                <button type="button" className="gz-daily__tile" data-state={state} data-big={big || undefined} aria-label={`${label}, ${fill(L.claimDay, { day: d.day })}`} onClick={() => onClaim?.(d)}>
                  {inner}
                </button>
              ) : (
                <div className="gz-daily__tile" data-state={state} data-big={big || undefined} role="group" aria-label={label}>
                  {inner}
                </div>
              )}
            </li>
          );
        })}
      </ol>
      <div className="gz-daily__bar">
        {canClaim && today ? (
          <>
            <span className="gz-daily__status" aria-live="polite">{L.ready}</span>
            <Button variant="reward" onClick={() => onClaim?.(today)}>{fill(L.claimDay, { day: today.day })}</Button>
          </>
        ) : counting ? (
          <span className="gz-daily__status" role="timer" aria-live="off">{fill(L.next, { time: formatDuration(left, "clock") })}</span>
        ) : !todayOpen ? (
          <span className="gz-daily__status" aria-live="polite">{L.allClaimed}</span>
        ) : null}
      </div>
    </div>
  );
}

export { DailyReward };
export type { DailyRewardProps };
```

npm: `import { DailyReward } from "@0xtrou/goozz-ui"` (after `npm install @0xtrou/goozz-ui`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).

Types: `import type { DailyRewardDay } from "@0xtrou/goozz-ui"`
