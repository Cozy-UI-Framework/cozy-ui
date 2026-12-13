# Achievements

A grid of achievement badges. Unlocked badges are bright with a rarity ring; locked ones are dimmed with a progress bar; hidden ones show "???" until unlocked. The header counts unlocked badges and points and has an All / Unlocked / Locked filter. Selecting a badge shows its details. `achievementToast` celebrates an unlock with a toast and a popping badge.

Docs: https://framework.solo.engineer/goozz-ui/docs/components/achievements/

Install: `npx shadcn@latest add goozz-ui/goozz-ui/achievements`

### Usage

```tsx
import { Achievements, achievementToast, type Achievement } from "@/components/ui/achievements"

const list: Achievement[] = [
  { id: "first-seed", name: "First seed", description: "Plant your first seed.", icon: <Sprout />, rarity: "common", points: 5, unlockedAt: Date.now() },
  { id: "green-thumb", name: "Green thumb", description: "Harvest 100 crops.", icon: <Grain />, progress: { current: 64, target: 100 } },
  { id: "moon", name: "Moon gem", description: "Find it.", icon: <Gem />, hidden: true },
]

<Achievements achievements={list} onSelect={(a) => analytics.track("badge", a?.id)} />

// when the game unlocks one
achievementToast(achievement)
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| achievements | `Achievement<T>[]` | – | { id, name, description, icon?, unlockedAt?, progress?: { current, target }, hidden?, rarity?, points?, data? }. `unlockedAt` (epoch ms) is what makes a badge unlocked. |
| onSelect | `(achievement \| null) => void` | – | A badge was picked, or picked again to clear (null). |
| selectedId / defaultSelectedId | `string \| null` | `none` | Controlled or initial selection. |
| filter / defaultFilter / onFilterChange | `"all" \| "unlocked" \| "locked"` | `"all"` | Header filter, controlled or not. |
| rarities | `Record<string, RarityConfig>` | `built in` | Custom rarity names and colours. |
| hideHeader | `boolean` | `false` | Hide the count, points and filter. |
| labels | `Partial<AchievementsLabels>` | `English` | grid, unlocked ("{unlocked} of {total} unlocked"), points, all, filterUnlocked, filterLocked, filter, hiddenName, hiddenDescription, unlockedOn ("Unlocked {date}"), locked, progress, empty, pts, hint. |
| achievementToast | `(achievement, labels?, { duration?, id?, position? }) => id` | – | Shows the unlock toast with sonner. Labels: unlocked ("Achievement unlocked") and points ("+{points} points"). The toast id defaults to the achievement id, so repeating it replaces the toast. |

Hidden badges stay "???" (no name, description or progress) until `unlockedAt` is set.

The header's points are the sum of unlocked badges; the total is only used to decide whether to show points at all.

Reduced motion stops the badge pop in the toast.

### Example

```tsx
import * as React from "react";
import { Achievements, achievementToast, type Achievement } from "@/components/ui/achievements";
import { Button } from "@/components/ui/button";
import { makeAchievements } from "./achievements-data";

export default function AchievementsDemo() {
  const [list, setList] = React.useState<Achievement[]>(makeAchievements);
  const [log, setLog] = React.useState("");

  // The game decides when something unlocks. Setting `unlockedAt` is all the component needs.
  const unlockNext = () => {
    const next = list.find((a) => a.unlockedAt == null);
    if (!next) return setLog("Everything is unlocked.");
    setList((l) => l.map((a) => (a.id === next.id ? { ...a, unlockedAt: Date.now() } : a)));
    achievementToast({ ...next, unlockedAt: Date.now() });
  };

  return (
    <div className="grid w-full gap-3">
      <Achievements achievements={list} onSelect={(a) => setLog(a ? `Selected ${a.name}` : "Selection cleared")} />
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant="reward" onClick={unlockNext}>Unlock the next one</Button>
        <Button size="sm" variant="outline" onClick={() => setList(makeAchievements())}>Reset</Button>
        <span className="text-sm text-[var(--gz-text-muted)]" aria-live="polite">{log}</span>
      </div>
    </div>
  );
}
```

### Source (components/ui/achievements.tsx)

```tsx
import * as React from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { GameIcon, RarityBadge, rarityStyle, type Rarity, type RarityConfig } from "./game-core";
import { ToggleGroup, ToggleGroupItem } from "./toggle-group";

