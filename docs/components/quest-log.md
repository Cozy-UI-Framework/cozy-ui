# Quest Log

A quest journal. A list with Active and Completed tabs (with counts) next to a details panel: objectives with progress, rewards (currencies and items), time left and who gave the quest. Buttons to claim finished quests, track them for the HUD and abandon active ones (with a confirm). On a phone the details replace the list with a back button. `QuestTracker` is the compact HUD companion that lists the tracked quests and their objectives. The game owns every quest and its status.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/quest-log/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/quest-log`

### Usage

```tsx
import { QuestLog, QuestTracker, type Quest } from "@/components/ui/quest-log"

const quests: Quest[] = [
  {
    id: "paddy", title: "Planting season", status: "active", tracked: true,
    giver: { name: "Auntie Mei", icon: <RabbitFace /> },
    endsAt: Date.now() + 3 * 3_600_000,
    objectives: [{ id: "sow", label: "Sow rice seeds", current: 6, target: 10 }],
    rewards: [{ currency: "coin", amount: 120 }, { item: rice }],
  },
]

<QuestLog
  quests={quests}
  onClaim={(q) => game.claim(q.id)}
  onTrack={(q, tracked) => game.track(q.id, tracked)}
  onAbandon={(q) => game.abandon(q.id)}
/>

// HUD, anywhere on screen
<QuestTracker quests={quests} />
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| quests | `Quest<T>[]` | – | { id, title, description?, giver?: { name, icon? }, category?, objectives: { id, label, current, target }[], rewards?: Reward[], status, endsAt?, tracked?, data? }. status is "active", "complete", "claimed" or "failed". |
| rewards (in a quest) | `({ currency, amount } \| { item, quantity? })[]` | – | Currency ids match the `currencies` map; items are `GameItem`s. |
| currencies | `Record<string, Currency>` | `coin, gem` | Names and icons for reward currencies. |
| selectedId / defaultSelectedId / onSelect | `string \| null / (quest \| null) => void` | – | Selected quest. `onSelect(null)` is the phone back button. With nothing selected, wide boxes show the first quest in the tab. |
| filter / defaultFilter / onFilterChange | `"active" \| "completed"` | `"active"` | The tab. Active holds active and complete quests, Completed holds claimed and failed ones. |
| onClaim | `(quest) => void` | – | Claim button, shown only when status is "complete". Set the status to "claimed" and pay out. |
| onTrack | `(quest, tracked) => void` | – | Pin button for active and complete quests. Update `tracked`. Hidden without it. |
| onAbandon | `(quest) => void` | – | Shown for active quests; asks for confirmation first. Hidden without it. |
| height | `number \| string` | `460` | Height of the scrolling list and details. |
| labels | `Partial<QuestLogLabels>` | `English` | log, active, completed, empty, pick, back, objectives, rewards, from, timeLeft, expired, noLimit, summary, progress, ready, claimed, failed, track, tracking, claim, abandon, abandonTitle, abandonBody, abandonConfirm, abandonCancel, tracker, turnIn. |
| QuestTracker: quests | `Quest<T>[]` | – | Pass all quests; shows the tracked ones that are active or complete. |
| QuestTracker: max / showObjectives / title / onSelect | `number / boolean / ReactNode / (quest) => void` | `3 / true / none / none` | How many quests, whether to list objectives (otherwise one overall bar), a heading, and a click handler for the quest names. |

Time left is a live countdown to `endsAt`. When it passes, the details say "Out of time"; changing the status is up to the game.

Claim, track and abandon only call back. Nothing changes until your state does.

`QuestTracker` renders nothing when no quest is tracked. Give it a `className` to place it, e.g. `absolute right-3 top-3`.

### Example

```tsx
import * as React from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { QuestLog, type Quest } from "@/components/ui/quest-log";
import { rewardLabel } from "@/components/ui/reward-core";
import { makeQuests } from "./quest-log-data";

export default function QuestLogDemo() {
  const [quests, setQuests] = React.useState<Quest[]>(makeQuests);
  const [log, setLog] = React.useState("");
  const patch = (id: string, fn: (q: Quest) => Quest) => setQuests((list) => list.map((q) => (q.id === id ? fn(q) : q)));

  // The game owns the rules: this adds progress and completes the quest when every objective is done.
  const advance = () => setQuests((list) => list.map((q) => {
    if (q.id !== "paddy") return q;
    const objectives = q.objectives.map((o) => ({ ...o, current: Math.min(o.target, o.current + 2) }));
    return { ...q, objectives, status: objectives.every((o) => o.current >= o.target) ? "complete" : q.status };
  }));

  return (
    <div className="grid w-full gap-3">
      <QuestLog
        quests={quests}
        onSelect={(q) => setLog(q ? `Selected ${q.title}` : "Back to the list")}
        onTrack={(q, tracked) => { patch(q.id, (x) => ({ ...x, tracked })); setLog(`${tracked ? "Tracking" : "Stopped tracking"} ${q.title}`); }}
        onClaim={(q) => {
          patch(q.id, (x) => ({ ...x, status: "claimed", tracked: false }));
          toast.success(`${q.title} done`, { description: (q.rewards ?? []).map((r) => rewardLabel(r)).join(", ") });
        }}
        onAbandon={(q) => { setQuests((list) => list.filter((x) => x.id !== q.id)); setLog(`Abandoned ${q.title}`); }}
      />
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant="secondary" onClick={advance}>Work on Planting season</Button>
        <Button size="sm" variant="outline" onClick={() => setQuests(makeQuests())}>Reset</Button>
      </div>
      <p className="text-sm text-[var(--gz-text-muted)]" aria-live="polite">{log || "Select a quest, track it, claim the finished one."}</p>
    </div>
  );
}
```

### Source (components/ui/quest-log.tsx)