/* A grid of achievement badges with a header (unlocked, points, filter) and a
   details strip for the selected badge. The game decides what is unlocked and
   how far each one is; this draws it. `achievementToast` celebrates an unlock. */

/** One achievement. */
export type Achievement<T = unknown> = {
  /** Stable id. */
  id: string;
  name: string;
  description: React.ReactNode;
  /** A React node (SVG, sprite, <img>) or an image URL. */
  icon?: React.ReactNode;
  /** When it was unlocked, epoch ms. Setting this is what makes it unlocked. */
  unlockedAt?: number;
  /** How far along a locked one is, e.g. { current: 7, target: 10 }. */
  progress?: { current: number; target: number };
  /** Shows "???" and a hidden description until unlocked. */
  hidden?: boolean;
  rarity?: Rarity;
  /** Score for unlocking it. Summed in the header. */
  points?: number;
  /** Your own object; passed back in callbacks. */
  data?: T;
};

/** Every built-in string. `{unlocked}`, `{total}`, `{points}`, `{date}`, `{current}` and `{target}` are replaced. */
export type AchievementsLabels = {
  /** Accessible name of the grid. Default "Achievements". */
  grid: string;
  /** Header. Default "{unlocked} of {total} unlocked". */
  unlocked: string;
  /** Header. Default "{points} points". */
  points: string;
  all: string;
  filterUnlocked: string;
  filterLocked: string;
  /** Accessible name of the filter. Default "Show". */
  filter: string;
  /** Name of a hidden locked one. Default "???". */
  hiddenName: string;
  /** Description of a hidden locked one. Default "Keep playing to find out." */
  hiddenDescription: string;
  /** Details line. Default "Unlocked {date}". */
  unlockedOn: string;
  /** Details line. Default "Locked". */
  locked: string;
  /** Default "{current} / {target}". */
  progress: string;
  /** Shown when the filter matches nothing. Default "Nothing here yet." */
  empty: string;
  /** Default "{points} pts". */
  pts: string;
  /** Details region when nothing is selected. Default "Select a badge for details." */
  hint: string;
};

const DEFAULT_LABELS: AchievementsLabels = {
  grid: "Achievements", unlocked: "{unlocked} of {total} unlocked", points: "{points} points", all: "All", filterUnlocked: "Unlocked", filterLocked: "Locked",
  filter: "Show", hiddenName: "???", hiddenDescription: "Keep playing to find out.", unlockedOn: "Unlocked {date}", locked: "Locked",
  progress: "{current} / {target}", empty: "Nothing here yet.", pts: "{points} pts", hint: "Select a badge for details.",
};
const fill = (text: string, vars: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
const isUnlocked = (a: Achievement<any>) => a.unlockedAt != null;
const fmtDate = (ms: number) => new Date(ms).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });

function Medal({ a, mystery }: { a: Achievement<any>; mystery: boolean }) {
  return (
    <span className="gz-ach__medal" aria-hidden>
      {mystery ? <span className="gz-ach__q">?</span> : a.icon != null ? <GameIcon icon={a.icon} alt="" /> : <span className="gz-ach__q">{a.name.charAt(0).toUpperCase()}</span>}
    </span>
  );
}

type AchievementsProps<T = unknown> = Omit<React.ComponentProps<"div">, "children" | "onSelect"> & {
  achievements: Achievement<T>[];
  /** The player picked a badge (or picked it again to deselect: null). */
  onSelect?: (achievement: Achievement<T> | null) => void;
  /** Selected id. Controlled; pass null for none. */
  selectedId?: string | null;
  /** Initial selection when uncontrolled. */
  defaultSelectedId?: string | null;
  /** Filter. Controlled. */
  filter?: "all" | "unlocked" | "locked";
  /** Initial filter when uncontrolled. Default "all". */
  defaultFilter?: "all" | "unlocked" | "locked";
  onFilterChange?: (filter: "all" | "unlocked" | "locked") => void;
  /** Custom rarity names and colours. */
  rarities?: Record<string, RarityConfig>;
  /** Hide the header (count, points and filter). Default false. */
  hideHeader?: boolean;
  /** Override built-in text for translation. */
  labels?: Partial<AchievementsLabels>;
};