```tsx
import * as React from "react";
import { cn } from "@/lib/utils";
import { GameIcon, formatDuration, useNow } from "./game-core";
import { DEFAULT_CURRENCIES, type Currency } from "./economy-core";
import { RewardList, type Reward } from "./reward-core";
import { Button } from "./button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "./dialog";
import { CheckGlyph } from "./glyphs";

/* A quest journal: a list with Active / Completed tabs and a details panel,
   plus a small HUD tracker. The game owns every quest and its status; this
   draws them and reports what the player did (select, track, claim, abandon). */

/** One goal inside a quest. */
export type QuestObjective = {
  id: string;
  /** What to do, e.g. "Water the rice paddy". */
  label: React.ReactNode;
  /** Progress so far. */
  current: number;
  /** Amount needed. */
  target: number;
};

/** "active": in progress. "complete": all done, rewards waiting. "claimed": rewards taken. "failed": cannot be finished. */
export type QuestStatus = "active" | "complete" | "claimed" | "failed";

/** One quest. */
export type Quest<T = unknown> = {
  /** Stable id. */
  id: string;
  title: string;
  description?: React.ReactNode;
  /** Who gave it, e.g. { name: "Granny Lan", icon: <CatFace /> }. */
  giver?: { name: string; icon?: React.ReactNode };
  /** Free text group, e.g. "Farm" or "Festival". */
  category?: string;
  objectives: QuestObjective[];
  /** What the quest pays: currency amounts and/or items. */
  rewards?: Reward[];
  status: QuestStatus;
  /** Deadline in epoch ms (Date.now() scale). Missing means no time limit. */
  endsAt?: number;
  /** Shown in the HUD QuestTracker. */
  tracked?: boolean;
  /** Your own object; passed back in every callback. */
  data?: T;
};

/** Every built-in string. `{time}`, `{done}`, `{total}`, `{current}`, `{target}` and `{quest}` are replaced. */
export type QuestLogLabels = {
  /** Accessible name of the log. Default "Quest log". */
  log: string;
  /** Tab. Default "Active". Holds quests that are active or complete (waiting to be claimed). */
  active: string;
  /** Tab. Default "Completed". Holds claimed and failed quests. */
  completed: string;
  /** Shown in an empty tab. Default "No quests here yet." */
  empty: string;
  /** Details panel with nothing selected. Default "Pick a quest to see the details." */
  pick: string;
  /** Back button on a phone. Default "All quests". */
  back: string;
  objectives: string;
  rewards: string;
  /** Prefix for the giver. Default "From". */
  from: string;
  /** Default "{time} left". */
  timeLeft: string;
  /** Default "Out of time". */
  expired: string;
  /** Default "No time limit". */
  noLimit: string;
  /** Default "{done} of {total} done". */
  summary: string;
  /** Accessible progress text. Default "{current} of {target}". */
  progress: string;
  /** Status tags. */
  ready: string;
  claimed: string;
  failed: string;
  /** Pin button. Default "Track". */
  track: string;
  /** Default "Tracking". */
  tracking: string;
  claim: string;
  abandon: string;
  /** Confirm dialog. */
  abandonTitle: string;
  /** Default "Your progress on {quest} will be lost." */
  abandonBody: string;
  abandonConfirm: string;
  abandonCancel: string;
  /** Accessible name of the HUD tracker. Default "Tracked quests". */
  tracker: string;
  /** Tracker line for a finished quest. Default "Ready to turn in". */
  turnIn: string;
};

const DEFAULT_LABELS: QuestLogLabels = {
  log: "Quest log", active: "Active", completed: "Completed", empty: "No quests here yet.", pick: "Pick a quest to see the details.", back: "All quests",
  objectives: "Objectives", rewards: "Rewards", from: "From", timeLeft: "{time} left", expired: "Out of time", noLimit: "No time limit",
  summary: "{done} of {total} done", progress: "{current} of {target}", ready: "Ready", claimed: "Claimed", failed: "Failed",
  track: "Track", tracking: "Tracking", claim: "Claim rewards", abandon: "Abandon", abandonTitle: "Abandon this quest?",
  abandonBody: "Your progress on {quest} will be lost.", abandonConfirm: "Abandon", abandonCancel: "Keep it", tracker: "Tracked quests", turnIn: "Ready to turn in",
};
const fill = (text: string, vars: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));

const objDone = (o: QuestObjective) => o.current >= o.target;
const objFraction = (o: QuestObjective) => (o.target > 0 ? Math.max(0, Math.min(1, o.current / o.target)) : 1);
const fraction = (q: Quest<any>) => (q.objectives.length ? q.objectives.reduce((s, o) => s + objFraction(o), 0) / q.objectives.length : q.status === "active" ? 0 : 1);
const isOpen = (q: Quest<any>) => q.status === "active" || q.status === "complete";

function Bar({ value, target, label, labels }: { value: number; target: number; label?: string; labels: QuestLogLabels }) {
  const v = Math.max(0, Math.min(target, value));
  return (
    <span
      className="gz-quests__bar"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={target}
      aria-valuenow={v}
      aria-valuetext={fill(labels.progress, { current: v, target })}
    >
      <span className="gz-quests__bar-fill" style={{ width: `${target > 0 ? (v / target) * 100 : 100}%` }} />
    </span>
  );
}

function Pin(props: React.ComponentProps<"svg">) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden {...props}>
      <path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11Z" fill="currentColor" stroke="var(--gz-outline)" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="12" cy="10" r="2.4" fill="var(--gz-surface-top)" />
    </svg>
  );
}

function Giver({ giver, fallback }: { giver?: Quest["giver"]; fallback: string }) {
  return (
    <span className="gz-quests__giver" aria-hidden>
      {giver?.icon != null ? <GameIcon icon={giver.icon} alt="" /> : <span>{(giver?.name ?? fallback).charAt(0).toUpperCase()}</span>}
    </span>
  );
}

type QuestLogProps<T = unknown> = Omit<React.ComponentProps<"div">, "children" | "onSelect"> & {
  /** Every quest, whatever its status. The tabs split them: Active holds active and complete ones, Completed holds claimed and failed ones. */
  quests: Quest<T>[];
  /** Currencies for reward chips, keyed by currency id. Defaults to coin and gem. */
  currencies?: Record<string, Currency>;
  /** Selected quest id. Controlled; pass null for none. */
  selectedId?: string | null;
  /** Initial selection when uncontrolled. On wide boxes the first quest shows when nothing is selected. */
  defaultSelectedId?: string | null;
  /** The player picked a quest (or went back on a phone: null). */
  onSelect?: (quest: Quest<T> | null) => void;
  /** Tab. Controlled. */
  filter?: "active" | "completed";
  /** Initial tab when uncontrolled. Default "active". */
  defaultFilter?: "active" | "completed";
  onFilterChange?: (filter: "active" | "completed") => void;
  /** The player pressed Claim on a quest with status "complete". Set its status to "claimed" and grant the rewards. */
  onClaim?: (quest: Quest<T>) => void;
  /** The player pinned or unpinned a quest for the HUD. Update `tracked`. */
  onTrack?: (quest: Quest<T>, tracked: boolean) => void;
  /** The player confirmed abandoning an active quest. Remove it or mark it failed. Without this the button is hidden. */
  onAbandon?: (quest: Quest<T>) => void;
  /** Height of the lists in px or any CSS length. Default 460. */
  height?: number | string;
  /** Override built-in text for translation. */
  labels?: Partial<QuestLogLabels>;
};

/** Quest journal: Active and Completed tabs, a list, and a details panel with objectives, rewards, time left and giver. */
function QuestLog<T = unknown>({
  quests, currencies = DEFAULT_CURRENCIES, selectedId: selectedProp, defaultSelectedId = null, onSelect, filter: filterProp, defaultFilter = "active", onFilterChange,
  onClaim, onTrack, onAbandon, height = 460, labels: labelsProp, className, style, ...props
}: QuestLogProps<T>) {
  const L = { ...DEFAULT_LABELS, ...labelsProp };
  const [selectedState, setSelectedState] = React.useState<string | null>(defaultSelectedId);
  const selectedId = selectedProp !== undefined ? selectedProp : selectedState;
  const [filterState, setFilterState] = React.useState<"active" | "completed">(defaultFilter);
  const filter = filterProp ?? filterState;
  const [confirm, setConfirm] = React.useState<Quest<T> | null>(null);
  const uid = React.useId();

  const rootRef = React.useRef<HTMLDivElement>(null);
  const [wide, setWide] = React.useState(false);
  React.useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const measure = () => setWide(el.clientWidth >= 640);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const timed = quests.some((q) => q.endsAt != null && q.status === "active");
  const now = useNow(1000, timed);

  const open = quests.filter(isOpen).sort((a, b) => Number(b.status === "complete") - Number(a.status === "complete"));
  const done = quests.filter((q) => !isOpen(q));
  const shown = filter === "active" ? open : done;

  const picked = selectedId != null ? quests.find((q) => q.id === selectedId) : undefined;
  const current = picked ?? (wide && selectedId == null ? shown[0] : undefined);

  const select = (q: Quest<T> | null) => {
    if (selectedProp === undefined) setSelectedState(q?.id ?? null);
    onSelect?.(q);
  };
  const setFilter = (f: "active" | "completed") => {
    if (filterProp === undefined) setFilterState(f);
    onFilterChange?.(f);
  };

  const timeText = (q: Quest<T>) => {
    if (q.endsAt == null) return null;
    const left = q.endsAt - now;
    return left > 0 ? fill(L.timeLeft, { time: formatDuration(left, "short") }) : L.expired;
  };

  const row = (q: Quest<T>) => {
    const f = fraction(q);
    const t = q.status === "active" || q.status === "complete" ? timeText(q) : null;
    const doneCount = q.objectives.filter(objDone).length;
    const status = q.status === "complete" ? L.ready : q.status === "failed" ? L.failed : q.status === "claimed" ? L.claimed : null;
    return (
      <li key={q.id}>
        <button
          type="button"
          className="gz-quests__row"
          data-status={q.status}
          data-selected={current?.id === q.id || undefined}
          aria-current={current?.id === q.id ? "true" : undefined}
          onClick={() => select(q)}
        >
          <Giver giver={q.giver} fallback={q.title} />
          <span className="gz-quests__row-main">
            <span className="gz-quests__row-title">{q.title}</span>
            <span className="gz-quests__row-sub">
              {q.category && <span>{q.category}</span>}
              <span>{fill(L.summary, { done: doneCount, total: q.objectives.length })}</span>
              {t && <span data-late={(q.endsAt ?? 0) <= now || undefined}>{t}</span>}
            </span>
            <span className="gz-quests__row-bar" aria-hidden><span style={{ width: `${f * 100}%` }} /></span>
          </span>
          <span className="gz-quests__row-tags">
            {q.tracked && isOpen(q) && <Pin className="gz-quests__pin" />}
            {status && <span className="gz-quests__tag" data-status={q.status}>{status}</span>}
          </span>
        </button>
      </li>
    );
  };

  const list = (items: Quest<T>[]) =>
    items.length ? <ul className="gz-quests__list">{items.map(row)}</ul> : <p className="gz-quests__empty">{L.empty}</p>;

  const detail = (q: Quest<T>) => {
    const t = q.status === "active" || q.status === "complete" ? timeText(q) : null;
    const rewards = q.rewards ?? [];
    return (
      <div className="gz-quests__detail-body" key={q.id}>
        <button type="button" className="gz-quests__back" onClick={() => select(null)}>
          <svg viewBox="0 0 24 24" aria-hidden><path d="M15 5 8 12l7 7" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>
          {L.back}
        </button>
        <header className="gz-quests__head">
          <Giver giver={q.giver} fallback={q.title} />
          <div className="gz-quests__titles">
            <h3>{q.title}</h3>
            <p>
              {q.category && <span>{q.category}</span>}
              {q.giver && <span>{L.from} {q.giver.name}</span>}
            </p>
          </div>
          {q.status !== "active" && <span className="gz-quests__tag" data-status={q.status}>{q.status === "complete" ? L.ready : q.status === "failed" ? L.failed : L.claimed}</span>}
        </header>
        {q.description != null && <div className="gz-quests__desc">{q.description}</div>}
        <section className="gz-quests__section" aria-labelledby={`${uid}-${q.id}-obj`}>
          <h4 id={`${uid}-${q.id}-obj`}>{L.objectives}</h4>
          <ul className="gz-quests__objectives">
            {q.objectives.map((o) => (
              <li key={o.id} data-done={objDone(o) || undefined}>
                <span className="gz-quests__check" aria-hidden>{objDone(o) && <CheckGlyph />}</span>
                <span className="gz-quests__objective">{o.label}</span>
                <span className="gz-quests__count">{Math.min(o.current, o.target)} / {o.target}</span>
                <Bar value={o.current} target={o.target} label={typeof o.label === "string" ? o.label : o.id} labels={L} />
              </li>
            ))}
          </ul>
        </section>
        {rewards.length > 0 && (
          <section className="gz-quests__section" aria-labelledby={`${uid}-${q.id}-rwd`}>
            <h4 id={`${uid}-${q.id}-rwd`}>{L.rewards}</h4>
            <RewardList rewards={rewards} currencies={currencies} />
          </section>
        )}
        {t && <p className="gz-quests__time" data-late={(q.endsAt ?? 0) <= now || undefined} role="timer" aria-live="off">{t}</p>}
        {q.endsAt == null && isOpen(q) && <p className="gz-quests__time" data-muted>{L.noLimit}</p>}
        <div className="gz-quests__actions">
          {q.status === "complete" && onClaim && <Button variant="reward" onClick={() => onClaim(q)}>{L.claim}</Button>}
          {isOpen(q) && onTrack && (
            <Button variant="secondary" aria-pressed={!!q.tracked} onClick={() => onTrack(q, !q.tracked)}>
              <Pin className="gz-quests__btn-pin" />{q.tracked ? L.tracking : L.track}
            </Button>
          )}
          {q.status === "active" && onAbandon && <Button variant="outline" onClick={() => setConfirm(q)}>{L.abandon}</Button>}
        </div>
      </div>
    );
  };

  return (
    <div
      ref={rootRef}
      data-slot="quest-log"
      role="region"
      aria-label={L.log}
      className={cn("gz-quests", className)}
      style={{ "--q-h": typeof height === "number" ? `${height}px` : height, ...style } as React.CSSProperties}
      {...props}
    >
      <div className="gz-quests__layout" data-detail={current ? "" : undefined}>
      <div className="gz-quests__list-pane">
      <Tabs value={filter} onValueChange={(v) => setFilter(v as "active" | "completed")} className="gz-quests__tabs-root">
        <TabsList className="gz-quests__tabs">
          <TabsTrigger value="active">{L.active}<span className="gz-quests__count-pill">{open.length}</span></TabsTrigger>
          <TabsTrigger value="completed">{L.completed}<span className="gz-quests__count-pill">{done.length}</span></TabsTrigger>
        </TabsList>
        <TabsContent value="active" className="gz-quests__scroll">{list(open)}</TabsContent>
        <TabsContent value="completed" className="gz-quests__scroll">{list(done)}</TabsContent>
      </Tabs>
      </div>
      <section className="gz-quests__detail" data-empty={!current || undefined} aria-live="polite">
        {current ? detail(current) : <p className="gz-quests__placeholder">{L.pick}</p>}
      </section>
      </div>
      <Dialog open={confirm != null} onOpenChange={(o) => !o && setConfirm(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{L.abandonTitle}</DialogTitle>
            <DialogDescription>{confirm ? fill(L.abandonBody, { quest: `“${confirm.title}”` }) : null}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setConfirm(null)}>{L.abandonCancel}</Button>
            <Button variant="destructive" onClick={() => { const q = confirm; setConfirm(null); if (q) onAbandon?.(q); }}>{L.abandonConfirm}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

type QuestTrackerProps<T = unknown> = Omit<React.ComponentProps<"div">, "children" | "onSelect"> & {
  /** Every quest; only tracked ones that are active or complete are shown. */
  quests: Quest<T>[];
  /** Most quests shown. Default 3. */
  max?: number;
  /** Makes each title a button, e.g. to open the QuestLog on that quest. */
  onSelect?: (quest: Quest<T>) => void;
  /** Show the objectives of each quest. Default true. */
  showObjectives?: boolean;
  /** Text above the list. Default none. */
  title?: React.ReactNode;
  labels?: Partial<QuestLogLabels>;
};

/** Compact HUD list of the tracked quests with their objectives and small progress bars, for a corner of the screen. */
function QuestTracker<T = unknown>({ quests, max = 3, onSelect, showObjectives = true, title, labels: labelsProp, className, ...props }: QuestTrackerProps<T>) {
  const L = { ...DEFAULT_LABELS, ...labelsProp };
  const list = quests.filter((q) => q.tracked && isOpen(q)).slice(0, max);
  if (!list.length) return null;
  return (
    <div data-slot="quest-tracker" role="region" aria-label={L.tracker} className={cn("gz-qtrack", className)} {...props}>
      {title != null && <div className="gz-qtrack__title">{title}</div>}
      <ul className="gz-qtrack__list">
        {list.map((q) => (
          <li key={q.id} className="gz-qtrack__quest" data-status={q.status}>
            {onSelect ? (
              <button type="button" className="gz-qtrack__name" onClick={() => onSelect(q)}>{q.title}</button>
            ) : (
              <span className="gz-qtrack__name">{q.title}</span>
            )}
            {q.status === "complete" ? (
              <span className="gz-qtrack__ready">{L.turnIn}</span>
            ) : showObjectives ? (
              <ul className="gz-qtrack__objs">
                {q.objectives.map((o) => (
                  <li key={o.id} data-done={objDone(o) || undefined}>
                    <span className="gz-qtrack__obj-row">
                      <span className="gz-qtrack__obj">{o.label}</span>
                      <span className="gz-qtrack__n">{Math.min(o.current, o.target)}/{o.target}</span>
                    </span>
                    <Bar value={o.current} target={o.target} label={typeof o.label === "string" ? o.label : o.id} labels={L} />
                  </li>
                ))}
              </ul>
            ) : (
              <span className="gz-qtrack__bar"><Bar value={Math.round(fraction(q) * 100)} target={100} label={q.title} labels={{ ...L, progress: "{current}%" }} /></span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export { QuestLog, QuestTracker };
export type { QuestLogProps, QuestTrackerProps };
```

npm: `import { QuestLog, QuestTracker } from "@0xtrou/goozz-ui"` (after `npm install @0xtrou/goozz-ui`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).

Types: `import type { QuestObjective, QuestStatus, Quest } from "@0xtrou/goozz-ui"`