/** Grid of badges: locked ones are dimmed with progress, hidden ones show ??? until unlocked. */
function Achievements<T = unknown>({
  achievements, onSelect, selectedId: selectedProp, defaultSelectedId = null, filter: filterProp, defaultFilter = "all", onFilterChange,
  rarities, hideHeader, labels: labelsProp, className, ...props
}: AchievementsProps<T>) {
  const L = { ...DEFAULT_LABELS, ...labelsProp };
  const [selState, setSelState] = React.useState<string | null>(defaultSelectedId);
  const selectedId = selectedProp !== undefined ? selectedProp : selState;
  const [filterState, setFilterState] = React.useState<"all" | "unlocked" | "locked">(defaultFilter);
  const filter = filterProp ?? filterState;

  const unlocked = achievements.filter(isUnlocked);
  const points = unlocked.reduce((s, a) => s + (a.points ?? 0), 0);
  const totalPoints = achievements.reduce((s, a) => s + (a.points ?? 0), 0);
  const shown = achievements.filter((a) => (filter === "all" ? true : filter === "unlocked" ? isUnlocked(a) : !isUnlocked(a)));
  const selected = selectedId != null ? achievements.find((a) => a.id === selectedId) : undefined;

  const pick = (a: Achievement<T>) => {
    const next = selected?.id === a.id ? null : a;
    if (selectedProp === undefined) setSelState(next?.id ?? null);
    onSelect?.(next);
  };

  const detail = (a: Achievement<T>) => {
    const open = isUnlocked(a);
    const mystery = !!a.hidden && !open;
    return (
      <div className="gz-ach__detail-body" key={a.id} style={rarityStyle(a.rarity, rarities)} data-unlocked={open || undefined}>
        <Medal a={a} mystery={mystery} />
        <div className="gz-ach__detail-text">
          <div className="gz-ach__detail-head">
            <strong>{mystery ? L.hiddenName : a.name}</strong>
            {!mystery && <RarityBadge rarity={a.rarity} rarities={rarities} />}
            {a.points != null && <span className="gz-ach__pts">{fill(L.pts, { points: a.points })}</span>}
          </div>
          <p>{mystery ? L.hiddenDescription : a.description}</p>
          <p className="gz-ach__when">
            {open ? fill(L.unlockedOn, { date: fmtDate(a.unlockedAt!) }) : L.locked}
            {!open && a.progress && !mystery && <> · {fill(L.progress, { current: Math.min(a.progress.current, a.progress.target), target: a.progress.target })}</>}
          </p>
        </div>
      </div>
    );
  };

  return (
    <div data-slot="achievements" className={cn("gz-ach", className)} {...props}>
      {!hideHeader && (
        <div className="gz-ach__header">
          <div className="gz-ach__stats">
            <strong className="gz-ach__count">{fill(L.unlocked, { unlocked: unlocked.length, total: achievements.length })}</strong>
            {totalPoints > 0 && <span className="gz-ach__score">{fill(L.points, { points })}</span>}
            <span
              className="gz-ach__meter"
              role="progressbar"
              aria-label={fill(L.unlocked, { unlocked: unlocked.length, total: achievements.length })}
              aria-valuemin={0}
              aria-valuemax={achievements.length}
              aria-valuenow={unlocked.length}
            >
              <span style={{ width: `${achievements.length ? (unlocked.length / achievements.length) * 100 : 0}%` }} />
            </span>
          </div>
          <ToggleGroup
            type="single"
            value={filter}
            aria-label={L.filter}
            className="gz-ach__filter"
            onValueChange={(v) => {
              if (!v) return;
              if (filterProp === undefined) setFilterState(v as typeof filter);
              onFilterChange?.(v as typeof filter);
            }}
          >
            <ToggleGroupItem value="all">{L.all}</ToggleGroupItem>
            <ToggleGroupItem value="unlocked">{L.filterUnlocked}</ToggleGroupItem>
            <ToggleGroupItem value="locked">{L.filterLocked}</ToggleGroupItem>
          </ToggleGroup>
        </div>
      )}
      {shown.length ? (
        <ul className="gz-ach__grid" aria-label={L.grid}>
          {shown.map((a) => {
            const open = isUnlocked(a);
            const mystery = !!a.hidden && !open;
            const f = a.progress && a.progress.target > 0 ? Math.max(0, Math.min(1, a.progress.current / a.progress.target)) : 0;
            const name = mystery ? L.hiddenName : a.name;
            const state = open ? L.unlockedOn.replace("{date}", fmtDate(a.unlockedAt!)) : L.locked;
            return (
              <li key={a.id}>
                <button
                  type="button"
                  className="gz-ach__badge"
                  data-state={open ? "unlocked" : "locked"}
                  data-mystery={mystery || undefined}
                  data-selected={selected?.id === a.id || undefined}
                  aria-pressed={selected?.id === a.id}
                  aria-label={`${name}, ${state}${!open && a.progress && !mystery ? `, ${fill(L.progress, { current: a.progress.current, target: a.progress.target })}` : ""}`}
                  style={rarityStyle(a.rarity, rarities)}
                  onClick={() => pick(a)}
                >
                  <Medal a={a} mystery={mystery} />
                  <span className="gz-ach__name">{name}</span>
                  {!open && a.progress && !mystery && (
                    <span className="gz-ach__prog" aria-hidden><span style={{ width: `${f * 100}%` }} /></span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="gz-ach__empty">{L.empty}</p>
      )}
      <div className="gz-ach__detail" data-empty={!selected || undefined} aria-live="polite">
        {selected ? detail(selected) : <p className="gz-ach__hint">{L.hint}</p>}
      </div>
    </div>
  );
}

type AchievementToastLabels = {
  /** Default "Achievement unlocked". */
  unlocked: string;
  /** Default "+{points} points". */
  points: string;
};
type AchievementToastOptions = {
  /** Milliseconds on screen. Default 6000. */
  duration?: number;
  /** Toast id; reuse to replace. Defaults to the achievement id. */
  id?: string | number;
  /** Where on screen. Default is the Toaster's position. */
  position?: "top-left" | "top-center" | "top-right" | "bottom-left" | "bottom-center" | "bottom-right";
};

/** Celebrates an unlock as a toast with a popping badge. Render `<Toaster />` once in your app. Returns the toast id. */
function achievementToast(achievement: Achievement<any>, labels?: Partial<AchievementToastLabels>, options: AchievementToastOptions = {}) {
  const L = { unlocked: "Achievement unlocked", points: "+{points} points", ...labels };
  return toast(achievement.name, {
    id: options.id ?? `achievement-${achievement.id}`,
    duration: options.duration ?? 6000,
    position: options.position,
    className: "gz-toast--achievement",
    description: (
      <span className="gz-ach-toast">
        <span className="gz-ach-toast__kicker">{L.unlocked}{achievement.points ? ` · ${fill(L.points, { points: achievement.points })}` : ""}</span>
        <span>{achievement.description}</span>
      </span>
    ),
    icon: (
      <span className="gz-ach-toast__medal" style={rarityStyle(achievement.rarity)} aria-hidden>
        {achievement.icon != null ? <GameIcon icon={achievement.icon} alt="" /> : <span>{achievement.name.charAt(0).toUpperCase()}</span>}
      </span>
    ),
  });
}

export { Achievements, achievementToast };
export type { AchievementsProps, AchievementToastLabels, AchievementToastOptions };
```

npm: `import { Achievements, achievementToast } from "@0xtrou/goozz-ui"` (after `npm install @0xtrou/goozz-ui`, `import "@0xtrou/goozz-ui/fonts.css"` and `import "@0xtrou/goozz-ui/styles.css"`, or `"@0xtrou/goozz-ui/goozz.css"` on Tailwind CSS v4).

Types: `import type { Achievement } from "@0xtrou/goozz-ui"`
